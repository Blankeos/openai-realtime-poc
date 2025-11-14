import { Hono } from "hono"
import { openAIClient } from "@/server/lib/openai"

export const authController = new Hono().get("/token", async (c) => {
  const token = await openAIClient.generateClientEphemeralToken()
  return c.json(token)
})
