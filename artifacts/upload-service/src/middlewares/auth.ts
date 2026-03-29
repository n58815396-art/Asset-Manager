import type { FastifyRequest, FastifyReply } from "fastify";
import jwt from "jsonwebtoken";
import { config } from "../config/index.js";

export interface JWTPayload {
  userId: string;
  username?: string;
  iat?: number;
  exp?: number;
}

export async function verifyToken(request: FastifyRequest, reply: FastifyReply): Promise<void> {
  const authHeader = request.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    reply.status(401).send({ error: "Missing or invalid Authorization header" });
    return;
  }

  const token = authHeader.slice(7);
  try {
    const payload = jwt.verify(token, config.jwtSecret) as JWTPayload;
    (request as FastifyRequest & { user: JWTPayload }).user = payload;
  } catch {
    reply.status(401).send({ error: "Invalid or expired token" });
  }
}

export function getUserId(request: FastifyRequest): string {
  return ((request as FastifyRequest & { user?: JWTPayload }).user?.userId) ?? "anonymous";
}
