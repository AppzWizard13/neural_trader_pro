from django.urls import path
from .views import LogoutAPIView, PhoneLoginAPIView, UserCreateAPIView
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

urlpatterns = [
    path('signup/', UserCreateAPIView.as_view(), name='user-signup'),
    path('login/', PhoneLoginAPIView.as_view(), name='login'),

    path('token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),  # optional if using username login
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),  # refresh access token

    path('logout/', LogoutAPIView.as_view(), name='logout'),
]
