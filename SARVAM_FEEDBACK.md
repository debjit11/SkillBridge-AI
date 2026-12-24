# Sarvam integration feedback · Engineering draft

**Evidence as of 25 December 2026** — Code inspection and isolated tests with synthetic responses. Live testing awaits authorization. This document records integration experience and leaves service quality open.

| Product | Implementation and local test findings | Evidence still needed |
|---|---|---|
| Sarvam LLM | The tutor expects explanation, example and next step. The parser accepts valid JSON inside Markdown fences and rejects missing or blank fields. Interview coaching uses a separate model configuration. | A real structured response, language fit and any provider error code |
| Saaras v4 | The browser converts a recording into mono 16 kHz PCM WAV. Tests exercise editable transcripts and rejection of invalid audio. | Actual transcription compared with a known phrase, including technical vocabulary |
| Bulbul v3 | The adapter decodes base64 WAV audio, checks the frame count and caches repeated requests. Browser playback controls were tested with simulated audio. | A real decodable recording and a human listening assessment |

## Developer experience

The app can keep the subscription key in a single backend adapter. The main integration work was mapping model-specific chat formats, validating generated fields and making browser recordings compatible with the speech endpoint. A valid HTTP response alone cannot establish that a lesson has all three fields or that a WAV is playable.

Earlier screenshots showed a connection failure and an unusable-response message. They contain insufficient evidence to attribute either event to the provider, network, model or parser. Current automated checks cover malformed replies and credit exhaustion. They provide no measurement of uptime, cost, speech accuracy or fluency.

## Languages and documentation

The interface checks covered English, Bengali and Hindi. They provide no basis for ranking live multilingual quality. No direct review of current vendor documentation was performed during this offline audit.

Suggested documentation additions include a model-by-model table of supported JSON modes, a complete browser microphone to WAV conversion example and a short round-trip example with sample rate, channel count and codec. A troubleshooting example showing how to distinguish malformed content, quota errors and transport timeouts would help developers avoid unnecessary retries.

## Pending live check

Use one synthetic lesson question and one short Bulbul phrase. Pass the generated audio in memory to Saaras. Check the lesson fields, WAV duration and the transcript against the phrase. Stop on a credit error. Record only sanitized observations. A synthesized voice round trip does not establish recognition quality for human speakers.
