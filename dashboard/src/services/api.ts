import { supabase } from './supabase'

const API_BASE_URL =
    import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

export async function apiRequest<T>(
    endpoint: string,
    options: RequestInit = {}
): Promise<T> {
    const {
        data: { session },
        error: sessionError,
    } = await supabase.auth.getSession()

    if (sessionError || !session) {
        throw new Error('Please sign in to continue.')
    }

    const response = await fetch(
        `${API_BASE_URL}${endpoint}`,
        {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                ...options.headers,
                Authorization: `Bearer ${session.access_token}`,
            },
        }
    )
    if (!response.ok) {
        const errorData = await response.json().catch(() => null)

        throw new Error(
            errorData?.detail ||
            errorData?.message ||
            `API request failed: ${response.status}`
        )
    }

    return response.json() as Promise<T>
}