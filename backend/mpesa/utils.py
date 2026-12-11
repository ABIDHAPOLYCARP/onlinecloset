
import base64
from datetime import datetime
import requests
from requests.auth import HTTPBasicAuth
from django.conf import settings


def get_access_token():
    consumer_key = getattr(settings, "MPESA_CONSUMER_KEY", None)
    consumer_secret = getattr(settings, "MPESA_CONSUMER_SECRET", None)

    if not consumer_key or not consumer_secret:
        raise ValueError(
            "M-Pesa Consumer Key or Consumer Secret is missing in settings.py"
        )

    consumer_key = consumer_key.strip()
    consumer_secret = consumer_secret.strip()

    url = "https://sandbox.safaricom.co.ke/oauth/v1/generate"

    try:
        response = requests.get(
            url,
            params={"grant_type": "client_credentials"},
            auth=HTTPBasicAuth(consumer_key, consumer_secret),
            timeout=30
        )

        if response.status_code != 200:
            print("Safaricom error:", response.status_code)
            print("Response:", response.text)
            response.raise_for_status()

        return response.json()["access_token"]

    except requests.exceptions.RequestException as e:
        print("Safaricom connection error:", e)
        raise


def generate_password():
    timestamp = datetime.now().strftime("%Y%m%d%H%M%S")
    data_to_encode = (
        f"{settings.MPESA_SHORTCODE}"
        f"{settings.MPESA_PASSKEY}"
        f"{timestamp}"
    )
    encoded_string = base64.b64encode(
        data_to_encode.encode()
    ).decode("utf-8")

    return encoded_string, timestamp


def format_phone_number(phone):
    if phone is None or not str(phone).strip():
        raise ValueError("M-Pesa phone number is required.")

    phone = str(phone).strip().replace(" ", "").replace("-", "")

    if phone.startswith("+"):
        phone = phone[1:]

    if phone.startswith("0"):
        phone = "254" + phone[1:]
    elif phone.startswith("7") or phone.startswith("1"):
        phone = "254" + phone

    if len(phone) != 12 or not phone.isdigit():
        raise ValueError("Enter a valid Kenyan phone number.")

    return phone
