import { Component, inject } from '@angular/core';
import { DownloadState } from '../../../core/state/download.state';
import { StorageService } from '../../../core/services/storage.service';

@Component({
  selector: 'app-header',
  standalone: true,
  template: `
    <header class="h-16 border-b border-slate-200/50 dark:border-slate-800/40 bg-white/70 dark:bg-slate-900/50 backdrop-blur-xl px-8 flex items-center justify-between">
      
      <!-- Left side page title -->
      <div class="flex items-center gap-3">
        <span class="material-icons-outlined text-slate-400 dark:text-slate-500">video_library</span>
        <div>
          <h2 class="font-semibold text-slate-800 dark:text-white leading-tight">VidDrop</h2>
          <p class="text-3xs text-slate-400 dark:text-slate-500 uppercase font-bold tracking-wider">Video Download Manager</p>
        </div>
      </div>

      <!-- Right side actions -->
      <div class="flex items-center gap-4">
        <!-- Live Connection Status Badge -->
        <div class="hidden md:flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
          <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>Engine Connected</span>
        </div>

        <!-- Quick Theme Toggle button -->
        <button (click)="toggleTheme()"
                class="w-10 h-10 rounded-xl flex items-center justify-center border border-slate-200/50 dark:border-slate-800/40 hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-500 dark:text-slate-400"
                [title]="settings().theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'">
          @if (settings().theme === 'dark') {
            <span class="material-icons-outlined text-lg">light_mode</span>
          } @else {
            <span class="material-icons-outlined text-lg">dark_mode</span>
          }
        </button>
      </div>

    </header>
  `
})
export class HeaderComponent {
  private readonly state = inject(DownloadState);
  private readonly storage = inject(StorageService);

  public readonly settings = this.state.settings;

  public toggleTheme() {
    const currentSettings = this.settings();
    const newTheme = currentSettings.theme === 'dark' ? 'light' : 'dark';
    
    this.storage.saveSettings({
      ...currentSettings,
      theme: newTheme
    });
  }
}
