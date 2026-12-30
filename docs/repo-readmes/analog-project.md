# ESP32 8-Channel Relay Home Automation Module

> **Security Action Reminder:** Slide 6 of `8relaymodule.odp` currently displays a hardcoded Wi-Fi SSID and password in a screenshot. Rotate that hotspot/Wi-Fi password and replace that slide with a redacted placeholder (`YOUR_WIFI_SSID` / `YOUR_WIFI_PASSWORD`) before sharing widely.

Team hardware/embedded IoT project controlling an **8-channel 5V active-LOW relay module** using a **DOIT ESP32 DevKit V1 (`ESP32-WROOM-32`)**.

## Key Features
- Dual control interface:
  - **HTTP Web Server (port 80):** `/`, `/set`, `/toggle`, `/status` JSON API with 3-second polling UI.
  - **Bluetooth Classic Serial:** `ONx`, `OFFx`, `TOGx`, `ALLON`, `ALLOFF`, `STATUS`.
- Active-LOW relay switching logic with `JD-VCC` isolation notes for coil vs logic power.
- Breadboard prototype photos and terminal/web UI screenshots included inside `8relaymodule.odp` (14 slides).

## Suggested Next Additions
- Upload the actual Arduino `.ino` sketch (with `WIFI_SSID` / `WIFI_PASSWORD` placeholders!)
- Rename repository or add topics (`esp32`, `relay-module`, `home-automation`, `iot`, `arduino`)
