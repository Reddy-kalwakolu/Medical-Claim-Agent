# in cases/admin.py
from django.contrib import admin
from .models import Case, Document, AnalysisResult

# This allows you to see and edit Documents directly inside a Case
class DocumentInline(admin.TabularInline):
    model = Document
    extra = 0 # Don't show extra blank forms
    readonly_fields = ('uploaded_at',)

# This registers the Case model with a custom view
@admin.register(Case)
class CaseAdmin(admin.ModelAdmin):
    list_display = ('patient_name', 'claim_id', 'status', 'created_at')
    list_filter = ('status',)
    readonly_fields = ('id', 'created_at', 'updated_at')
    inlines = [DocumentInline]

# This registers the AnalysisResult model
@admin.register(AnalysisResult)
class AnalysisResultAdmin(admin.ModelAdmin):
    readonly_fields = ('created_at',)