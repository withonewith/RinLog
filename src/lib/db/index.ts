import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const connectionString = process.env.DATABASE_URL!;

// Supabase는 연결 풀링을 위해 max: 1 권장 (서버리스 환경)
const client = postgres(connectionString, { max: 1 });

export const db = drizzle(client, { schema });
