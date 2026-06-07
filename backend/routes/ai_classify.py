"""
AI Classification API Routes
Exposes return classification endpoints.
"""
import logging
from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional, List
from services.ai_service import classify_return

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/ai", tags=["ai"])


class ClassifyRequest(BaseModel):
    grade: str = 'C'
    condition: str = 'Gebraucht'
    reason: str = ''
    notes: Optional[str] = ''
    photo_urls: Optional[List[str]] = None


class BatchClassifyRequest(BaseModel):
    items: List[ClassifyRequest]


@router.post("/classify")
async def classify_single(req: ClassifyRequest):
    """Classify a single return."""
    result = classify_return(
        grade=req.grade,
        condition=req.condition,
        reason=req.reason,
        notes=req.notes,
        photo_urls=req.photo_urls,
    )
    return result


@router.post("/classify/batch")
async def classify_batch(req: BatchClassifyRequest):
    """Classify multiple returns at once."""
    results = []
    for item in req.items:
        result = classify_return(
            grade=item.grade,
            condition=item.condition,
            reason=item.reason,
            notes=item.notes,
            photo_urls=item.photo_urls,
        )
        results.append(result)
    return {"results": results, "count": len(results)}
