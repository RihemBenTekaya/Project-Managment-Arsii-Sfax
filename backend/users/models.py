from django.contrib.auth.models import AbstractUser, Group, Permission
from django.db import models

class CustomUser(AbstractUser):
    ROLE_CHOICES = [
        ('ADMIN', 'Administrator'),
        ('MANAGER', 'Project Manager'),
        ('LEAD', 'Team Lead'),
        ('MEMBER', 'Member'),
    ]
    
    role = models.CharField(max_length=7, choices=ROLE_CHOICES, default='MEMBER')
    department = models.CharField(max_length=100)
    phone = models.CharField(max_length=20, blank=True)
    profile_picture = models.ImageField(upload_to='profiles/', blank=True)
    hire_date = models.DateField(null=True, blank=True)
    is_verified = models.BooleanField(default=False)

    groups = models.ManyToManyField(
        Group,
        related_name='customuser_set',
        blank=True,
        help_text='The groups this user belongs to.',
        verbose_name='groups'
    )
    user_permissions = models.ManyToManyField(
        Permission,
        related_name='customuser_set',
        blank=True,
        help_text='Specific permissions for this user.',
        verbose_name='user permissions'
    )

    def __str__(self):
        return f"{self.get_full_name()} ({self.get_role_display()})"
    
    # Role check properties
    @property
    def is_admin(self):
        return self.role == 'ADMIN'
    
    @property
    def is_manager(self):
        return self.role == 'MANAGER'
    
    @property
    def is_team_lead(self):
        return self.role == 'LEAD'
    
    @property
    def is_member(self):
        return self.role == 'MEMBER'
    
    @property
    def is_manager_or_higher(self):
        return self.role in ['MANAGER', 'ADMIN']
    
    @property
    def is_team_lead_or_higher(self):
        return self.role in ['LEAD', 'MANAGER', 'ADMIN']
    
    # Permission check methods
    def can_view_all_projects(self):
        return self.is_team_lead_or_higher
    
    def can_create_projects(self):
        return self.is_team_lead_or_higher
    
    def can_edit_project(self, project):
        if self.is_admin:
            return True
        if self.is_manager:
            return project.manager == self or self in project.members.all()
        if self.is_team_lead:
            return project.manager == self or self in project.members.all()
        return False
    
    def can_delete_project(self, project):
        return self.is_admin or (self.is_manager and project.manager == self)
    
    def can_assign_tasks(self):
        return self.is_team_lead_or_higher
    
    def can_manage_users(self):
        return self.is_manager_or_higher
    
    def can_approve_projects(self):
        return self.is_manager_or_higher
    
    def can_export_data(self):
        return self.is_manager_or_higher
    
    def can_view_dashboard(self):
        return self.is_authenticated
    
    def get_dashboard_permissions(self):
        """Return dashboard permissions based on role"""
        return {
            'can_view_analytics': self.is_manager_or_higher,
            'can_manage_teams': self.is_team_lead_or_higher,
            'can_manage_projects': self.is_team_lead_or_higher,
            'can_manage_tasks': self.is_team_lead_or_higher,
            'can_view_reports': self.is_manager_or_higher,
            'can_manage_users': self.is_manager_or_higher,
        }

    class Meta:
        permissions = [
            ("view_dashboard", "Can view dashboard"),
            ("manage_projects", "Can manage projects"),
            ("manage_tasks", "Can manage tasks"),
            ("manage_team", "Can manage team members"),
            ("view_reports", "Can view reports"),
            ("export_data", "Can export data"),
            ("approve_projects", "Can approve projects"),
        ]