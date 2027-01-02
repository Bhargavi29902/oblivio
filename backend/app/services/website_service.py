
from supabase import create_client

from app.core.supabase import settings


def get_user_websites(user_id: str, access_token: str):
    """Retrieve websites belonging to the authenticated user."""

    user_client = create_client(
        settings.SUPABASE_URL,
        settings.SUPABASE_KEY
    )

    user_client.postgrest.auth(access_token)

    response = (
        user_client
        .table("websites")
        .select("*")
        .eq("user_id", user_id)
        .execute()
    )

    return response.data


def create_website(user_id: str, access_token: str, domain: str):
    """Create a website for the authenticated user."""

    user_client = create_client(
        settings.SUPABASE_URL,
        settings.SUPABASE_KEY
    )

    user_client.postgrest.auth(access_token)

    response = (
        user_client
        .table("websites")
        .insert({
            "user_id": user_id,
            "domain": domain
        })
        .execute()
    )

    return response.data
