from pathlib import Path

root = Path("upstream")
p = root / "app/src/main/java/nodomain/freeyourgadget/gadgetbridge/service/devices/xiaomi/services/XiaomiRpkService.java"
s = p.read_text()
anchor = "        switch (cmd.getSubtype()) {"
assert s.count(anchor) == 1
s = s.replace(anchor, anchor + '''
            case 9:
                if (cmd.hasRpk() && cmd.getRpk().hasRpkMessage()) {
                    final RpkMessage incoming = cmd.getRpk().getRpkMessage();
                    if (incoming.hasApp() && incoming.hasPayload()
                            && "com.floya.ai.band9".equals(incoming.getApp().getId())
                            && incoming.getPayload().size() <= 1024) {
                        try {
                            final org.json.JSONObject request = new org.json.JSONObject(incoming.getPayload().toStringUtf8());
                            if ("ping".equals(request.optString("type")) && "FLOYA_PING".equals(request.optString("text"))) {
                                LOG.info("Floya ping received; queuing pong");
                                sendWearAppMessage(incoming.getApp().getId(),
                                        "FLOYA_PONG".getBytes(java.nio.charset.StandardCharsets.UTF_8));
                            }
                        } catch (org.json.JSONException e) {
                            LOG.debug("Invalid Floya test message");
                        }
                    }
                }
                return;
''', 1)
p.write_text(s)
# Separate package so the official installation is not overwritten.
p = root / "app/build.gradle.kts"
s = p.read_text()
anchor = '        getByName("release") {'
assert s.count(anchor) == 1
s = s.replace(anchor, '''        getByName("debug") {
            applicationIdSuffix = ".floyatest"
        }

''' + anchor, 1)
p.write_text(s)
