import { processSegmentText, embedText, similaritySearch } from "../services/ai.js";
import logger from "../utils/logger.js";

export interface AgenticRagResult {
    processed: {
        clean_text: string;
        summary: string;
        labels: string[];
        next_steps: string[];
    };
    related: any[];
    final: {
        final_answer?: string;
        steps?: string[];
        confidence?: number;
    };
}

export async function agenticAnswer(
    text: string,
    meta: { requestId?: string } = {}
): Promise<AgenticRagResult> {
    logger.info("Starting agentic RAG process", { requestId: meta.requestId });

    // Step 1: Classify and clean the input text
    logger.info("Step 1: Processing and classifying text");
    const processed = await processSegmentText(text);

    // Step 2: Generate embedding and retrieve context
    logger.info("Step 2: Generating embedding and searching for related content");
    const embedding = await embedText(processed.clean_text ?? text);
    const related = await similaritySearch(embedding, 5);

    // Step 3: Assemble chain-of-thought prompt with context
    logger.info("Step 3: Assembling augmented prompt with context");
    const context = related.map((r: any) => r.clean_text || r.text).join("\n");

    const augmentedPrompt = `Context from knowledge base:
${context || "No relevant context found."}

User Input:
${text}

Based on the context and input, provide a comprehensive answer. Return JSON with:
- final_answer: your complete response
- steps: array of reasoning steps you took
- confidence: confidence score 0-1

Always return valid JSON.`;

    // Step 4: Get final answer with chain-of-thought reasoning
    logger.info("Step 4: Generating final answer");
    const final = await processSegmentText(augmentedPrompt);

    logger.info("Agentic RAG process completed", {
        requestId: meta.requestId,
        relatedCount: related.length,
        hasAnswer: !!final.final_answer
    });

    return {
        processed: {
            clean_text: processed.clean_text ?? text,
            summary: processed.summary ?? "",
            labels: processed.labels ?? [],
            next_steps: processed.next_steps ?? []
        },
        related,
        final
    };
}
