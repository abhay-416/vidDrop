import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  // Folder selector and Shell openers
  selectFolder: () => ipcRenderer.invoke('dialog:select-folder'),
  openFolder: (path: string) => ipcRenderer.invoke('shell:open-folder', path),

  // Url analyzer
  analyzeUrl: (url: string) => ipcRenderer.invoke('downloader:analyze', url),

  // Downloader actions
  startDownload: (payload: { jobId: string; url: string; quality: string; outputPath: string; title: string; sizeBytes: number }) => 
    ipcRenderer.invoke('downloader:start', payload),
  pauseDownload: (jobId: string) => ipcRenderer.invoke('downloader:pause', jobId),
  resumeDownload: (jobId: string) => ipcRenderer.invoke('downloader:resume', jobId),
  cancelDownload: (jobId: string) => ipcRenderer.invoke('downloader:cancel', jobId),

  // Subscription events
  onDownloadProgress: (callback: (data: { jobId: string; progress: number; speed: string; eta: string; status: string; error?: string }) => void) => {
    const subscription = (_event: any, data: any) => callback(data);
    ipcRenderer.on('download:progress', subscription);
    return () => {
      ipcRenderer.removeListener('download:progress', subscription);
    };
  },
  onDownloadCompleted: (callback: (data: { jobId: string; outputPath: string; sizeBytes: number }) => void) => {
    const subscription = (_event: any, data: any) => callback(data);
    ipcRenderer.on('download:completed', subscription);
    return () => {
      ipcRenderer.removeListener('download:completed', subscription);
    };
  }
});
