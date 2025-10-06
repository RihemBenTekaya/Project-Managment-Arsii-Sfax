from django.apps import AppConfig

class UsersConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'users'  # Must exactly match this
    label = 'users'  # Simplified to match AUTH_USER_MODEL