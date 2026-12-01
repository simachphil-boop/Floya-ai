# Floya AI

Xiaomi Smart Band 9 ↔ Android. The current build is an echo diagnostic for the assistant transport. Sending prompts to an AI provider and storing provider credentials on the phone are planned features.

## Install

1. Download the Android APK and the band RPK from a successful run of [Build Floya echo test](https://github.com/simachphil-boop/Floya-ai/actions/workflows/echo-build.yml).
2. Install the APK and pair the band normally in the Floya test instance of Gadgetbridge. The APK and RPK use `com.floya.ai.band9` and share the debug signing certificate for that run. Use the two artifacts from the same run because the certificate can change between runs.
3. Open the `.rpk` on the phone in the test instance of Gadgetbridge and install it on the connected band. If the band already has a version of Floya signed with a different certificate, replace that RPK. If Android rejects the APK with a provider conflict from another Gadgetbridge or Pebble installation, use a test phone without the conflicting provider.

## Check on a Smart Band 9

1. Open Floya on the band and send a ping. Record the status and any numeric Xiaomi error shown. A successful send callback and a received `FLOYA_PONG` are separate observations.
2. In the phone's Gadgetbridge log, look for the incoming RPK command and the queued reply. Record the band firmware version and whether the reply reached Floya. Avoid sharing Bluetooth keys, full device addresses, or raw user payloads.
3. To verify phone → band independently, enable the per-device intent API permission for watch app messages and send `FLOYA_PONG` via `SEND_WATCH_APP_MESSAGE` with `appId=com.floya.ai.band9` and the target `device`. [Gadgetbridge intent API](https://gadgetbridge.org/internals/automations/intents/#watch-app-messages-api)

The pinned Gadgetbridge schema defines `Command.rpk` (field 22), `Rpk.rpkMessage` (field 9), and `RpkMessage.app` and `payload` (fields 1 and 2). The field number and command subtype are separate. The outbound path already tests the launch (4), launched (6), message (8), and session-end (7) sequence against upstream fixtures. The inbound handler's subtype 9 and any firmware-specific acknowledgement still need a Band 9 trace. [Gadgetbridge upstream](https://codeberg.org/Freeyourgadget/Gadgetbridge)

The original callback that displayed `Send fail undefined` is absent from the source history. The Xiaomi API documents `fail(data, code)` and shows an event with `data` and `code` properties. Floya handles both forms so a timeout (204) and a disconnected session (1006) can be distinguished on the band. [Xiaomi Vela interconnect API](https://iot.mi.com/vela/quickapp/en/features/network/interconnect.html#connect-send-object)

Xiaomi's reference demo uses Mi Fitness with its wearable SDK, permission grant, and listener registration. Floya uses Gadgetbridge's direct RPK transport. The matching package and certificate satisfy the documented application identity requirement, while acceptance and routing on Smart Band 9 still need device testing. [Xiaomi interconnect development considerations](https://iot.mi.com/vela/quickapp/en/features/network/interconnect.html#development-considerations)
