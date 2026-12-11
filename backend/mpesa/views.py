
import json
import requests

from django.conf import settings
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_POST

from rest_framework.decorators import api_view
from rest_framework.response import Response

from store.models import Order
from .utils import get_access_token, generate_password, format_phone_number


@api_view(["POST"])
def initiate_stk_push(request):
    order = None

    try:
        # Get and validate phone number
        phone_input = (
            request.data.get("phone_number")
            or request.data.get("phone")
        )

        if not phone_input:
            return Response(
                {"error": "Please enter your M-Pesa phone number."},
                status=400
            )

        phone = format_phone_number(phone_input)

        # Get and validate amount
        try:
            amount = int(float(request.data.get("amount", 0)))
        except (ValueError, TypeError):
            return Response(
                {"error": "Invalid payment amount."},
                status=400
            )

        if amount < 1:
            return Response(
                {"error": "Invalid amount."},
                status=400
            )

        # Create order
        order = Order.objects.create(
            phone_number=phone,
            total_amount=amount
        )

        # Get Safaricom access token
        access_token = get_access_token()
        password, timestamp = generate_password()

        base_url = (
            "https://api.safaricom.co.ke"
            if settings.MPESA_ENV == "production"
            else "https://sandbox.safaricom.co.ke"
        )

        # STK Push payload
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
            "AccountReference": "SUE COLLECTION",
            "TransactionDesc": "Payment for order"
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
            order.save()

            return Response({
                "message": "STK Push sent. Enter your M-Pesa PIN.",
                "order_id": order.id,
                "checkout_request_id": order.checkout_request_id
            })

        order.status = "FAILED"
        order.save()

        return Response({"error": res_data}, status=400)

    except ValueError as error:
        if order:
            order.status = "FAILED"
            order.save()
        return Response({"error": str(error)}, status=400)

    except requests.RequestException as error:
        if order:
            order.status = "FAILED"
            order.save()
        return Response({
            "error": f"Safaricom connection error: {error}"
        }, status=502)

    except Exception as error:
        if order:
            order.status = "FAILED"
            order.save()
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

            receipt = next(
                (
                    item.get("Value")
                    for item in items
                    if item.get("Name") == "MpesaReceiptNumber"
                ),
                None
            )

            if receipt:
                order.status = "PAID"
                order.mpesa_receipt_number = receipt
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

    except (json.JSONDecodeError, KeyError, TypeError):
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
            "status": order.status,
            "receipt": order.mpesa_receipt_number
        })

    except Order.DoesNotExist:
        return Response(
            {"error": "Order not found"},
            status=404
        )
