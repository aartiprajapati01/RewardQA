from fastapi import APIRouter, HTTPException, Depends
from app.database import get_db
from app.core.security import get_current_user
from app.models.user import PointTransfer
from app.services.point_service import transfer_points
from bson import ObjectId

router = APIRouter(prefix="/api/users", tags=["users"])


def serialize_user(u):
    mobile = u.get("mobile_number", "")
    if mobile and len(mobile) > 5:
        masked = mobile[:3] + "*" * (len(mobile) - 5) + mobile[-2:]
    else:
        masked = mobile
    return {
        "id": str(u["_id"]),
        "username": u["username"],
        "email": u.get("email", ""),
        "points": u.get("points", 0),
        "mobile_number": masked,
        "preferred_language": u.get("preferred_language", "en"),
    }


@router.get("/me")
async def get_me(current_user=Depends(get_current_user)):
    return serialize_user(current_user)


@router.get("/search")
async def search_users(q: str, current_user=Depends(get_current_user)):
    db = get_db()
    cursor = db["users"].find(
        {"username": {"$regex": q, "$options": "i"}},
        {"password": 0}
    ).limit(10)
    users = []
    async for u in cursor:
        users.append({"id": str(u["_id"]), "username": u["username"], "points": u.get("points", 0)})
    return users


@router.get("/{username}")
async def get_profile(username: str):
    db = get_db()
    user = await db["users"].find_one({"username": username}, {"password": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return serialize_user(user)


@router.post("/transfer")
async def transfer(data: PointTransfer, current_user=Depends(get_current_user)):
    result = await transfer_points(str(current_user["_id"]), data.to_username, data.amount)
    if "error" in result:
        raise HTTPException(status_code=400, detail=result["error"])
    return result
