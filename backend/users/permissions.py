from rest_framework import permissions

class IsAdmin(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.is_admin

class IsManagerOrHigher(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and (request.user.is_manager or request.user.is_admin)

class IsTeamLeadOrHigher(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and (request.user.is_team_lead or request.user.is_manager or request.user.is_admin)

class IsOwnerOrTeamLead(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        # Check if user owns the object or is team lead or higher
        if hasattr(obj, 'assigned_to'):
            return obj.assigned_to == request.user or request.user.is_team_lead
        elif hasattr(obj, 'user'):
            return obj.user == request.user or request.user.is_team_lead
        return False

class IsOwnerOrManager(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        # Check if user owns the object or is manager or higher
        if hasattr(obj, 'assigned_to'):
            return obj.assigned_to == request.user or request.user.is_manager
        elif hasattr(obj, 'user'):
            return obj.user == request.user or request.user.is_manager
        return False