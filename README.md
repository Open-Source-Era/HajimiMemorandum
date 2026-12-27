# Hajimi Memo

> A cute, cozy daily-memo companion with a per-day archive, calendar switching, gentle reminders, and 25 rotating SVG mascots — packaged for Windows (Electron) and Android (Capacitor).

**Version:** 1.3.0 · **App ID:** `com.hajimi.memo`

## Features

- **Per-day independent archive** — every date stores its own tasks and completion state (`state.days["YYYY-MM-DD"]`). A new day starts blank; previous days freeze as read-only.
- **Calendar switching** — click the calendar in the top-left to open a month view with completion dots, jump to any day, and return to today with one tap.
- **Past / today / future views**
  - Past days: read-only, for browsing what you did.
  - Today: add, edit, delete, track progress, set reminders, and check off tasks.
  - Future days: plan ahead (add/edit/delete tasks, progress, reminders) but check-in is locked until that day arrives.
- **Daily quote** — the subtitle beside the date rotates through 41 encouraging lines, one deterministic quote per calendar day (no repeats on consecutive days).
- **Progress & history** — each task can keep timestamped progress updates and a collapsible history.
- **Reminders** — per-task date/time, vibration and ringtone options (built-in or custom upload), plus native system-level alarms on Windows and Android (exact alarms, full-screen alert, boot persistence).
- **25 mascots, auto-rotating** — 12 Chinese zodiac animals plus popular pets, drawn as shared SVGs. The main companion randomly switches every 45 seconds; a periodic caring line appears every ~32 seconds.
- **Roaming little pets** — 7 on desktop / 3 on mobile wander through empty screen areas and react to taps.
- **Floating desktop pet (Windows)** — a transparent, always-on-top companion window with tray-resident system notifications.

## Screenshots

> Screenshot slots — drop images here when available.

| Main view (today) | Calendar & day switching | Windows floating pet | Android |
| --- | --- | --- | --- |
| `docs/screenshots/main.png` | `docs/screenshots/calendar.png` | `docs/screenshots/desktop-pet.png` | `docs/screenshots/android.png` |

## Build

### Prerequisites

- Node.js 18+ and npm
- Python 3 (used by the local preview server)
- Java JDK (for Android builds)
- Android SDK (set `ANDROID_HOME`, otherwise defaults to `E:\AndroidSDK`)
- Windows package build uses a locally cached Electron `electron-v*-win32-x64.zip`

### One-command build (Windows host)

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\build.ps1 -Target All
```

Targets: `All`, `Windows`, or `Android`.

- `Windows` unpacks the cached Electron runtime into `dist/win/HajimiMemo-<timestamp>/`, bundles the web core (`app/`) and Electron shell (`electron/`), renames the executable to `哈吉米备忘录.exe`, and zips it.
- `Android` runs `npx cap sync android`, then `gradlew assembleRelease` (using Aliyun/Tencent mirrors configured by `build.ps1`) and copies the signed APK to `dist/android/`.

### Android signing

Release builds sign with `hajimi-release.jks` (excluded from git). This keystore must be placed at the repository root before building a signed release APK. The signing config in `android/app/build.gradle` currently reads the store and key passwords from the Gradle file.

### Quick local preview

```powershell
cd app
python -m http.server 8765
```

Then open `http://127.0.0.1:8765/index.html`.

## Project structure

```
.
├── app/                      # Shared Web core (used by both shells)
│   ├── index.html            # State, UI, render, handlers, native bridge shim
│   ├── mascot.js             # 25 SVG mascots, moods, caring quotes
│   ├── pets.js               # Roaming small pets
│   ├── calendar.js           # Expandable month calendar with completion dots
│   ├── sw.js                 # Service worker (network-first navigation)
│   ├── manifest.webmanifest  # PWA manifest
│   └── icons/                # App icons
├── electron/                 # Windows shell
│   ├── main.js               # Tray-resident app + system notifications + floating pet
│   ├── preload.js            # Bridge to the Web core
│   ├── pet.html / pet-preload.js  # Transparent floating desktop pet window
│   ├── audio-player.html     # Custom ringtone playback
│   └── package-packaged.json # Packaged app manifest
├── android/                  # Android (Capacitor) shell
│   └── app/src/main/java/com/hajimi/memo/  # Native alarm module
├── build.ps1                 # One-command build for both targets
├── capacitor.config.json     # Capacitor configuration
└── package.json
```

## License

MIT — see [LICENSE](LICENSE).
