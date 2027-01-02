
from app.services.scan_service import get_user_client


# =====================================
# GET USER COMMITMENTS
# =====================================

def get_user_commitments(user_id: str, access_token: str):
    """Retrieve all commitments belonging to the authenticated user."""

    user_client = get_user_client(access_token)

    response = (
        user_client
        .table("commitments")
        .select("*")
        .eq("user_id", user_id)
        .order("created_at", desc=True)
        .execute()
    )

    return response.data


# =====================================
# REVIEW COMMITMENT
# =====================================

def review_commitment(
    commitment_id: str,
    user_id: str,
    access_token: str,
    status: str
):
    """Mark a commitment as active or rejected."""

    if status not in ["active", "rejected"]:
        raise ValueError("Invalid review status. Use active or rejected.")

    user_client = get_user_client(access_token)

    response = (
        user_client
        .table("commitments")
        .update({"status": status})
        .eq("id", commitment_id)
        .eq("user_id", user_id)
        .eq("status", "pending_review")
        .execute()
    )

    return response.data


# =====================================
# GET COMMITMENT EVIDENCE
# =====================================

def get_commitment_evidence(
    commitment_id: str,
    user_id: str,
    access_token: str
):
    """Retrieve evidence for a commitment owned by the user."""

    user_client = get_user_client(access_token)

    # Verify that the commitment belongs to this user.
    commitment = (
        user_client
        .table("commitments")
        .select("id")
        .eq("id", commitment_id)
        .eq("user_id", user_id)
        .execute()
    )

    if not commitment.data:
        return None

    response = (
        user_client
        .table("evidence")
        .select("*")
        .eq("commitment_id", commitment_id)
        .execute()
    )

    return response.data
