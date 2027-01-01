# Hop

Free, true offline file and clipboard transfer between Android, Linux, and Windows.

## Downloads

Download the latest release from the website: **[https://malvexplasma.github.io/Hop/](https://malvexplasma.github.io/Hop/)**

| Platform | Variant | Download |
| --- | --- | --- |
| **Android (`arm64-v8a`)** | Recommended for most phones | [`hop-arm64-v8a.apk`](https://github.com/malvexplasma/Hop/releases/latest/download/hop-arm64-v8a.apk) |
| **Android (`armeabi-v7a`)** | Older 32-bit devices | [`hop-armeabi-v7a.apk`](https://github.com/malvexplasma/Hop/releases/latest/download/hop-armeabi-v7a.apk) |
| **Linux (`x86_64 AppImage`)** | Portable desktop app | [`hop-x86_64.AppImage`](https://github.com/malvexplasma/Hop/releases/latest/download/hop-x86_64.AppImage) |
| **Windows (`x64` `.exe`)** | Tested in VM only *(not yet tested on real PC)* | [`Hop.exe`](https://github.com/malvexplasma/Hop/releases/latest/download/Hop.exe) |
| **Windows (`x64` Portable)** | Tested in VM only *(not yet tested on real PC)* | [`hop-windows-x64-portable.zip`](https://github.com/malvexplasma/Hop/releases/latest/download/hop-windows-x64-portable.zip) |

> [!WARNING]
> **Windows builds (VM-tested only):** The Windows versions have only been tested in a virtual machine so far and have not been tested on a real-world Windows PC yet. If you run into any issues, please [report them here](https://github.com/malvexplasma/Hop/issues).

## Features

- **100% Offline & Private** — no cloud, no account, no file-size limits.
- **Live Mini Popup** — track speed, accept files, copy clipboards, and catch low storage without switching windows.
- **Background Clipboard Sync** — stays ready via `hopd` even when the main window is closed.
- **Works on Locked-Down Wi-Fi** — UDP discovery, QR bootstrap, `/24` subnet sweep, and USB (AOA) fallback.
- **Verified Encryption** — self-signed TLS, 12-digit pairing codes, pinned device fingerprints, and BLAKE3 integrity.
- **Native Dark & Light Themes**.

## Quick Install

### Android

1. Download `hop-arm64-v8a.apk` (recommended for most phones) or `hop-armeabi-v7a.apk`.
2. Open the downloaded `.apk` and allow **Install unknown apps** if prompted.
3. Launch Hop and pair with your nearby Linux or Windows device.

### Linux

Download `hop-x86_64.AppImage`, make it executable, and run it:

```bash
chmod +x hop-x86_64.AppImage && ./hop-x86_64.AppImage
```

### Windows *(VM-tested only)*

1. Download `Hop.exe` or extract `hop-windows-x64-portable.zip`.
2. Run `Hop.exe` — if Windows SmartScreen appears, click **More info → Run anyway**.
3. Allow local network access in Windows Firewall when prompted so nearby devices can connect.

## FAQ & Troubleshooting

<details>
<summary><strong>Which Android APK should I download?</strong></summary>

Download **`hop-arm64-v8a.apk`** — it works on nearly every modern Android phone. If you have an older 32-bit device and installation fails, use **`hop-armeabi-v7a.apk`** instead.

</details>

<details>
<summary><strong>Why does Android ask about "Install unknown apps"?</strong></summary>

Android displays this prompt whenever you install an app directly from a downloaded `.apk` file instead of an app store. Allow it once for your browser or file manager to finish installing Hop.

</details>

<details>
<summary><strong>Devices don't appear on Wi-Fi?</strong></summary>

Hop normally discovers peers with UDP broadcast on port `45454`, which some restricted networks block. You can still connect using:

- **QR bootstrap** — open **This Device** to show your QR code and scan it from your peer.
- **Remembered addresses** — previously connected peers are automatically re-probed when you relaunch or change networks.
- **`/24` subnet sweep** — run a manual sweep on your local subnet from **This Device**.
- **USB (AOA) fallback** — connect directly with a USB cable when Wi-Fi is unavailable.

</details>

## Feedback & Support

Found a bug or have a feature request? Open an issue on **[malvexplasma/Hop/issues](https://github.com/malvexplasma/Hop/issues)**.
