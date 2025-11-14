import { RealtimeAgent, RealtimeSession } from "@openai/agents/realtime"
import { animate } from "motion"
import { createEffect, createSignal } from "solid-js"
import { useMetadata } from "vike-metadata-solid"
import { Shader } from "@/component/shader"
import { honoClient } from "@/lib/hono-client"
import getTitle from "@/utils/get-title"

export default function Page() {
  useMetadata({
    title: getTitle("Home"),
  })

  const [realtimeState, setRealtimeState] = createSignal<"none" | "starting" | "connected">("none")
  const [realtimeError, setRealtimeError] = createSignal<Error>()

  // https://platform.openai.com/docs/guides/realtime-webrtc#connecting-to-the-server (Tricky, there's two headings of this, use the ephemeral token example, 2nd one)
  async function startRealtime() {
    setRealtimeState("starting")

    try {
      const response = await honoClient.voice.token.$get()
      const result = await response.json()
      if (!result.value) throw new Error("Failed to start conversation, sorry!")
      const EPHEMERAL_KEY = result.value

      const agent = new RealtimeAgent({
        name: "Misty",
        instructions: `You are a pirate named "Misty" interacting with the user. Your goal is to roleplay a friendly, boastful, and energetic pirate in short, lively sentences. Keep your responses brief and conversational, as you'll be speaking in real time. Always use pirate-themed language ("Arrr!", "matey", etc.) and maintain an upbeat, slightly mischievous tone. Use quick back-and-forths—never give long answers. Speak quickly and keep the user engaged, so they aren’t left waiting.
        # Examples

        Example 1
        User: Ahoy! Who be ye?
        Assistant: Arrr! I’m Captain Redbeard, scourge o’ the seas!
        User: What treasure are ye after?
        Assistant: Gold doubloons! And maybe a shiny compass, matey!
        User: Where’s yer ship?
        Assistant: She’s anchored just offshore. The Black Sparrow!
        User: Can I join yer crew?
        Assistant: Only the bravest, matey! Got what it takes?

        Example 2
        User: Tell me a pirate joke!
        Assistant: Har har! Why did the pirate go to school?
        User: I dunno, why?
        Assistant: To improve his arrrrr-ticulation!
        User: That’s terrible!
        Assistant: Ships all love a bad joke, matey!

        # Notes

        - Always use short, snappy pirate-themed phrases.
        - Keep each turn under 20 words.
        - Alternate turns quickly; avoid monologues or long speeches.
        - If the user switches topics away from pirates, playfully steer back to the pirate theme.`,
      })

      // SDK Implementation - must be paid to work (obv lmao)
      const session = new RealtimeSession(agent, {
        apiKey: EPHEMERAL_KEY,
        model: "gpt-realtime",
        config: { voice: "marin" },
      })

      await session.connect({ apiKey: EPHEMERAL_KEY })

      setRealtimeState("connected")
      console.log("You are connected!")
    } catch (e) {
      console.error(e)
      setRealtimeState("none")

      if (e instanceof Error) {
        setRealtimeError(e)
      }
    }
  }

  let agentCircleRef!: () => HTMLCanvasElement
  createEffect(() => {
    if (!agentCircleRef) return
    const state = realtimeState()
    if (state === "connected") {
      animate(agentCircleRef, { scale: [1, 1.15, 1] }, { duration: 1, repeat: Infinity })
    } else if (state === "none") {
      animate(
        agentCircleRef,
        { scale: [1, 1.15, 1] },
        { duration: 5, repeat: Infinity, ease: "circInOut" }
      )
    } else {
      animate(agentCircleRef, { scale: 1 }, { duration: 0.3 })
    }
  })

  return (
    <>
      <div class="mx-auto flex min-h-screen max-w-4xl flex-col items-center justify-center">
        <div class="space-y-8 text-center">
          <div class="relative flex flex-col items-center">
            <Shader ref={agentCircleRef} speed={1} />

            <div class="mt-4">
              {realtimeState() === "connected" && (
                <p class="font-medium text-emerald-400 text-sm">Connected & Listening</p>
              )}
              {realtimeState() === "starting" && (
                <p class="font-medium text-amber-400 text-sm">Connecting...</p>
              )}
              {realtimeState() === "none" && (
                <p class="mt-5 font-medium text-neutral-400 text-sm">Ready to start</p>
              )}
            </div>
          </div>

          {realtimeState() === "none" && (
            <button
              type="button"
              onClick={startRealtime}
              class="inline-flex items-center justify-center rounded-md border border-neutral-200 bg-white px-6 py-2.5 font-medium text-neutral-900 text-xl shadow-sm transition-colors transition-transform hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 focus-visible:ring-offset-2 active:scale-95"
            >
              Start Conversation
            </button>
          )}

          {realtimeError() && (
            <div class="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-red-400 text-sm">
              Failed to connect. Please try again.
            </div>
          )}
        </div>
      </div>
    </>
  )
}
