import { FastifyPluginAsync } from "fastify";
import { client } from "../utils/metrics.js";

const metricsRoute: FastifyPluginAsync = async (fastify) => {
    fastify.get("/", async (request, reply) => {
        reply.header("Content-Type", client.register.contentType);
        return client.register.metrics();
    });
};

export default metricsRoute;
