# forex_alerts/apps.py
from django.apps import AppConfig
import os

class ForexAlertsConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'forex_alerts'
    
    def ready(self):
        """Start scheduler when Django is ready"""
        from django.conf import settings
        
        # Prevent duplicate schedulers during development
        if os.environ.get('RUN_MAIN') != 'true':
            return
            
        # Only start in production or when explicitly enabled
        if getattr(settings, 'ENABLE_FOREX_SCHEDULER', False):
            try:
                from . import scheduler
                scheduler.start()
                print("🚀 Forex Alerts Scheduler started successfully!")
            except Exception as e:
                print(f"❌ Failed to start scheduler: {e}")
