export interface VideoFormat {
  quality: string;     // e.g., '1080p', '720p', '360p'
  format: string;      // e.g., 'mp4', 'webm'
  sizeBytes: number;   // size in bytes
  url: string;         // direct download URL
}

export interface VideoDetails {
  url: string;
  title: string;
  duration: string;    // e.g. '04:25'
  thumbnail: string;   // Image URL
  formats: VideoFormat[];
}

export interface DownloadJob {
  id: string;
  title: string;
  url: string;
  quality: string;
  outputPath: string;
  progress: number;    // 0 to 100
  speed: string;       // e.g. '4.2 MB/s'
  eta: string;         // e.g. '00:15'
  status: 'pending' | 'downloading' | 'paused' | 'completed' | 'cancelled' | 'failed';
  error?: string;
  dateAdded: string;
}

export interface AppSettings {
  theme: 'light' | 'dark';
  defaultPath: string;
  maxConcurrent: number;
}
