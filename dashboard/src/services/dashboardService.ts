
import { apiRequest } from './api'

export interface Commitment {
    id: string
    title: string
    category: string
    status: string
    created_at: string
}

export interface Website {
    id: string
    domain: string
    created_at: string
}

export interface Deadline {
    id: string
    title: string
    due_at: string
    reminder_enabled: boolean
}

export interface RecentScan {
    id: string
    page_url: string
    page_title: string
    status: string
    created_at: string
}

interface ApiResponse {
    status: string
    count: number
    [key: string]: unknown
}

export async function getDashboardData() {
    const [
        commitmentResponse,
        websiteResponse,
        deadlineResponse,
        scanResponse
    ] = await Promise.all([
        apiRequest<ApiResponse>('/commitments'),
        apiRequest<ApiResponse>('/websites'),
        apiRequest<ApiResponse>('/deadlines'),
        apiRequest<ApiResponse>('/scans/recent'),
    ])

    return {
        commitments: commitmentResponse.commitments as Commitment[],
        websites: websiteResponse.websites as Website[],
        deadlines: deadlineResponse.deadlines as Deadline[],
        recentScans: scanResponse.scans as RecentScan[],
    }
}
