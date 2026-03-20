from fastapi import APIRouter, HTTPException

from app.core.edi_parser import parse_edi
from app.models.edi_models import ParseRequest, ParseResponse

router = APIRouter(prefix="/parse", tags=["parse"])

def sanitize_edi_input(raw: str) -> str:
    if not raw.strip().startswith("ISA"):
        raise ValueError("Input does not appear to be a valid X12 EDI file.")
    if len(raw) > 5 * 1024 * 1024:
        raise ValueError("EDI input exceeds maximum allowed size of 5 MB.")
    cleaned = "".join(c for c in raw if c.isprintable() or c in "\t\n\r")
    return cleaned

@router.post("", response_model=ParseResponse)
def parse_endpoint(payload: ParseRequest) -> ParseResponse:
    try:
        cleaned = sanitize_edi_input(payload.raw_edi)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))
    return ParseResponse(**parse_edi(cleaned))
