from datetime import timedelta
from django.utils import timezone
from django.db.models import Count, Avg, F

from rest_framework import generics, status, filters, serializers
from rest_framework.views import APIView
from rest_framework.response import Response

from .models import Case, Document
from .serializers import CaseSerializer
from .tasks import run_full_agent_workflow, finalize_case_workflow, revise_argument_task


class DashboardStatsView(APIView):
    """
    Provides aggregated statistics for the user's dashboard.
    """
    def get(self, request, *args, **kwargs):
        user_cases = Case.objects.filter(owner=request.user)

        # 1. KPI Cards
        total_analyzed = user_cases.exclude(status='Uploaded').count()
        pending_approval = user_cases.filter(status='Pending Approval').count()
        
        complete_cases = user_cases.filter(status='Complete')
        successful_cases = complete_cases.filter(
            analysis_result__appeal_strength__in=['Strong', 'Moderate']
        ).count()
        success_rate = (successful_cases / complete_cases.count() * 100) if complete_cases.count() > 0 else 0

        # Calculate average analysis time
        avg_duration_data = user_cases.filter(
            analysis_started_at__isnull=False, 
            analysis_completed_at__isnull=False
        ).aggregate(
            avg_duration=Avg(F('analysis_completed_at') - F('analysis_started_at'))
        )
        avg_duration_seconds = avg_duration_data['avg_duration'].total_seconds() if avg_duration_data['avg_duration'] else 0

        # 2. Cases by Status Pie Chart
        status_counts = list(user_cases
            .values('status')
            .annotate(value=Count('status'))
            .order_by('-value')
            .extra(select={'name': 'status'})
        )
        
        # 3. Case Volume by Day Bar Chart
        seven_days_ago = timezone.now().date() - timedelta(days=6)
        volume_by_day = list(user_cases
            .filter(created_at__date__gte=seven_days_ago)
            .extra(select={'day': "date(created_at)"})
            .values('day')
            .annotate(cases=Count('id'))
            .order_by('day')
        )

        # Format data for frontend
        formatted_volume = []
        for i in range(7):
            day = seven_days_ago + timedelta(days=i)
            day_str = day.strftime('%Y-%m-%d')
            entry = next((item for item in volume_by_day if item['day'] == day_str), {'cases': 0})
            formatted_volume.append({
                'name': day.strftime('%b %d'),
                'cases': entry['cases']
            })
            
        # 4. Data for other dashboard panels
        pending_approval_cases = user_cases.filter(status='Pending Approval').order_by('-updated_at')[:5]
        recent_activity_cases = user_cases.order_by('-updated_at')[:5]

        data = {
            "kpi": {
                "total_analyzed": total_analyzed,
                "success_rate": round(success_rate, 1),
                "avg_duration_seconds": round(avg_duration_seconds),
                "pending_approval": pending_approval,
            },
            "status_distribution": status_counts,
            "case_volume": formatted_volume,
            "pending_approval_cases": CaseSerializer(pending_approval_cases, many=True).data,
            "recent_activity": CaseSerializer(recent_activity_cases, many=True).data,
        }
        return Response(data)


class CaseListCreateView(generics.ListCreateAPIView):
    serializer_class = CaseSerializer
    filter_backends = [filters.SearchFilter]
    search_fields = ['patient_name', 'claim_id']

    def get_queryset(self):
        return Case.objects.filter(owner=self.request.user).order_by('-created_at')

    def perform_create(self, serializer):
        case = serializer.save(owner=self.request.user)
        try:
            denial_letter_file = self.request.FILES['denial_letter']
            emr_note_file = self.request.FILES['emr_note']
            spd_excerpt_file = self.request.FILES['spd_excerpt']

            Document.objects.create(case=case, doc_type='Denial', content=denial_letter_file.read().decode('utf-8'))
            Document.objects.create(case=case, doc_type='EMR', content=emr_note_file.read().decode('utf-8'))
            Document.objects.create(case=case, doc_type='SPD', content=spd_excerpt_file.read().decode('utf-8'))
            
            run_full_agent_workflow.delay(str(case.id))

        except Exception as e:
            case.delete()
            raise serializers.ValidationError({"error": f"Failed to process uploaded files: {str(e)}"})


class CaseDetailView(generics.RetrieveAPIView):
    serializer_class = CaseSerializer
    
    def get_queryset(self):
        return Case.objects.filter(owner=self.request.user)


class FinalizeCaseView(APIView):
    def post(self, request, pk):
        try:
            case = Case.objects.get(pk=pk, owner=request.user)
            if case.status != 'Pending Approval':
                return Response({"error": "Case is not awaiting approval."}, status=status.HTTP_400_BAD_REQUEST)
            
            finalize_case_workflow.delay(str(case.id))
            case.status = 'Finalizing'
            case.save()
            return Response({"message": "Finalization process started."}, status=status.HTTP_202_ACCEPTED)
        except Case.DoesNotExist:
            return Response({"error": "Case not found"}, status=status.HTTP_404_NOT_FOUND)


class RejectCaseView(APIView):
    def post(self, request, pk):
        try:
            case = Case.objects.get(pk=pk, owner=request.user)
            if case.status != 'Pending Approval':
                return Response({"error": "Case is not in a state that can be rejected."}, status=status.HTTP_400_BAD_REQUEST)
            
            case.status = 'Rejected'
            case.save()
            return Response({"message": "Case has been marked as rejected."}, status=status.HTTP_200_OK)
        except Case.DoesNotExist:
            return Response({"error": "Case not found"}, status=status.HTTP_404_NOT_FOUND)


class RetryAnalysisView(APIView):
    def post(self, request, pk):
        try:
            case = Case.objects.get(pk=pk, owner=request.user)
            if case.status != 'Failed':
                return Response(
                    {"error": "Only failed cases can be retried."}, 
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            if case.documents.count() < 3:
                return Response(
                    {"error": "Cannot retry analysis: required documents are missing."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            case.status = 'Parsing'
            case.save()
            run_full_agent_workflow.delay(str(case.id))
            return Response(
                {"message": "Analysis has been re-initiated."}, 
                status=status.HTTP_202_ACCEPTED
            )
        except Case.DoesNotExist:
            return Response({"error": "Case not found"}, status=status.HTTP_404_NOT_FOUND)


class ReviseArgumentView(APIView):
    def post(self, request, pk):
        try:
            case = Case.objects.get(pk=pk, owner=request.user)
            feedback = request.data.get('feedback')

            if not feedback:
                return Response({"error": "Feedback is required."}, status=status.HTTP_400_BAD_REQUEST)
            if case.status != 'Pending Approval':
                return Response({"error": "Only cases pending approval can be revised."}, status=status.HTTP_400_BAD_REQUEST)

            # Dispatch the new revision task
            revise_argument_task.delay(str(case.id), feedback)
            
            return Response({"message": "Revision process started."}, status=status.HTTP_202_ACCEPTED)
        except Case.DoesNotExist:
            return Response({"error": "Case not found"}, status=status.HTTP_404_NOT_FOUND)