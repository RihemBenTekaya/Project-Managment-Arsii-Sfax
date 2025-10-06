from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ProjectViewSet

router = DefaultRouter()
router.register(r'', ProjectViewSet, basename='project')  # Remove 'projects' and add basename

urlpatterns = [
    path('', include(router.urls)),
]