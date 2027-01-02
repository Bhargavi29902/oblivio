
import re

from app.services.scan_service import get_user_client


# =====================================
# COMMITMENT DETECTION PATTERNS
# =====================================

COMMITMENT_PATTERNS = {
    "subscription": [
        r"automatically renews",
        r"subscription fee",
        r"recurring payment",
        r"monthly membership",
        r"annual membership",
    ],

    "free_trial": [
        r"free trial",
        r"trial period",
        r"trial ends",
        r"charged after the trial",
    ],

    "cancellation": [
        r"cancel at any time",
        r"cancellation policy",
        r"cancel your membership",
        r"cancel their membership",
        r"cancel (?:the )?membership",
        r"termination of service",
    ],

    "refund": [
        r"refund policy",
        r"eligible for a refund",
        r"non-refundable",
        r"money-back guarantee",
    ],

    "warranty": [
        r"warranty period",
        r"limited warranty",
        r"warranty coverage",
        r"warranty expires",
    ],
}


# =====================================
# COMMITMENT DETECTION
# =====================================

def detect_commitments(extracted_text: str):
    """
    Detect potential commitments from webpage text.
    """

    if not extracted_text or not extracted_text.strip():
        return []

    findings = []

    for category, patterns in COMMITMENT_PATTERNS.items():

        for pattern in patterns:

            matches = re.finditer(
                pattern,
                extracted_text,
                re.IGNORECASE
            )

            for match in matches:

                start = max(0, match.start() - 100)
                end = min(len(extracted_text), match.end() + 100)

                evidence = extracted_text[start:end].strip()

                findings.append({
                    "category": category,
                    "matched_text": match.group(),
                    "evidence": evidence,
                    "position": match.start(),
                    "confidence": 0.75
                })

    # Sort findings by webpage position.
    findings.sort(key=lambda item: item["position"])

    # Assign finding IDs.
    for index, finding in enumerate(findings, start=1):
        finding["finding_id"] = index

    return findings


# =====================================
# SAVE COMMITMENTS AND EVIDENCE
# =====================================

def save_commitment_findings(
    scan_id: str,
    user_id: str,
    access_token: str,
    source_url: str,
    findings: list
):
    """
    Save detected commitments and supporting evidence.

    Existing findings are skipped to prevent duplicates.
    """

    user_client = get_user_client(access_token)

    # Retrieve existing commitments for this scan.
    existing = (
        user_client
        .table("commitments")
        .select("id, title, category")
        .eq("scan_id", scan_id)
        .eq("user_id", user_id)
        .execute()
    )

    existing_keys = {
        (item["title"].lower(), item["category"])
        for item in existing.data
    }

    saved_commitments = existing.data.copy()

    # Process detected findings.
    for finding in findings:

        finding_key = (
            finding["matched_text"].lower(),
            finding["category"]
        )

        # Skip already saved findings.
        if finding_key in existing_keys:
            continue

        # Insert commitment.
        commitment_response = (
            user_client
            .table("commitments")
            .insert({
                "user_id": user_id,
                "scan_id": scan_id,
                "title": finding["matched_text"],
                "category": finding["category"],
                "description": finding["evidence"],
                "confidence": finding["confidence"],
                "status": "pending_review"
            })
            .execute()
        )

        if not commitment_response.data:
            raise RuntimeError(
                "Unable to save commitment"
            )

        commitment = commitment_response.data[0]

        # Insert supporting evidence.
        try:

            evidence_response = (
                user_client
                .table("evidence")
                .insert({
                    "commitment_id": commitment["id"],
                    "source_url": source_url,
                    "quoted_text": finding["matched_text"],
                    "excerpt": finding["evidence"],
                    "source_section": None
                })
                .execute()
            )

            if not evidence_response.data:
                raise RuntimeError(
                    "Unable to save supporting evidence"
                )

        except Exception:

            # Attempt to remove the commitment if evidence fails.
            (
                user_client
                .table("commitments")
                .delete()
                .eq("id", commitment["id"])
                .eq("user_id", user_id)
                .execute()
            )

            raise

        saved_commitments.append(commitment)

        # Update duplicate tracking.
        existing_keys.add(finding_key)

    return saved_commitments
