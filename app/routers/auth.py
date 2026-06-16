from fastapi import APIRouter, HTTPException
from app.database import get_db
from app.models.user import UserRegister, UserLogin
from app.core.security import hash_password, verify_password, create_access_token

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/register")
async def register(data: UserRegister):
    db = get_db()
    if await db["users"].find_one({"email": data.email}):
        raise HTTPException(status_code=400, detail="Email already registered")
    if await db["users"].find_one({"username": data.username}):
        raise HTTPException(status_code=400, detail="Username already taken")

    user = {
        "username": data.username,
        "email": data.email,
        "password": hash_password(data.password),
        "points": 0,
        "mobile_number": data.mobile_number,
        "preferred_language": "en",
    }
    result = await db["users"].insert_one(user)
    token = create_access_token({"sub": str(result.inserted_id)})
    return {"access_token": token, "token_type": "bearer", "username": data.username, "preferred_language": "en"}


@router.post("/login")
async def login(data: UserLogin):
    db = get_db()
    user = await db["users"].find_one({"email": data.email})
    if not user or not verify_password(data.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    token = create_access_token({"sub": str(user["_id"])})
    return {"access_token": token, "token_type": "bearer", "username": user["username"]}
