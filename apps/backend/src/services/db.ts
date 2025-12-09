import { Pool } from "pg";
import logger from "../utils/logger.js";

const pool = new Pool({
    connectionString: process.env.DATABASE_URL
});

pool.on("error", (err) => {
    logger.error("PostgreSQL pool error", err);
});

pool.on("connect", () => {
    logger.info("PostgreSQL client connected");
});

export default {
    query: (text: string, params?: any[]) => pool.query(text, params),
    pool
};
