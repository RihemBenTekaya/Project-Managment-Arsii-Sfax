from rest_framework import serializers
from .models import Task, TaskComment, TaskAttachment, TimeLog
from projects.models import Project
from users.models import CustomUser

class TaskSerializer(serializers.ModelSerializer):
    project_title = serializers.CharField(source='project.title', read_only=True)
    assigned_to_name = serializers.CharField(source='assigned_to.get_full_name', read_only=True)
    created_by_name = serializers.CharField(source='created_by.get_full_name', read_only=True)
    
    class Meta:
        model = Task
        fields = '__all__'
        read_only_fields = ('created_by', 'created_at', 'updated_at', 'completed_at')

class TaskCommentSerializer(serializers.ModelSerializer):
    author_name = serializers.CharField(source='author.get_full_name', read_only=True)
    
    class Meta:
        model = TaskComment
        fields = '__all__'
        read_only_fields = ('author', 'created_at', 'updated_at')

class TaskAttachmentSerializer(serializers.ModelSerializer):
    uploaded_by_name = serializers.CharField(source='uploaded_by.get_full_name', read_only=True)
    filename = serializers.SerializerMethodField()
    
    class Meta:
        model = TaskAttachment
        fields = '__all__'
        read_only_fields = ('uploaded_by', 'uploaded_at')
    
    def get_filename(self, obj):
        return obj.file.name.split('/')[-1] if obj.file else ''

class TimeLogSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.get_full_name', read_only=True)
    task_title = serializers.CharField(source='task.title', read_only=True)
    
    class Meta:
        model = TimeLog
        fields = '__all__'
        read_only_fields = ('user', 'created_at')