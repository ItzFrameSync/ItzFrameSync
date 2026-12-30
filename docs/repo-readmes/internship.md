# India Space Academy — Winter Internship (Advanced Drone Technology)

Documentation from my 6-week Winter Training Programme (**January 6 – February 25, 2026**) as an **Advanced Drone Technology Intern** at **India Space Academy**.

## Files in This Repository
- `India Space Academy.pdf` — Internship completion letter (1 page).
- `vtol_case_study (1).docx` — 19-page technical case study: *Control Systems Used in VTOL Drones (Tiltwing VTOL Platform)*.

## Case Study Highlights
- **Flight Controller & Firmware:** Pixhawk 4 (`STM32F765`, 216 MHz) running PX4 Autopilot (RTOS + mode state machine).
- **Sensors:** IMU (accelerometer + gyroscope at 1 kHz), GPS, magnetometer, and pitot-tube airspeed sensor.
- **Control Regimes:** Hover multirotor loops, transition blending matrix (`10–15 m/s` airspeed band), and fixed-wing cruise surfaces.
- **Safety & Analysis:** GPS-loss fallback, transition abort recovery, wind-gust rejection, and hover power trade-offs.

*Optional cleanup: consider renaming `vtol_case_study (1).docx` to `vtol_case_study.docx` and redacting personal enrollment numbers if you prefer higher public privacy.*
