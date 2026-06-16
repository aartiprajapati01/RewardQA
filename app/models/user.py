from pydantic import BaseModel, EmailStr
from typing import Optional

class UserRegister(BaseModel):
    username: str
    email: EmailStr
    password: str
    mobile_number: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserOut(BaseModel):
    id: str
    username: str
    email: str
    points: int = 0
    mobile_number: Optional[str] = None
    preferred_language: str = "en"

class PointTransfer(BaseModel):
    to_username: str
    amount: int
