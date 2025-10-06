from django.db import models
from users.models import CustomUser

class Project(models.Model):
    STATUS_CHOICES = [
        ('PLANNING', 'Planning'),
        ('ACTIVE', 'Active'),
        ('ON_HOLD', 'On Hold'),
        ('COMPLETED', 'Completed'),
        ('CANCELLED', 'Cancelled'),
    ]
    
    PRIORITY_CHOICES = [
        ('LOW', 'Low'),
        ('MEDIUM', 'Medium'),
        ('HIGH', 'High'),
        ('URGENT', 'Urgent'),
    ]
    
    title = models.CharField(max_length=200)
    description = models.TextField()
    start_date = models.DateField()
    end_date = models.DateField()
    status = models.CharField(max_length=9, choices=STATUS_CHOICES, default='PLANNING')
    priority = models.CharField(max_length=6, choices=PRIORITY_CHOICES, default='MEDIUM')
    manager = models.ForeignKey(
        CustomUser, 
        on_delete=models.CASCADE, 
        related_name='managed_projects',
        limit_choices_to={'role__in': ['MANAGER', 'LEAD', 'ADMIN']}  # Only managers/leads/admins can be managers
    )
    members = models.ManyToManyField(
        CustomUser, 
        related_name='projects',
        blank=True
    )
    budget = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    actual_cost = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    is_approved = models.BooleanField(default=False)
    approved_by = models.ForeignKey(
        CustomUser, 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True,
        related_name='approved_projects',
        limit_choices_to={'role__in': ['MANAGER', 'ADMIN']}  # Only managers/admins can approve
    )
    approved_date = models.DateTimeField(null=True, blank=True)
    created_by = models.ForeignKey(
        CustomUser, 
        on_delete=models.SET_NULL,  
        null=True,                  
        blank=True,                 
        related_name='created_projects'
    )
    created_at = models.DateTimeField(auto_now_add=True, null=True, blank=True)
    updated_at = models.DateTimeField(auto_now=True, null=True, blank=True)
    completion_percentage = models.IntegerField(default=0)
    tags = models.CharField(max_length=255, blank=True, help_text="Comma-separated tags")

    def __str__(self):
        return f"{self.title} ({self.get_status_display()})"
    
    def save(self, *args, **kwargs):
        # Auto-set created_by if not set (for new projects)
        if not self.pk and not self.created_by_id:
            # This will be set from the view, but as a fallback
            pass
        super().save(*args, **kwargs)
    
    @property
    def is_active(self):
        return self.status == 'ACTIVE'
    
    @property
    def is_completed(self):
        return self.status == 'COMPLETED'
    
    @property
    def duration_days(self):
        from datetime import date
        if self.start_date and self.end_date:
            return (self.end_date - self.start_date).days
        return 0
    
    @property
    def days_remaining(self):
        from datetime import date
        if self.status == 'ACTIVE' and self.end_date:
            remaining = (self.end_date - date.today()).days
            return max(0, remaining)
        return 0
    
    @property
    def is_overdue(self):
        from datetime import date
        if self.status == 'ACTIVE' and self.end_date:
            return date.today() > self.end_date
        return False
    
    def can_user_edit(self, user):
        """Check if user has permission to edit this project"""
        if user.is_admin:
            return True
        if user.is_manager:
            return self.manager == user or user in self.members.all()
        if user.is_team_lead:
            return self.manager == user or user in self.members.all()
        return False
    
    def can_user_view(self, user):
        """Check if user has permission to view this project"""
        if user.is_admin or user.is_manager:
            return True
        if user.is_team_lead:
            return self.manager == user or user in self.members.all()
        return user in self.members.all()
    
    def can_user_delete(self, user):
        """Check if user has permission to delete this project"""
        return user.is_admin or (user.is_manager and self.manager == user)
    
    def get_member_count(self):
        """Get total number of members including manager"""
        return self.members.count() + 1 
    
    def update_completion_percentage(self):
        """Update completion percentage based on tasks"""
        from tasks.models import Task
        total_tasks = Task.objects.filter(project=self).count()
        if total_tasks == 0:
            self.completion_percentage = 0
        else:
            completed_tasks = Task.objects.filter(project=self, status='DONE').count()
            self.completion_percentage = int((completed_tasks / total_tasks) * 100)
        self.save()

    class Meta:
        ordering = ['-created_at']
        permissions = [
            ("view_all_projects", "Can view all projects"),
            ("export_project_data", "Can export project data"),
            ("change_project_status", "Can change project status"),
            ("manage_project_budget", "Can manage project budget"),
            ("approve_projects", "Can approve projects"),
        ]
        indexes = [
            models.Index(fields=['status']),
            models.Index(fields=['priority']),
            models.Index(fields=['start_date', 'end_date']),
        ]


class ProjectComment(models.Model):
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name='comments')
    author = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='project_comments')
    content = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    is_internal = models.BooleanField(default=False, help_text="Internal comment (not visible to all members)")

    def __str__(self):
        return f"Comment by {self.author} on {self.project}"
    
    class Meta:
        ordering = ['-created_at']


class ProjectAttachment(models.Model):
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name='attachments')
    file = models.FileField(upload_to='project_attachments/%Y/%m/%d/')
    uploaded_by = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='project_attachments')
    uploaded_at = models.DateTimeField(auto_now_add=True)
    description = models.CharField(max_length=255, blank=True)

    def __str__(self):
        return f"Attachment: {self.file.name} for {self.project}"
    
    def filename(self):
        return self.file.name.split('/')[-1]