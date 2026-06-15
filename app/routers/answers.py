from fastapi import APIRouter, HTTPException, Depends
from app.database import get_db
from app.core.security import get_current_user
from app.models.answer import AnswerCreate
from app.services.point_service import (
    award_answer_points, deduct_answer_points,
    check_and_award_upvote_bonus, revoke_upvote_bonus
)
from bson import ObjectId
from datetime import datetime

router = APIRouter(prefix="/api/answers", tags=["answers"])


def serialize_a(a):
    return {
        "id": str(a["_id"]),
        "body": a["body"],
        "question_id": a["question_id"],
        "author_id": a["author_id"],
        "author_username": a["author_username"],
        "upvotes": a.get("upvotes", 0),
        "downvotes": a.get("downvotes", 0),
        "bonus_awarded": a.get("bonus_awarded", False),
        "voters_up": a.get("voters_up", []),
        "voters_down": a.get("voters_down", []),
        "created_at": a.get("created_at", ""),
    }


@router.get("/{question_id}")
async def list_answers(question_id: str):
    db = get_db()
    cursor = db["answers"].find({"question_id": question_id}).sort("created_at", 1)
    result = []
    async for a in cursor:
        result.append(serialize_a(a))
    return result


@router.post("/{question_id}")
async def post_answer(question_id: str, data: AnswerCreate, current_user=Depends(get_current_user)):
    db = get_db()
    q = await db["questions"].find_one({"_id": ObjectId(question_id)})
    if not q:
        raise HTTPException(status_code=404, detail="Question not found")

    answer = {
        "body": data.body,
        "question_id": question_id,
        "author_id": str(current_user["_id"]),
        "author_username": current_user["username"],
        "upvotes": 0,
        "downvotes": 0,
        "bonus_awarded": False,
        "created_at": datetime.utcnow().isoformat(),
    }
    result = await db["answers"].insert_one(answer)
    await db["questions"].update_one(
        {"_id": ObjectId(question_id)},
        {"$inc": {"answer_count": 1}}
    )
    # Award 5 points for answering
    await award_answer_points(str(current_user["_id"]))

    answer["id"] = str(result.inserted_id)
    return serialize_a(answer)


@router.delete("/{answer_id}")
async def delete_answer(answer_id: str, current_user=Depends(get_current_user)):
    db = get_db()
    answer = await db["answers"].find_one({"_id": ObjectId(answer_id)})
    if not answer:
        raise HTTPException(status_code=404, detail="Answer not found")
    if answer["author_id"] != str(current_user["_id"]):
        raise HTTPException(status_code=403, detail="Not authorized")

    # Revoke bonus first if it was awarded, then deduct answer points
    if answer.get("bonus_awarded"):
        await revoke_upvote_bonus(answer_id, answer["author_id"])
    await deduct_answer_points(answer["author_id"])

    await db["answers"].delete_one({"_id": ObjectId(answer_id)})
    await db["questions"].update_one(
        {"_id": ObjectId(answer["question_id"])},
        {"$inc": {"answer_count": -1}}
    )
    return {"detail": "Deleted"}


@router.post("/{answer_id}/vote")
async def vote_answer(answer_id: str, vote_type: str, current_user=Depends(get_current_user)):
    """vote_type: 'up' or 'down'"""
    if vote_type not in ("up", "down"):
        raise HTTPException(status_code=400, detail="vote_type must be 'up' or 'down'")

    db = get_db()
    answer = await db["answers"].find_one({"_id": ObjectId(answer_id)})
    if not answer:
        raise HTTPException(status_code=404, detail="Answer not found")

    user_id = str(current_user["_id"])
    voters_up = answer.get("voters_up", [])
    voters_down = answer.get("voters_down", [])

    if vote_type == "up":
        if user_id in voters_up:
            raise HTTPException(status_code=400, detail="Already upvoted")
        update = {"$inc": {"upvotes": 1}, "$addToSet": {"voters_up": user_id}}
        if user_id in voters_down:
            update["$inc"]["downvotes"] = -1
            update["$pull"] = {"voters_down": user_id}
        await db["answers"].update_one({"_id": ObjectId(answer_id)}, update)
        await check_and_award_upvote_bonus(answer_id, answer["author_id"])
    else:
        if user_id in voters_down:
            raise HTTPException(status_code=400, detail="Already downvoted")
        update = {"$inc": {"downvotes": 1}, "$addToSet": {"voters_down": user_id}}
        if user_id in voters_up:
            update["$inc"]["upvotes"] = -1
            update["$pull"] = {"voters_up": user_id}
        await db["answers"].update_one({"_id": ObjectId(answer_id)}, update)
        # Deduct 1 point from author for downvote
        await db["users"].update_one(
            {"_id": ObjectId(answer["author_id"])},
            {"$inc": {"points": -1}}
        )
        await revoke_upvote_bonus(answer_id, answer["author_id"])

    updated = await db["answers"].find_one({"_id": ObjectId(answer_id)})
    return serialize_a(updated)
