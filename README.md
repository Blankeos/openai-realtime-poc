## openai-realtime-poc

Just a poc with the openai realtime voice API.

Goals

If it's check, I handled it here

- [x] Talk to a voice agent (basic)
- [ ] Tools
- [ ] Handoffs
- [ ] Guardrails
- [ ] Audio Interruptions
- [ ] Session History

Learnings

- Flow is just: Request an ephemeral key (our backend api) -> frontend -> create a realtime session and start it w/ the ephemeral key

Resources: https://openai.github.io/openai-agents-js/guides/voice-agents/quickstart/
