# File: manage.py (c:/Users/Kcpre/OneDrive/Desktop/Erisa_Agent/manage.py)
#!/usr/bin/env python
"""Django's command-line utility for administrative tasks."""
import os
import sys
# --- THE FIX: Apply eventlet monkey patch at the very top ---
import eventlet
eventlet.monkey_patch()
# --- END FIX ---

def main():
    """Run administrative tasks."""
    os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'erisa_project.settings')
    try:
        from django.core.management import execute_from_command_line
    except ImportError as exc:
        raise ImportError(
            "Couldn't import Django. Are you sure it's installed and "
            "available on your PYTHONPATH environment variable? Did you "
            "forget to activate a virtual environment?"
        ) from exc
    execute_from_command_line(sys.argv)


if __name__ == '__main__':
    main()
