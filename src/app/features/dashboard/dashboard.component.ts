import { Component, inject, computed } from '@angular/core';
import { UrlInputComponent } from './components/url-input/url-input.component';
import { VideoPreviewComponent } from './components/video-preview/video-preview.component';
import { QualitySelectorComponent } from './components/quality-selector/quality-selector.component';
import { FolderSelectorComponent } from './components/folder-selector/folder-selector.component';
import { DownloadProgressComponent } from './components/download-progress/download-progress.component';
import { DownloadState } from '../../core/state/download.state';
import { DownloadManagerService } from '../../core/services/download-manager.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    UrlInputComponent,
    VideoPreviewComponent,
    QualitySelectorComponent,
    FolderSelectorComponent,
    DownloadProgressComponent
  ],
  template: `
    <div class="space-y-6">
      
      <!-- Top banner greetings -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">VidDrop Dashboard</h1>
          <p class="text-xs text-slate-400 dark:text-slate-500 font-medium">Analyze streaming links and capture high quality videos locally.</p>
        </div>
      </div>

      <!-- URL Input Section -->
      <app-url-input></app-url-input>

      <!-- Video Analysis Cards & Quality Grid -->
      @if (video()) {
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          <!-- Left Col: Video Details & Output Directories -->
          <div class="lg:col-span-1 space-y-6">
            <app-video-preview></app-video-preview>
            <app-folder-selector></app-folder-selector>
            
            <!-- Start Download Button Card -->
            <div class="glass-panel p-6 rounded-2xl shadow-xl shadow-slate-900/5 dark:shadow-black/20 space-y-4">
              <h3 class="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Initiate Download</h3>
              
              <button (click)="onDownloadStart()"
                      [disabled]="!selectedQuality() || !selectedPath()"
                      class="w-full py-3.5 bg-gradient-to-tr from-primary-600 to-sky-400 hover:from-primary-500 hover:to-sky-300 disabled:from-slate-200 disabled:to-slate-200 dark:disabled:from-slate-800 dark:disabled:to-slate-800 text-white disabled:text-slate-400 dark:disabled:text-slate-600 font-semibold rounded-xl text-sm shadow-lg shadow-primary-500/15 hover:shadow-primary-500/25 transition-all duration-300 flex items-center justify-center gap-2">
                <span class="material-icons-outlined">download</span>
                <span>Download Now</span>
              </button>

              @if (!selectedPath()) {
                <p class="text-3xs text-center text-amber-500 font-semibold uppercase tracking-wider">Please select a download folder path above.</p>
              }
            </div>
          </div>

          <!-- Right Col: Format list -->
          <div class="lg:col-span-2">
            <app-quality-selector></app-quality-selector>
          </div>

        </div>
      }

      <!-- Active Downloads Queue list -->
      @if (activeJobs().length > 0) {
        <div class="space-y-4">
          <div class="flex items-center gap-2 border-b border-slate-200/50 dark:border-slate-800/40 pb-2">
            <h3 class="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Active Queue</h3>
            <span class="px-2 py-0.5 text-2xs font-extrabold bg-primary-500/10 text-primary-500 rounded-full">
              {{ activeJobs().length }}
            </span>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            @for (job of activeJobs(); track job.id) {
              <app-download-progress [job]="job"></app-download-progress>
            }
          </div>
        </div>
      }

    </div>
  `
})
export class DashboardComponent {
  private readonly state = inject(DownloadState);
  private readonly manager = inject(DownloadManagerService);

  public readonly video = this.state.selectedVideo;
  public readonly selectedQuality = this.state.selectedQuality;
  public readonly selectedPath = this.state.selectedPath;
  public readonly activeJobs = this.state.activeDownloads;

  public async onDownloadStart() {
    const videoDetails = this.video();
    const qualityDetails = this.selectedQuality();
    const savePath = this.selectedPath();

    if (videoDetails && qualityDetails && savePath) {
      await this.manager.startDownload(videoDetails, qualityDetails, savePath);
      // Reset selected video state so the URL block is cleared and ready for new link
      this.state.setVideoDetails(null);
    }
  }
}
