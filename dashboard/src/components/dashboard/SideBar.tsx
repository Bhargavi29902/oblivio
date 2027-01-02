import {
    LayoutDashboard,
    Vault,
    BrainCircuit,
    Bot,
    Activity,
    Bell,
    Settings,
    ShieldCheck,
    LogOut,
    FileText,
} from 'lucide-react'

import { NavLink, useNavigate } from 'react-router-dom'
import { supabase } from '../../services/supabase'

const navigation = [
    {
        label: 'Overview',
        path: '/dashboard',
        icon: LayoutDashboard,
    },
    {
        label: 'Commitments',
        path: '/dashboard/commitments',
        icon: FileText,
    },
    {
        label: 'Digital Vault',
        path: '/dashboard/vault',
        icon: Vault,
    },
    {
        label: 'Intelligence',
        path: '/dashboard/intelligence',
        icon: BrainCircuit,
    },
    {
        label: 'AI Assistant',
        path: '/dashboard/assistant',
        icon: Bot,
    },
    {
        label: 'Monitoring',
        path: '/dashboard/monitoring',
        icon: Activity,
    },
    {
        label: 'Reminders',
        path: '/dashboard/reminders',
        icon: Bell,
    },
]

export default function Sidebar() {
    const navigate = useNavigate()

    async function handleSignOut() {
        const { error } = await supabase.auth.signOut()

        if (error) {
            console.error('Sign out failed:', error.message)
            return
        }

        navigate('/signin')
    }

    return (
        <aside className="dashboard-sidebar">
            <div className="sidebar-brand">
                <div className="sidebar-logo">
                    <ShieldCheck size={22} />
                </div>

                <div>
                    <h2>Oblivio</h2>
                    <span>Digital Intelligence</span>
                </div>
            </div>

            <div className="sidebar-section-label">
                WORKSPACE
            </div>

            <nav className="sidebar-navigation">
                {navigation.map((item) => {
                    const Icon = item.icon

                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            end={item.path === '/dashboard'}
                            className={({ isActive }) =>
                                `sidebar-link ${isActive ? 'active' : ''}`
                            }
                        >
                            <Icon size={19} strokeWidth={1.8} />
                            <span>{item.label}</span>
                        </NavLink>
                    )
                })}
            </nav>

            <div className="sidebar-bottom">
                <NavLink
                    to="/dashboard/settings"
                    className={({ isActive }) =>
                        `sidebar-link ${isActive ? 'active' : ''}`
                    }
                >
                    <Settings size={19} />
                    <span>Settings</span>
                </NavLink>

                <button
                    className="sidebar-signout"
                    onClick={handleSignOut}
                >
                    <LogOut size={19} />
                    <span>Sign Out</span>
                </button>

                <div className="sidebar-version">
                    OBLIVIO · VERSION 0.1.0
                </div>
            </div>
        </aside>
    )
}