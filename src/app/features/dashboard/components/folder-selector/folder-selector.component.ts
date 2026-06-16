import { Component, inject } from '@angular/core';
import { DownloadState } from '../../../../core/state/download.state';
import { StorageService } from '../../../../core/services/storage.service';

@Component({
  selector: 'app-folder-selector',
  standalone: true,
  template: `
    <div class="glass-panel p-6 rounded-2xl shadow-xl shadow-slate-900/5 dark:shadow-black/20">
      <h3 class="text-sm font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-4">Save Location</h3>
      
      <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        
        <!-- Folder Icon & Path Display -->
        <div class="flex-1 flex items-center gap-3 px-4 py-3 bg-slate-100 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/40 rounded-xl overflow-hidden">
          <span class="material-icons-outlined text-amber-500 flex-shrink-0">folder</span>
          <span class="text-xs truncate font-medium text-slate-700 dark:text-slate-300"
                [title]="selectedPath() || 'No download location selected'">
            {{ selectedPath() || 'Choose default download folder...' }}
          </span>
        </div>

        <!-- Browse Button -->
        <button type="button"
                (click)="browseFolder()"
                class="flex-shrink-0 flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-slate-200 dark:border-slate-800/40 hover:bg-slate-100/50 dark:hover:bg-slate-900/30 text-xs font-semibold text-slate-700 dark:text-slate-300 transition-all duration-200">
          <span class="material-icons-outlined text-sm">folder_open</span>
          <span>Browse</span>
        </button>

      </div>
    </div>
  `
})
export class FolderSelectorComponent {
  private readonly state = inject(DownloadState);
  private readonly storage = inject(StorageService);

  public readonly selectedPath = this.state.selectedPath;

  public async browseFolder() {
    await this.storage.selectDirectory();
  }
}
