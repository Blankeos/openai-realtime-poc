// https://openai.github.io/openai-agents-js/guides/voice-agents/quickstart/

class OpenAIClient {
  async generateClientEphemeralToken(): Promise<GenerateClientEphemeralToken> {
    const response = await fetch("https://api.openai.com/v1/realtime/client_secrets", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        session: {
          type: "realtime",
          model: "gpt-realtime",
          // https://platform.openai.com/docs/guides/realtime-webrtc
          audio: { output: { voice: "marin" } },
        },
      }),
    })

    if (!response.ok) {
      throw new Error(`Failed to generate ephemeral token: ${response.statusText}`)
    }

    const data = await response.json()
    return data
  }
}

export const openAIClient = new OpenAIClient()

interface GenerateClientEphemeralToken {
  value: string
  expires_at: number
  session: {
    type: "realtime"
    object: "realtime.session"
    id: string
    model: "gpt-realtime"
    output_modalities: ["audio"]
    instructions: string
    tools: any[]
    tool_choice: "auto"
    max_output_tokens: "inf"
    tracing: null
    truncation: "auto"
    prompt: null
    expires_at: 0
    audio: {
      input: any
      output: any
    }
    include: null
  }
}
