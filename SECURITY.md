# Security Policy

## Supported Versions

Only the latest release on `main` receives active fixes and release builds.

| Version | Supported |
| ------- | --------- |
| `1.1.x` | Yes |
| `< 1.1` | No |

## Verifying Official Releases

Official Windows binaries are built reproducibly on clean GitHub Actions `windows-latest` runners via `.github/workflows/release.yml` using PyInstaller (`upx=False`).

- Always download binaries only from [GitHub Releases](https://github.com/wajahat-alip/tinyhand-windows/releases).
- Verify the archive against `SHA256SUMS.txt` attached to each release (`TinyHandWindows-v1.1.0-win64.zip` SHA-256: `914dfdafa9e861fa260f73417ca9a01f3daf77f62e84d3a1972c9454811266cd`).
- Inspect the published [VirusTotal scan report](https://www.virustotal.com/gui/file/31b5fee914a48272fa65b01dc8f32390ffd04e9340fe3b40891bbe13df5ca433/detection) linked on the release page and documentation.

## Reporting a Vulnerability

If you discover a security issue, privilege-escalation concern, or unexpected hook/overlay behavior:

1. **Do not** disclose exploit details in public issues if it puts end users at risk.
2. Open a [Private Vulnerability Report](https://github.com/wajahat-alip/tinyhand-windows/security/advisories/new) on GitHub with steps to reproduce, Windows version, and release version.
3. For non-sensitive bug reports or false-positive antivirus notices, please open a [GitHub Issue](https://github.com/wajahat-alip/tinyhand-windows/issues).

Initial triage responses are targeted within **72 hours**.
