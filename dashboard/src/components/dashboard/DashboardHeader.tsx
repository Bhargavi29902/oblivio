import { Search, Sparkles } from 'lucide-react'
import { useAuth } from '../../hooks/AuthContext'

interface DashboardHeaderProps {
    title: string
    description: string
}

export default function DashboardHeader({
    title,
    description,
}: DashboardHeaderProps) {
    const { user } = useAuth()

    const email = user?.email ?? 'User'
    const initial = email.charAt(0).toUpperCase()

    return (
        <header className="dashboard-header">
            <div className="header-heading">
                <h1>{title}</h1>
                <p>{description}</p>
            </div>

            <div className="header-actions">
                <button
                    className="header-icon-button"
                    aria-label="Search"
                    type="button"
                >
                    <Search size={19} />
                </button>

                <button
                    className="header-ai-button"
                    type="button"
                >
                    <Sparkles size={16} />
                    <span>Ask Oblivio</span>
                </button>

                <div
                    className="header-avatar"
                    title={email}
                >
                    {initial}
                </div>
            </div>
        </header>
    )
}