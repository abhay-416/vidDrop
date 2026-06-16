import { Injectable, inject } from '@angular/core';
import { DownloadState } from '../state/download.state';
import { AppSettings, DownloadJob } from '../models/download.model';

@Injectable({
  providedIn: 'root'
})
export class StorageService {
  private readonly state = inject(DownloadState);
  private readonly SETTINGS_KEY = 'vdm_settings';
  private readonly HISTORY_KEY = 'vdm_history';

  constructor() {
    this.loadInitialState();
  }

  private loadInitialState() {
    // 1. Load Settings
    const savedSettings = localStorage.getItem(this.SETTINGS_KEY);
    let settings: AppSettings = {
      theme: 'dark',
      defaultPath: '',
      maxConcurrent: 2
    };

    if (savedSettings) {
      try {
        settings = JSON.parse(savedSettings);
      } catch (e) {
        console.error('Failed to parse settings', e);
      }
    }
    
    this.state.updateSettings(settings);
    if (settings.defaultPath) {
      this.state.selectPath(settings.defaultPath);
    }

    // 2. Load History
    const savedHistory = localStorage.getItem(this.HISTORY_KEY);
    let history: DownloadJob[] = [];
    if (savedHistory) {
      try {
        history = JSON.parse(savedHistory);
      } catch (e) {
        console.error('Failed to parse history', e);
      }
    }
    this.state.setDownloads(history);
  }

  public saveSettings(settings: AppSettings) {
    localStorage.setItem(this.SETTINGS_KEY, JSON.stringify(settings));
    this.state.updateSettings(settings);
  }

  public saveHistory(jobs: DownloadJob[]) {
    localStorage.setItem(this.HISTORY_KEY, JSON.stringify(jobs));
  }

  public addHistoryEntry(job: DownloadJob) {
    this.state.addJob(job);
    this.saveHistory(this.state.downloads());
  }

  public updateHistoryEntry(jobId: string, updates: Partial<DownloadJob>) {
    this.state.updateJob(jobId, updates);
    this.saveHistory(this.state.downloads());
  }

  public deleteHistoryEntry(jobId: string) {
    this.state.removeJob(jobId);
    this.saveHistory(this.state.downloads());
  }

  // Browse folder using native picker via IPC
  public async selectDirectory(): Promise<string | null> {
    if (window.electronAPI && typeof window.electronAPI.selectFolder === 'function') {
      const selectedPath = await window.electronAPI.selectFolder();
      if (selectedPath) {
        this.state.selectPath(selectedPath);
        return selectedPath;
      }
    } else {
      console.warn('Electron selectFolder API is unavailable in browser mode.');
    }
    return null;
  }

  // Open directory using native shell opener via IPC
  public async openDirectory(folderPath: string): Promise<boolean> {
    if (window.electronAPI && typeof window.electronAPI.openFolder === 'function') {
      return await window.electronAPI.openFolder(folderPath);
    }
    console.warn('Electron openFolder API is unavailable in browser mode.');
    return false;
  }
}
