import "dotenv/config";
import { defineConfig, env } from "prisma/config";
import { postgresConnectionString } from "./lib/database-url";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // Migrations should use the direct Neon connection when one is set.
    url: postgresConnectionString(process.env.DIRECT_URL || env("DATABASE_URL")),
  },
});
