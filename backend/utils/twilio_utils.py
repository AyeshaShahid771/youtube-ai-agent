import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import os
from typing import Optional

async def send_notification(recipient_email: str, message: str, subject: str = "Application Update"):
    """Send email notification to candidate"""
    
    # Email configuration
    smtp_server = "smtp.gmail.com"
    smtp_port = 587
    sender_email = "hr@technovasolutions.com"
    sender_password = os.getenv("EMAIL_PASSWORD", "your_app_password")
    
    try:
        # Create message
        msg = MIMEMultipart()
        msg["From"] = f"TechNova Solutions <{sender_email}>"
        msg["To"] = recipient_email
        msg["Subject"] = subject
        
        # Email body
        body = f"""
Dear Candidate,

{message}

Thank you for your interest in TechNova Solutions.

Best regards,
TechNova Solutions HR Team
hr@technovasolutions.com
        """
        
        msg.attach(MIMEText(body, "plain"))
        
        # Send email
        server = smtplib.SMTP(smtp_server, smtp_port)
        server.starttls()
        server.login(sender_email, sender_password)
        text = msg.as_string()
        server.sendmail(sender_email, recipient_email, text)
        server.quit()
        
        print(f"Notification sent to {recipient_email}")
        
    except Exception as e:
        print(f"Error sending notification: {e}")

async def send_sms_notification(phone_number: str, message: str):
    """Send SMS notification using Twilio (placeholder)"""
    
    # This would integrate with Twilio API
    # For now, just log the message
    print(f"SMS to {phone_number}: {message}")
    
    # Actual Twilio implementation would be:
    # from twilio.rest import Client
    # client = Client(account_sid, auth_token)
    # message = client.messages.create(
    #     body=message,
    #     from_='+1234567890',
    #     to=phone_number
    # )

async def send_interview_reminder(candidate_email: str, candidate_name: str, interview_time: str):
    """Send interview reminder notification"""
    
    subject = "Interview Reminder - TechNova Solutions"
    message = f"""
Hello {candidate_name},

This is a friendly reminder about your upcoming interview with TechNova Solutions.

Interview Time: {interview_time}

Please join the meeting 5 minutes early and ensure you have a stable internet connection.

Good luck!
"""
    
    await send_notification(candidate_email, message, subject)