import { FastifyPluginAsync } from "fastify";
import { z } from "zod";
import db from "../services/db.js";
import { processSegment } from "../services/processor.js";
import logger from "../utils/logger.js";

const segmentsRoutes: FastifyPluginAsync = async (fastify) => {
    // POST /v1/segments - Create a new segment
    fastify.post("/", async (request, reply) => {
        const bodySchema = z.object({
            meetingId: z.string().uuid(),
            rawText: z.string().min(1),
            timestampStart: z.number().optional(),
            timestampEnd: z.number().optional(),
            speaker: z.string().optional()
        });

        const parsed = bodySchema.safeParse(request.body);
        if (!parsed.success) {
            return reply.status(400).send({
                error: "Validation failed",
                details: parsed.error.errors
            });
        }

        const { meetingId, rawText, timestampStart, timestampEnd, speaker } = parsed.data;

        try {
            // Process via agentic pipeline
            const processed = await processSegment(rawText);

            // Insert into database
            const res = await db.query(
                `INSERT INTO "Segment"("meetingId","rawText","cleanText","summary","autoLabel","createdAt")
         VALUES($1,$2,$3,$4,$5,NOW()) RETURNING *`,
                [
                    meetingId,
                    rawText,
                    processed.clean_text,
                    processed.summary,
                    processed.labels?.[0] ?? null
                ]
            );

            const segment = res.rows?.[0];

            // Broadcast to WebSocket clients
            const wsClients = (fastify as any).websocketServer?.clients;
            if (wsClients) {
                wsClients.forEach((client: any) => {
                    if (client.readyState === 1) {
                        client.send(JSON.stringify({
                            type: "segment",
                            data: segment
                        }));
                    }
                });
            }

            logger.info("Segment created", { segmentId: segment.id });

            return {
                status: "ok",
                segment,
                processed
            };
        } catch (error) {
            logger.error("Error creating segment", error);
            return reply.status(500).send({
                error: "Internal server error"
            });
        }
    });

    // GET /v1/segments/:id - Get a segment by ID
    fastify.get("/:id", async (request, reply) => {
        const paramsSchema = z.object({
            id: z.string().uuid()
        });

        const parsed = paramsSchema.safeParse(request.params);
        if (!parsed.success) {
            return reply.status(400).send({
                error: "Invalid segment ID"
            });
        }

        const { id } = parsed.data;

        try {
            const res = await db.query(
                `SELECT * FROM "Segment" WHERE id = $1`,
                [id]
            );

            if (res.rows.length === 0) {
                return reply.status(404).send({
                    error: "Segment not found"
                });
            }

            return {
                status: "ok",
                segment: res.rows[0]
            };
        } catch (error) {
            logger.error("Error fetching segment", error);
            return reply.status(500).send({
                error: "Internal server error"
            });
        }
    });
};

export default segmentsRoutes;
