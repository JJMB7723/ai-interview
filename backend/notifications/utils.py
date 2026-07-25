from django.core.mail import send_mail
from django.utils import timezone
from .models import Notification
from django.conf import settings

def send_notification_email(user, subject, message, notification_type):
    """
    Logs a notification record to the database, then attempts to dispatch an email.
    Saves whether the email was successfully sent.
    """
    # Create notification record in DB
    notif = Notification.objects.create(
        user=user,
        subject=subject,
        message=message,
        notification_type=notification_type
    )
    
    try:
        send_mail(
            subject=subject,
            message=message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[user.email],
            fail_silently=False,
        )
        notif.is_sent = True
        notif.sent_at = timezone.now()
        notif.save()
        return True
    except Exception as e:
        print(f"Failed to dispatch notification email to {user.email}: {e}")
        # Keep is_sent=False for manual retry/inspection if needed
        return False
