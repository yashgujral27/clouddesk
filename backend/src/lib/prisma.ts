import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client.ts";

// Read the PostgreSQL connection URL from .env
const connectionString = process.env.DATABASE_URL;

// Ensure the connection string exists
if (!connectionString) {
  throw new Error("DATABASE_URL is missing from .env");
}

// Create the PostgreSQL driver adapter
const adapter = new PrismaPg({
  connectionString,
});

// Create and export the Prisma database client
export const prisma = new PrismaClient({
  adapter,
});