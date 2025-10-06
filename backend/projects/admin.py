from django.contrib import admin
from .models import Project, ProjectComment, ProjectAttachment

@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ['title', 'status', 'manager', 'start_date', 'end_date']
    list_filter = ['status', 'priority']
    search_fields = ['title', 'description']
    
    def get_queryset(self, request):
        qs = super().get_queryset(request)
        
        if hasattr(request.user, 'role') and request.user.role == 'ADMIN':
            return qs
        elif hasattr(request.user, 'role') and request.user.role == 'MANAGER':
            return qs  # Managers can see all projects
        elif hasattr(request.user, 'role') and request.user.role == 'LEAD':
            return qs.filter(manager=request.user) | qs.filter(members=request.user)
        else:
            return qs.filter(members=request.user)
    
    def has_module_permission(self, request):
        return request.user.is_staff
    
    def has_add_permission(self, request):
        return request.user.is_staff
    
    def has_change_permission(self, request, obj=None):
        return request.user.is_staff
    
    def has_delete_permission(self, request, obj=None):
        return request.user.is_staff


@admin.register(ProjectComment)
class ProjectCommentAdmin(admin.ModelAdmin):
    list_display = ['project', 'author', 'created_at']
    list_filter = ['created_at']
    
    def get_queryset(self, request):
        qs = super().get_queryset(request)
        
        if hasattr(request.user, 'role') and request.user.role == 'ADMIN':
            return qs
        elif hasattr(request.user, 'role') and request.user.role == 'MANAGER':
            return qs  # Managers can see all comments
        elif hasattr(request.user, 'role') and request.user.role == 'LEAD':
            return qs.filter(project__manager=request.user) | qs.filter(project__members=request.user)
        else:
            return qs.filter(project__members=request.user)
    
    def has_module_permission(self, request):
        return request.user.is_staff
    
    def has_add_permission(self, request):
        return request.user.is_staff
    
    def has_change_permission(self, request, obj=None):
        return request.user.is_staff
    
    def has_delete_permission(self, request, obj=None):
        return request.user.is_staff


@admin.register(ProjectAttachment)
class ProjectAttachmentAdmin(admin.ModelAdmin):
    list_display = ['project', 'uploaded_by', 'uploaded_at']
    
    def get_queryset(self, request):
        qs = super().get_queryset(request)
        
        if hasattr(request.user, 'role') and request.user.role == 'ADMIN':
            return qs
        elif hasattr(request.user, 'role') and request.user.role == 'MANAGER':
            return qs  # Managers can see all attachments
        elif hasattr(request.user, 'role') and request.user.role == 'LEAD':
            return qs.filter(project__manager=request.user) | qs.filter(project__members=request.user)
        else:
            return qs.filter(project__members=request.user)
    
    def has_module_permission(self, request):
        return request.user.is_staff
    
    def has_add_permission(self, request):
        return request.user.is_staff
    
    def has_change_permission(self, request, obj=None):
        return request.user.is_staff
    
    def has_delete_permission(self, request, obj=None):
        return request.user.is_staff