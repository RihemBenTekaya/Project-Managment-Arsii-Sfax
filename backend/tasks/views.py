from django.shortcuts import render

from rest_framework import viewsets, permissions
from .models import Task
from .serializers import TaskSerializer
from users.permissions import IsTeamLeadOrHigher, IsOwnerOrTeamLead

class TaskViewSet(viewsets.ModelViewSet):
    serializer_class = TaskSerializer
    
    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            permission_classes = [IsTeamLeadOrHigher]
        else:
            permission_classes = [permissions.IsAuthenticated, IsOwnerOrTeamLead]
        return [permission() for permission in permission_classes]
    
    def get_queryset(self):
        user = self.request.user
        
        if user.is_admin or user.is_manager:
            return Task.objects.all()
        elif user.is_team_lead:
            # Team leads can see tasks in their projects
            from projects.models import Project
            team_lead_projects = Project.objects.filter(manager=user)
            return Task.objects.filter(project__in=team_lead_projects) | Task.objects.filter(assigned_to=user)
        else:
            # Regular members can only see tasks assigned to them
            return Task.objects.filter(assigned_to=user)
