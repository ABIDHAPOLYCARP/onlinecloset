
import json
from decimal import Decimal, InvalidOperation, ROUND_HALF_UP

import requests

from django.conf import settings
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_POST
from django.db import transaction

from rest_framework.decorators import api_view
from rest_framework.response import Response

from store.models import Order, OrderItem, Product
from .utils import get_access_token, generate_password, format_phone_number


@api_view(["POST"])
def initiate_stk_push(request):
    order = None

    try:
        # Customer details
        customer_name = request.data.get("customer_name", "").strip()
        email = request.data.get("email", "").strip()
        phone_input = (
            request.data.get("phone_number")
            or request.data.get("phone")
        )

        delivery_city = request.data.get("delivery_city", "").strip()
        delivery_address = request.data.get("delivery_address", "").strip()

        if not customer_name or not email or not phone_input:
            return Response(
                {"error": "Customer name, email and phone number are required."},
                status=400
            )

        if not delivery_city or not delivery_address:
            return Response(
                {"error": "Delivery city and address are required."},
                status=400
            )

        phone = format_phone_number(phone_input)

        # Validate cart items
        items = request.data.get("items", [])

        if not isinstance(items, list) or not items:
            return Response(
                {"error": "Your order must contain at least one product."},
                status=400
            )

        prepared_items = []
        total = Decimal("0.00")

        # Calculate prices from Django database
        for item in items:
            product_id = item.get("product_id") or item.get("id")

            try:
                quantity = int(item.get("quantity", 0))
            except (ValueError, TypeError):
                return Response(
                    {"error": "Invalid product quantity."},
                    status=400
                )

            if not product_id or quantity < 1:
                return Response(
                    {"error": "Invalid product or quantity."},
                    status=400
                )

            try:
                product = Product.objects.get(id=product_id)
            except Product.DoesNotExist:
                return Response(
                    {"error": f"Product ID {product_id} was not found."},
                    status=400
                )

            if product.stock < quantity:
                return Response(
                    {"error": f"Not enough stock for {product.name}."},
                    status=400
                )

            subtotal = product.price * quantity
            total += subtotal

            prepared_items.append({
                "product": product,
                "name": product.name,
                "quantity": quantity,
                "price": product.price
            })

        # Safaricom STK Push accepts whole KSh amounts
        amount = int(
            total.quantize(Decimal("1"), rounding=ROUND_HALF_UP)
        )

        if amount < 1:
            return Response(
                {"error": "Invalid order amount."},
                status=400
            )

        # Save order and its products
        with transaction.atomic():
            order = Order.objects.create(
                customer_name=customer_name,
                email=email,
                phone_number=phone,
                delivery_city=delivery_city,
                delivery_address=delivery_address,
                total_amount=amount,
                status="PENDING"
            )

            for item in prepared_items:
                OrderItem.objects.create(
                    order=order,
                    product=item["product"],
                    product_name=item["name"],
                    quantity=item["quantity"],
                    unit_price=item["price"]
                )

        # Get Safaricom access token
        access_token = get_access_token()
        password, timestamp = generate_password()

        base_url = (
            "https://api.safaricom.co.ke"
            if settings.MPESA_ENV == "production"
            else "https://sandbox.safaricom.co.ke"
        )

        payload = {
            "BusinessShortCode": settings.MPESA_SHORTCODE,
            "Password": password,
            "Timestamp": timestamp,
            "TransactionType": "CustomerPayBillOnline",
            "Amount": amount,
            "PartyA": phone,
            "PartyB": settings.MPESA_SHORTCODE,
            "PhoneNumber": phone,
            "CallBackURL": settings.MPESA_CALLBACK_URL,
            "AccountReference": f"SUE-{order.id}",
            "TransactionDesc": f"SUE COLLECTION Order {order.id}"
        }

        response = requests.post(
            f"{base_url}/mpesa/stkpush/v1/processrequest",
            json=payload,
            headers={
                "Authorization": f"Bearer {access_token}",
                "Content-Type": "application/json"
            },
            timeout=30
        )

        res_data = response.json()

        if response.ok and res_data.get("ResponseCode") == "0":
            order.checkout_request_id = res_data.get(
                "CheckoutRequestID"
            )
            order.save(update_fields=["checkout_request_id"])

            return Response({
                "message": "STK Push sent. Enter your M-Pesa PIN.",
                "order_id": order.id,
                "amount": amount,
                "status": order.status,
                "checkout_request_id": order.checkout_request_id
            })

        order.status = "FAILED"
        order.save(update_fields=["status"])

        return Response(
            {"error": res_data},
            status=400
        )

    except (ValueError, InvalidOperation) as error:
        if order:
            order.status = "FAILED"
            order.save(update_fields=["status"])

        return Response({"error": str(error)}, status=400)

    except requests.RequestException as error:
        if order:
            order.status = "FAILED"
            order.save(update_fields=["status"])

        return Response(
            {"error": f"Safaricom connection error: {error}"},
            status=502
        )

    except Exception as error:
        if order:
            order.status = "FAILED"
            order.save(update_fields=["status"])

        return Response({"error": str(error)}, status=500)


@csrf_exempt
@require_POST
def mpesa_callback(request):
    try:
        data = json.loads(request.body)

        stk_callback = data.get("Body", {}).get(
            "stkCallback", {}
        )

        checkout_id = stk_callback.get("CheckoutRequestID")
        result_code = stk_callback.get("ResultCode")

        if not checkout_id:
            return JsonResponse(
                {"error": "Missing checkout ID"},
                status=400
            )

        order = Order.objects.get(
            checkout_request_id=checkout_id
        )

        if result_code == 0:
            items = stk_callback.get(
                "CallbackMetadata", {}
            ).get("Item", [])

            metadata = {
                item.get("Name"): item.get("Value")
                for item in items
            }

            receipt = metadata.get("MpesaReceiptNumber")
            paid_amount = metadata.get("Amount")

            if receipt and paid_amount is not None:
                order.amount_paid = Decimal(str(paid_amount))
                order.mpesa_receipt_number = str(receipt)

                if order.amount_paid == order.total_amount:
                    order.status = "PAID"
                else:
                    order.status = "FAILED"
            else:
                order.status = "FAILED"

        else:
            order.status = "FAILED"

        order.save()

        return JsonResponse({
            "ResultCode": 0,
            "ResultDesc": "Accepted"
        })

    except Order.DoesNotExist:
        return JsonResponse(
            {"error": "Order not found"},
            status=404
        )

    except (json.JSONDecodeError, KeyError, TypeError, InvalidOperation):
        return JsonResponse(
            {"error": "Invalid callback data"},
            status=400
        )

    except Exception:
        return JsonResponse(
            {"error": "Callback processing failed"},
            status=500
        )


@api_view(["GET"])
def check_order_status(request, order_id):
    try:
        order = Order.objects.get(id=order_id)

        return Response({
            "order_id": order.id,
            "customer_name": order.customer_name,
            "email": order.email,
            "phone_number": order.phone_number,
            "total_amount": str(order.total_amount),
            "amount_paid": str(order.amount_paid),
            "status": order.status,
            "receipt": order.mpesa_receipt_number,
            "items": [
                {
                    "product": item.product_name,
                    "quantity": item.quantity,
                    "unit_price": str(item.unit_price),
                    "subtotal": str(item.subtotal)
                }
                for item in order.items.all()
            ]
        })

    except Order.DoesNotExist:
        return Response(
            {"error": "Order not found"},
            status=404
        )
