from django.db import models
from django.contrib.auth.models import User


# Create your models here.
class Product (models.Model):
    sku = models.CharField(max_length = 50)
    title = models.CharField(max_length = 100)
    category = models.CharField(max_length = 50)
    image = models.ImageField(upload_to='products_images/', blank=True, null=True)
    description = models.TextField(max_length=200)
    price = models.IntegerField()
    quantity = models.IntegerField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)


    class Meta ():
        db_table = 'products'
        ordering = ['-created_at']

    def __str__(self):
        return self.title


class Sale(models.Model):
    cashier = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    total_amount = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Sale #{self.pk} - Ksh {self.total_amount}"

class SaleItem(models.Model):
    sale = models.ForeignKey(Sale, related_name='items', on_delete=models.CASCADE)
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    quantity = models.PositiveIntegerField()
    price_at_sale = models.IntegerField()
