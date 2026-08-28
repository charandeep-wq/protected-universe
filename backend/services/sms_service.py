import logging
import os
from datetime import datetime

logger = logging.getLogger("nutrimap.sms")

# Optional Twilio/Fast2SMS configuration
TWILIO_ACCOUNT_SID = os.getenv("TWILIO_ACCOUNT_SID", "")
TWILIO_AUTH_TOKEN = os.getenv("TWILIO_AUTH_TOKEN", "")
TWILIO_PHONE_NUMBER = os.getenv("TWILIO_PHONE_NUMBER", "")

def send_nutrition_reminder_sms(phone_number: str, child_name: str, appointment_date: str, center_name: str = "PHC Health Center"):
    """
    Dispatches automated SMS reminder to parent for supplemental nutrition & clinical checkup.
    """
    message_body = (
        f"NutriMap Alert: Dear Parent, reminder for {child_name}'s nutrition checkup & "
        f"supplement pickup on {appointment_date} at {center_name}. Please do not miss it!"
    )
    
    return dispatch_sms(phone_number, message_body)

def send_severe_malnutrition_alert_sms(phone_number: str, child_name: str, muac_val: float, ward_name: str):
    """
    Dispatches urgent SMS alert to ASHA supervisor when severe malnutrition (SAM) is registered.
    """
    message_body = (
        f"URGENT NutriMap Alert: SAM Case Registered in {ward_name}. "
        f"Child: {child_name}, MUAC: {muac_val}cm. Immediate therapeutic food intervention required."
    )
    
    return dispatch_sms(phone_number, message_body)

def dispatch_sms(to_number: str, message: str) -> dict:
    """
    Dispatches SMS using configured gateway or returns mock dispatch payload for demonstration.
    """
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    logger.info(f"[SMS DISPATCH] To: {to_number} | Time: {timestamp} | Message: {message}")

    # If Twilio credentials are created, send via Twilio API
    if TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN:
        try:
            from twilio.rest import Client
            client = Client(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN)
            response = client.messages.create(
                body=message,
                from_=TWILIO_PHONE_NUMBER,
                to=to_number
            )
            return {
                "status": "sent",
                "gateway": "twilio",
                "sid": response.sid,
                "timestamp": timestamp,
                "recipient": to_number
            }
        except Exception as e:
            logger.error(f"Twilio SMS Error: {e}")

    # Fallback to simulated instant gateway dispatch
    return {
        "status": "delivered_mock",
        "gateway": "NutriMap Gateway",
        "timestamp": timestamp,
        "recipient": to_number,
        "message_preview": message
    }
