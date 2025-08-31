# forex_alerts/scheduler.py
import logging
import atexit
from datetime import timedelta
from django.conf import settings
from django.utils import timezone
from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.interval import IntervalTrigger
from apscheduler.triggers.cron import CronTrigger
from forex_alerts.services.gmail_service import GmailEmailProcessor
from forex_alerts.models import TradingSession, TradingSignal, CurrencyPair
import pytz

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


def list_all_folders(self):
    """Debug function to list all available folders/labels"""
    try:
        status, folders = self.mail.list()
        if status == 'OK':
            logger.info("📂 Available folders/labels:")
            for folder in folders:
                folder_name = folder.decode('utf-8')
                logger.info(f"  📁 {folder_name}")
        return folders
    except Exception as e:
        logger.error(f"❌ Error listing folders: {str(e)}")
        return []

def fetch_forex_email_data():
    """Updated function to fetch from custom label"""
    try:
        gmail_username = getattr(settings, 'GMAIL_USERNAME', '')
        gmail_password = getattr(settings, 'GMAIL_PASSWORD', '')
        sender_filter = getattr(settings, 'EMAIL_SENDER_FILTER', 'team@perplexity.ai')
        custom_folder = getattr(settings, 'CUSTOM_EMAIL_FOLDER', 'Perplexity Tasks')
        email_limit = getattr(settings, 'EMAIL_FETCH_LIMIT', 20)

        if not gmail_username or not gmail_password:
            logger.error("❌ Gmail credentials not configured")
            return
        
        logger.info("🔍 Starting forex email fetch from custom folder...")
        
        processor = GmailEmailProcessor(
            username=gmail_username,
            password=gmail_password,
            sender_filter=sender_filter
        )
        
        if processor.connect():
            logger.info("✅ Connected to Gmail successfully")
            
            # List folders for debugging
            processor.list_all_folders()
            
            # Try custom folder first, then fallback to INBOX
            folders_to_try = [custom_folder, "INBOX"]
            emails_found = []
            
            for folder in folders_to_try:
                logger.info(f"🔍 Searching in folder: '{folder}'")
                
                emails = processor.fetch_emails(
                    folder=folder,
                    sender_filter=sender_filter,
                    limit=email_limit
                )
                
                if emails:
                    logger.info(f"✅ Found {len(emails)} emails in '{folder}'")
                    emails_found.extend(emails)
                    break
                else:
                    logger.info(f"📭 No emails found in '{folder}'")
            
            if emails_found:
                saved_count = processor.save_to_database(emails_found)
                logger.info(f"💾 Saved {saved_count} new forex alert sessions")
                
                # Log sample emails
                for i, email in enumerate(emails_found[:3]):
                    subject = email.get('subject', 'No Subject')[:50]
                    timestamp = email.get('timestamp', 'Unknown')
                    logger.info(f"  📮 Email {i+1}: {subject}... ({timestamp})")
            else:
                logger.warning("⚠️ No emails found in any folder")
            
            processor.close_connection()
            logger.info("🔐 Gmail connection closed")
            
        else:
            logger.error("❌ Failed to connect to Gmail")
            
    except Exception as e:
        logger.error(f"❌ Error in fetch_forex_email_data: {str(e)}")


def cleanup_old_sessions():
    """
    Clean up old trading sessions older than 30 days to keep database clean
    """
    try:
        cutoff_date = timezone.now() - timedelta(days=30)
        
        # Delete old sessions and their related signals (CASCADE will handle signals)
        deleted_count, deleted_objects = TradingSession.objects.filter(
            timestamp__lt=cutoff_date
        ).delete()
        
        logger.info(f"🗑️ Cleaned up {deleted_count} old trading sessions older than 30 days")
        
    except Exception as e:
        logger.error(f"❌ Error in cleanup_old_sessions job: {str(e)}")


def update_currency_pair_status():
    """
    Update currency pair status based on recent activity
    Mark pairs as inactive if no signals received in last 7 days
    """
    try:
        cutoff_date = timezone.now() - timedelta(days=7)
        
        # Get pairs with recent activity
        active_pairs = TradingSignal.objects.filter(
            created_at__gte=cutoff_date
        ).values_list('currency_pair_id', flat=True).distinct()
        
        # Mark pairs as inactive if no recent signals
        inactive_count = CurrencyPair.objects.exclude(
            id__in=active_pairs
        ).filter(is_active=True).update(is_active=False)
        
        # Mark pairs as active if they have recent signals
        active_count = CurrencyPair.objects.filter(
            id__in=active_pairs,
            is_active=False
        ).update(is_active=True)
        
        logger.info(f"📊 Updated currency pairs: {active_count} activated, {inactive_count} deactivated")
        
    except Exception as e:
        logger.error(f"❌ Error in update_currency_pair_status job: {str(e)}")


def generate_daily_stats():
    """
    Generate daily statistics for forex alerts
    """
    try:
        today = timezone.now().date()
        
        # Count today's sessions
        sessions_today = TradingSession.objects.filter(
            timestamp__date=today
        ).count()
        
        # Count today's signals
        signals_today = TradingSignal.objects.filter(
            created_at__date=today
        ).count()
        
        # Count active currency pairs
        active_pairs = CurrencyPair.objects.filter(is_active=True).count()
        
        logger.info(f"📈 Daily Stats - Sessions: {sessions_today}, Signals: {signals_today}, Active Pairs: {active_pairs}")
        
    except Exception as e:
        logger.error(f"❌ Error in generate_daily_stats job: {str(e)}")


def validate_recent_signals():
    """
    Validate recent signals for data integrity
    """
    try:
        # Check for signals from last hour
        one_hour_ago = timezone.now() - timedelta(hours=1)
        
        recent_signals = TradingSignal.objects.filter(
            created_at__gte=one_hour_ago
        )
        
        validation_issues = []
        
        for signal in recent_signals:
            # Check for missing required fields
            if not signal.entry_zone or not signal.stop_loss:
                validation_issues.append(f"Missing entry/stop data for {signal.currency_pair.symbol}")
            
            # Check confidence range
            if signal.confidence < 0 or signal.confidence > 100:
                validation_issues.append(f"Invalid confidence {signal.confidence} for {signal.currency_pair.symbol}")
        
        if validation_issues:
            logger.warning(f"⚠️ Signal validation issues found: {validation_issues}")
        else:
            logger.info("✅ All recent signals passed validation")
            
    except Exception as e:
        logger.error(f"❌ Error in validate_recent_signals job: {str(e)}")


def self_ping_forex_service():
    """
    Keep the forex alerts service alive by self-pinging
    """
    try:
        import requests
        
        ping_urls = getattr(settings, 'FOREX_PING_URLS', [])
        
        if not ping_urls:
            logger.info("🏓 No ping URLs configured")
            return
        
        for url in ping_urls:
            try:
                response = requests.get(url, timeout=30)
                if response.status_code == 200:
                    logger.info(f"🏓 Self-ping successful! URL: {url}")
                else:
                    logger.warning(f"⚠️ Self-ping failed for {url} with status code {response.status_code}")
            except Exception as e:
                logger.error(f"❌ Error during self-ping to {url}: {e}")
                
    except Exception as e:
        logger.error(f"❌ Error in self_ping_forex_service job: {str(e)}")


def start():
    """
    Start the forex alerts scheduler
    """
    EMAIL_CHECK_INTERVAL = settings.EMAIL_CHECK_INTERVAL
    EMAIL_CHECK_INTERVAL = 30
    print("Starting Forex Alerts Scheduler...>>>>>>>>>>>>>>>>>>>", settings.ENABLE_FOREX_SCHEDULER)
    if not getattr(settings, 'ENABLE_FOREX_SCHEDULER', True):
        logger.info("🚫 Forex Scheduler is disabled by settings.")
        return
    
    scheduler = BackgroundScheduler(timezone='Asia/Kolkata')
    
    # Email fetching jobs - every 15 minutes
    scheduler.add_job(
        fetch_forex_email_data,
        IntervalTrigger(minutes=15),
        id='fetch_forex_emails',
        name='Fetch Forex Emails',
        replace_existing=True
    )
    
    # Self ping every 10 minutes to keep service alive
    scheduler.add_job(
        self_ping_forex_service,
        IntervalTrigger(minutes=10),
        id='self_ping_forex',
        name='Self Ping Forex Service',
        replace_existing=True
    )
    
    # Data validation every 30 minutes
    scheduler.add_job(
        validate_recent_signals,
        IntervalTrigger(minutes=30),
        id='validate_signals',
        name='Validate Recent Signals',
        replace_existing=True
    )
    
    # Update currency pair status every 2 hours
    scheduler.add_job(
        update_currency_pair_status,
        IntervalTrigger(hours=2),
        id='update_pair_status',
        name='Update Currency Pair Status',
        replace_existing=True
    )
    
    # Daily stats generation at 6:00 AM IST
    scheduler.add_job(
        generate_daily_stats,
        CronTrigger(hour=6, minute=0, timezone='Asia/Kolkata'),
        id='daily_stats',
        name='Generate Daily Stats',
        replace_existing=True
    )
    
    # # Weekly cleanup on Sunday at 2:00 AM IST
    # scheduler.add_job(
    #     cleanup_old_sessions,
    #     CronTrigger(day_of_week='sun', hour=2, minute=0, timezone='Asia/Kolkata'),
    #     id='cleanup_old_data',
    #     name='Cleanup Old Sessions',
    #     replace_existing=True
    # )
    
    # Additional email checks during market hours (optional)
    # London session: 8:00 AM IST
    # scheduler.add_job(
    #     fetch_forex_email_data,
    #     CronTrigger(hour=8, minute=0, timezone='Asia/Kolkata'),
    #     id='london_session_check',
    #     name='London Session Email Check',
    #     replace_existing=True
    # )
    
    # # New York session: 6:30 PM IST  
    # scheduler.add_job(
    #     fetch_forex_email_data,
    #     CronTrigger(hour=18, minute=30, timezone='Asia/Kolkata'),
    #     id='ny_session_check',
    #     name='NY Session Email Check',
    #     replace_existing=True
    # )

    scheduler.add_job(
        fetch_forex_email_data,
        IntervalTrigger(seconds=EMAIL_CHECK_INTERVAL),  # Every 1 minute
        id='ny_session_check',
        name='NY Session Email Check Every Minute',
        replace_existing=True
    )


    
    # Start the scheduler
    scheduler.start()
    logger.info("🚀 Forex Alerts Scheduler started successfully!")
    
    # Register shutdown handler
    atexit.register(lambda: scheduler.shutdown())
