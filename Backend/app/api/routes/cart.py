from typing import Optional
from fastapi import Query

@router.get("", response_model=CartResponse)
async def get_cart(
    *,
    session_id: Optional[str] = Query(default=None, alias="sessionId"),
    # ...existing params...
):
    # allow old snake_case param to keep working
    token = session_id or session_service.ensure_session()
    # ...existing code...