# in cases/urls.py
from django.urls import path
from .views import CaseListCreateView, CaseDetailView

urlpatterns = [
    # Maps to /api/cases/
    path('', CaseListCreateView.as_view(), name='case-list-create'),

    # Maps to /api/cases/<case_id>/
    path('<uuid:pk>/', CaseDetailView.as_view(), name='case-detail'),
]