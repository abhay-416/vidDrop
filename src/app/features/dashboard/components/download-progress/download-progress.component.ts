import { Component, input, inject } from '@angular/core';
import { DownloadJob } from '../../../../core/models/download.model';
import { DownloadManagerService } from '../../../../core/services/download-manager.service';
import { StorageService } from '../../../../core/services/storage.service';

@Component({
  selector: 'app-download-progress',
  standalone: true,
  template: `
    <div class="glass-panel p-5 rounded-2xl border-l-4 shadow-md transition-all duration-300"
         [class.border-l-primary-500]="job().status === 'downloading'"
         [class.border-l-amber-500]="job().status === 'paused'"
         [class.border-l-emerald-500]="job().status === 'completed'"
         [class.border-l-red-500]="job().status === 'failed'"
         [class.border-l-slate-400]="job().status === 'cancelled'">
      
      <!-- Top info details -->
      <div class="flex items-start justify-between gap-4">
        <div>
          <h4 class="font-semibold text-slate-800 dark:text-white line-clamp-1 text-sm">{{ job().title }}</h4>
          <div class="flex items-center gap-2 mt-1.5 text-xs text-slate-400">
            <span class="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-md text-3xs font-bold uppercase tracking-wider">{{ job().quality }}</span>
            <span>&bull;</span>
            <span>{{ job().dateAdded }}</span>
            @if (job().status === 'failed') {
              <span>&bull;</span>
              <span class="text-red-500 font-medium flex items-center gap-0.5">
                <span class="material-icons-outlined text-xs">warning</span>
                <span>{{ job().error || 'Download failed' }}</span>
              </span>
            }
          </div>
        </div>

        <!-- Action Actions (Pause, Cancel, Resume, Open Folder) -->
        <div class="flex items-center gap-1.5">
          @if (job().status === 'downloading') {
            <button (click)="pause()" 
                    class="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-amber-500 transition-colors"
                    title="Pause Download">
              <span class="material-icons-outlined text-lg">pause</span>
            </button>
          } @else if (job().status === 'paused') {
            <button (click)="resume()" 
                    class="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-emerald-500 transition-colors"
                    title="Resume Download">
              <span class="material-icons-outlined text-lg">play_arrow</span>
            </button>
          }

          @if (job().status === 'downloading' || job().status === 'paused' || job().status === 'pending') {
            <button (click)="cancel()" 
                    class="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-red-500 transition-colors"
                    title="Cancel Download">
              <span class="material-icons-outlined text-lg">close</span>
            </button>
          }

          @if (job().status === 'completed') {
            <button (click)="openFolder()" 
                    class="flex items-center gap-1 px-3 py-1.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20 rounded-lg text-xs font-semibold transition-all duration-200"
                    title="Open Destination Folder">
              <span class="material-icons-outlined text-xs">folder</span>
              <span>Open Folder</span>
            </button>
            <button (click)="delete()" 
                    class="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-red-500 transition-colors"
                    title="Clear from History">
              <span class="material-icons-outlined text-lg">delete_outline</span>
            </button>
          }
        </div>
      </div>

      <!-- Progress Section (Hidden for completed/failed unless needed) -->
      @if (job().status === 'downloading' || job().status === 'paused' || job().status === 'pending') {
        <div class="mt-4 space-y-2">
          <!-- Progress bar track -->
          <div class="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
            <div class="h-full bg-gradient-to-r from-primary-500 to-sky-400 transition-all duration-300"
                 [class.from-amber-500]="job().status === 'paused'"
                 [class.to-amber-400]="job().status === 'paused'"
                 [style.width.%]="job().progress"></div>
          </div>

          <!-- Bottom status numbers -->
          <div class="flex justify-between items-center text-xs font-semibold text-slate-500">
            <div class="flex items-center gap-3">
              <span class="text-slate-800 dark:text-slate-300">{{ job().progress }}%</span>
              <span class="text-slate-300 dark:text-slate-700">|</span>
              <span class="flex items-center gap-1">
                <span class="material-icons-outlined text-xs">speed</span>
                <span>{{ job().speed }}</span>
              </span>
            </div>
            <div class="flex items-center gap-1">
              <span class="material-icons-outlined text-xs">schedule</span>
              <span>ETA: {{ job().eta }}</span>
            </div>
          </div>
        </div>
      } @else if (job().status === 'completed') {
        <!-- Completed feedback stamp -->
        <div class="mt-3.5 flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-semibold bg-emerald-500/5 dark:bg-emerald-500/10 px-3.5 py-2.5 rounded-xl border border-emerald-500/10">
          <span class="material-icons-outlined text-sm">check_circle_outline</span>
          <span>Download completed successfully! File saved.</span>
        </div>
      }
    </div>
  `
})
export class DownloadProgressComponent {
  public readonly job = input.required<DownloadJob>();

  private readonly manager = inject(DownloadManagerService);
  private readonly storage = inject(StorageService);

  public pause() {
    this.manager.pauseDownload(this.job().id);
  }

  public resume() {
    this.manager.resumeDownload(this.job().id);
  }

  public cancel() {
    this.manager.cancelDownload(this.job().id);
  }

  public delete() {
    this.manager.deleteHistoryItem(this.job().id);
  }

  public openFolder() {
    const outputPath = this.job().outputPath;
    if (outputPath) {
      // Extract containing folder by taking index of last slash/backslash
      const lastIndex = Math.max(outputPath.lastIndexOf('/'), outputPath.lastIndexOf('\\'));
      const folderPath = lastIndex !== -1 ? outputPath.substring(0, lastIndex) : outputPath;
      this.storage.openDirectory(folderPath);
    }
  }
}
