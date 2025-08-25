# in erisa_project/celery.py
import os
from celery import Celery
import eventlet
eventlet.monkey_patch()


os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'erisa_project.settings')

app = Celery('erisa_project')
app.config_from_object('django.conf:settings', namespace='CELERY')
app.autodiscover_tasks()