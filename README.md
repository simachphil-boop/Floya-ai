# Floya AI

Xiaomi Smart Band 9 ↔ Android assistant, with the Android app forwarding questions to the selected model.

## Install

1. Download the Android APK and the band RPK from a successful run of [Build Floya echo test](https://github.com/simachphil-boop/Floya-ai/actions/workflows/echo-build.yml).
2. Install the APK and pair the band normally in the Floya test instance of Gadgetbridge. The APK and RPK use `com.floya.ai.band9` and share the debug signing certificate for that run. Use the two artifacts from the same run because the certificate can change between runs.
3. Open the `.rpk` on the phone in the test instance of Gadgetbridge and install it on the connected band. If the band already has a version of Floya signed with a different certificate, replace that RPK. If Android rejects the APK with a provider conflict from another Gadgetbridge or Pebble installation, use a test phone without the conflicting provider.

## Try Floya chat

1. Load a model on the same Android phone using PocketPal or ServLlama. Start only one server at a time on `http://127.0.0.1:8080/v1`. In PocketPal use **Serve the loaded model**. In ServLlama use **Server**, select the installed model, and select **Localhost**. Floya's local client expects the server on this phone with LAN access off and the optional API key empty.
2. Launch Floya from the phone as described below if opening it manually leaves the link closed.
3. On the band, scroll down to a character and tap its key. Each row has up to three separate keys. The list stays at the same position while typing. Use **РУ/EN** to change the keyboard and **Спросить** to send. The reply appears above **К вопросу**. Each question starts a new model conversation.
4. Use **Проверить связь** on the band to open the existing Ping and diagnostics screen.

### Use online DeepSeek

In the phone app, open **Settings → Модель Floya**. For the official API, use `https://api.deepseek.com/chat/completions` and `deepseek-flash`. Enter your API key on the phone and enable online requests. Your questions go to the selected provider. The local model remains available by turning off online requests or by explicitly enabling local fallback. [DeepSeek API pricing](https://api-docs.deepseek.com/quick_start/pricing/) · [DeepSeek terms](https://cdn.deepseek.com/policies/en-US/deepseek-terms-of-use.html)

### Reopen Floya after leaving it on the band

Floya checks the interconnect state again when its screen opens. If the Band 9 firmware reports a closed session, use the **Floya AI** tile in Android Quick Settings, then open Floya on the band. To add the tile, fully expand Quick Settings and open its editor. **Gadgetbridge → Smart Band 9 → App manager → Floya AI → Start** sends the same authenticated launch command. On tested firmware, the session may close when you swipe out of Floya. [Xiaomi interconnect API](https://iot.mi.com/vela/quickapp/en/features/network/interconnect.html)

### Use Floya with the phone screen off

In PocketPal settings, turn off **Auto Offload/Load** so the model stays loaded when PocketPal goes into the background. Keep **Serve the loaded model** on, with network access for other devices off. Lock the phone with the power button and send a short question from the band.

If PocketPal stops serving in the background on Huawei, open Android **Settings → App launch → PocketPal → Manage manually** and enable **Run in background**. Menu names vary by Android version. [Huawei background app guide](https://consumer.huawei.com/nz/support/content/en-us00428704/)

**Телефон получил вопрос** means Gadgetbridge received the request and is waiting for the selected model. If the band never shows this message, check the Floya link with **Ping phone**. If PocketPal becomes unreachable, open it again, load the model, and verify **Serving** before repeating the test.

## Check on a Smart Band 9

1. Open Floya on the band, select **Проверить связь** and press **Ping phone**. **Sent, waiting for reply…** records the Xiaomi send callback. **Phone replied** records receipt of `FLOYA_PONG`. If either step fails, select **Diagnose link** and record the status and numeric Xiaomi error.
2. In the phone's Gadgetbridge log, look for the incoming RPK command and the reply sent in the open RPK session. Record the band firmware version and whether the reply reached Floya. Avoid sharing Bluetooth keys, full device addresses, or raw user payloads.
3. To verify phone → band independently, enable the per-device intent API permission for watch app messages and send `FLOYA_PONG` via `SEND_WATCH_APP_MESSAGE` with `appId=com.floya.ai.band9` and the target `device`. [Gadgetbridge intent API](https://gadgetbridge.org/internals/automations/intents/#watch-app-messages-api)

With the test app running, use Android Debug Bridge and set the device address locally.

```sh
adb shell am broadcast -p com.floya.ai.band9 \
  -a nodomain.freeyourgadget.gadgetbridge.command.SEND_WATCH_APP_MESSAGE \
  --es device '<BAND_MAC>' --es appId com.floya.ai.band9 --es payload FLOYA_PONG
```

The pinned Gadgetbridge schema defines `Command.rpk` (field 22), `Rpk.rpkMessage` (field 9), and `RpkMessage.app` and `payload` (fields 1 and 2). The field number and command subtype are separate. The outbound path already tests the launch (4), launched (6), message (8), and session-end (7) sequence against upstream fixtures. A Smart Band 9 trace confirmed incoming Floya pings on subtype 9. The band sent subtype 6 when launched externally, but withheld it in the observed attempts to launch Floya again after an inbound ping. Floya now sends the echo on the open session. Delivery to the RPK with that change still needs a device test. [Gadgetbridge upstream](https://codeberg.org/Freeyourgadget/Gadgetbridge)

The original callback that displayed `Send fail undefined` is absent from the source history. The Xiaomi API documents `fail(data, code)` and shows an event with `data` and `code` properties. Floya handles both forms so a timeout (204) and a disconnected session (1006) can be distinguished on the band. [Xiaomi Vela interconnect API](https://iot.mi.com/vela/quickapp/en/features/network/interconnect.html#connect-send-object)

Xiaomi's reference demo uses Mi Fitness with its wearable SDK, permission grant, and listener registration. Floya uses Gadgetbridge's direct RPK transport. The matching package and certificate satisfy the documented application identity requirement, while acceptance and routing on Smart Band 9 still need device testing. [Xiaomi interconnect development considerations](https://iot.mi.com/vela/quickapp/en/features/network/interconnect.html#development-considerations)
