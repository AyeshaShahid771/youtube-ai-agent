import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from datetime import datetime, timedelta
import os
from typing import Optional

async def schedule_interview(candidate_email: str, candidate_name: str, position: str) -> str:
    """Schedule interview and send calendar invite"""
    
    # Calculate interview time (next business day at 2 PM)
    today = datetime.now()
    interview_date = today + timedelta(days=1)
    
    # Skip weekends
    while interview_date.weekday() >= 5:  # 5=Saturday, 6=Sunday
        interview_date += timedelta(days=1)
    
    interview_time = interview_date.replace(hour=14, minute=0, second=0, microsecond=0)
    
    # Create meeting link (would integrate with actual calendar service)
    meeting_link = f"https://meet.google.com/technovainterview-{candidate_name.lower().replace(' ', '')}"
    
    # Send email with calendar invite
    await send_interview_email(
        candidate_email, 
        candidate_name, 
        position, 
        interview_time, 
        meeting_link
    )
    
    return meeting_link

async def send_interview_email(
    candidate_email: str, 
    candidate_name: str, 
    position: str, 
    interview_time: datetime,
    meeting_link: str
):
    """Send interview invitation email"""
    
    # Email configuration (would use environment variables)
    smtp_server = "smtp.gmail.com"
    smtp_port = 587
    sender_email = "hr@technovasolutions.com"
    sender_password = os.getenv("EMAIL_PASSWORD", "your_app_password")
    
    try:
        # Create message
        message = MIMEMultipart()
        message["From"] = f"TechNova Solutions HR <{sender_email}>"
        message["To"] = candidate_email
        message["Subject"] = f"Interview Invitation - {position} Position"
        
        # Email body
        body = f"""
Dear {candidate_name},

Congratulations! We are pleased to invite you for an interview for the {position} position at TechNova Solutions.

Interview Details:
- Date: {interview_time.strftime('%A, %B %d, %Y')}
- Time: {interview_time.strftime('%I:%M %p')}
- Duration: 60 minutes
- Format: Video Interview
- Meeting Link: {meeting_link}

What to expect:
- Technical discussion about your experience
- Code review of your projects
- Company culture and role expectations
- Q&A session

Please confirm your attendance by replying to this email. If you need to reschedule, please let us know at least 24 hours in advance.

We look forward to speaking with you!

Best regards,
M. Ali
Technical Recruiter
TechNova Solutions
hr@technovasolutions.com
        """
        
        message.attach(MIMEText(body, "plain"))
        
        # Create calendar invite (ICS format)
        ics_content = create_ics_invite(candidate_name, position, interview_time, meeting_link)
        ics_attachment = MIMEText(ics_content, "calendar")
        ics_attachment.add_header("Content-Disposition", "attachment", filename="interview.ics")
        message.attach(ics_attachment)
        
        # Send email
        server = smtplib.SMTP(smtp_server, smtp_port)
        server.starttls()
        server.login(sender_email, sender_password)
        text = message.as_string()
        server.sendmail(sender_email, candidate_email, text)
        server.quit()
        
        print(f"Interview invitation sent to {candidate_email}")
        
    except Exception as e:
        print(f"Error sending interview email: {e}")

def create_ics_invite(candidate_name: str, position: str, interview_time: datetime, meeting_link: str) -> str:
    """Create ICS calendar file content"""
    
    start_time = interview_time.strftime('%Y%m%dT%H%M%S')
    end_time = (interview_time + timedelta(hours=1)).strftime('%Y%m%dT%H%M%S')
    
    ics_content = f"""BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//TechNova Solutions//Interview Scheduler//EN
CALSCALE:GREGORIAN
METHOD:REQUEST
BEGIN:VEVENT
DTSTART:{start_time}
DTEND:{end_time}
DTSTAMP:{datetime.now().strftime('%Y%m%dT%H%M%S')}
ORGANIZER;CN=M. Ali:MAILTO:hr@technovasolutions.com
ATTENDEE;CUTYPE=INDIVIDUAL;ROLE=REQ-PARTICIPANT;PARTSTAT=NEEDS-ACTION;RSVP=TRUE:MAILTO:{candidate_name}
UID:interview-{candidate_name.replace(' ', '')}-{interview_time.strftime('%Y%m%d')}@technovasolutions.com
CREATED:{datetime.now().strftime('%Y%m%dT%H%M%S')}
DESCRIPTION:Interview for {position} position at TechNova Solutions\\n\\nMeeting Link: {meeting_link}\\n\\nPlease join 5 minutes early.
LAST-MODIFIED:{datetime.now().strftime('%Y%m%dT%H%M%S')}
LOCATION:{meeting_link}
SEQUENCE:0
STATUS:CONFIRMED
SUMMARY:TechNova Solutions - {position} Interview
TRANSP:OPAQUE
END:VEVENT
END:VCALENDAR"""
    
    return ics_content