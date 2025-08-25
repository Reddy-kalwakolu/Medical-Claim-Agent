from rest_framework import serializers
from .models import Case, Document, AnalysisResult

class DocumentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Document
        fields = ['id', 'doc_type', 'content', 'uploaded_at']

class AnalysisResultSerializer(serializers.ModelSerializer):
    class Meta:
        model = AnalysisResult
        fields = ['id', 'appeal_strength', 'core_argument', 'final_letter', 'created_at', 'error_message']

class CaseSerializer(serializers.ModelSerializer):
    documents = DocumentSerializer(many=True, read_only=True)
    analysis_result = AnalysisResultSerializer(read_only=True)
    owner = serializers.ReadOnlyField(source='owner.username')

    class Meta:
        model = Case
        fields = [
            'id', 
            'owner',
            'patient_name', 
            'claim_id', 
            'status', 
            'created_at', 
            'updated_at',
            'documents', 
            'analysis_result'
        ]
        read_only_fields = ['patient_name', 'claim_id', 'status', 'owner']