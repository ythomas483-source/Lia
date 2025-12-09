import axios, { AxiosInstance } from "axios";

export interface N8NWebhookResponse {
    success: boolean;
    data?: any;
    error?: string;
}

export class N8NClient {
    private client: AxiosInstance;

    constructor(
        private baseUrl: string,
        private token?: string
    ) {
        this.client = axios.create({
            baseURL: baseUrl,
            headers: {
                "Content-Type": "application/json",
                ...(token && { Authorization: `Bearer ${token}` })
            }
        });
    }

    /**
     * Trigger an n8n webhook
     * @param path Webhook path (without /webhook/ prefix)
     * @param payload Data to send
     * @returns Response from n8n
     */
    async triggerWebhook(path: string, payload: any): Promise<N8NWebhookResponse> {
        try {
            const url = `/webhook/${path}`;
            const response = await this.client.post(url, payload);

            return {
                success: true,
                data: response.data
            };
        } catch (error: any) {
            console.error("n8n webhook error:", error.message);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Trigger a test webhook (for development)
     * @param path Webhook path
     * @param payload Data to send
     * @returns Response from n8n
     */
    async triggerTestWebhook(path: string, payload: any): Promise<N8NWebhookResponse> {
        try {
            const url = `/webhook-test/${path}`;
            const response = await this.client.post(url, payload);

            return {
                success: true,
                data: response.data
            };
        } catch (error: any) {
            console.error("n8n test webhook error:", error.message);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Execute a workflow by ID
     * @param workflowId Workflow ID
     * @param data Input data
     * @returns Execution result
     */
    async executeWorkflow(workflowId: string, data: any): Promise<N8NWebhookResponse> {
        try {
            const response = await this.client.post(`/workflows/${workflowId}/execute`, {
                data
            });

            return {
                success: true,
                data: response.data
            };
        } catch (error: any) {
            console.error("n8n workflow execution error:", error.message);
            return {
                success: false,
                error: error.message
            };
        }
    }
}
