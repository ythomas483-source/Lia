import dotenv from "dotenv";
dotenv.config();

import Fastify from "fastify";
import websocket from "@fastify/websocket";
import metricsPlugin from "./utils/metrics.js";
import segmentsRoutes from "./routes/segments.js";
import metricsRoute from "./routes/metrics.js";
import logger from "./utils/logger.js";

const fastify = Fastify({
    logger: logger as any
});

// Register plugins
await fastify.register(websocket);
await fastify.register(metricsPlugin);

// Health check endpoint
fastify.get("/", async () => ({
    ok: true,
    service: "lia-backend",
    version: "0.1.0",
    timestamp: new Date().toISOString()
}));

// Register routes
fastify.register(segmentsRoutes, { prefix: "/v1/segments" });
fastify.register(metricsRoute, { prefix: "/metrics" });

// WebSocket endpoint
fastify.register(async (fastify) => {
    fastify.get("/ws", { websocket: true }, (connection, req) => {
        const socket = connection.socket;

        logger.info("WebSocket client connected");

        socket.send(JSON.stringify({
            type: "welcome",
            message: "Connected to LIA backend",
            timestamp: Date.now()
        }));

        socket.on("message", (message) => {
            try {
                const data = JSON.parse(message.toString());
                logger.info("WebSocket message received", { data });

                // Echo back for now
                socket.send(JSON.stringify({
                    type: "echo",
                    data,
                    timestamp: Date.now()
                }));
            } catch (error) {
                logger.error("WebSocket message error", error);
            }
        });

        socket.on("close", () => {
            logger.info("WebSocket client disconnected");
        });

        socket.on("error", (error) => {
            logger.error("WebSocket error", error);
        });
    });
});

// Start server
const port = Number(process.env.PORT ?? 4000);
const host = "0.0.0.0";

try {
    await fastify.listen({ port, host });
    logger.info(`🚀 Backend server listening on http://${host}:${port}`);
    logger.info(`📊 Metrics available at http://${host}:${port}/metrics`);
    logger.info(`🔌 WebSocket available at ws://${host}:${port}/ws`);
} catch (err) {
    logger.error(err);
    process.exit(1);
}
