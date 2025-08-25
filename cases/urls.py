from django.urls import path
from .views import (
    CaseListCreateView, 
    CaseDetailView, 
    FinalizeCaseView, 
    RejectCaseView,
    RetryAnalysisView,
    DashboardStatsView,
    ReviseArgumentView # <-- THE FIX IS HERE: Changed from ReviseAnalysisView
)

urlpatterns = [
    path('dashboard-stats/', DashboardStatsView.as_view(), name='dashboard-stats'),
    path('', CaseListCreateView.as_view(), name='case-list-create'),
    path('<uuid:pk>/', CaseDetailView.as_view(), name='case-detail'),
    path('<uuid:pk>/finalize/', FinalizeCaseView.as_view(), name='finalize-case'),
    path('<uuid:pk>/reject/', RejectCaseView.as_view(), name='reject-case'),
    path('<uuid:pk>/retry/', RetryAnalysisView.as_view(), name='retry-analysis'),
    path('<uuid:pk>/revise/', ReviseArgumentView.as_view(), name='revise-argument'),
]