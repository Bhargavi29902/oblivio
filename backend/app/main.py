
import logging

from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from app.core.auth import get_current_user

from app.services.deadline_service import get_user_deadlines

from app.services.website_service import (
    get_user_websites,
    create_website
)

from app.services.scan_service import (
    create_scan,
    save_scan_content,
    get_scan_content,
    get_recent_scans
)

from app.services.intelligence_service import (
    detect_commitments,
    save_commitment_findings
)

from app.services.commitment_service import (
    get_user_commitments,
    review_commitment,
    get_commitment_evidence
)


logger = logging.getLogger(__name__)


# =====================================
# FASTAPI APPLICATION
# =====================================

app = FastAPI(
    title="Oblivio API",
    description="AI-powered personal digital intelligence platform",
    version="0.1.0"
)


# =====================================
# CORS CONFIGURATION
# =====================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# =====================================
# REQUEST MODELS
# =====================================

class WebsiteCreate(BaseModel):
    domain: str = Field(min_length=1, max_length=253)


class ScanCreate(BaseModel):
    page_url: str = Field(min_length=1, max_length=2048)
    page_title: str = Field(min_length=1, max_length=500)


class ScanContentCreate(BaseModel):
    scan_id: str
    extracted_text: str = Field(min_length=1, max_length=100000)


class ScanAnalyzeRequest(BaseModel):
    scan_id: str


class CommitmentReviewRequest(BaseModel):
    status: str = Field(pattern="^(active|rejected)$")


# =====================================
# GENERAL ENDPOINTS
# =====================================

@app.get("/")
async def root():
    return {
        "message": "Welcome to Oblivio API",
        "status": "running",
        "version": "0.1.0"
    }


@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "Oblivio Backend"
    }


# =====================================
# WEBSITE ENDPOINTS
# =====================================

@app.get("/websites")
async def list_websites(
    current_user=Depends(get_current_user)
):
    user = current_user["user"]
    access_token = current_user["access_token"]

    websites = get_user_websites(
        str(user.id),
        access_token
    )

    return {
        "status": "success",
        "count": len(websites),
        "websites": websites
    }


@app.post("/websites")
async def add_website(
    website: WebsiteCreate,
    current_user=Depends(get_current_user)
):
    user = current_user["user"]
    access_token = current_user["access_token"]

    try:
        websites = create_website(
            str(user.id),
            access_token,
            website.domain.strip().lower()
        )

        return {
            "status": "success",
            "message": "Website added successfully",
            "website": websites[0]
        }

    except Exception:
        logger.exception("Unable to add website")

        raise HTTPException(
            status_code=400,
            detail="Unable to add website. It may already exist."
        )


# =====================================
# SCAN ENDPOINTS
# =====================================

@app.post("/scans")
async def start_scan(
    scan: ScanCreate,
    current_user=Depends(get_current_user)
):
    user = current_user["user"]
    access_token = current_user["access_token"]

    try:
        scans = create_scan(
            str(user.id),
            access_token,
            scan.page_url,
            scan.page_title
        )

        return {
            "status": "success",
            "message": "Scan created successfully",
            "scan": scans[0]
        }

    except Exception:
        logger.exception("Unable to create scan")

        raise HTTPException(
            status_code=400,
            detail="Unable to create scan"
        )


@app.post("/scans/content")
async def submit_scan_content(
    content: ScanContentCreate,
    current_user=Depends(get_current_user)
):
    user = current_user["user"]
    access_token = current_user["access_token"]

    try:
        result = save_scan_content(
            content.scan_id,
            str(user.id),
            access_token,
            content.extracted_text
        )

        if not result:
            raise HTTPException(
                status_code=404,
                detail="Scan not found or access denied"
            )

        return {
            "status": "success",
            "message": "Webpage content saved successfully",
            "scan_id": content.scan_id
        }

    except HTTPException:
        raise

    except Exception:
        logger.exception("Unable to save webpage content")

        raise HTTPException(
            status_code=400,
            detail="Unable to save webpage content"
        )


@app.get("/scans/recent")
async def list_recent_scans(
    current_user=Depends(get_current_user)
):
    user = current_user["user"]
    access_token = current_user["access_token"]

    try:
        scans = get_recent_scans(
            str(user.id),
            access_token,
            limit=5
        )

        return {
            "status": "success",
            "count": len(scans),
            "scans": scans
        }

    except Exception:
        logger.exception("Unable to retrieve recent scans")

        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve recent scans"
        )


# =====================================
# INTELLIGENCE ANALYSIS
# =====================================

@app.post("/scans/analyze")
async def analyze_scan(
    content: ScanAnalyzeRequest,
    current_user=Depends(get_current_user)
):
    user = current_user["user"]
    access_token = current_user["access_token"]

    scan = get_scan_content(
        content.scan_id,
        str(user.id),
        access_token
    )

    if not scan:
        raise HTTPException(
            status_code=404,
            detail="Scan not found or access denied"
        )

    if not scan["extracted_text"]:
        raise HTTPException(
            status_code=400,
            detail="No extracted webpage content available"
        )

    findings = detect_commitments(
        scan["extracted_text"]
    )

    try:
        saved_commitments = save_commitment_findings(
            scan_id=scan["id"],
            user_id=str(user.id),
            access_token=access_token,
            source_url=scan["page_url"],
            findings=findings
        )

        return {
            "status": "success",
            "message": "Intelligence analysis completed and findings saved",
            "scan_id": scan["id"],
            "page_title": scan["page_title"],
            "findings_count": len(findings),
            "saved_count": len(saved_commitments),
            "findings": findings
        }

    except Exception:
        logger.exception("Failed to save commitment findings")

        raise HTTPException(
            status_code=500,
            detail="Unable to save commitment findings"
        )


# =====================================
# COMMITMENT ENDPOINTS
# =====================================

@app.get("/commitments")
async def list_commitments(
    current_user=Depends(get_current_user)
):
    user = current_user["user"]
    access_token = current_user["access_token"]

    try:
        commitments = get_user_commitments(
            str(user.id),
            access_token
        )

        return {
            "status": "success",
            "count": len(commitments),
            "commitments": commitments
        }

    except Exception:
        logger.exception("Unable to retrieve commitments")

        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve commitments"
        )


@app.patch("/commitments/{commitment_id}/review")
async def update_commitment_review(
    commitment_id: str,
    review: CommitmentReviewRequest,
    current_user=Depends(get_current_user)
):
    user = current_user["user"]
    access_token = current_user["access_token"]

    try:
        result = review_commitment(
            commitment_id=commitment_id,
            user_id=str(user.id),
            access_token=access_token,
            status=review.status
        )

        if not result:
            raise HTTPException(
                status_code=404,
                detail="Commitment not found or access denied"
            )

        return {
            "status": "success",
            "message": f"Commitment marked as {review.status} successfully",
            "commitment": result[0]
        }

    except HTTPException:
        raise

    except Exception:
        logger.exception("Unable to review commitment")

        raise HTTPException(
            status_code=500,
            detail="Unable to review commitment"
        )


@app.get("/commitments/{commitment_id}/evidence")
async def list_commitment_evidence(
    commitment_id: str,
    current_user=Depends(get_current_user)
):
    user = current_user["user"]
    access_token = current_user["access_token"]

    try:
        evidence = get_commitment_evidence(
            commitment_id=commitment_id,
            user_id=str(user.id),
            access_token=access_token
        )

        if evidence is None:
            raise HTTPException(
                status_code=404,
                detail="Commitment not found or access denied"
            )

        return {
            "status": "success",
            "count": len(evidence),
            "evidence": evidence
        }

    except HTTPException:
        raise

    except Exception:
        logger.exception("Unable to retrieve commitment evidence")

        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve commitment evidence"
        )


# =====================================
# DEADLINE ENDPOINTS
# =====================================

@app.get("/deadlines")
async def list_deadlines(
    current_user=Depends(get_current_user)
):
    user = current_user["user"]
    access_token = current_user["access_token"]

    try:
        deadlines = get_user_deadlines(
            str(user.id),
            access_token
        )

        return {
            "status": "success",
            "count": len(deadlines),
            "deadlines": deadlines
        }

    except Exception:
        logger.exception("Failed to retrieve deadlines")

        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve deadlines"
        )
