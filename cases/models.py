# in cases/models.py
from django.db import models
import uuid

class Case(models.Model):
    STATUS_CHOICES = [
        ('Uploaded', 'Uploaded'),
        ('Analyzing', 'Analyzing'),
        ('Pending Approval', 'Pending Human Approval'),
        ('Complete', 'Complete'),
        ('Failed', 'Failed'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    patient_name = models.CharField(max_length=200, blank=True, null=True)
    claim_id = models.CharField(max_length=100, blank=True, null=True)
    status = models.CharField(max_length=50, choices=STATUS_CHOICES, default='Uploaded')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Case for {self.patient_name or 'Unknown'} ({self.claim_id or 'N/A'})"

class Document(models.Model):
    DOC_TYPE_CHOICES = [
        ('SPD', 'SPD Excerpt'),
        ('EMR', 'EMR Note'),
        ('Denial', 'Denial Letter'),
    ]
    case = models.ForeignKey(Case, related_name='documents', on_delete=models.CASCADE)
    doc_type = models.CharField(max_length=10, choices=DOC_TYPE_CHOICES)
    content = models.TextField()
    uploaded_at = models.DateTimeField(auto_now_add=True)

class AnalysisResult(models.Model):
    case = models.OneToOneField(Case, related_name='analysis_result', on_delete=models.CASCADE)
    appeal_strength = models.CharField(max_length=50, blank=True, null=True)
    core_argument = models.TextField(blank=True, null=True)
    final_letter = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)