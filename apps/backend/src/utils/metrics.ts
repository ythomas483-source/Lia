import { FastifyPluginAsync } from "fastify";
import client from "prom-client";

client.collectDefaultMetrics({ prefix: "lia_" });

const httpDuration = new client.Histogram({
    name: "lia_http_request_duration_seconds",
    help: "HTTP request duration in seconds",
    labelNames: ["method", "route", "status_code"]
});

const metricsPlugin: FastifyPluginAsync = async (fastify) => {
    fastify.addHook("onRequest", async (request, reply) => {
        const end = httpDuration.startTimer();

        reply.raw.on("finish", () => {
            end({
                method: request.method,
                route: request.routerPath ?? request.url,
                status_code: reply.statusCode
            });
        });
    });
};

export default metricsPlugin;
export { client };
