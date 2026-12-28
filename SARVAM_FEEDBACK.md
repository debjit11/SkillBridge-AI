# Sarvam integration feedback · Engineering draft

All three live checks returned HTTP 200 on [SkillBridge AI](https://skillbridge-ai-6pjp.onrender.com). Help directed a learner to the Python roadmap. Bulbul generated 1.536 seconds of 16 kHz WAV audio. Saaras transcribed "I am learning Python today." exactly. The shared attempt counter rose from 0 to 3 of 20. This English synthetic sample covers the Help workflow and speech round trip. Human microphone input, Hindi and Bengali speech, and interview generation still need live evaluation.

| Product | Implementation and local test findings | Additional evaluation |
|---|---|---|
| Sarvam LLM | The tutor expects explanation, example and next step. The parser accepts valid JSON inside Markdown fences and rejects missing or blank fields. Interview coaching uses a separate model configuration. | Multilingual lesson generation and interview feedback |
| Saaras v4 | The browser converts a recording into mono 16 kHz PCM WAV. Tests exercise editable transcripts and rejection of invalid audio. | Human recordings with technical vocabulary |
| Bulbul v3 | The adapter decodes base64 WAV audio, checks the frame count and caches repeated requests. Browser playback controls were tested with simulated audio. | Human listening assessment |

## Developer experience

The app can keep the subscription key in a single backend adapter. The main integration work was mapping model-specific chat formats, validating generated fields and making browser recordings compatible with the speech endpoint. A valid HTTP response alone cannot establish that a lesson has all three fields or that a WAV is playable.

Earlier screenshots showed a connection failure and an unusable-response message. They contain insufficient evidence to attribute either event to the provider, network, model or parser. Current automated checks cover malformed replies and credit exhaustion. They provide no measurement of uptime, cost, speech accuracy or fluency.

## Languages and documentation

The interface checks covered English, Bengali and Hindi. They provide no basis for ranking live multilingual quality. No direct review of current vendor documentation was performed during this offline audit.

Suggested documentation additions include a model-by-model table of supported JSON modes, a complete browser microphone to WAV conversion example and a short round-trip example with sample rate, channel count and codec. A troubleshooting example showing how to distinguish malformed content, quota errors and transport timeouts would help developers avoid unnecessary retries.
