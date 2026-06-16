import { Component, inject, computed } from '@angular/core';
import { DownloadState } from '../../core/state/download.state';
import { DownloadManagerService } from '../../core/services/download-manager.service';
import { StorageService } from '../../core/services/storage.service';
import { DownloadJob } from '../../core/models/download.model';

@Component({
  selector: 'app-history',
  standalone: true,
  template: `
    <div class="space-y-6">
      
      <!-- Page Title -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Recent Downloads</h1>
          <p class="text-xs text-slate-400 dark:text-slate-500 font-medium">Review and manage your historical download logs.</p>
        </div>

        @if (history().length > 0) {
          <button (click)="clearAllHistory()" 
                  class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-500/20 text-red-500 hover:bg-red-500/10 text-xs font-semibold transition-all">
            <span class="material-icons-outlined text-sm">clear_all</span>
            <span>Clear History</span>
          </button>
        }
      </div>

      <!-- History List Content -->
      @if (history().length === 0) {
        <div class="glass-panel p-16 rounded-2xl text-center max-w-lg mx-auto mt-12 space-y-4">
          <div class="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-900 flex items-center justify-center text-slate-400 dark:text-slate-600 mx-auto shadow-inner">
            <span class="material-icons-outlined text-3xl">history</span>
          </div>
          <div>
            <h3 class="font-bold text-slate-900 dark:text-white text-base">No history records</h3>
            <p class="text-xs text-slate-400 dark:text-slate-500 mt-1 max-w-xs mx-auto">Your downloaded files and historical lists will display here.</p>
          </div>
        </div>
      } @else {
        <div class="grid grid-cols-1 gap-4">
          @for (job of history(); track job.id) {
            
            <div class="glass-panel p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 border-l-4 shadow-sm hover:shadow-md transition-all duration-300"
                 [class.border-l-emerald-500]="job.status === 'completed'"
                 [class.border-l-red-500]="job.status === 'failed'"
                 [class.border-l-slate-400]="job.status === 'cancelled'">
              
              <!-- Left: Description and Date -->
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-2.5">
                  <!-- File Status Icon -->
                  @if (job.status === 'completed') {
                    <span class="material-icons-outlined text-emerald-500 text-lg flex-shrink-0">check_circle</span>
                  } @else if (job.status === 'failed') {
                    <span class="material-icons-outlined text-red-500 text-lg flex-shrink-0">error</span>
                  } @else {
                    <span class="material-icons-outlined text-slate-400 text-lg flex-shrink-0">cancel</span>
                  }
                  
                  <h4 class="font-semibold text-slate-800 dark:text-white text-sm truncate" [title]="job.title">
                    {{ job.title }}
                  </h4>
                </div>

                <div class="flex items-center flex-wrap gap-2.5 mt-2 text-xs text-slate-400 font-medium">
                  <span class="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-md text-3xs font-bold uppercase tracking-wider">{{ job.quality }}</span>
                  <span>&bull;</span>
                  <span>{{ job.dateAdded }}</span>
                  <span>&bull;</span>
                  <span class="truncate max-w-[200px] sm:max-w-xs flex items-center gap-0.5">
                    <span class="material-icons-outlined text-xs">folder</span>
                    <span>{{ job.outputPath }}</span>
                  </span>
                </div>
              </div>

              <!-- Right Actions: Clear/Delete and Open Containing Directory -->
              <div class="flex items-center gap-2 flex-shrink-0">
                @if (job.status === 'completed') {
                  <button (click)="openContainingFolder(job.outputPath)"
                          class="flex items-center gap-1.5 px-3 py-2 border border-slate-200 dark:border-slate-800/40 hover:bg-slate-100/50 dark:hover:bg-slate-900/30 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold transition-all">
                    <span class="material-icons-outlined text-xs">folder_open</span>
                    <span>Open Location</span>
                  </button>
                }

                <button (click)="deleteHistoryItem(job.id)"
                        class="p-2 border border-slate-200 dark:border-slate-800/40 text-slate-400 hover:text-red-500 hover:border-red-500/20 hover:bg-red-500/5 rounded-xl transition-all"
                        title="Remove entry">
                  <span class="material-icons-outlined text-base leading-none">delete_outline</span>
                </button>
              </div>

            </div>

          }
        </div>
      }

    </div>
  `
})
export class DownloadHistoryComponent {
  private readonly state = inject(DownloadState);
  private readonly manager = inject(DownloadManagerService);
  private readonly storage = inject(StorageService);

  public readonly history = this.state.completedHistory;

  public deleteHistoryItem(id: string) {
    this.manager.deleteHistoryItem(id);
  }

  public openContainingFolder(outputPath: string) {
    if (outputPath) {
      const lastIndex = Math.max(outputPath.lastIndexOf('/'), outputPath.lastIndexOf('\\'));
      const folderPath = lastIndex !== -1 ? outputPath.substring(0, lastIndex) : outputPath;
      this.storage.openDirectory(folderPath);
    }
  }

  public clearAllHistory() {
    // Delete all completed logs from store
    const completedItems = this.history();
    for (const item of completedItems) {
      this.manager.deleteHistoryItem(item.id);
    }
  }
}
