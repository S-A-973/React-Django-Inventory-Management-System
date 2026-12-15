from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.authtoken.models import Token
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from django.shortcuts import get_object_or_404
from django.db import transaction
from django.contrib.auth import authenticate
from myapp.models import Product, Sale, SaleItem
from myapp.serializers import ProductSerializer, RegisterSerializer


# HANDLING PRODUCT ACTIONS

class ProductListAPIView(APIView):
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get(self, request):
        products = Product.objects.all()
        serializer = ProductSerializer(products, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = ProductSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ProductDetailAPIView(APIView):
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get(self, request, pk):
        product = get_object_or_404(Product, id=pk)
        serializer = ProductSerializer(product)
        return Response(serializer.data)

    def put(self, request, pk):
        product = get_object_or_404(Product, id=pk)
        serializer = ProductSerializer(instance=product, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk):
        product = get_object_or_404(Product, id=pk)
        product.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class CheckoutAPIView(APIView):
    def post(self, request):
        cart_items = request.data.get('items', [])

        if not cart_items:
            return Response({"error": "Cart is empty."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            with transaction.atomic():
                total = 0
                sale = Sale.objects.create(
                    cashier=request.user if request.user.is_authenticated else None,
                    total_amount=0
                )

                for item in cart_items:
                    product = Product.objects.select_for_update().get(id=item['id'])
                    qty = int(item['quantity'])

                    if product.quantity < qty:
                        raise ValueError(f"Insufficient stock for {product.title} (Available: {product.quantity})")

                    # Deduct stock & save
                    product.quantity -= qty
                    product.save()

                    # Record line item
                    SaleItem.objects.create(
                        sale=sale,
                        product=product,
                        quantity=qty,
                        price_at_sale=product.price
                    )
                    total += product.price * qty

                sale.total_amount = total
                sale.save()

                return Response({
                    "message": "Checkout successful!",
                    "sale_id": sale.id,
                    "total_amount": total
                }, status=status.HTTP_201_CREATED)

        except Product.DoesNotExist:
            return Response({"error": "One of the products was not found."}, status=status.HTTP_404_NOT_FOUND)
        except ValueError as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)




class CheckoutAPIView(APIView):
    def post(self, request):
        cart_items = request.data.get('items', [])  

        if not cart_items:
            return Response({"error": "Cart is empty."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            with transaction.atomic():
                total = 0
                sale = Sale.objects.create(
                    cashier=request.user if request.user.is_authenticated else None,
                    total_amount=0
                )

                for item in cart_items:
                    product = Product.objects.select_for_update().get(id=item['id'])
                    qty = int(item['quantity'])

                    if product.quantity < qty:
                        raise ValueError(f"Insufficient stock for {product.title} (Available: {product.quantity})")

                    # Deduct stock & save
                    product.quantity -= qty
                    product.save()

                    # Record line item
                    SaleItem.objects.create(
                        sale=sale,
                        product=product,
                        quantity=qty,
                        price_at_sale=product.price
                    )
                    total += product.price * qty

                sale.total_amount = total
                sale.save()

                return Response({
                    "message": "Checkout successful!",
                    "sale_id": sale.id,
                    "total_amount": total
                }, status=status.HTTP_201_CREATED)

        except Product.DoesNotExist:
            return Response({"error": "One of the products was not found."}, status=status.HTTP_404_NOT_FOUND)
        except ValueError as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)



# HANDLING USER VERIFICATION AND ONBOARDING

class SignupAPIView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            token, _ = Token.objects.get_or_create(user=user)
            return Response({
                'message': 'Account created successfully!',
                'token': token.key,
                'username': user.username
            }, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class LoginAPIView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        username = request.data.get('username')
        password = request.data.get('password')

        user = authenticate(username=username, password=password)
        if user is not None:
            token, _ = Token.objects.get_or_create(user=user)
            return Response({
                'message': 'Login successful!',
                'token': token.key,
                'username': user.username
            }, status=status.HTTP_200_OK)
        
        return Response(
            {'error': 'Invalid username or password.'},
            status=status.HTTP_401_UNAUTHORIZED
        )

class LogoutAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        request.user.auth_token.delete()
        return Response({'message': 'Logged out successfully.'}, status=status.HTTP_200_OK)


#HANDLING POS AND CHECKOUT
