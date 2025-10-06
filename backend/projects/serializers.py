from rest_framework import serializers
from .models import Project
from users.models import CustomUser  # Import manquant ajouté
from users.serializers import CustomUserSerializer

class ProjectSerializer(serializers.ModelSerializer):
    manager = CustomUserSerializer(read_only=True)
    members = CustomUserSerializer(many=True, read_only=True)

    manager_id = serializers.PrimaryKeyRelatedField(
        queryset=CustomUser.objects.all(),
        source='manager',
        write_only=True
    )
    members_ids = serializers.PrimaryKeyRelatedField(
        queryset=CustomUser.objects.all(),
        many=True,
        source='members',
        write_only=True
    )

    class Meta:
        model = Project
        fields = [
            'id', 'title', 'description', 'start_date', 'end_date',
            'status', 'manager', 'manager_id', 'members', 'members_ids',
            'budget', 'is_approved'
        ]
        extra_kwargs = {
            'is_approved': {'read_only': True},
            'status': {'required': False}
        }

    def validate(self, data):
        # Validation personnalisée pour vérifier que end_date est après start_date
        start_date = data.get('start_date')
        end_date = data.get('end_date')
        
        if start_date and end_date and end_date < start_date:
            raise serializers.ValidationError(
                "La date de fin doit être postérieure à la date de début."
            )
        return data

    def create(self, validated_data):
        members = validated_data.pop('members', [])
        project = Project.objects.create(**validated_data)
        project.members.set(members)
        return project

    def update(self, instance, validated_data):
        members = validated_data.pop('members', None)
        
        # Mise à jour des champs standards
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
            
        # Mise à jour des membres si fournis
        if members is not None:
            instance.members.set(members)
            
        instance.save()
        return instance