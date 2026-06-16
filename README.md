# VidDrop 🎥

VidDrop is a sleek, modern desktop video download manager built using **Angular**, **Electron**, and **TailwindCSS**. It leverages powerful media analysis engines (`yt-dlp` and `ffmpeg`) to download high-quality videos from YouTube and other platforms directly to your local system.

The application is fully customized for portability, meaning it can be compiled into a single executable (`.exe`) file that you can copy to a USB pendrive and run on any Windows laptop without installing Node.js or running any command-line code.

---

## Features ✨

- **Platform Support**: Supports YouTube, Vimeo, and direct file URL downloads.
- **Detailed Analytics**: Paste a link to retrieve the video thumbnail, title, duration, and list of all available resolutions/qualities.
- **Fast Downloading**: Leverages a robust local download pipeline with live speed metrics, progress bars, and ETA calculations.
- **Custom Output Folder**: Select any directory on your computer using a native system folder picker.
- **Sleek UX**: Custom dark theme with modern typography, glassmorphism UI accents, and smooth status transitions.
- **Zero-Setup Portability**: Packages into a standalone portable `.exe` executable for easy sharing.

---

## Tech Stack 🛠️

- **Frontend**: Angular 19, TailwindCSS, Material Icons
- **Backend / Container**: Electron (with IPC bridges and preload isolation)
- **Engine**: `yt-dlp` (embedded executable) & `ffmpeg` (embedded executable)
- **Build Tool**: `electron-builder`

---

## Getting Started 🚀

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed (v18+ recommended).

### 1. Installation
Clone the repository and install all dependencies:
```bash
git clone https://github.com/your-username/viddrop.git
cd viddrop
npm install
```

### 2. Embedded Engines
For the application to analyze and download videos, it requires the Windows executables of `yt-dlp` and `ffmpeg` in the root folder of the project.
Ensure you have the following files in the project root:
- `yt-dlp.exe`
- `ffmpeg.exe`

*(These executables will be bundled into the final portable package automatically during build.)*

### 3. Development Server
To launch the Angular dev server and run the application in Electron:
```bash
npm run start
```
Alternatively, if you already have the frontend compiled:
```bash
npm run electron:serve
```

---

## Building & Packaging 📦

To create the standalone, portable executable for Windows:
```bash
npm run electron:build -- --win --x64
```

This command will:
1. Compile the Angular production bundle into `dist/browser/`.
2. Compile the Electron main/preload TypeScript scripts into `dist/electron/`.
3. Package all frontend assets, Electron scripts, and the embedded `yt-dlp.exe` and `ffmpeg.exe` engines into a single standalone file.

The resulting executable will be saved in:
`dist-electron-app/VidDrop 1.0.0.exe`

### Running from a Pendrive:
Simply copy `VidDrop 1.0.0.exe` onto any USB flash drive. You can run this executable on any Windows device directly from the drive—no installation or developer tools required!

---

## Project Structure 📂

```text
├── build/                 # Build assets (app icons)
├── dist/                  # Compiled application outputs
│   ├── browser/           # Built Angular frontend
│   └── electron/          # Built Electron backend
├── dist-electron-app/     # Final packaged portable application (.exe)
├── electron/              # Electron source code (main.ts, preload.ts)
├── src/                   # Angular frontend source code
│   ├── app/               # Angular modules, services, components
│   └── assets/            # App branding assets (logo, icons)
├── package.json           # Scripts and dependencies config
├── tailwind.config.js     # TailwindCSS layout configuration
└── tsconfig.json          # TypeScript configurations
```

---

## License 📄
This project is open-source and available under the [MIT License](LICENSE).
