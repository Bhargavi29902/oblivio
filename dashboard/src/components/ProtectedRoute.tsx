
import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../hooks/AuthContext'

export default function ProtectedRoute() {
    const { user, loading } = useAuth()

    if (loading) {
        return (
            <main className="auth-placeholder">
                <p>Verifying your session...</p>
            </main>
        )
    }

    if (!user) {
        return <Navigate to="/signin" replace />
    }

    return <Outlet />
}
