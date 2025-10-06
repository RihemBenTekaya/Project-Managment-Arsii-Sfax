from django.db import models
from projects.models import Project
from users.models import CustomUser

class Task(models.Model):
    PRIORITY_CHOICES = [
        ('LOW', 'Low'),
        ('MEDIUM', 'Medium'),
        ('HIGH', 'High'),
        ('CRITICAL', 'Critical'),
    ]
    
    STATUS_CHOICES = [
        ('TODO', 'To Do'),
        ('IN_PROGRESS', 'In Progress'),
        ('IN_REVIEW', 'In Review'),
        ('DONE', 'Completed'),
        ('BLOCKED', 'Blocked'),
    ]
    
    project = models.ForeignKey(
        Project, 
        on_delete=models.CASCADE, 
        related_name='tasks'
    )
    title = models.CharField(max_length=200)
    description = models.TextField()
    assigned_to = models.ForeignKey(
        CustomUser, 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True,
        related_name='assigned_tasks',
        limit_choices_to={'role__in': ['MEMBER', 'LEAD', 'MANAGER']}  # Can't assign to admins
    )
    due_date = models.DateField()
    priority = models.CharField(max_length=8, choices=PRIORITY_CHOICES, default='MEDIUM')
    status = models.CharField(max_length=11, choices=STATUS_CHOICES, default='TODO')
    estimated_hours = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    actual_hours = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    created_by = models.ForeignKey(
        CustomUser, 
        on_delete=models.CASCADE, 
        related_name='created_tasks'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    dependencies = models.ManyToManyField(
        'self', 
        symmetrical=False, 
        blank=True, 
        related_name='dependent_tasks',
        help_text="Tasks that must be completed before this one"
    )
    tags = models.CharField(max_length=255, blank=True, help_text="Comma-separated tags")
    is_billable = models.BooleanField(default=True)
    order = models.IntegerField(default=0, help_text="Display order in lists")

    def __str__(self):
        return f"{self.title} ({self.get_status_display()})"
    
    def save(self, *args, **kwargs):
        # Set completed_at when status changes to DONE
        if self.status == 'DONE' and not self.completed_at:
            from django.utils import timezone
            self.completed_at = timezone.now()
        # Clear completed_at if status changes from DONE
        elif self.status != 'DONE' and self.completed_at:
            self.completed_at = None
            
        super().save(*args, **kwargs)
        
        # Update project completion percentage when task status changes
        if self.status == 'DONE' or self.status in ['TODO', 'IN_PROGRESS']:
            self.project.update_completion_percentage()
    
    @property
    def is_completed(self):
        return self.status == 'DONE'
    
    @property
    def is_overdue(self):
        from datetime import date
        return self.status != 'DONE' and self.due_date and date.today() > self.due_date
    
    @property
    def days_remaining(self):
        from datetime import date
        if self.status != 'DONE' and self.due_date:
            remaining = (self.due_date - date.today()).days
            return max(0, remaining)
        return 0
    
    @property
    def progress_percentage(self):
        """Calculate progress based on status"""
        progress_map = {
            'TODO': 0,
            'IN_PROGRESS': 50,
            'IN_REVIEW': 75,
            'BLOCKED': 25,
            'DONE': 100
        }
        return progress_map.get(self.status, 0)
    
    def can_user_edit(self, user):
        """Check if user has permission to edit this task"""
        if user.is_admin:
            return True
        if user.is_manager:
            return True  # Managers can edit all tasks
        if user.is_team_lead:
            # Team leads can edit tasks in their projects or tasks assigned to their team
            return self.project.manager == user or user in self.project.members.all()
        # Regular members can only edit their own assigned tasks
        return self.assigned_to == user
    
    def can_user_view(self, user):
        """Check if user has permission to view this task"""
        if user.is_admin or user.is_manager:
            return True
        if user.is_team_lead:
            return self.project.manager == user or user in self.project.members.all()
        # Regular members can see tasks assigned to them or tasks in projects they're members of
        return self.assigned_to == user or user in self.project.members.all()
    
    def can_user_delete(self, user):
        """Check if user has permission to delete this task"""
        return user.is_admin or user.is_manager or (user.is_team_lead and self.project.manager == user)
    
    def can_user_assign(self, user):
        """Check if user has permission to assign this task"""
        return user.is_team_lead_or_higher
    
    def get_dependencies_list(self):
        """Get list of dependency task titles"""
        return [dep.title for dep in self.dependencies.all()]
    
    def log_time(self, hours, description=""):
        """Log time spent on this task"""
        from .models import TimeLog
        TimeLog.objects.create(
            task=self,
            user=self.assigned_to,
            hours=hours,
            description=description
        )
        if self.actual_hours:
            self.actual_hours += hours
        else:
            self.actual_hours = hours
        self.save()

    class Meta:
        ordering = ['order', '-priority', 'due_date']
        permissions = [
            ("reassign_tasks", "Can reassign tasks to other users"),
            ("change_task_priority", "Can change task priority"),
            ("close_tasks", "Can mark tasks as completed"),
            ("log_time", "Can log time on tasks"),
            ("view_all_tasks", "Can view all tasks regardless of assignment"),
        ]
        indexes = [
            models.Index(fields=['status']),
            models.Index(fields=['priority']),
            models.Index(fields=['due_date']),
            models.Index(fields=['assigned_to', 'status']),
        ]


class TaskComment(models.Model):
    task = models.ForeignKey(Task, on_delete=models.CASCADE, related_name='comments')
    author = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='task_comments')
    content = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    is_internal = models.BooleanField(default=False, help_text="Internal comment for team leads/managers")

    def __str__(self):
        return f"Comment by {self.author} on {self.task}"
    
    class Meta:
        ordering = ['-created_at']


class TimeLog(models.Model):
    task = models.ForeignKey(Task, on_delete=models.CASCADE, related_name='time_logs')
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='time_logs')
    hours = models.DecimalField(max_digits=5, decimal_places=2)
    description = models.TextField(blank=True)
    date = models.DateField()
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.hours}h on {self.task} by {self.user}"
    
    class Meta:
        ordering = ['-date']
        unique_together = ['task', 'user', 'date']


class TaskAttachment(models.Model):
    task = models.ForeignKey(Task, on_delete=models.CASCADE, related_name='attachments')
    file = models.FileField(upload_to='task_attachments/%Y/%m/%d/')
    uploaded_by = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='task_attachments')
    uploaded_at = models.DateTimeField(auto_now_add=True)
    description = models.CharField(max_length=255, blank=True)

    def __str__(self):
        return f"Attachment: {self.file.name} for {self.task}"
    
    def filename(self):
        return self.file.name.split('/')[-1]