"""Pydantic models for ReRoute Returns Module"""
from pydantic import BaseModel, Field
from typing import Optional, List
from enum import Enum
from datetime import datetime


class ReturnStatus(str, Enum):
    PENDING = "pending"
    APPROVED = "approved"
    LABEL_GENERATED = "label_generated"
    IN_TRANSIT = "in_transit"
    RECEIVED = "received"
    INSPECTING = "inspecting"
    COMPLETED = "completed"
    REJECTED = "rejected"
    CANCELLED = "cancelled"


class ReturnReason(str, Enum):
    DEFECTIVE = "defective"
    WRONG_ITEM = "wrong_item"
    NOT_AS_DESCRIBED = "not_as_described"
    CHANGED_MIND = "changed_mind"
    SIZE_FIT = "size_fit"
    DAMAGED_IN_TRANSIT = "damaged_in_transit"
    OTHER = "other"


class RefundMethod(str, Enum):
    ORIGINAL_PAYMENT = "original_payment"
    STORE_CREDIT = "store_credit"
    EXCHANGE = "exchange"
    BANK_TRANSFER = "bank_transfer"


class ReturnItemCreate(BaseModel):
    """Single item in a return request"""
    product_name: str = Field(..., min_length=1, max_length=255)
    product_sku: Optional[str] = None
    quantity: int = Field(..., ge=1)
    reason: ReturnReason
    reason_detail: Optional[str] = Field(None, max_length=1000)
    condition: Optional[str] = Field(None, max_length=100)


class ReturnRequestCreate(BaseModel):
    """Create a new return request"""
    original_order_id: Optional[str] = None
    original_shipment_id: Optional[str] = None
    marketplace_source: Optional[str] = Field(None, max_length=50)
    items: List[ReturnItemCreate] = Field(..., min_length=1)
    preferred_refund_method: RefundMethod = RefundMethod.ORIGINAL_PAYMENT
    customer_notes: Optional[str] = Field(None, max_length=2000)
    pickup_requested: bool = False
    pickup_address_street: Optional[str] = None
    pickup_address_city: Optional[str] = None
    pickup_address_zip: Optional[str] = None
    pickup_address_country: Optional[str] = Field(None, max_length=2)


class ReturnRequestUpdate(BaseModel):
    """Update an existing return request (admin)"""
    status: Optional[ReturnStatus] = None
    admin_notes: Optional[str] = Field(None, max_length=2000)
    refund_amount: Optional[float] = Field(None, ge=0)
    refund_method: Optional[RefundMethod] = None
    rejection_reason: Optional[str] = Field(None, max_length=1000)


class ReturnResponse(BaseModel):
    """Return request response"""
    id: str
    return_number: str
    user_id: str
    status: ReturnStatus
    original_order_id: Optional[str] = None
    original_shipment_id: Optional[str] = None
    marketplace_source: Optional[str] = None
    preferred_refund_method: RefundMethod
    customer_notes: Optional[str] = None
    admin_notes: Optional[str] = None
    refund_amount: Optional[float] = None
    pickup_requested: bool = False
    created_at: Optional[str] = None
    updated_at: Optional[str] = None
