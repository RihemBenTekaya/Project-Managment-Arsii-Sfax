from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db.models import Q
from .models import Project
from .serializers import ProjectSerializer
from users.models import CustomUser

class ProjectViewSet(viewsets.ModelViewSet):
    queryset = Project.objects.all()
    serializer_class = ProjectSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        """
        Filtre les projets selon ces règles :
        - Admin : voit tous les projets
        - Manager : voit ses projets + ceux où il est membre
        - Membre : voit les projets où il est membre
        """
        user = self.request.user
        
        if user.is_staff:
            return Project.objects.all()
        
        return Project.objects.filter(
            Q(manager=user) | Q(members__in=[user])
        ).distinct()

    def perform_create(self, serializer):
        """Assigne automatiquement l'utilisateur courant comme manager si non spécifié"""
        if 'manager' not in serializer.validated_data:
            serializer.save(manager=self.request.user)
        else:
            serializer.save()

    @action(detail=True, methods=['post'])
    def add_member(self, request, pk=None):
        """Action personnalisée pour ajouter un membre à un projet"""
        project = self.get_object()
        user_id = request.data.get('user_id')
        
        try:
            user = CustomUser.objects.get(id=user_id)
            if user not in project.members.all():
                project.members.add(user)
                return Response({'status': 'member added'})
            return Response({'status': 'user already member'}, 
                           status=status.HTTP_400_BAD_REQUEST)
        except CustomUser.DoesNotExist:
            return Response({'error': 'User not found'}, 
                           status=status.HTTP_404_NOT_FOUND)

    @action(detail=True, methods=['post'])
    def approve(self, request, pk=None):
        """Action pour approuver un projet (accessible seulement aux admins)"""
        if not request.user.is_staff:
            return Response({'error': 'Permission denied'}, 
                          status=status.HTTP_403_FORBIDDEN)
        
        project = self.get_object()
        project.is_approved = True
        project.save()
        return Response({'status': 'project approved'})

    @action(detail=False)
    def my_projects(self, request):
        """Endpoint personnalisé pour les projets de l'utilisateur courant"""
        projects = self.get_queryset().filter(
            Q(manager=request.user) | Q(members__in=[request.user])
        ).distinct()
        
        serializer = self.get_serializer(projects, many=True)
        return Response(serializer.data)