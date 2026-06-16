import secrets
import smtplib
from datetime import datetime, timedelta
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from app.config import settings


def generate_otp() -> str:
    return str(secrets.randbelow(1000000)).zfill(6)


async def send_email_otp(email: str, otp_code: str, language: str) -> None:
    if not settings.GMAIL_USER or not settings.GMAIL_APP_PASSWORD:
        print(f"[OTP EMAIL] To: {email} | Code: {otp_code} | Lang: {language}")
        return

    msg = MIMEMultipart("alternative")
    msg["Subject"] = "RewardQA Language Verification OTP"
    msg["From"] = settings.GMAIL_USER
    msg["To"] = email

    body = (
        f"Your OTP to switch language to {language} is: {otp_code}\n\n"
        f"This code expires in 5 minutes. Do not share it with anyone."
    )
    msg.attach(MIMEText(body, "plain"))

    with smtplib.SMTP_SSL("smtp.gmail.com", 465) as server:
        server.login(settings.GMAIL_USER, settings.GMAIL_APP_PASSWORD)
        server.sendmail(settings.GMAIL_USER, email, msg.as_string())


async def send_mobile_otp(mobile: str, otp_code: str, language: str) -> None:
    print(f"[OTP MOBILE] To: {mobile} | Code: {otp_code} | Lang: {language}")
    # Production: replace with Twilio or any SMS provider
    # from twilio.rest import Client
    # client = Client(settings.TWILIO_SID, settings.TWILIO_TOKEN)
    # client.messages.create(body=f"Your RewardQA OTP: {otp_code}", from_=settings.TWILIO_FROM, to=mobile)


async def store_otp(db, user_id: str, otp_code: str, target_language: str,
                    channel: str, destination: str) -> None:
    await db["otps"].delete_many({"user_id": user_id})
    await db["otps"].insert_one({
        "user_id": user_id,
        "otp_code": otp_code,
        "target_language": target_language,
        "channel": channel,
        "destination": destination,
        "created_at": datetime.utcnow(),
        "expires_at": datetime.utcnow() + timedelta(minutes=5),
    })


async def verify_otp_code(db, user_id: str, otp_code: str, target_language: str) -> bool:
    record = await db["otps"].find_one({
        "user_id": user_id,
        "otp_code": otp_code,
        "target_language": target_language,
        "expires_at": {"$gt": datetime.utcnow()},
    })
    if not record:
        return False
    await db["otps"].delete_one({"_id": record["_id"]})
    return True
