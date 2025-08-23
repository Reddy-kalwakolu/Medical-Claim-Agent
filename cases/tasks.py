# in cases/tasks.py
from celery import shared_task
import time

@shared_task
def run_analysis_placeholder(case_id):
    """
    A placeholder task to simulate running the AI agent.
    """
    print(f"Starting analysis for case_id: {case_id}...")

    # Simulate a 10-second AI analysis
    time.sleep(10) 

    print(f"Finished analysis for case_id: {case_id}.")
    return f"Analysis complete for {case_id}"