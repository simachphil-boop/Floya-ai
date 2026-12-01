# Floya AI

Xiaomi Smart Band 9 ↔ Android assistant bridge.

## Status
Phone-to-watch delivery via Gadgetbridge SEND_WATCH_APP_MESSAGE was reported working in device testing. Watch-to-phone RPK command 9 is the next integration target; its exact protobuf schema must be verified against upstream source before implementing a handler.

## Design
- Separate RPK package `com.floya.ai.band9`, 192 × 490 display.
- Large three-character groups, vertical scrolling, individual character selection.
- Android bridge with explicit user opt-in for sending prompts to a configurable AI provider.
- API key stored locally on phone, never committed to this repository.
- Keep existing games and study applications unchanged.

## Upstream
https://codeberg.org/Freeyourgadget/Gadgetbridge

https://gadgetbridge.org/internals/automations/intents/

No installable APK or RPK is available from this repository yet.
