import { useEffect, useState } from 'react'
import {
    ShieldCheck,
    ScanSearch,
    Clock3,
    Globe,
    ArrowUpRight,
} from 'lucide-react'
import { getDashboardData } from '../../services/dashboardService'
import './OverviewPage.css'

type DashboardData = Awaited<ReturnType<typeof getDashboardData>>

interface ScanItem {
    id: string
    page_url: string
    page_title: string
    status: string
    scanned_at?: string | null
    created_at?: string | null
}

function formatDate(date?: string | null) {
    if (!date) return 'Date unavailable'

    const parsedDate = new Date(date)

    if (Number.isNaN(parsedDate.getTime())) {
        return 'Date unavailable'
    }

    return parsedDate.toLocaleString('en-SG', {
        timeZone: 'Asia/Singapore',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    })
}

function formatStatus(status: string) {
    const normalizedStatus = status?.toLowerCase() || 'unknown'

    const labels: Record<string, string> = {
        pending: 'Pending',
        processing: 'Processing',
        completed: 'Completed',
        failed: 'Failed',
        unavailable: 'Unavailable',
    }

    return labels[normalizedStatus] ||
        normalizedStatus.replace(/_/g, ' ').replace(/\b\w/g, char => char.toUpperCase())
}

export default function OverviewPage() {
    const [data, setData] = useState<DashboardData | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        let cancelled = false

        async function loadDashboard() {
            try {
                setLoading(true)
                setError('')

                const result = await getDashboardData()

                if (!cancelled) {
                    setData(result)
                }
            } catch (err) {
                if (!cancelled) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : 'Unable to load dashboard data.'
                    )
                }
            } finally {
                if (!cancelled) {
                    setLoading(false)
                }
            }
        }

        loadDashboard()

        return () => {
            cancelled = true
        }
    }, [])

    const totalCommitments = data?.commitments.length ?? 0

    const pendingReviews =
        data?.commitments.filter(
            item => item.status === 'pending_review'
        ).length ?? 0

    const websitesTracked = data?.websites.length ?? 0

    const upcomingDeadlines =
        data?.deadlines.filter(
            item => new Date(item.due_at).getTime() >= Date.now()
        ).length ?? 0

    const recentScans = (data?.recentScans ?? []) as ScanItem[]

    return (
        <section className="overview-page">

            {/* WELCOME SECTION */}

            <div className="overview-welcome">
                <div>
                    <span className="overview-eyebrow">
                        YOUR DIGITAL INTELLIGENCE
                    </span>

                    <h2>Your digital life, nothing overlooked.</h2>

                    <p>
                        A clearer picture of your online commitments starts here.
                    </p>
                </div>

                <div className="overview-shield">
                    <ShieldCheck size={34} />
                </div>
            </div>

            {/* OVERVIEW HEADING */}

            <div className="overview-section-heading">
                <div>
                    <h3>Your Overview</h3>
                    <p>A snapshot of your digital commitments.</p>
                </div>
            </div>

            {error && (
                <p role="alert" style={{ color: '#ef6b6b' }}>
                    {error}
                </p>
            )}

            {/* STATISTICS */}

            <div className="overview-stats">

                <article className="overview-stat-card">
                    <div className="stat-icon violet">
                        <ShieldCheck size={20} />
                    </div>

                    <span>Total Commitments</span>
                    <strong>{loading ? '—' : totalCommitments}</strong>

                    <small>
                        {loading ? 'Loading...' : 'Detected commitments'}
                    </small>
                </article>

                <article className="overview-stat-card">
                    <div className="stat-icon gold">
                        <ScanSearch size={20} />
                    </div>

                    <span>Pending Reviews</span>
                    <strong>{loading ? '—' : pendingReviews}</strong>

                    <small>
                        {loading ? 'Loading...' : 'Awaiting your review'}
                    </small>
                </article>

                <article className="overview-stat-card">
                    <div className="stat-icon blue">
                        <Globe size={20} />
                    </div>

                    <span>Websites Tracked</span>
                    <strong>{loading ? '—' : websitesTracked}</strong>

                    <small>
                        {loading ? 'Loading...' : 'Tracked websites'}
                    </small>
                </article>

                <article className="overview-stat-card">
                    <div className="stat-icon green">
                        <Clock3 size={20} />
                    </div>

                    <span>Upcoming Deadlines</span>
                    <strong>{loading ? '—' : upcomingDeadlines}</strong>

                    <small>
                        {loading ? 'Loading...' : 'Future deadlines'}
                    </small>
                </article>

            </div>

            {/* BOTTOM PANELS */}

            <div className="overview-bottom-grid">

                {/* RECENT ACTIVITY */}

                <article className="overview-panel">

                    <div className="panel-heading">
                        <div>
                            <h3>Recent Activity</h3>
                            <p>Your latest intelligence activity.</p>
                        </div>

                        <ArrowUpRight size={18} />
                    </div>

                    {loading ? (

                        <div className="overview-empty">
                            <ScanSearch size={27} />
                            <strong>Loading your activity...</strong>
                            <p>Retrieving your latest website scans.</p>
                        </div>

                    ) : recentScans.length === 0 ? (

                        <div className="overview-empty">
                            <ScanSearch size={27} />
                            <strong>No activity yet</strong>
                            <p>
                                Scanned websites and detected commitments
                                will appear here.
                            </p>
                        </div>

                    ) : (

                        <div style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '14px',
                            marginTop: '20px',
                        }}>

                            {recentScans.map(scan => {
                                const timestamp =
                                    scan.scanned_at || scan.created_at

                                return (
                                    <div
                                        key={scan.id}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '14px',
                                            padding: '14px',
                                            borderRadius: '12px',
                                            background: 'rgba(255,255,255,0.03)',
                                            border: '1px solid rgba(255,255,255,0.06)',
                                        }}
                                    >

                                        <div className="stat-icon blue">
                                            <Globe size={19} />
                                        </div>

                                        <div style={{
                                            flex: 1,
                                            minWidth: 0,
                                        }}>

                                            <strong style={{
                                                display: 'block',
                                                fontSize: '14px',
                                                marginBottom: '6px',
                                            }}>
                                                {scan.page_title || 'Untitled scan'}
                                            </strong>

                                            <a
                                                href={scan.page_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                title={scan.page_url}
                                                style={{
                                                    display: 'block',
                                                    fontSize: '12px',
                                                    color: '#9b91ff',
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis',
                                                    whiteSpace: 'nowrap',
                                                    textDecoration: 'none',
                                                    marginBottom: '7px',
                                                }}
                                            >
                                                {scan.page_url}
                                            </a>

                                            <small style={{
                                                display: 'block',
                                                fontSize: '11px',
                                                opacity: 0.55,
                                            }}>
                                                {formatDate(timestamp)}
                                            </small>

                                        </div>

                                        <span style={{
                                            fontSize: '11px',
                                            padding: '6px 10px',
                                            borderRadius: '20px',
                                            background: 'rgba(139,120,255,0.12)',
                                            color: '#ad9cff',
                                            whiteSpace: 'nowrap',
                                        }}>
                                            {formatStatus(scan.status)}
                                        </span>

                                    </div>
                                )
                            })}

                        </div>
                    )}

                </article>

                {/* DIGITAL PROTECTION */}

                <article className="overview-panel">

                    <div className="panel-heading">
                        <div>
                            <h3>Digital Protection</h3>
                            <p>Your intelligence workspace.</p>
                        </div>

                        <ShieldCheck size={18} />
                    </div>

                    <div className="protection-content">

                        <div className="protection-indicator">
                            <ShieldCheck size={25} />
                        </div>

                        <strong>Your Digital Vault is ready</strong>

                        <p>
                            Oblivio is ready to help you understand the
                            commitments hidden in your digital life.
                        </p>

                    </div>

                </article>

            </div>

        </section>
    )
}
