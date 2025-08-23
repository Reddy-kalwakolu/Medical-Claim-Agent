# in cases/serializers.py

from rest_framework import serializers
from .models import Case, Document, AnalysisResult

class DocumentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Document
        fields = ['id', 'doc_type', 'content', 'uploaded_at']

class AnalysisResultSerializer(serializers.ModelSerializer):
    class Meta:
        model = AnalysisResult
        fields = ['id', 'appeal_strength', 'core_argument', 'final_letter', 'created_at']

class CaseSerializer(serializers.ModelSerializer):
    # These lines create nested representations for related objects,
    # so a single API call for a Case will also include its documents and analysis.
    documents = DocumentSerializer(many=True, read_only=True)
    analysis_result = AnalysisResultSerializer(read_only=True)

    class Meta:
        model = Case
        fields = [
            'id', 
            'patient_name', 
            'claim_id', 
            'status', 
            'created_at', 
            'updated_at',
            'documents', 
            'analysis_result'
        ]