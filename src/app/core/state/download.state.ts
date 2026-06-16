import { Injectable, signal, computed } from '@angular/core';
import { DownloadJob, VideoDetails, VideoFormat, AppSettings } from '../models/download.model';

@Injectable({
  providedIn: 'root'
})
export class DownloadState {
  // Signals representing state properties
  private readonly _downloads = signal<DownloadJob[]>([]);
  private readonly _selectedVideo = signal<VideoDetails | null>(null);
  private readonly _selectedQuality = signal<VideoFormat | null>(null);
  private readonly _selectedPath = signal<string>('');
  private readonly _settings = signal<AppSettings>({
    theme: 'dark',
    defaultPath: '',
    maxConcurrent: 2
  });

  // Read-only public signals
  public readonly downloads = computed(() => this._downloads());
  public readonly selectedVideo = computed(() => this._selectedVideo());
  public readonly selectedQuality = computed(() => this._selectedQuality());
  public readonly selectedPath = computed(() => this._selectedPath());
  public readonly settings = computed(() => this._settings());

  // Filtered computed selectors
  public readonly activeDownloads = computed(() => 
    this._downloads().filter(d => d.status === 'downloading' || d.status === 'pending' || d.status === 'paused')
  );

  public readonly completedHistory = computed(() => 
    this._downloads().filter(d => d.status === 'completed' || d.status === 'failed' || d.status === 'cancelled')
  );

  constructor() {}

  // State mutators
  public setDownloads(jobs: DownloadJob[]) {
    this._downloads.set(jobs);
  }

  public setVideoDetails(video: VideoDetails | null) {
    this._selectedVideo.set(video);
    if (!video) {
      this._selectedQuality.set(null);
    } else if (video.formats && video.formats.length > 0) {
      // Auto-select the first format (highest or 1080p usually)
      this._selectedQuality.set(video.formats[0]);
    }
  }

  public selectQuality(quality: VideoFormat | null) {
    this._selectedQuality.set(quality);
  }

  public selectPath(path: string) {
    this._selectedPath.set(path);
  }

  public updateSettings(settings: AppSettings) {
    this._settings.set(settings);
    // Apply Tailwind CSS dark class dynamically
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }

  public addJob(job: DownloadJob) {
    this._downloads.update(list => [job, ...list]);
  }

  public updateJob(jobId: string, updates: Partial<DownloadJob>) {
    this._downloads.update(list => 
      list.map(job => job.id === jobId ? { ...job, ...updates } : job)
    );
  }

  public removeJob(jobId: string) {
    this._downloads.update(list => list.filter(job => job.id !== jobId));
  }
}
