from supabase import create_client

from app.core.supabase import settings


def get_user_deadlines(user_id: str, access_token: str):
    """Retrieve deadlines belonging to the authenticated user."""

    user_client = create_client(
        settings.SUPABASE_URL,
        settings.SUPABASE_KEY
    )

    user_client.postgrest.auth(access_token)

    response = (
        user_client
        .table("deadlines")
        .select("*")
        .eq("user_id", user_id)
        .order("due_at", desc=False)
        .execute()
    )

    return response.data