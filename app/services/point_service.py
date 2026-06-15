from app.database import get_db
from bson import ObjectId

POINTS_FOR_ANSWER = 5
POINTS_BONUS_UPVOTES = 5
UPVOTE_THRESHOLD = 5


async def award_answer_points(user_id: str):
    db = get_db()
    await db["users"].update_one(
        {"_id": ObjectId(user_id)},
        {"$inc": {"points": POINTS_FOR_ANSWER}}
    )


async def deduct_answer_points(user_id: str):
    db = get_db()
    await db["users"].update_one(
        {"_id": ObjectId(user_id)},
        {"$inc": {"points": -POINTS_FOR_ANSWER}}
    )


async def check_and_award_upvote_bonus(answer_id: str, author_id: str):
    """Award bonus points when answer reaches 5 upvotes (only once)."""
    db = get_db()
    answer = await db["answers"].find_one({"_id": ObjectId(answer_id)})
    if not answer:
        return
    if answer.get("upvotes", 0) == UPVOTE_THRESHOLD and not answer.get("bonus_awarded"):
        await db["answers"].update_one(
            {"_id": ObjectId(answer_id)},
            {"$set": {"bonus_awarded": True}}
        )
        await db["users"].update_one(
            {"_id": ObjectId(author_id)},
            {"$inc": {"points": POINTS_BONUS_UPVOTES}}
        )


async def revoke_upvote_bonus(answer_id: str, author_id: str):
    """Revoke bonus if upvotes drop below threshold after being awarded."""
    db = get_db()
    answer = await db["answers"].find_one({"_id": ObjectId(answer_id)})
    if not answer:
        return
    if answer.get("upvotes", 0) < UPVOTE_THRESHOLD and answer.get("bonus_awarded"):
        await db["answers"].update_one(
            {"_id": ObjectId(answer_id)},
            {"$set": {"bonus_awarded": False}}
        )
        await db["users"].update_one(
            {"_id": ObjectId(author_id)},
            {"$inc": {"points": -POINTS_BONUS_UPVOTES}}
        )


async def transfer_points(from_user_id: str, to_username: str, amount: int) -> dict:
    db = get_db()
    sender = await db["users"].find_one({"_id": ObjectId(from_user_id)})
    if not sender:
        return {"error": "Sender not found"}

    if sender.get("points", 0) <= 10:
        return {"error": "You need more than 10 points to transfer"}

    if amount <= 0:
        return {"error": "Transfer amount must be positive"}

    if sender.get("points", 0) - amount < 10:
        return {"error": "Insufficient points (you must keep at least 10 points)"}

    recipient = await db["users"].find_one({"username": to_username})
    if not recipient:
        return {"error": "Recipient user not found"}

    if str(recipient["_id"]) == from_user_id:
        return {"error": "Cannot transfer points to yourself"}

    await db["users"].update_one(
        {"_id": ObjectId(from_user_id)},
        {"$inc": {"points": -amount}}
    )
    await db["users"].update_one(
        {"_id": recipient["_id"]},
        {"$inc": {"points": amount}}
    )

    await db["point_transactions"].insert_one({
        "from_user_id": from_user_id,
        "to_user_id": str(recipient["_id"]),
        "amount": amount,
        "type": "transfer"
    })

    return {"success": True, "transferred": amount, "to": to_username}
