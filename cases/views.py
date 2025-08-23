# in cases/views.py

from rest_framework import generics
from .models import Case
from .serializers import CaseSerializer
from .tasks import run_analysis_placeholder # Import our new task

class CaseListCreateView(generics.ListCreateAPIView):
    """
    This view handles two types of requests:
    - GET: Returns a list of all cases.
    - POST: Creates a new case AND starts the analysis task.
    """
    queryset = Case.objects.all().order_by('-created_at')
    serializer_class = CaseSerializer

    def perform_create(self, serializer):
        # First, save the new case object to the database
        case_instance = serializer.save()

        # Now, dispatch the background task with the new case's ID
        print(f"Dispatching analysis task for case: {case_instance.id}")
        run_analysis_placeholder.delay(str(case_instance.id))

class CaseDetailView(generics.RetrieveAPIView):
    """
    This view handles requests for a single, specific case.
    - GET: Returns the details of one case by its ID.
    """
    queryset = Case.objects.all()
    serializer_class = CaseSerializer