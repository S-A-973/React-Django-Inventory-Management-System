from django.contrib import admin
from django.utils.html import format_html
from django.utils.safestring import mark_safe
from myapp.models import Product, Sale, SaleItem


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = (
        'id',
        'image_url',
        'title',
        'sku',
        'category',
        'price',
        'quantity',
        'stock_status',
        'updated_at',
    )
    list_display_links = ('id', 'title')
    list_filter = ('category', 'created_at', 'updated_at')
    search_fields = ('title', 'sku', 'category', 'description')
    list_editable = ('price', 'quantity')
    ordering = ('-updated_at',)
    readonly_fields = ('created_at', 'updated_at', 'image_url')

    @admin.display(description='Image URL')
    def image_url(self, obj):
        return obj.image.url if obj.image else 'No image'

    @admin.display(description='Stock Status')
    def stock_status(self, obj):
        if obj.quantity == 0:
            return mark_safe('<span style="color: red; font-weight: bold;">Out of Stock</span>')
        if obj.quantity <= 5:
            return format_html('<span style="color: orange; font-weight: bold;">Low Stock ({})</span>', obj.quantity)
        return mark_safe('<span style="color: green;">In Stock</span>')


@admin.register(Sale)
class SaleAdmin(admin.ModelAdmin):
    list_display = ('id', 'cashier', 'total_amount', 'created_at')
    list_filter = ('created_at', 'cashier')


@admin.register(SaleItem)
class SaleItemAdmin(admin.ModelAdmin):
    list_display = ('id', 'sale', 'product', 'quantity', 'price_at_sale')
