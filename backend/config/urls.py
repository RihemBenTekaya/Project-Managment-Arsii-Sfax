from django.contrib import admin
from django.urls import path, include
from django.http import HttpResponse
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

def home(request):
    return HttpResponse("<h1>Welcome to ARSII Project Management</h1>")

urlpatterns = [
    path('', home, name='home'),
    path('admin/', admin.site.urls),

    # JWT Authentication endpoints
    path('api/auth/token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    
    # REST framework auth (for browsable API)
    path('api/auth/', include('rest_framework.urls')),

    # App-specific URLs
    path('api/users/', include('users.urls')),
    path('api/projects/', include('projects.urls')),
    path('api/tasks/', include('tasks.urls')),
]