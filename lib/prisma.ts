import "server-only";

import net from "node:net";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/lib/generated/prisma/client";
import { postgresConnectionString } from "@/lib/database-url";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

// Neon publishes AAAA records. On this Windows host those IPv6 connections
// time out, and Node does not fall back to the working IPv4 address.
function ipv4Stream() {
  const socket = new net.Socket();
  const connect = socket.connect.bind(socket);
  socket.connect = ((...args: Parameters<typeof socket.connect>) => {
    if (typeof args[0] === "number" && typeof args[1] === "string") {
      return connect({ port: args[0], host: args[1], family: 4 });
    }
    return connect(...args);
  }) as typeof socket.connect;
  return socket;
}

function createPrismaClient() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set.");
  }

  const adapter = new PrismaPg({
    connectionString: postgresConnectionString(connectionString),
    connectionTimeoutMillis: 15_000,
    stream: ipv4Stream,
  });
  return new PrismaClient({ adapter });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
