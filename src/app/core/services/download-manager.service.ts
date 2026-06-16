import { Injectable, inject, NgZone } from '@angular/core';
import { DownloadState } from '../state/download.state';
import { StorageService } from './storage.service';
import { DownloadJob, VideoDetails, VideoFormat } from '../models/download.model';

@Injectable({
  providedIn: 'root'
})
export class DownloadManagerService {
  private readonly state = inject(DownloadState);
  private readonly storage = inject(StorageService);
  private readonly ngZone = inject(NgZone);
  
  private unsubscribeProgress?: () => void;
  private unsubscribeCompleted?: () => void;

  constructor() {
    this.setupIpcListeners();
  }

  private setupIpcListeners() {
    if (!window.electronAPI) {
      console.warn('Electron IPC listeners are not available in browser mode.');
      return;
    }

    // Wrap IPC callback scopes inside NgZone so Angular detects Signal changes immediately
    this.unsubscribeProgress = window.electronAPI.onDownloadProgress((data) => {
      this.ngZone.run(() => {
        const { jobId, progress, speed, eta, status, error } = data;
        
        const updates: Partial<DownloadJob> = {
          progress,
          speed,
          eta,
          status: status as any
        };
        
        if (error) {
          updates.error = error;
        }

        this.storage.updateHistoryEntry(jobId, updates);
      });
    });

    this.unsubscribeCompleted = window.electronAPI.onDownloadCompleted((data) => {
      this.ngZone.run(() => {
        const { jobId, outputPath } = data;
        this.storage.updateHistoryEntry(jobId, {
          status: 'completed',
          progress: 100,
          speed: '0 KB/s',
          eta: 'Done',
          outputPath
        });
      });
    });
  }

  public async startDownload(video: VideoDetails, quality: VideoFormat, customPath?: string): Promise<string> {
    const jobId = Math.random().toString(36).substring(2, 11);
    const downloadPath = customPath || this.state.selectedPath() || 'C:\\Downloads'; // fallback default

    const newJob: DownloadJob = {
      id: jobId,
      title: video.title,
      url: video.url,
      quality: quality.quality,
      outputPath: downloadPath,
      progress: 0,
      speed: '0 KB/s',
      eta: 'Waiting...',
      status: 'pending',
      dateAdded: new Date().toLocaleDateString()
    };

    // Store in active/history state
    this.storage.addHistoryEntry(newJob);

    if (window.electronAPI) {
      try {
        await window.electronAPI.startDownload({
          jobId,
          url: quality.url,
          quality: quality.quality,
          outputPath: downloadPath,
          title: video.title,
          sizeBytes: quality.sizeBytes
        });
      } catch (err: any) {
        console.error('Failed to start download via Electron IPC:', err);
        this.storage.updateHistoryEntry(jobId, {
          status: 'failed',
          error: err.message || 'System error starting download'
        });
      }
    } else {
      // Browser Simulation Mode
      this.runBrowserSimulation(jobId, quality.sizeBytes);
    }

    return jobId;
  }

  public async pauseDownload(jobId: string) {
    if (window.electronAPI) {
      await window.electronAPI.pauseDownload(jobId);
    } else {
      this.storage.updateHistoryEntry(jobId, { status: 'paused', speed: '0 KB/s', eta: 'Paused' });
    }
  }

  public async resumeDownload(jobId: string) {
    const job = this.state.downloads().find(d => d.id === jobId);
    if (!job) return;

    if (window.electronAPI) {
      await window.electronAPI.resumeDownload(jobId);
    } else {
      this.storage.updateHistoryEntry(jobId, { status: 'downloading', eta: 'Resuming...' });
      this.runBrowserSimulation(jobId, 100000000); // Resume mock
    }
  }

  public async cancelDownload(jobId: string) {
    if (window.electronAPI) {
      await window.electronAPI.cancelDownload(jobId);
    } else {
      this.storage.updateHistoryEntry(jobId, { status: 'cancelled', progress: 0, speed: '0 KB/s' });
    }
  }

  public deleteHistoryItem(jobId: string) {
    this.storage.deleteHistoryEntry(jobId);
  }

  // Fallback simulator for browser preview mode
  private runBrowserSimulation(jobId: string, totalSize: number) {
    let currentProgress = 0;
    const interval = setInterval(() => {
      this.ngZone.run(() => {
        const job = this.state.downloads().find(d => d.id === jobId);
        if (!job || job.status === 'paused' || job.status === 'cancelled' || job.status === 'completed' || job.status === 'failed') {
          clearInterval(interval);
          return;
        }

        currentProgress += 5;
        if (currentProgress >= 100) {
          currentProgress = 100;
          this.storage.updateHistoryEntry(jobId, {
            status: 'completed',
            progress: 100,
            speed: '0 KB/s',
            eta: 'Done',
            outputPath: job.outputPath + '\\' + job.title + '_' + job.quality + '.mp4'
          });
          clearInterval(interval);
        } else {
          this.storage.updateHistoryEntry(jobId, {
            status: 'downloading',
            progress: currentProgress,
            speed: '2.5 MB/s',
            eta: `${Math.ceil((100 - currentProgress) / 5)}s`
          });
        }
      });
    }, 500);
  }

  // Cleanup subscribers on destroy if context is garbage collected
  public destroy() {
    if (this.unsubscribeProgress) this.unsubscribeProgress();
    if (this.unsubscribeCompleted) this.unsubscribeCompleted();
  }
}
