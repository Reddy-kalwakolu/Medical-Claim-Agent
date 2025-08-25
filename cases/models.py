from django.db import models
from django.contrib.auth.models import User
import uuid

class Case(models.Model):
    STATUS_CHOICES = [
        ('Uploaded', 'Uploaded'),
        ('Parsing', 'Parsing Documents'),
        ('Analyzing', 'Analyzing'),
        ('Pending Approval', 'Pending Human Approval'),
        ('Revising', 'Revising Argument'),
        ('Finalizing', 'Finalizing Letter'),
        ('Complete', 'Complete'),
        ('Failed', 'Failed'),
        ('Rejected', 'Rejected'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    owner = models.ForeignKey(User, related_name='cases', on_delete=models.CASCADE)
    patient_name = models.CharField(max_length=200, blank=True, null=True)
    claim_id = models.CharField(max_length=100, blank=True, null=True)
    status = models.CharField(max_length=50, choices=STATUS_CHOICES, default='Uploaded')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    analysis_started_at = models.DateTimeField(null=True, blank=True)
    analysis_completed_at = models.DateTimeField(null=True, blank=True)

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
    error_message = models.TextField(blank=True, null=True)
    # Adding this field to store the denial reason for the revision task
    denial_reason = models.TextField(blank=True, null=True) 
    created_at = models.DateTimeField(auto_now_add=True)