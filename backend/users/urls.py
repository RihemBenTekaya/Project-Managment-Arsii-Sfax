from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    CustomTokenObtainPairView,
    CustomAuthTokenLogin,
    RegisterUserAPIView,
    UserProfileAPIView,
    ChangePasswordView,
    LogoutAPIView
)

urlpatterns = [
    # Authentication
    path('token/', CustomTokenObtainPairView.as_view(), name='jwt-login'),
    path('token/refresh/', TokenRefreshView.as_view(), name='jwt-refresh'),
    path('token-auth/', CustomAuthTokenLogin.as_view(), name='token-auth'),
    
    # User Management
    path('register/', RegisterUserAPIView.as_view(), name='register'),
    path('me/', UserProfileAPIView.as_view(), name='user-profile'),
    path('me/change-password/', ChangePasswordView.as_view(), name='change-password'),
    path('logout/', LogoutAPIView.as_view(), name='logout'),
]