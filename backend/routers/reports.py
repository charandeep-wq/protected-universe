from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from services.sms_service import send_nutrition_reminder_sms, send_severe_malnutrition_alert_sms

router = APIRouter(prefix="/api/sms", tags=["Notifications"])


class SMSDispatchSchema(BaseModel):
    phone_number: str = Field(..., min_length=5)
    child_name: str = Field(..., min_length=1)
    appointment_date: str = Field(default="Tomorrow at 10:00 AM")
    center_name: str = Field(default="PHC Health Center")


@router.post("/send-reminder")
def dispatch_sms_reminder(payload: SMSDispatchSchema):
    """Dispatch automated SMS notification to parent for nutrition follow-up."""
    try:
        res = send_nutrition_reminder_sms(
            phone_number=payload.phone_number,
            child_name=payload.child_name,
            appointment_date=payload.appointment_date,
            center_name=payload.center_name
        )
        return {"success": True, "message": "SMS dispatch initiated successfully.", "details": res}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to send SMS reminder: {str(e)}")
