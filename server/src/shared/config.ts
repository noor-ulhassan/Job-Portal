import "dotenv/config";
import { z } from "zod";


const envSchema = z.object({
    NODE_ENV: z.enum(["development", "production", "test"]),
    DATABASE_URL: z.string().url(),
    REDIS_URL: z.string().url(),
    PORT : z.coerce.number().int().positive().default(3000)

});

const parsed = envSchema.safeParse(process.env);

if(!parsed.success){
    console.error('✖ Invalid environment configuration', parsed.error.flatten().fieldErrors);
    process.exit(1);
}

export const config = parsed.data;

