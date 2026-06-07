"""Returns routes - ReRoute Returns Module CRUD

Endpoints for creating, listing, updating, and managing return requests.
Uses Supabase (PostgreSQL) for returns data.
"""
from fastapi import APIRouter, Depends, HTTPException, Query
from typing import Optional
from datetime import datetime, timezone
import uuid
import httpx

from config import SUPABASE_URL, SUPABASE_SERVICE_KEY
from auth import verify_user, verify_admin
from helpers import validate_uuid
from models.returns import (
    ReturnRequestCreate, ReturnRequestUpdate, ReturnResponse,
    ReturnStatus
)
from services.return_service import (
    generate_return_number, validate_transition,
    get_allowed_transitions, build_timeline_entry
)

router = APIRouter(tags=["returns"])

# Supabase REST helper
async def supabase_request(method: str, path: str, data: dict = None, params: dict = None):
    """Make authenticated request to Supabase REST API"""
    headers = {
        "apikey": SUPABASE_SERVICE_KEY,
        "Authorization": f"Bearer {SUPABASE_SERVICE_KEY}",
        "Content-Type": "application/json",
        "Prefer": "return=representation"
    }
    url = f"{SUPABASE_URL}/rest/v1/{path}"
    async with httpx.AsyncClient() as client:
        response = await client.request(
            method, url, headers=headers, json=data, params=params, timeout=15.0
        )
        if response.status_code >= 400:
            raise HTTPException(
                status_code=response.status_code,
                detail=f"Database error: {response.text}"
            )
        if response.status_code == 204:
            return None
        return response.json()


# ─── USER ENDPOINTS ───────────────────────────────────────────

@router.post("/returns", status_code=201)
async def create_return(data: ReturnRequestCreate, user=Depends(verify_user)):
    """Create a new return request"""
    return_id = str(uuid.uuid4())
    return_number = generate_return_number()
    now = datetime.now(timezone.utc).isoformat()

    # Insert main return request
    return_doc = {
        "id": return_id,
        "return_number": return_number,
        "user_id": user["id"],
        "status": "pending",
        "original_order_id": data.original_order_id,
        "original_shipment_id": data.original_shipment_id,
        "marketplace_source": data.marketplace_source,
        "preferred_refund_method": data.preferred_refund_method.value,
        "customer_notes": data.customer_notes,
        "pickup_requested": data.pickup_requested,
        "pickup_address_street": data.pickup_address_street,
        "pickup_address_city": data.pickup_address_city,
        "pickup_address_zip": data.pickup_address_zip,
        "pickup_address_country": data.pickup_address_country,
        "created_at": now,
        "updated_at": now,
    }

    result = await supabase_request("POST", "return_requests", return_doc)

    # Insert return items
    for item in data.items:
        item_doc = {
            "id": str(uuid.uuid4()),
            "return_request_id": return_id,
            "product_name": item.product_name,
            "product_sku": item.product_sku,
            "quantity": item.quantity,
            "reason": item.reason.value,
            "reason_detail": item.reason_detail,
            "condition": item.condition,
            "created_at": now,
        }
        await supabase_request("POST", "return_items", item_doc)

    # Add timeline entry
    timeline_entry = {
        "id": str(uuid.uuid4()),
        "return_request_id": return_id,
        "status": "pending",
        "actor_id": user["id"],
        "actor_type": "user",
        "notes": "Return request created",
        "created_at": now,
    }
    await supabase_request("POST", "return_timeline", timeline_entry)

    return {
        "success": True,
        "return_number": return_number,
        "id": return_id,
        "status": "pending",
        "message": "Return request created successfully"
    }


@router.get("/returns")
async def list_my_returns(
    user=Depends(verify_user),
    status: Optional[str] = None,
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100)
):
    """List current user's return requests"""
    offset = (page - 1) * limit
    params = {
        "user_id": f"eq.{user['id']}",
        "order": "created_at.desc",
        "offset": str(offset),
        "limit": str(limit),
        "select": "*"
    }
    if status:
        params["status"] = f"eq.{status}"

    results = await supabase_request("GET", "return_requests", params=params)
    return {"success": True, "returns": results or [], "page": page, "limit": limit}


@router.get("/returns/{return_id}")
async def get_return(return_id: str, user=Depends(verify_user)):
    """Get a specific return request with items and timeline"""
    validate_uuid(return_id)

    # Get return request
    params = {"id": f"eq.{return_id}", "user_id": f"eq.{user['id']}"}
    results = await supabase_request("GET", "return_requests", params=params)
    if not results:
        raise HTTPException(status_code=404, detail="Return request not found")

    return_data = results[0]

    # Get items
    items = await supabase_request(
        "GET", "return_items",
        params={"return_request_id": f"eq.{return_id}", "order": "created_at.asc"}
    )
    return_data["items"] = items or []

    # Get timeline
    timeline = await supabase_request(
        "GET", "return_timeline",
        params={"return_request_id": f"eq.{return_id}", "order": "created_at.asc"}
    )
    return_data["timeline"] = timeline or []

    return {"success": True, "return": return_data}


@router.post("/returns/{return_id}/cancel")
async def cancel_return(return_id: str, user=Depends(verify_user)):
    """Cancel a return request (only if pending or approved)"""
    validate_uuid(return_id)

    # Get current return
    params = {"id": f"eq.{return_id}", "user_id": f"eq.{user['id']}"}
    results = await supabase_request("GET", "return_requests", params=params)
    if not results:
        raise HTTPException(status_code=404, detail="Return request not found")

    current = results[0]
    if not validate_transition(current["status"], "cancelled"):
        raise HTTPException(
            status_code=400,
            detail=f"Cannot cancel return in '{current['status']}' status"
        )

    now = datetime.now(timezone.utc).isoformat()

    # Update status
    await supabase_request(
        "PATCH", "return_requests",
        data={"status": "cancelled", "updated_at": now},
        params={"id": f"eq.{return_id}"}
    )

    # Add timeline entry
    timeline_entry = {
        "id": str(uuid.uuid4()),
        "return_request_id": return_id,
        "status": "cancelled",
        "actor_id": user["id"],
        "actor_type": "user",
        "notes": "Return cancelled by user",
        "created_at": now,
    }
    await supabase_request("POST", "return_timeline", timeline_entry)

    return {"success": True, "message": "Return request cancelled"}


# ─── ADMIN ENDPOINTS ──────────────────────────────────────────

@router.get("/admin/returns")
async def admin_list_returns(
    admin=Depends(verify_admin),
    status: Optional[str] = None,
    user_id: Optional[str] = None,
    page: int = Query(1, ge=1),
    limit: int = Query(50, ge=1, le=100)
):
    """Admin: List all return requests with filters"""
    offset = (page - 1) * limit
    params = {
        "order": "created_at.desc",
        "offset": str(offset),
        "limit": str(limit),
        "select": "*"
    }
    if status:
        params["status"] = f"eq.{status}"
    if user_id:
        params["user_id"] = f"eq.{user_id}"

    results = await supabase_request("GET", "return_requests", params=params)
    return {"success": True, "returns": results or [], "page": page, "limit": limit}


@router.get("/admin/returns/{return_id}")
async def admin_get_return(return_id: str, admin=Depends(verify_admin)):
    """Admin: Get a specific return with all details"""
    validate_uuid(return_id)

    params = {"id": f"eq.{return_id}"}
    results = await supabase_request("GET", "return_requests", params=params)
    if not results:
        raise HTTPException(status_code=404, detail="Return request not found")

    return_data = results[0]

    # Get items
    items = await supabase_request(
        "GET", "return_items",
        params={"return_request_id": f"eq.{return_id}"}
    )
    return_data["items"] = items or []

    # Get timeline
    timeline = await supabase_request(
        "GET", "return_timeline",
        params={"return_request_id": f"eq.{return_id}", "order": "created_at.asc"}
    )
    return_data["timeline"] = timeline or []

    # Get attachments
    attachments = await supabase_request(
        "GET", "return_attachments",
        params={"return_request_id": f"eq.{return_id}"}
    )
    return_data["attachments"] = attachments or []

    return {"success": True, "return": return_data}


@router.patch("/admin/returns/{return_id}")
async def admin_update_return(
    return_id: str,
    data: ReturnRequestUpdate,
    admin=Depends(verify_admin)
):
    """Admin: Update return request status and details"""
    validate_uuid(return_id)

    # Get current return
    params = {"id": f"eq.{return_id}"}
    results = await supabase_request("GET", "return_requests", params=params)
    if not results:
        raise HTTPException(status_code=404, detail="Return request not found")

    current = results[0]
    now = datetime.now(timezone.utc).isoformat()

    update_data = {"updated_at": now}

    # Validate status transition if status is being changed
    if data.status and data.status.value != current["status"]:
        if not validate_transition(current["status"], data.status.value):
            allowed = get_allowed_transitions(current["status"])
            raise HTTPException(
                status_code=400,
                detail=f"Invalid transition from '{current['status']}' to '{data.status.value}'. Allowed: {allowed}"
            )
        update_data["status"] = data.status.value

        # Add timeline entry for status change
        timeline_entry = {
            "id": str(uuid.uuid4()),
            "return_request_id": return_id,
            "status": data.status.value,
            "actor_id": admin["id"],
            "actor_type": "admin",
            "notes": data.admin_notes or f"Status changed to {data.status.value}",
            "created_at": now,
        }
        await supabase_request("POST", "return_timeline", timeline_entry)

    if data.admin_notes is not None:
        update_data["admin_notes"] = data.admin_notes
    if data.refund_amount is not None:
        update_data["refund_amount"] = data.refund_amount
    if data.refund_method is not None:
        update_data["refund_method"] = data.refund_method.value
    if data.rejection_reason is not None:
        update_data["rejection_reason"] = data.rejection_reason

    await supabase_request(
        "PATCH", "return_requests",
        data=update_data,
        params={"id": f"eq.{return_id}"}
    )

    return {"success": True, "message": "Return request updated", "status": update_data.get("status", current["status"])}


@router.get("/admin/returns/stats")
async def admin_return_stats(admin=Depends(verify_admin)):
    """Admin: Get return statistics summary"""
    # Get counts by status
    all_returns = await supabase_request(
        "GET", "return_requests",
        params={"select": "status", "limit": "10000"}
    )

    stats = {}
    if all_returns:
        for r in all_returns:
            s = r.get("status", "unknown")
            stats[s] = stats.get(s, 0) + 1

    return {
        "success": True,
        "total": sum(stats.values()),
        "by_status": stats
    }
