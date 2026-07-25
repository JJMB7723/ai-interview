from django.db.models.signals import post_save
from django.dispatch import receiver
from django.contrib.auth import get_user_model
from django.db import DatabaseError

User = get_user_model()

@receiver(post_save, sender=User)
def create_user_profile(sender, instance, created, **kwargs):
    if created:
        # Lazy import to prevent circular import issues
        from candidates.models import Candidate
        from hr.models import HR
        
        try:
            if instance.role == User.Roles.CANDIDATE:
                Candidate.objects.get_or_create(user=instance)
            elif instance.role == User.Roles.HR:
                HR.objects.get_or_create(user=instance)
        except DatabaseError:
            # Catch exceptions during db migration phases when tables do not exist yet
            pass
