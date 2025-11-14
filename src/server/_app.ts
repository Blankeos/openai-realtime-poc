import { Hono } from "hono"
import { csrf } from "hono/csrf"
import { authController as voiceController } from "./modules/auth/voice.controller"

const app = new Hono()

app.use(csrf())

export const appRouter = app
  // Extends routes here...
  .route("/voice", voiceController)

export type AppRouter = typeof appRouter
