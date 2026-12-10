import { Pool } from "pg";

let pool : Pool | null = null;

export const getPool = () => {
    if (!pool) {
        const connectionString = process.env.DATABASE_URL as string;

        if (!connectionString) {
            throw new Error("DATABASE_URL is not set");
        }

        pool = new Pool({
            connectionString,
            // ssl: {
            //     rejectUnauthorized: false
            // }
        });
    }
    return pool;
};

export async function closePool() {
    if (pool) {
        await pool.end();
        pool = null;
    }
}