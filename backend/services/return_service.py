"""Return Service - State machine and business logic for ReRoute returns"""
import random
import string
from datetime import datetime, timezone
from typing import Optional


# Valid state transitions for returns
STATE_TRANSITIONS = {
    "pending": ["approved", "rejected", "cancelled"],
    "approved": ["label_generated", "cancelled"],
    "label_generated": ["in_transit", "cancelled"],
    "in_transit": ["received"],
    "received": ["inspecting"],
    "inspecting": ["completed", "rejected"],
    "completed": [],  # Terminal state
    "rejected": [],   # Terminal state
    "cancelled": [],  # Terminal state
}


def generate_return_number() -> str:
    """Generate a unique return number like RR-2026-XXXX"""
    year = datetime.now(timezone.utc).year
    random_part = ''.join(random.choices(string.ascii_uppercase + string.digits, k=6))
    return f"RR-{year}-{random_part}"


def validate_transition(current_status: str, new_status: str) -> bool:
    """Check if a status transition is valid"""
    allowed = STATE_TRANSITIONS.get(current_status, [])
    return new_status in allowed


def get_allowed_transitions(current_status: str) -> list:
    """Get list of allowed next statuses"""
    return STATE_TRANSITIONS.get(current_status, [])


def calculate_refund_amount(
    items: list,
    reason: str,
    condition: Optional[str] = None
) -> float:
    """Calculate suggested refund amount based on items and reason.
    Placeholder - will be enhanced with actual pricing logic."""
    # For now, return 0.0 - actual calculation will use product prices
    return 0.0


def build_timeline_entry(
    status: str,
    actor_id: str,
    actor_type: str = "system",
    notes: Optional[str] = None
) -> dict:
    """Build a timeline/audit entry for status changes"""
    return {
        "status": status,
        "actor_id": actor_id,
        "actor_type": actor_type,
        "notes": notes,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }
