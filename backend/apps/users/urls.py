from django.urls import path
from .views import MeView, admin_users_list, suspend_user, unsuspend_user, bathroom_history

urlpatterns = [
    path("me/", MeView.as_view(), name="user-me"),
    path("history/", bathroom_history, name="user-history"),
    path("list/", admin_users_list, name="admin-users-list"),
    path("<uuid:pk>/suspend/", suspend_user, name="suspend-user"),
    path("<uuid:pk>/unsuspend/", unsuspend_user, name="unsuspend-user"),
]
