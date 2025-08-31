# # forex_alerts/management/commands/runapscheduler.py
# import logging
# from django.conf import settings
# from django.core.management.base import BaseCommand
# from apscheduler.schedulers.blocking import BlockingScheduler
# from apscheduler.triggers.cron import CronTrigger
# from django_apscheduler.jobstores import DjangoJobStore
# from django_apscheduler.models import DjangoJobExecution
# from forex_alerts.services.gmail_service import GmailEmailProcessor

# logger = logging.getLogger(__name__)


# def fetch_forex_email_data():
#     """Job function to fetch and process Gmail emails for forex alerts"""
#     try:
#         # Gmail credentials from settings
#         gmail_username = getattr(settings, 'GMAIL_USERNAME', '')
#         gmail_password = getattr(settings, 'GMAIL_PASSWORD', '')
#         sender_filter = getattr(settings, 'EMAIL_SENDER_FILTER', None)
        
#         if not gmail_username or not gmail_password:
#             logger.error("Gmail credentials not configured in settings")
#             return
        
#         logger.info("Starting forex email data fetch job...")
        
#         # Initialize email processor
#         processor = GmailEmailProcessor(
#             username=gmail_username,
#             password=gmail_password,
#             sender_filter=sender_filter
#         )
        
#         # Connect and fetch emails
#         if processor.connect():
#             logger.info("Connected to Gmail successfully")
            
#             # Fetch latest 20 emails
#             emails = processor.fetch_emails(limit=20)
            
#             if emails:
#                 saved_count = processor.save_to_database(emails)
#                 logger.info(f"Processed {len(emails)} emails, saved {saved_count} new forex alert sessions")
#             else:
#                 logger.info("No forex alert emails found or processed")
            
#             processor.close_connection()
#             logger.info("Gmail connection closed")
#         else:
#             logger.error("Failed to connect to Gmail")
            
#     except Exception as e:
#         logger.error(f"Error in fetch_forex_email_data job: {str(e)}")


# def delete_old_job_executions(max_age=604_800):
#     """Delete old job executions (default: 1 week)"""
#     try:
#         DjangoJobExecution.objects.delete_old_job_executions(max_age)
#         logger.info("Deleted old job executions")
#     except Exception as e:
#         logger.error(f"Error deleting old job executions: {str(e)}")


# class Command(BaseCommand):
#     help = "Runs APScheduler for Forex Alerts Gmail email processing"
    
#     def add_arguments(self, parser):
#         parser.add_argument(
#             '--interval',
#             type=int,
#             default=15,
#             help='Email fetch interval in minutes (default: 15)',
#         )
    
#     def handle(self, *args, **options):
#         scheduler = BlockingScheduler(timezone=settings.TIME_ZONE)
#         scheduler.add_jobstore(DjangoJobStore(), "default")
        
#         interval = options['interval']
        
#         # Schedule email fetching job
#         scheduler.add_job(
#             fetch_forex_email_data,
#             trigger=CronTrigger(minute=f"*/{interval}"),  # Every X minutes
#             id="fetch_forex_email_data",
#             max_instances=1,
#             replace_existing=True,
#         )
#         logger.info(f"Added job 'fetch_forex_email_data' - runs every {interval} minutes")
        
#         # Schedule cleanup job weekly
#         scheduler.add_job(
#             delete_old_job_executions,
#             trigger=CronTrigger(
#                 day_of_week="mon", hour="00", minute="00"
#             ),
#             id="delete_old_job_executions",
#             max_instances=1,
#             replace_existing=True,
#         )
#         logger.info("Added weekly job: 'delete_old_job_executions'")
        
#         try:
#             logger.info("Starting forex alerts scheduler...")
#             self.stdout.write(
#                 self.style.SUCCESS('Forex Alerts Scheduler started successfully!')
#             )
#             scheduler.start()
#         except KeyboardInterrupt:
#             logger.info("Stopping forex alerts scheduler...")
#             scheduler.shutdown()
#             logger.info("Forex alerts scheduler shut down successfully!")
#             self.stdout.write(
#                 self.style.SUCCESS('Forex Alerts Scheduler stopped successfully!')
#             )
