export interface ElectronAPI {
  selectFolder(): Promise<string | null>;
  openFolder(path: string): Promise<boolean>;
  analyzeUrl(url: string): Promise<{
    url: string;
    title: string;
    duration: string;
    thumbnail: string;
    formats: Array<{
      quality: string;
      format: string;
      sizeBytes: number;
      url: string;
    }>;
  }>;
  startDownload(payload: {
    jobId: string;
    url: string;
    quality: string;
    outputPath: string;
    title: string;
    sizeBytes: number;
  }): Promise<boolean>;
  pauseDownload(jobId: string): Promise<boolean>;
  resumeDownload(jobId: string): Promise<boolean>;
  cancelDownload(jobId: string): Promise<boolean>;
  onDownloadProgress(callback: (data: {
    jobId: string;
    progress: number;
    speed: string;
    eta: string;
    status: string;
    error?: string;
  }) => void): () => void;
  onDownloadCompleted(callback: (data: {
    jobId: string;
    outputPath: string;
    sizeBytes: number;
  }) => void): () => void;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}
