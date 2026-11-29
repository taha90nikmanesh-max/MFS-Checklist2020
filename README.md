# Flight Deck – MSFS 2020 Checklists

A simulator-only checklist companion for the 20 aircraft in the original MSFS 2020 Standard Edition.

## Run in a browser
Download the repository ZIP, extract it, and open `index.html`.

## Windows desktop installer
Every push to `main` that changes the app files starts the **Build Windows Desktop App** workflow.

1. Open the repository's **Actions** tab.
2. Select the latest **Build Windows Desktop App** run.
3. When it finishes successfully, open the run and download the **Flight-Deck-Windows-Installer** artifact.
4. Extract the downloaded ZIP and run the `.exe` installer.

The installer is built by GitHub Actions; it is not committed to the source repository.

## Android APK
Every push to `main` that changes the app files starts the **Build Android APK** workflow.

1. Open the repository's **Actions** tab.
2. Select the latest **Build Android APK** run.
3. Wait for the run to finish successfully.
4. Download the **Flight-Deck-Android-APK** artifact.
5. Extract the ZIP and install `app-debug.apk` on your Android phone. Android may ask you to allow installation from that source.

This is a debug APK for personal testing, not a Play Store release. The APK is produced by GitHub Actions and is not committed to the repository.

## Install as a browser app (optional)
The repository also includes a web app manifest and offline service worker. After enabling GitHub Pages with **Settings → Pages → Build and deployment → GitHub Actions**, open the published HTTPS site in Edge or Chrome and use the browser's **Install app** option.

## Notes
- Checklist content is for Microsoft Flight Simulator only, not real-world aircraft operation.
- Completion ticks are saved locally in the browser/app profile.
- The app is not affiliated with Microsoft or the aircraft manufacturers.

## Licensing and attribution

The application code is proprietary unless a file states otherwise. Some
checklist material is adapted from HANGAR01 and is marked CC BY-NC 4.0
(Attribution-NonCommercial 4.0 International). It may be used only
non-commercially with attribution. **Do not sell, monetize, or commercially
distribute a build containing that adapted material.** Before any commercial
use, replace the HANGAR01-derived content with material for which the project
has appropriate commercial rights. Other dataset sources and their recorded
license status are listed in [NOTICE.md](NOTICE.md). See [LICENSE](LICENSE).
