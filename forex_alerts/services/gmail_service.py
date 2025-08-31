# forex_alerts/services/gmail_service.py
import imaplib
import email
import json
import logging
from django.conf import settings
from datetime import datetime
from forex_alerts.models import TradingSession, CurrencyPair, TradingSignal

logger = logging.getLogger(__name__)


class GmailEmailProcessor:
    def __init__(self, username, password, sender_filter=None):
        self.username = username
        self.password = password
        self.sender_filter = sender_filter
        self.imap_server = "imap.gmail.com"
        
    def connect(self):
        """Connect to Gmail IMAP server"""
        try:
            self.mail = imaplib.IMAP4_SSL(self.imap_server)
            self.mail.login(self.username, self.password)
            logger.info("Successfully connected to Gmail")
            return True
        except Exception as e:
            logger.error(f"Failed to connect to Gmail: {str(e)}")
            return False
        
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


    def fetch_emails(self, folder="INBOX", sender_filter=None, subject_filter=None, limit=10):
        """Fetch emails from specified folder/label with sender and subject filtering"""
        try:
            # Handle different folder types
            if folder == "Perplexity Tasks":
                # Gmail label created by filter
                folder_name = "Perplexity Tasks"
            elif folder == "INBOX":
                folder_name = "INBOX"
            else:
                folder_name = folder
            
            # Select the folder/label
            status, response = self.mail.select(f'"{folder_name}"')  # Quote folder names with spaces
            if status != 'OK':
                logger.error(f"❌ Could not select folder '{folder_name}': {response}")
                return []
            
            logger.info(f"✅ Selected folder: {folder_name}")
            
            # Build search criteria
            search_parts = []
            
            # Add sender filter
            if sender_filter or self.sender_filter:
                sender = sender_filter or self.sender_filter
                search_parts.append(f'FROM "{sender}"')
            
            # Add subject filter
            if subject_filter:
                search_parts.append(f'SUBJECT "{subject_filter}"')
            
            # Execute search
            if len(search_parts) == 2:
                # Both sender and subject
                status, messages = self.mail.search(None, 'FROM', f'"{sender}"', 'SUBJECT', f'"{subject_filter}"')
            elif len(search_parts) == 1 and sender_filter:
                # Sender only
                status, messages = self.mail.search(None, 'FROM', f'"{sender_filter or self.sender_filter}"')
            else:
                # All emails in folder
                status, messages = self.mail.search(None, 'ALL')
            
            if status != 'OK':
                logger.error(f"❌ Search failed: {status}")
                return []
            
            email_ids = messages[0].split()
            
            if not email_ids:
                logger.info(f"📭 No emails found in '{folder_name}'")
                return []
            
            logger.info(f"📧 Found {len(email_ids)} emails in '{folder_name}'")
            
            # Process emails
            latest_emails = email_ids[-limit:] if len(email_ids) > limit else email_ids
            processed_emails = []
            
            for email_id in reversed(latest_emails):
                email_data = self.process_email(email_id)
                if email_data:
                    processed_emails.append(email_data)
            
            logger.info(f"✅ Processed {len(processed_emails)} emails")
            return processed_emails
            
        except Exception as e:
            logger.error(f"❌ Error fetching emails: {str(e)}")
            return []

    
    def process_email(self, email_id):
        """Process individual email and extract JSON data"""
        try:
            status, msg_data = self.mail.fetch(email_id, "(RFC822)")
            email_body = msg_data[0][1]
            email_message = email.message_from_bytes(email_body)
            
            # Extract email content
            content = self.extract_email_content(email_message)
            
            # Try to find and parse JSON data
            json_data = self.extract_json_from_content(content)
            
            if json_data:
                return {
                    'subject': email_message.get('Subject', ''),
                    'sender': email_message.get('From', ''),
                    'date': email_message.get('Date', ''),
                    'json_data': json_data
                }
            
            return None
            
        except Exception as e:
            logger.error(f"Error processing email {email_id}: {str(e)}")
            return None
    
    def extract_email_content(self, email_message):
        """Extract text content from email"""
        content = ""
        
        if email_message.is_multipart():
            for part in email_message.walk():
                content_type = part.get_content_type()
                content_disposition = str(part.get("Content-Disposition"))
                
                if content_type == "text/plain" and "attachment" not in content_disposition:
                    body = part.get_payload(decode=True)
                    if body:
                        content += body.decode('utf-8', errors='ignore')
                elif content_type == "text/html" and "attachment" not in content_disposition:
                    body = part.get_payload(decode=True)
                    if body:
                        content += body.decode('utf-8', errors='ignore')
        else:
            body = email_message.get_payload(decode=True)
            if body:
                content = body.decode('utf-8', errors='ignore')
        
        return content
    
    def extract_json_from_content(self, content):
        """Extract JSON data from email content"""
        try:
            # Look for JSON patterns in the content
            start_chars = ['{']
            end_chars = ['}']
            
            for start_char, end_char in zip(start_chars, end_chars):
                start_idx = content.find(start_char)
                if start_idx != -1:
                    # Find matching closing bracket
                    bracket_count = 0
                    for i, char in enumerate(content[start_idx:], start_idx):
                        if char == start_char:
                            bracket_count += 1
                        elif char == end_char:
                            bracket_count -= 1
                            if bracket_count == 0:
                                json_str = content[start_idx:i+1]
                                try:
                                    parsed_json = json.loads(json_str)
                                    # Validate that it has expected structure
                                    if self.validate_json_structure(parsed_json):
                                        return parsed_json
                                except json.JSONDecodeError:
                                    continue
            
            return None
            
        except Exception as e:
            logger.error(f"Error extracting JSON: {str(e)}")
            return None
    
    def validate_json_structure(self, json_data):
        """Validate JSON structure matches expected forex alert format"""
        required_keys = ['timestamp', 'session', 'market_bias', 'signals']
        return all(key in json_data for key in required_keys)
    
    def save_to_database(self, email_data_list):
        """Save processed email data to Django models"""
        saved_count = 0
        
        for email_data in email_data_list:
            try:
                json_data = email_data['json_data']
                
                # Parse timestamp
                timestamp_str = json_data.get('timestamp')
                if timestamp_str:
                    try:
                        # Try different timestamp formats
                        for fmt in ['%Y-%m-%d %H:%M:%S GMT', '%Y-%m-%d %H:%M:%S', '%Y-%m-%d %H:%M:%S %Z']:
                            try:
                                timestamp = datetime.strptime(timestamp_str, fmt)
                                break
                            except ValueError:
                                continue
                        else:
                            timestamp = datetime.now()
                    except:
                        timestamp = datetime.now()
                else:
                    timestamp = datetime.now()
                
                # Create or get trading session
                session, created = TradingSession.objects.get_or_create(
                    timestamp=timestamp,
                    session=json_data.get('session', ''),
                    defaults={
                        'market_bias': json_data.get('market_bias', 'Neutral'),
                        'session_summary': json_data.get('session_summary', ''),
                        'risk_warning': json_data.get('risk_warning', ''),
                    }
                )
                
                if not created:
                    logger.info(f"Session already exists for {timestamp} - {json_data.get('session', '')}")
                    continue
                
                # Process signals for each currency pair
                signals_data = json_data.get('signals', {})
                signals_created = 0
                
                for pair_symbol, signal_data in signals_data.items():
                    try:
                        # Get or create currency pair
                        currency_pair, _ = CurrencyPair.objects.get_or_create(
                            symbol=pair_symbol,
                            defaults={'name': pair_symbol, 'is_active': True}
                        )
                        
                        # Create trading signal
                        TradingSignal.objects.create(
                            session=session,
                            currency_pair=currency_pair,
                            direction=signal_data.get('direction', 'WAIT'),
                            confidence=min(max(signal_data.get('confidence', 0), 0), 100),
                            setup_grade=signal_data.get('setup_grade', 'C'),
                            entry_zone=signal_data.get('entry_zone', ''),
                            stop_loss=signal_data.get('stop_loss', ''),
                            tp1=signal_data.get('tp1', ''),
                            tp2=signal_data.get('tp2', ''),
                            risk_reward=signal_data.get('risk_reward', ''),
                            expected_pips=signal_data.get('expected_pips'),
                            expected_points=signal_data.get('expected_points'),
                            probability=min(max(signal_data.get('probability', 0), 0), 100),
                            news_impact=signal_data.get('news_impact', 'Low'),
                            kill_zone=signal_data.get('kill_zone', 'London_Open'),
                            key_levels=signal_data.get('key_levels', []),
                            confluence=signal_data.get('confluence', []),
                        )
                        signals_created += 1
                        
                    except Exception as e:
                        logger.error(f"Error creating signal for {pair_symbol}: {str(e)}")
                        continue
                
                saved_count += 1
                logger.info(f"Successfully saved trading session: {session} with {signals_created} signals")
                
            except Exception as e:
                logger.error(f"Error saving email data: {str(e)}")
                continue
        
        return saved_count
    
    def close_connection(self):
        """Close IMAP connection"""
        try:
            if hasattr(self, 'mail'):
                self.mail.close()
                self.mail.logout()
        except:
            pass
