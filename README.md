# TinyHand Windows (Desktop Edition)

[![Windows 10/11](https://img.shields.io/badge/Platform-Windows%2010%20%7C%2011-0078D6?logo=windows&logoColor=white)](https://github.com/wajahat-alip/tinyhand-windows)
[![Release v1.1.0](https://img.shields.io/badge/Release-v1.1.0-3B82F6?logo=github&logoColor=white)](https://github.com/wajahat-alip/tinyhand-windows/releases/tag/v1.1.0)
[![VirusTotal Scan Report](https://img.shields.io/badge/VirusTotal-Scan%20Report-394EFF?logo=virustotal&logoColor=white)](https://www.virustotal.com/gui/file/31b5fee914a48272fa65b01dc8f32390ffd04e9340fe3b40891bbe13df5ca433/detection)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](https://opensource.org/licenses/MIT)
[![Web Showcase](https://img.shields.io/badge/Web%20Showcase-Live%20Demo-blue)](https://wajahat-alip.github.io/tinyhand-windows/)

> **Website & Interactive Demo:** [https://wajahat-alip.github.io/tinyhand-windows/](https://wajahat-alip.github.io/tinyhand-windows/)

[![TinyHand Windows — Hero & Live Interactive Stage](assets/readme-preview.png)](https://wajahat-alip.github.io/tinyhand-windows/)

A polished, zero-lag, permanently click-through Windows native presentation pointer inspired by [`nilbuild/tinyhand`](https://github.com/nilbuild/tinyhand), featuring telescopic rod kinematics, all 36 original 3D hand styles, custom animated vector pointers, smooth Chaikin-stabilized screen ink, auditorium spotlight mode, a frosted-glass HUD capsule, and a Dual-Theme Frosted-Glass Settings suite.

---

## Features

- **Dual-Theme Frosted-Glass Settings Window**:
  - Frameless **Dark Graphite** & **Soft Light Gray** translucent modes powered by a unified QSS stylesheet (`DARK_THEME` / `LIGHT_THEME`) and native Windows DWM blur-behind translucency.
  - Instant theme switching via a top-right **Sun/Moon vector toggle**, paired with **6 colorful rounded-square sidebar icons** (`24×24` vector badges).
- **Live Interactive Preview Canvas**:
  - Test hand styles, pointer scaling (`XS`–`XL`), silhouette drop shadows, ink colors, rainbow spectrum trails, Chaikin-smoothed ink curves, expanding click ripple rings, comic pop bubbles, and cinema spotlight live inside the Settings preview box.
- **Searchable Pointer Gallery & Custom Hands**:
  - Browse all 36 3D PNG hands + 4 animated vector pointers (`Cat Paw`, `Magic Wand`, `Boxing Glove`, `Cyber Laser`), or upload your own transparent PNG pointer.
- **Custom Audio & Hotkeys**:
  - Built-in WAV tap presets (`Boop`, `Click`, `Pop`, `Thock`, `Wood`, `Squeak`), custom WAV/MP3 sound uploads, volume slider, configurable **Hold-to-Draw** modifier (`Shift`/`Alt`/`Ctrl`), rebindable global hotkeys, and optional Windows startup.
- **60fps Sub-Pixel Kinematics & Zero Click Blocking**:
  - 1:1 locked fingertip tracking via `QCursor.pos()` and `GetAsyncKeyState` polling with zero low-level mouse hooks.
  - Permanent `WS_EX_TRANSPARENT` click-through overlay so Zoom, Teams, OBS, browsers, and IDEs never lose clicks.
- **Auditorium Spotlight Mode & Frosted Floating HUD**:
  - Smooth radial vignette (`Ctrl + Alt + S`), DPI-aware floating capsule with inline SVG vector controls, and collapse-to-orb mode.

---

## Keyboard Shortcuts (Default)

| Shortcut | Action |
|---|---|
| `Ctrl + Alt + H` | Toggle pointer visibility ON / OFF |
| `Ctrl + Alt + D` | Toggle live screen drawing mode |
| `Ctrl + Alt + S` | Toggle Cinema Spotlight mode |
| `Ctrl + Alt + X` | Clear all screen ink drawings |
| `Hold Shift` *(configurable)* | Temporary Hold-to-Draw modifier |
| `Esc` | Exit Spotlight mode or toggle pointer |

*(All shortcuts can be customized inside **Settings → General**.)*

---

## How to Run

### Standalone Executable (Recommended for End Users)

1. Download **`TinyHandWindows-v1.1.0-win64.zip`** from the [v1.1.0 GitHub Release](https://github.com/wajahat-alip/tinyhand-windows/releases/tag/v1.1.0).
2. Extract the `.zip` archive and double-click **`TinyHandWindows.exe`** — zero Python installation or admin rights required.
3. Persistent settings and custom uploaded hands/sounds are saved automatically under `%LOCALAPPDATA%\TinyHandWindows\`.

#### Security & Verification

- **Official `.zip` SHA-256 (`v1.1.0`):**
  ```text
  914dfdafa9e861fa260f73417ca9a01f3daf77f62e84d3a1972c9454811266cd
  ```
  Verify locally in PowerShell (`Get-FileHash TinyHandWindows-v1.1.0-win64.zip -Algorithm SHA256`) or Command Prompt (`certutil -hashfile TinyHandWindows-v1.1.0-win64.zip SHA256`).
- **Transparent Open-Source Builds:** Compiled directly from source on clean GitHub Actions `windows-latest` runners with PyInstaller (`upx=False` / no UPX compression to avoid antivirus false positives). Review the [VirusTotal Scan Report](https://www.virustotal.com/gui/file/31b5fee914a48272fa65b01dc8f32390ffd04e9340fe3b40891bbe13df5ca433/detection).
- **Windows SmartScreen Notice:** Because this community open-source release is currently unsigned, Windows SmartScreen may appear on first launch — click **`More info` → `Run anyway`** to launch safely.

---

### From Source (Development)

```bash
git clone https://github.com/wajahat-alip/tinyhand-windows.git
cd tinyhand-windows
pip install -r requirements.txt
python main.py
```

*(You can also double-click `run.bat` inside the cloned repository directory.)*

### Build Standalone `.exe`

Requires PyInstaller (included in `requirements.txt`):

```powershell
pyinstaller --clean --noconfirm TinyHandWindows.spec
```

Or run `build_exe.bat`. The standalone executable is generated at `dist\TinyHandWindows.exe` without UPX packing and with Windows PE metadata embedded from `version_info.txt`.

---

## Project Structure

```text
tinyhand-windows/
├── .github/
│   └── workflows/
│       └── release.yml        # Automated Windows CI build, .zip packaging, SHA-256 & Releases
├── assets/                    # 36 3D hand PNGs, app_icon.png/.ico, readme-preview.png & WAV presets
│   ├── readme-preview.png     # Dark-mode showcase banner embedded in README
│   └── sounds/                # tap_boop, tap_click, tap_pop, tap_squeak, tap_thock, tap_wood
├── custom_hands/              # User-uploaded transparent PNG pointers (source mode)
├── custom_sounds/             # User-uploaded WAV/MP3 tap sounds (source mode)
├── docs/                      # GitHub Pages showcase website (Live Stage, 36-hand gallery, download modal)
├── config.py                  # Persistent JSON config, frozen-path resolver & Windows startup
├── hand_engine.py             # Fast asset analyzer, silhouette shadow cache & custom pointers
├── hud_bar.py                 # DPI-aware frosted-glass HUD capsule
├── icons.py                   # DPI-aware inline SVG vector icon renderer & sidebar badge generator
├── ink_engine.py              # Quadratic-spline glow ink, Rainbow mode & Chaikin stabilizer
├── input_hook.py              # Rebindable global keyboard hotkey listener (zero mouse hooks)
├── main.py                    # Application coordinator & Windows system tray
├── overlay_window.py          # Multi-monitor click-through overlay, ripples, spotlight & kinematics
├── settings_window.py         # Dual-Theme (Dark Graphite / Soft Light Gray) frosted-glass Settings UI & preview
├── sound_engine.py            # Async WAV playback + QMediaPlayer custom audio & volume control
├── TinyHandWindows.spec       # PyInstaller single-file build specification (upx=False)
├── build_exe.bat              # Local standalone .exe builder
├── requirements.txt           # Python dependencies (PyQt6, Pillow, pynput, PyInstaller)
├── run.bat                    # Development Windows launcher
├── version_info.txt           # Windows PE version metadata (CompanyName, ProductName, FileVersion)
├── LICENSE                    # MIT License
├── SECURITY.md                # Security policy & release verification
├── THIRD_PARTY_LICENSES.txt   # MIT license attribution for bundled assets
└── README.md                  # Project documentation
```

---

## Author & Credits

- **Created by:** Wajahat Ali — [GitHub](https://github.com/wajahat-alip) · [Instagram (@gamer___x2110)](https://instagram.com/gamer___x2110)
- **Inspired by:** [`nilbuild/tinyhand`](https://github.com/nilbuild/tinyhand) (macOS) by Kamran Ahmed
- **License:** MIT License
