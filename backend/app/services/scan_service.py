
from supabase import create_client

from app.core.supabase import settings


# =====================================
# SUPABASE USER CLIENT
# =====================================

def get_user_client(access_token: str):
    """Create a Supabase client using the authenticated user's JWT."""

    user_client = create_client(
        settings.SUPABASE_URL,
        settings.SUPABASE_KEY
    )

    user_client.postgrest.auth(access_token)

    return user_client


# =====================================
# CREATE SCAN
# =====================================

def create_scan(
    user_id: str,
    access_token: str,
    page_url: str,
    page_title: str
):
    """Create a new webpage scan record."""

    user_client = get_user_client(access_token)

    response = (
        user_client
        .table("scans")
        .insert({
            "user_id": user_id,
            "page_url": page_url,
            "page_title": page_title,
            "status": "pending"
        })
        .execute()
    )

    return response.data


# =====================================
# SAVE SCAN CONTENT
# =====================================

def save_scan_content(
    scan_id: str,
    user_id: str,
    access_token: str,
    extracted_text: str
):
    """Save extracted webpage text to an authenticated user's scan."""

    user_client = get_user_client(access_token)

    response = (
        user_client
        .table("scans")
        .update({
            "extracted_text": extracted_text,
            "status": "processing"
        })
        .eq("id", scan_id)
        .eq("user_id", user_id)
        .execute()
    )

    return response.data


# =====================================
# GET SCAN CONTENT
# =====================================

def get_scan_content(
    scan_id: str,
    user_id: str,
    access_token: str
):
    """Retrieve saved webpage content for an authenticated user's scan."""

    user_client = get_user_client(access_token)

    response = (
        user_client
        .table("scans")
        .select(
            "id, page_url, page_title, extracted_text, status"
        )
        .eq("id", scan_id)
        .eq("user_id", user_id)
        .execute()
    )

    if not response.data:
        return None

    return response.data[0]

# =====================================
# GET RECENT SCANS
# =====================================

# GET RECENT SCANS
def get_recent_scans(user_id: str, access_token: str, limit: int = 5):
    user_client = get_user_client(access_token)

    response = (
        user_client.table("scans")
        .select("id, page_url, page_title, status, scanned_at")
        .eq("user_id", user_id)
        .order("scanned_at", desc=True)
        .limit(limit)
        .execute()
    )

    return response.data
