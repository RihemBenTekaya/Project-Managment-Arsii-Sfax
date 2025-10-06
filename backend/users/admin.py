from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from django.utils.translation import gettext_lazy as _
from .models import CustomUser

class CustomUserAdmin(UserAdmin):
    list_display = ('username', 'email', 'get_full_name', 'role', 'department', 'is_active', 'is_staff')
    list_filter = ('role', 'department', 'is_active', 'is_staff', 'date_joined')
    search_fields = ('username', 'email', 'first_name', 'last_name', 'department')
    ordering = ('-date_joined',)
    
    # Fields for viewing user
    fieldsets = (
        (None, {'fields': ('username', 'password')}),
        (_('Personal info'), {'fields': ('first_name', 'last_name', 'email')}),
        (_('ARSII Info'), {'fields': ('role', 'department', 'phone', 'profile_picture', 'hire_date', 'is_verified')}),
        (_('Permissions'), {
            'fields': ('is_active', 'is_staff', 'is_superuser', 'groups', 'user_permissions'),
        }),
        (_('Important dates'), {'fields': ('last_login', 'date_joined')}),
    )
    
    # Fields for creating user
    add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': ('username', 'email', 'password1', 'password2', 'first_name', 'last_name', 
                      'role', 'department', 'phone'),
        }),
    )
    
    # SIMPLIFIED PERMISSIONS - For now, let admins do everything
    def has_add_permission(self, request):
        return request.user.is_staff
    
    def has_change_permission(self, request, obj=None):
        return request.user.is_staff
    
    def has_delete_permission(self, request, obj=None):
        return request.user.is_staff
    
    def has_module_permission(self, request):
        return request.user.is_staff
    
    # Role-based filtering for form fields
    def get_form(self, request, obj=None, **kwargs):
        form = super().get_form(request, obj, **kwargs)
        
        # Limit role choices for non-admin users
        if not request.user.is_superuser:
            if 'role' in form.base_fields:
                form.base_fields['role'].choices = [
                    ('MEMBER', 'Member'),
                    ('LEAD', 'Team Lead'),
                    ('MANAGER', 'Project Manager'),
                ]
        
        return form
    
    # Role-based queryset filtering
    def get_queryset(self, request):
        qs = super().get_queryset(request)
        
        # Superusers can see all users
        if request.user.is_superuser:
            return qs
        
        # Staff users can see based on role
        if request.user.is_staff:
            if hasattr(request.user, 'role'):
                if request.user.role == 'ADMIN':
                    return qs
                elif request.user.role == 'MANAGER':
                    return qs.filter(role__in=['MEMBER', 'LEAD'])
                elif request.user.role == 'LEAD':
                    return qs.filter(role='MEMBER')
        
        # Regular users can only see themselves
        return qs.filter(id=request.user.id)
    
    # Custom actions
    actions = ['make_verified', 'make_unverified', 'activate_users', 'deactivate_users']
    
    def make_verified(self, request, queryset):
        """Mark selected users as verified"""
        updated = queryset.update(is_verified=True)
        self.message_user(request, f"{updated} users marked as verified.")
    make_verified.short_description = "Mark selected users as verified"
    
    def make_unverified(self, request, queryset):
        """Mark selected users as unverified"""
        updated = queryset.update(is_verified=False)
        self.message_user(request, f"{updated} users marked as unverified.")
    make_unverified.short_description = "Mark selected users as unverified"
    
    def activate_users(self, request, queryset):
        """Activate selected users"""
        updated = queryset.update(is_active=True)
        self.message_user(request, f"{updated} users activated.")
    activate_users.short_description = "Activate selected users"
    
    def deactivate_users(self, request, queryset):
        """Deactivate selected users"""
        # Prevent deactivating yourself
        queryset = queryset.exclude(id=request.user.id)
        updated = queryset.update(is_active=False)
        self.message_user(request, f"{updated} users deactivated.")
    deactivate_users.short_description = "Deactivate selected users"

admin.site.register(CustomUser, CustomUserAdmin)