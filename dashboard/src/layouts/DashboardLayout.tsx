import { Outlet } from 'react-router-dom'

import Sidebar from '../components/dashboard/SideBar'
import DashboardHeader from '../components/dashboard/DashboardHeader'

import './Dashboard.css'

export default function DashboardLayout() {
    return (
        <div className="dashboard-shell">
            <Sidebar />

            <main className="dashboard-main">
                <div className="dashboard-content">
                    <DashboardHeader
                        title="Overview"
                        description="Your digital life, organised and understood."
                    />

                    <Outlet />
                </div>
            </main>
        </div>
    )
}