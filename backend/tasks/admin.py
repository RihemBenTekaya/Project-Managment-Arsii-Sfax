from django.contrib import admin
from .models import Task, TaskComment, TaskAttachment, TimeLog

@admin.register(Task)
class TaskAdmin(admin.ModelAdmin):
    list_display = ['title', 'project', 'assigned_to', 'status', 'due_date']
    list_filter = ['status', 'priority', 'project']
    
    def get_queryset(self, request):
        qs = super().get_queryset(request)
        
        if request.user.role == 'ADMIN':
            return qs
        elif request.user.role == 'MANAGER':
            return qs.all()  # Managers can see all tasks
        elif request.user.role == 'LEAD':
            from projects.models import Project
            team_lead_projects = Project.objects.filter(manager=request.user)
            return qs.filter(project__in=team_lead_projects) | qs.filter(assigned_to=request.user)
        else:
            return qs.filter(assigned_to=request.user)
    
    def has_module_permission(self, request):
        return request.user.is_staff
    
    def has_add_permission(self, request):
        return request.user.is_staff
    
    def has_change_permission(self, request, obj=None):
        return request.user.is_staff
    
    def has_delete_permission(self, request, obj=None):
        return request.user.is_staff


@admin.register(TaskComment)
class TaskCommentAdmin(admin.ModelAdmin):
    list_display = ['task', 'author', 'created_at']
    
    def get_queryset(self, request):
        qs = super().get_queryset(request)
        
        if request.user.role == 'ADMIN':
            return qs
        elif request.user.role == 'MANAGER':
            return qs  # Managers can see all comments
        elif request.user.role == 'LEAD':
            from projects.models import Project
            team_lead_projects = Project.objects.filter(manager=request.user)
            return qs.filter(task__project__in=team_lead_projects)
        else:
            return qs.filter(task__assigned_to=request.user)
    
    def has_module_permission(self, request):
        return request.user.is_staff


@admin.register(TaskAttachment)
class TaskAttachmentAdmin(admin.ModelAdmin):
    list_display = ['task', 'uploaded_by', 'uploaded_at']
    
    def get_queryset(self, request):
        qs = super().get_queryset(request)
        
        if request.user.role == 'ADMIN':
            return qs
        elif request.user.role == 'MANAGER':
            return qs  # Managers can see all attachments
        elif request.user.role == 'LEAD':
            from projects.models import Project
            team_lead_projects = Project.objects.filter(manager=request.user)
            return qs.filter(task__project__in=team_lead_projects)
        else:
            return qs.filter(task__assigned_to=request.user)
    
    def has_module_permission(self, request):
        return request.user.is_staff


@admin.register(TimeLog)
class TimeLogAdmin(admin.ModelAdmin):
    list_display = ['task', 'user', 'hours', 'date']
    
    def get_queryset(self, request):
        qs = super().get_queryset(request)
        
        if request.user.role == 'ADMIN':
            return qs
        elif request.user.role == 'MANAGER':
            return qs  # Managers can see all time logs
        elif request.user.role == 'LEAD':
            from projects.models import Project
            team_lead_projects = Project.objects.filter(manager=request.user)
            return qs.filter(task__project__in=team_lead_projects)
        else:
            return qs.filter(user=request.user)
    
    def has_module_permission(self, request):
        return request.user.is_staff