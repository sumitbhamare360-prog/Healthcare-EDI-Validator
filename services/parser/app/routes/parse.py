from fastapi import APIRouter, HTTPException

from app.core.edi_parser import parse_edi
from app.models.edi_models import ParseRequest, ParseResponse

router = APIRouter(prefix="/parse", tags=["parse"])

from fastapi.responses import JSONResponse

def sanitize_edi(raw: str) -> str:
    if not raw.strip().startswith("ISA"):
        raise ValueError("Not a valid X12 EDI file (must start with ISA).")
    if len(raw) > 5 * 1024 * 1024:
        raise ValueError("EDI input exceeds 5 MB limit.")
    return ''.join(c for c in raw if c.isprintable() or c in '\t\n\r')

@router.post("", response_model=ParseResponse)
def parse_endpoint(payload: ParseRequest) -> ParseResponse:
    try:
        cleaned = sanitize_edi(payload.raw_edi)
    except ValueError as exc:
        return JSONResponse(status_code=422, content={"error": str(exc)})
    return ParseResponse(**parse_edi(cleaned))
