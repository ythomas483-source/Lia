import { processSegmentText } from "./ai.js";
import logger from "../utils/logger.js";

export async function processSegment(rawText: string) {
    logger.info("Processing segment", { rawText: rawText.substring(0, 50) });

    // Call agentic AI service
    const out = await processSegmentText(rawText);

    return {
        clean_text: out.clean_text ?? rawText,
        summary: out.summary ?? "",
        labels: out.labels ?? [],
        next_steps: out.next_steps ?? []
    };
}
