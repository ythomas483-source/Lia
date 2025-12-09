/**
 * Core types and interfaces shared across LIA applications
 */

export type ActionRequest = {
    requestId: string;
    type: "github_issue" | "notion_page" | "slack_post" | "calendar_event" | string;
    payload: Record<string, any>;
    confidence?: number;
    metadata?: Record<string, any>;
};

export type ActionResponse = {
    requestId: string;
    status: "success" | "error" | "pending";
    result?: any;
    error?: string;
    timestamp: string;
};

export type Meeting = {
    id: string;
    title?: string;
    createdAt: Date;
    language?: string;
    participants?: any;
    status: string;
};

export type Segment = {
    id: string;
    meetingId: string;
    rawText: string;
    cleanText?: string;
    autoLabel?: string;
    userLabel?: string;
    summary?: string;
    vector?: any;
    status: string;
    createdAt: Date;
};

export type ProcessedSegment = {
    clean_text: string;
    summary: string;
    labels: string[];
    next_steps?: string[];
};

export type WebSocketMessage = {
    type: "welcome" | "segment" | "echo" | "error";
    data?: any;
    timestamp?: number;
    message?: string;
};
