from django.urls import path
from .views import wallet_detail, transaction_history, recharge_wallet, admin_all_transactions

urlpatterns = [
    path("wallet/", wallet_detail, name="wallet"),
    path("transactions/", transaction_history, name="transactions"),
    path("recharge/", recharge_wallet, name="recharge"),
    path("admin/transactions/", admin_all_transactions, name="admin-transactions"),
]
