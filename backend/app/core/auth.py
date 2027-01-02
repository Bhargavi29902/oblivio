
import logging

from fastapi import HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from supabase import create_client

from app.core.supabase import settings


auth_client = create_client(
    settings.SUPABASE_URL,
    settings.SUPABASE_KEY
)

security = HTTPBearer(auto_error=False)


async def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(security)
):
    if credentials is None:
        raise HTTPException(
            status_code=401,
            detail="Missing authentication token"
        )

    token = credentials.credentials

    try:
        response = auth_client.auth.get_user(token)

        if response.user is None:
            raise HTTPException(
                status_code=401,
                detail="Invalid authentication token"
            )

        return {
            "user": response.user,
            "access_token": token
        }

    except HTTPException:
        raise
    except Exception as exc:
        logging.exception("Supabase authentication error: %s", type(exc).__name__)
        raise HTTPException(
            status_code=401,
            detail="Authentication failed"
        )
