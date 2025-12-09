import dotenv from "dotenv";
dotenv.config();

import { v4 as uuidv4 } from "uuid";
import { agenticAnswer } from "./agentic/agenticRag.js";
import logger from "./utils/logger.js";

async function main() {
    logger.info("🤖 LIA Agent starting...");

    // Sample test cases
    const testCases = [
        "Nous devons valider la route POST /users et ajouter tests",
        "Create a new feature for user authentication with OAuth2",
        "Debug the memory leak in the WebSocket connection handler"
    ];

    for (const testCase of testCases) {
        logger.info(`\n${"=".repeat(60)}`);
        logger.info(`Processing: ${testCase}`);
        logger.info("=".repeat(60));

        const reqId = uuidv4();

        try {
            const result = await agenticAnswer(testCase, { requestId: reqId });

            console.log("\n📊 AGENT RESULT:");
            console.log(JSON.stringify(result, null, 2));

            logger.info("✅ Processing completed successfully");
        } catch (error) {
            logger.error("❌ Error processing request", error);
        }

        // Wait a bit between requests to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 1000));
    }

    logger.info("\n🎉 All test cases completed");
}

// Run the agent
main().catch((error) => {
    logger.error("Fatal error in agent", error);
    process.exit(1);
});
