
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
    Search,
    RefreshCw,
    ShieldCheck,
    Clock3,
    CheckCircle2,
    XCircle,
    FileText,
    ExternalLink,
    Sparkles,
    Filter,
    LoaderCircle,
    AlertCircle,
    X,
} from 'lucide-react'

import { apiRequest } from '../../services/api'
import './CommitmentsPage.css'

interface Commitment {
    id: string
    title: string
    category: string
    description: string | null
    confidence: number | null
    status: string
    created_at: string
}

interface CommitmentsResponse {
    status: string
    count: number
    commitments: Commitment[]
}

interface Evidence {
    id: string
    source_url: string
    matched_text?: string | null
    evidence_text?: string | null
    created_at?: string | null
}

const categories = [
    'all',
    'subscription',
    'free_trial',
    'warranty',
    'return_policy',
    'privacy_policy',
    'service_agreement',
    'other',
]

function formatCategory(category: string) {
    return category.replaceAll('_', ' ').replace(/\b\w/g, letter =>
        letter.toUpperCase()
    )
}

function formatDate(date: string) {
    const parsed = new Date(date)

    if (Number.isNaN(parsed.getTime())) return 'Date unavailable'

    return parsed.toLocaleDateString('en-SG', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'Asia/Singapore',
    })
}

function formatStatus(status: string) {
    const labels: Record<string, string> = {
        pending_review: 'Pending Review',
        active: 'Active',
        archived: 'Archived',
        rejected: 'Rejected',
    }

    return labels[status] ?? formatCategory(status)
}

export default function CommitmentsPage() {
    const [commitments, setCommitments] = useState<Commitment[]>([])
    const [loading, setLoading] = useState(true)
    const [refreshing, setRefreshing] = useState(false)
    const [error, setError] = useState('')
    const [search, setSearch] = useState('')
    const [category, setCategory] = useState('all')
    const [status, setStatus] = useState('all')
    const [actionId, setActionId] = useState<string | null>(null)
    const [selectedCommitment, setSelectedCommitment] =
        useState<Commitment | null>(null)
    const [evidence, setEvidence] = useState<Evidence[]>([])
    const [evidenceLoading, setEvidenceLoading] = useState(false)
    const [evidenceError, setEvidenceError] = useState('')

    const loadCommitments = useCallback(async (isRefresh = false) => {
        if (isRefresh) setRefreshing(true)
        else setLoading(true)

        setError('')

        try {
            const response =
                await apiRequest<CommitmentsResponse>('/commitments')

            setCommitments(response.commitments ?? [])
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Unable to load commitments.'
            )
        } finally {
            setLoading(false)
            setRefreshing(false)
        }
    }, [])

    useEffect(() => {
        void loadCommitments()
    }, [loadCommitments])

    const filteredCommitments = useMemo(() => {
        return commitments.filter(item => {
            const matchesSearch =
                item.title.toLowerCase().includes(search.toLowerCase()) ||
                (item.description ?? '').toLowerCase().includes(search.toLowerCase())

            const matchesCategory =
                category === 'all' || item.category === category

            const matchesStatus =
                status === 'all' || item.status === status

            return matchesSearch && matchesCategory && matchesStatus
        })
    }, [commitments, search, category, status])

    const pendingCount = commitments.filter(
        item => item.status === 'pending_review'
    ).length

    const activeCount = commitments.filter(
        item => item.status === 'active'
    ).length

    const asyncReview = async (
        commitmentId: string,
        newStatus: 'active' | 'rejected'
    ) => {
        setActionId(commitmentId)
        setError('')

        try {
            await apiRequest(
                `/commitments/${commitmentId}/review`,
                {
                    method: 'PATCH',
                    body: JSON.stringify({ status: newStatus }),
                }
            )

            await loadCommitments(true)
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Unable to update commitment.'
            )
        } finally {
            setActionId(null)
        }
    }

    const openEvidence = async (commitment: Commitment) => {
        setSelectedCommitment(commitment)
        setEvidence([])
        setEvidenceError('')
        setEvidenceLoading(true)

        try {
            const response = await apiRequest<{
                evidence: Evidence[]
            }>(`/commitments/${commitment.id}/evidence`)

            setEvidence(response.evidence ?? [])
        } catch (err) {
            setEvidenceError(
                err instanceof Error
                    ? err.message
                    : 'Unable to load evidence.'
            )
        } finally {
            setEvidenceLoading(false)
        }
    }

    return (
        <div className="commitments-page">

            <section className="commitments-intro">
                <div>
                    <span className="commitments-eyebrow">
                        <Sparkles size={13} />
                        INTELLIGENCE CENTRE
                    </span>

                    <h2>Know what you've agreed to.</h2>

                    <p>
                        Every detected subscription, policy and agreement,
                        organised in one place.
                    </p>
                </div>

                <div className="commitments-intro-icon">
                    <ShieldCheck size={38} />
                </div>
            </section>

            <section className="commitments-stats">
                <div className="commitment-stat">
                    <div className="commitment-stat-icon violet">
                        <FileText size={19} />
                    </div>
                    <span>Total Commitments</span>
                    <strong>{commitments.length}</strong>
                    <small>All detected records</small>
                </div>

                <div className="commitment-stat">
                    <div className="commitment-stat-icon gold">
                        <Clock3 size={19} />
                    </div>
                    <span>Pending Review</span>
                    <strong>{pendingCount}</strong>
                    <small>Require your attention</small>
                </div>

                <div className="commitment-stat">
                    <div className="commitment-stat-icon green">
                        <CheckCircle2 size={19} />
                    </div>
                    <span>Active</span>
                    <strong>{activeCount}</strong>
                    <small>Approved commitments</small>
                </div>
            </section>

            <section className="commitments-section">
                <div className="commitments-section-heading">
                    <div>
                        <h3>Your commitments</h3>
                        <p>Review and manage what Oblivio discovers.</p>
                    </div>

                    <button
                        className="commitments-refresh"
                        onClick={() => void loadCommitments(true)}
                        disabled={refreshing || loading}
                        type="button"
                    >
                        <RefreshCw
                            size={15}
                            className={refreshing ? 'spinning' : ''}
                        />
                        Refresh
                    </button>
                </div>

                {error && (
                    <div className="commitments-error">
                        <AlertCircle size={17} />
                        <span>{error}</span>
                    </div>
                )}

                <div className="commitments-toolbar">
                    <div className="commitments-search">
                        <Search size={17} />
                        <input
                            type="text"
                            placeholder="Search commitments..."
                            value={search}
                            onChange={event => setSearch(event.target.value)}
                        />
                    </div>

                    <div className="commitments-filter">
                        <Filter size={15} />
                        <select
                            value={category}
                            onChange={event => setCategory(event.target.value)}
                        >
                            {categories.map(item => (
                                <option key={item} value={item}>
                                    {item === 'all'
                                        ? 'All Categories'
                                        : formatCategory(item)}
                                </option>
                            ))}
                        </select>
                    </div>

                    <select
                        className="commitments-status-filter"
                        value={status}
                        onChange={event => setStatus(event.target.value)}
                    >
                        <option value="all">All Statuses</option>
                        <option value="pending_review">Pending Review</option>
                        <option value="active">Active</option>
                        <option value="archived">Archived</option>
                        <option value="rejected">Rejected</option>
                    </select>
                </div>

                {loading ? (
                    <div className="commitments-state">
                        <LoaderCircle className="spinning" size={28} />
                        <p>Loading your commitments...</p>
                    </div>
                ) : filteredCommitments.length === 0 ? (
                    <div className="commitments-state">
                        <FileText size={34} />
                        <strong>
                            {commitments.length === 0
                                ? 'No commitments discovered yet'
                                : 'No matching commitments'}
                        </strong>
                        <p>
                            {commitments.length === 0
                                ? 'Scan a website to let Oblivio discover important terms and obligations.'
                                : 'Try changing your search or filters.'}
                        </p>
                    </div>
                ) : (
                    <div className="commitments-list">
                        {filteredCommitments.map(item => (
                            <article
                                className="commitment-card"
                                key={item.id}
                            >
                                <div className="commitment-card-main">
                                    <div className="commitment-category-icon">
                                        <FileText size={20} />
                                    </div>

                                    <div className="commitment-details">
                                        <div className="commitment-title-row">
                                            <h4>{item.title}</h4>
                                            <span className={`commitment-status ${item.status}`}>
                                                {formatStatus(item.status)}
                                            </span>
                                        </div>

                                        <span className="commitment-category">
                                            {formatCategory(item.category)}
                                        </span>

                                        <p>
                                            {item.description ||
                                                'No additional description available.'}
                                        </p>

                                        <div className="commitment-meta">
                                            <span>
                                                Detected {formatDate(item.created_at)}
                                            </span>

                                            {item.confidence !== null && (
                                                <span>
                                                    AI confidence: {Number(item.confidence).toFixed(1)}%
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="commitment-card-actions">
                                    <button
                                        className="commitment-evidence-button"
                                        onClick={() => void openEvidence(item)}
                                        type="button"
                                    >
                                        <ExternalLink size={14} />
                                        Evidence
                                    </button>

                                    {item.status === 'pending_review' && (
                                        <>
                                            <button
                                                className="commitment-approve-button"
                                                onClick={() => void asyncReview(item.id, 'active')}
                                                disabled={actionId === item.id}
                                                type="button"
                                            >
                                                {actionId === item.id
                                                    ? <LoaderCircle size={14} className="spinning" />
                                                    : <CheckCircle2 size={14} />}
                                                Approve
                                            </button>

                                            <button
                                                className="commitment-reject-button"
                                                onClick={() => void asyncReview(item.id, 'rejected')}
                                                disabled={actionId === item.id}
                                                type="button"
                                            >
                                                <XCircle size={14} />
                                                Reject
                                            </button>
                                        </>
                                    )}
                                </div>
                            </article>
                        ))}
                    </div>
                )}

                <div className="commitments-footer">
                    Showing {filteredCommitments.length} of {commitments.length} commitments
                </div>
            </section>

            {selectedCommitment && (
                <div
                    className="evidence-overlay"
                    onClick={() => setSelectedCommitment(null)}
                >
                    <section
                        className="evidence-modal"
                        onClick={event => event.stopPropagation()}
                    >
                        <div className="evidence-modal-heading">
                            <div>
                                <span>SUPPORTING RECORD</span>
                                <h3>{selectedCommitment.title}</h3>
                            </div>

                            <button
                                type="button"
                                aria-label="Close evidence"
                                onClick={() => setSelectedCommitment(null)}
                            >
                                <X size={19} />
                            </button>
                        </div>

                        {evidenceLoading ? (
                            <div className="commitments-state">
                                <LoaderCircle className="spinning" size={25} />
                                <p>Retrieving evidence...</p>
                            </div>
                        ) : evidenceError ? (
                            <div className="commitments-error">
                                {evidenceError}
                            </div>
                        ) : evidence.length === 0 ? (
                            <div className="commitments-state">
                                <FileText size={30} />
                                <strong>No evidence records found</strong>
                                <p>No supporting evidence is currently stored.</p>
                            </div>
                        ) : (
                            <div className="evidence-list">
                                {evidence.map(record => (
                                    <article key={record.id}>
                                        <p>
                                            {record.matched_text ||
                                                record.evidence_text ||
                                                'Supporting evidence'}
                                        </p>

                                        <a
                                            href={record.source_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            View source <ExternalLink size={13} />
                                        </a>
                                    </article>
                                ))}
                            </div>
                        )}
                    </section>
                </div>
            )}
        </div>
    )
}
