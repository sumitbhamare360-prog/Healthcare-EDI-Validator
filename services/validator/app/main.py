import logging

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware

from app.routes.validate import router as validate_router

app = FastAPI(title="EDI Validator Service", version="0.1.0")
logger = logging.getLogger(__name__)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.middleware("http")
async def log_requests(request: Request, call_next):
    rid = request.headers.get("x-request-id", "no-id")
    logger.info(f"request_id={rid} method={request.method} path={request.url.path}")
    response = await call_next(request)
    response.headers["x-request-id"] = rid
    return response

app.include_router(validate_router)


@app.get("/health")
def health() -> dict:
    return {"status": "ok", "service": "validator"}
