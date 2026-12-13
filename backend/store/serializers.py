
from rest_framework import serializers
from django.contrib.auth.models import User
from .models import CustomerProfile

class RegisterSerializer(serializers.ModelSerializer):

    full_name = serializers.CharField(write_only=True)
    phone = serializers.CharField(write_only=True)
    password = serializers.CharField(
        write_only=True,
        min_length=8
    )

    class Meta:
        model = User
        fields = [
            'id',
            'full_name',
            'email',
            'phone',
            'password'
        ]

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError(
                "This email is already registered."
            )
        return value

    def create(self, validated_data):
        full_name = validated_data.pop('full_name')
        phone = validated_data.pop('phone')

        names = full_name.strip().split(maxsplit=1)

        user = User.objects.create_user(
            username=validated_data['email'],
            email=validated_data['email'],
            password=validated_data['password'],
            first_name=names[0],
            last_name=names[1] if len(names) > 1 else ''
        )

        CustomerProfile.objects.create(
            user=user,
            phone=phone
        )

        return user
