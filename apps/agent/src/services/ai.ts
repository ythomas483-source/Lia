import OpenAI from "openai";
import logger from "../utils/logger.js";

const client = new OpenAI({
    apiKey: process.env.OPENAI_KEY
});

export async function embedText(text: string): Promise<number[]> {
    try {
        const response = await client.embeddings.create({
            model: "text-embedding-ada-002",
            input: text
        });

        return response.data[0].embedding;
    } catch (error) {
        logger.error("Error generating embedding", error);
        // Return empty embedding on error
        return [];
    }
}

export async function similaritySearch(embedding: number[], topK: number = 5) {
    // Placeholder: In production, this would query pgvector or Pinecone
    // For now, return empty array
    logger.info("Similarity search requested", { embeddingLength: embedding.length, topK });

    // TODO: Implement actual vector similarity search
    // This would typically:
    // 1. Connect to vector database (pgvector, Pinecone, etc.)
    // 2. Perform cosine similarity search
    // 3. Return top K results with scores

    return [];
}

export async function processSegmentText(text: string) {
    const system = `You are LIA agent. Analyze the input text and output valid JSON with the following keys:
- clean_text: cleaned and normalized version of the input
- summary: brief summary of the content
- labels: array of relevant labels/tags
- next_steps: array of suggested next actions

Always return valid JSON.`;

    try {
        const resp = await client.chat.completions.create({
            model: "gpt-4",
            messages: [
                { role: "system", content: system },
                { role: "user", content: text }
            ],
            temperature: 0.1,
            response_format: { type: "json_object" }
        });

        const content = resp.choices?.[0]?.message?.content ?? "{}";

        try {
            return JSON.parse(content);
        } catch (e) {
            logger.error("AI returned invalid JSON", { content });
            return {
                clean_text: text,
                summary: "",
                labels: [],
                next_steps: []
            };
        }
    } catch (error) {
        logger.error("OpenAI API error", error);
        return {
            clean_text: text,
            summary: "",
            labels: [],
            next_steps: []
        };
    }
}
