from django.urls import path
from .views import bathroom_reviews, create_review, partner_reviews

urlpatterns = [
    path("bathroom/<uuid:bathroom_pk>/", bathroom_reviews, name="bathroom-reviews"),
    path("bathroom/<uuid:bathroom_pk>/create/", create_review, name="create-review"),
    path("mine/", partner_reviews, name="partner-reviews"),
]
