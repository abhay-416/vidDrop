import { app, BrowserWindow, ipcMain, dialog, shell, Notification } from 'electron';
import * as path from 'path';
import * as fs from 'fs';
import * as http from 'http';
import * as https from 'https';
import { URL } from 'url';
import { spawn, execFile } from 'child_process';

function setupEngines() {
  const userDataPath = app.getPath('userData');
  const binDir = path.join(userDataPath, 'bin');
  
  if (!fs.existsSync(binDir)) {
    fs.mkdirSync(binDir, { recursive: true });
  }

  const engines = ['yt-dlp.exe', 'ffmpeg.exe'];
  for (const engine of engines) {
    const destPath = path.join(binDir, engine);
    const srcPath = path.join(app.isPackaged ? process.resourcesPath : process.cwd(), engine);
    
    try {
      if (fs.existsSync(srcPath)) {
        let shouldCopy = false;
        if (!fs.existsSync(destPath)) {
          shouldCopy = true;
        } else {
          const srcStat = fs.statSync(srcPath);
          const destStat = fs.statSync(destPath);
          if (srcStat.size !== destStat.size) {
            shouldCopy = true;
          }
        }

        if (shouldCopy) {
          console.log(`Copying ${engine} to ${destPath}`);
          fs.copyFileSync(srcPath, destPath);
          fs.chmodSync(destPath, 0o755);
        }
      }
    } catch (err) {
      console.error(`Failed to setup engine ${engine}:`, err);
    }
  }
}

function getEnginePath(engineName: string) {
  const userDataPath = app.getPath('userData');
  const destPath = path.join(userDataPath, 'bin', engineName);
  
  if (fs.existsSync(destPath)) {
    return destPath;
  }
  
  if (app.isPackaged) {
    return path.join(process.resourcesPath, engineName);
  }
  return path.join(process.cwd(), engineName);
}

let mainWindow: BrowserWindow | null = null;

interface ActiveDownload {
  id: string;
  url: string;
  outputPath: string;
  title: string;
  quality: string;
  status: 'downloading' | 'paused' | 'cancelled';
  bytesDownloaded: number;
  totalBytes: number;
  startTime: number;
  lastCalculatedTime: number;
  lastCalculatedBytes: number;
  requestRef?: http.ClientRequest;
  simulationInterval?: NodeJS.Timeout;
}

const activeDownloads = new Map<string, ActiveDownload>();

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    title: 'VidDrop',
    icon: path.join(__dirname, '../browser/assets/logo.png'),
    titleBarStyle: 'default',
    autoHideMenuBar: true,
  });

  // Load the compiled Angular app index.html
  const indexPath = path.join(__dirname, '../browser/index.html');
  if (fs.existsSync(indexPath)) {
    mainWindow.loadFile(indexPath);
  } else {
    // Fallback for development if loaded directly
    mainWindow.loadURL('http://localhost:4200');
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  setupEngines();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// --- IPC IPC HANDLERS ---

// 1. Folder Picker
ipcMain.handle('dialog:select-folder', async () => {
  if (!mainWindow) return null;
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory'],
  });
  if (result.canceled || result.filePaths.length === 0) {
    return null;
  }
  return result.filePaths[0];
});

// 2. Open Folder in Explorer
ipcMain.handle('shell:open-folder', async (_, folderPath: string) => {
  try {
    if (fs.existsSync(folderPath)) {
      await shell.openPath(folderPath);
      return true;
    }
    return false;
  } catch (error) {
    console.error('Failed to open folder:', error);
    return false;
  }
});

// 3. URL Analyzer
ipcMain.handle('downloader:analyze', async (_, videoUrl: string) => {
  try {
    if (!videoUrl || !videoUrl.startsWith('http')) {
      throw new Error('Invalid URL format');
    }

    if (videoUrl.includes('youtube.com') || videoUrl.includes('youtu.be') || videoUrl.includes('vimeo.com')) {
      return new Promise((resolve, reject) => {
        const ytdlpPath = getEnginePath('yt-dlp.exe');
        execFile(ytdlpPath, ['--dump-json', videoUrl], { maxBuffer: 1024 * 1024 * 10 }, (error, stdout) => {
          if (error) {
            console.error('yt-dlp execution error:', error);
            return reject(new Error(`Failed to analyze URL with yt-dlp: ${error.message}`));
          }
          try {
            const info = JSON.parse(stdout);
            const title = info.title || 'Downloaded Video';
            const duration = formatEta(info.duration || 0);
            const thumbnail = info.thumbnail || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=60';
            
            let availableHeights = new Set<number>();
            let formats = [];
            
            for (const f of info.formats || []) {
              if (f.vcodec !== 'none' && f.height) {
                if (!availableHeights.has(f.height)) {
                  availableHeights.add(f.height);
                  formats.push({
                    quality: f.fps > 30 ? `${f.height}p ${f.fps}fps` : `${f.height}p`,
                    format: 'mp4',
                    sizeBytes: f.filesize || f.filesize_approx || (f.height * 1000000),
                    url: videoUrl
                  });
                }
              }
            }

            if (formats.length === 0) {
              formats.push({ quality: 'Highest Quality', format: 'mp4', sizeBytes: 0, url: videoUrl });
            }

            resolve({
              url: videoUrl,
              title,
              duration,
              thumbnail,
              formats: formats.reverse().slice(0, 8)
            });
          } catch (e) {
            reject(new Error('Failed to parse yt-dlp output'));
          }
        });
      });
    } else {
      // Direct file URL fallback
      let title = 'Downloaded Video File';
      try {
        const parsedUrl = new URL(videoUrl);
        const filename = path.basename(parsedUrl.pathname);
        if (filename && filename.includes('.')) {
          title = filename;
        }
      } catch (e) {}

      return {
        url: videoUrl,
        title,
        duration: '--:--',
        thumbnail: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=60',
        formats: [
          { quality: 'Original', format: 'mp4', sizeBytes: 0, url: videoUrl }
        ]
      };
    }
  } catch (err: any) {
    console.error('Analysis error:', err);
    throw new Error(err.message || 'Failed to analyze URL');
  }
});

// 4. Download Handlers
ipcMain.handle('downloader:start', async (_, payload: { jobId: string; url: string; quality: string; outputPath: string; title: string; sizeBytes: number }) => {
  const { jobId, url, quality, outputPath, title, sizeBytes } = payload;
  
  // Clean file title for safety
  const safeTitle = title.replace(/[\\/:*?"<>|]/g, '_');
  const filename = `${safeTitle}_${quality}.mp4`;
  const fullFilePath = path.join(outputPath, filename);

  // Check if it's a YouTube download
  const isYoutube = url.includes('youtube.com') || url.includes('youtu.be') || url.includes('vimeo.com');

  const now = Date.now();
  const activeJob: ActiveDownload = {
    id: jobId,
    url,
    outputPath: fullFilePath,
    title,
    quality,
    status: 'downloading',
    bytesDownloaded: 0,
    totalBytes: sizeBytes,
    startTime: now,
    lastCalculatedTime: now,
    lastCalculatedBytes: 0,
  };

  activeDownloads.set(jobId, activeJob);

  if (isYoutube) {
    runYtdlpDownload(activeJob);
  } else {
    runRealDownload(activeJob);
  }

  return true;
});

ipcMain.handle('downloader:pause', (_, jobId: string) => {
  const job = activeDownloads.get(jobId);
  if (job) {
    job.status = 'paused';
    if (job.requestRef) {
      job.requestRef.destroy();
    }
    if (job.simulationInterval) {
      clearInterval(job.simulationInterval);
    }
    if (mainWindow) {
      mainWindow.webContents.send('download:progress', {
        jobId,
        progress: Math.floor((job.bytesDownloaded / job.totalBytes) * 100),
        speed: '0 KB/s',
        eta: 'Paused',
        status: 'paused'
      });
    }
    return true;
  }
  return false;
});

ipcMain.handle('downloader:resume', (_, jobId: string) => {
  const job = activeDownloads.get(jobId);
  if (job && job.status === 'paused') {
    job.status = 'downloading';
    job.startTime = Date.now();
    job.lastCalculatedTime = Date.now();
    job.lastCalculatedBytes = job.bytesDownloaded;

    activeDownloads.set(jobId, job);

    const isYoutube = job.url.includes('youtube.com') || job.url.includes('youtu.be') || job.url.includes('vimeo.com');
    if (isYoutube) {
      runYtdlpDownload(job);
    } else {
      runRealDownload(job);
    }
    return true;
  }
  return false;
});

ipcMain.handle('downloader:cancel', (_, jobId: string) => {
  const job = activeDownloads.get(jobId);
  if (job) {
    job.status = 'cancelled';
    if (job.requestRef) {
      job.requestRef.destroy();
    }
    if (job.simulationInterval) {
      clearInterval(job.simulationInterval);
    }
    
    // Clean up partial files
    if (fs.existsSync(job.outputPath)) {
      try {
        fs.unlinkSync(job.outputPath);
      } catch (err) {}
    }

    activeDownloads.delete(jobId);
    if (mainWindow) {
      mainWindow.webContents.send('download:progress', {
        jobId,
        progress: 0,
        speed: '0 KB/s',
        eta: '--:--',
        status: 'cancelled'
      });
    }
    return true;
  }
  return false;
});

// --- HELPER DOWNLOAD FUNCTIONS ---

function runYtdlpDownload(job: ActiveDownload) {
  try {
    const ytdlpPath = getEnginePath('yt-dlp.exe');
    const ffmpegPath = getEnginePath('ffmpeg.exe');
    
    const heightMatch = job.quality.match(/(\d+)p/i);
    let formatFilter = 'bestvideo[ext=mp4]+bestaudio[ext=m4a]/best';
    
    if (heightMatch) {
      const h = heightMatch[1];
      formatFilter = `bestvideo[height<=${h}][ext=mp4]+bestaudio[ext=m4a]/best[height<=${h}]/best`;
    }
    
    const args = [
      '-f', formatFilter, 
      '--ffmpeg-location', ffmpegPath,
      '--newline', 
      '-o', job.outputPath, 
      job.url
    ];
    
    const child = spawn(ytdlpPath, args);
    job.requestRef = child as any;

    child.stdout.on('data', (data: Buffer) => {
      const output = data.toString();
      const progressMatch = output.match(/\[download\]\s+([\d\.]+)%/);
      const speedMatch = output.match(/at\s+([a-zA-Z\d\.\/]+)\s+ETA/);
      const etaMatch = output.match(/ETA\s+([\d:]+)/);

      if (progressMatch) {
        const progress = parseFloat(progressMatch[1]);
        const speedStr = speedMatch ? speedMatch[1] : '0 KB/s';
        const etaStr = etaMatch ? etaMatch[1] : '--:--';

        job.bytesDownloaded = Math.floor((progress / 100) * job.totalBytes);

        if (mainWindow) {
          mainWindow.webContents.send('download:progress', {
            jobId: job.id,
            progress: Math.floor(progress),
            speed: speedStr,
            eta: etaStr,
            status: 'downloading'
          });
        }
      }
    });

    child.on('close', (code) => {
      if (code === 0) {
        if (job.status === 'downloading') {
          if (mainWindow) {
            mainWindow.webContents.send('download:completed', {
              jobId: job.id,
              outputPath: job.outputPath,
              sizeBytes: job.totalBytes,
            });
          }
          showNotification('Download Finished', `"${job.title}" has been successfully downloaded!`);
          activeDownloads.delete(job.id);
        }
      } else {
        if (job.status === 'downloading') {
          handleDownloadError(job, new Error(`yt-dlp exited with code ${code}`));
        }
      }
    });

    child.on('error', (err) => {
      handleDownloadError(job, err);
    });

  } catch (err: any) {
    handleDownloadError(job, err);
  }
}

function runRealDownload(job: ActiveDownload) {
  try {
    const fileWriteStream = fs.createWriteStream(job.outputPath, { flags: 'a' });
    const parsedUrl = new URL(job.url);
    const client = parsedUrl.protocol === 'https:' ? https : http;

    // Support Resume by sending Range headers
    const headers: Record<string, string> = {};
    if (job.bytesDownloaded > 0) {
      headers['Range'] = `bytes=${job.bytesDownloaded}-`;
    }

    const request = client.get(job.url, { headers }, (response) => {
      // Handle redirects
      if (response.statusCode === 301 || response.statusCode === 302) {
        const redirectUrl = response.headers.location;
        if (redirectUrl) {
          job.url = redirectUrl;
          fileWriteStream.end();
          runRealDownload(job);
          return;
        }
      }

      if (response.statusCode !== 200 && response.statusCode !== 206) {
        handleDownloadError(job, new Error(`Server returned status code: ${response.statusCode}`));
        return;
      }

      const totalLength = parseInt(response.headers['content-length'] || '0', 10);
      if (job.bytesDownloaded === 0) {
        job.totalBytes = totalLength || job.totalBytes;
      }

      response.pipe(fileWriteStream);

      response.on('data', (chunk) => {
        job.bytesDownloaded += chunk.length;
        const now = Date.now();
        const durationSec = (now - job.lastCalculatedTime) / 1000;

        if (durationSec >= 0.5) { // Update stats every 500ms
          const bytesDiff = job.bytesDownloaded - job.lastCalculatedBytes;
          const speedBytes = bytesDiff / durationSec;
          const speedStr = formatSpeed(speedBytes);
          const progress = Math.floor((job.bytesDownloaded / job.totalBytes) * 100);
          
          const remainingBytes = job.totalBytes - job.bytesDownloaded;
          const etaStr = speedBytes > 0 ? formatEta(remainingBytes / speedBytes) : '--:--';

          if (mainWindow) {
            mainWindow.webContents.send('download:progress', {
              jobId: job.id,
              progress,
              speed: speedStr,
              eta: etaStr,
              status: 'downloading'
            });
          }

          job.lastCalculatedTime = now;
          job.lastCalculatedBytes = job.bytesDownloaded;
        }
      });

      response.on('end', () => {
        fileWriteStream.end(() => {
          if (job.status === 'downloading') {
            if (mainWindow) {
              mainWindow.webContents.send('download:completed', {
                jobId: job.id,
                outputPath: job.outputPath,
                sizeBytes: job.totalBytes,
              });
            }
            showNotification('Download Finished', `"${job.title}" has been successfully downloaded!`);
            activeDownloads.delete(job.id);
          }
        });
      });
    });

    request.on('error', (err) => {
      handleDownloadError(job, err);
    });

    job.requestRef = request;

  } catch (err: any) {
    handleDownloadError(job, err);
  }
}

function handleDownloadError(job: ActiveDownload, error: Error) {
  console.error('Download error:', error);
  if (job.status === 'downloading') {
    if (mainWindow) {
      mainWindow.webContents.send('download:progress', {
        jobId: job.id,
        progress: 0,
        speed: '0 KB/s',
        eta: '--:--',
        status: 'failed',
        error: error.message || 'Network error'
      });
    }
    showNotification('Download Failed', `An error occurred while downloading "${job.title}".`);
    activeDownloads.delete(job.id);
  }
}

// Format utilities
function formatSpeed(bytesPerSec: number): string {
  if (bytesPerSec === 0) return '0 KB/s';
  const k = 1024;
  const sizes = ['B/s', 'KB/s', 'MB/s', 'GB/s'];
  const i = Math.floor(Math.log(bytesPerSec) / Math.log(k));
  return parseFloat((bytesPerSec / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function formatEta(seconds: number): string {
  if (!isFinite(seconds) || seconds < 0) return '--:--';
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  const displayMins = minutes.toString().padStart(2, '0');
  const displaySecs = secs.toString().padStart(2, '0');

  if (hours > 0) {
    return `${hours}:${displayMins}:${displaySecs}`;
  }
  return `${displayMins}:${displaySecs}`;
}

function showNotification(title: string, body: string) {
  if (Notification.isSupported()) {
    new Notification({ title, body }).show();
  }
}
