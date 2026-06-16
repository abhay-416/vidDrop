import { Component, inject, computed } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { HeaderComponent } from './shared/components/header/header.component';
import { DownloadState } from './core/state/download.state';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, HeaderComponent],
  template: `
    <div class="flex h-full overflow-hidden bg-slate-50 text-slate-800 dark:bg-slate-950 dark:text-slate-100 font-sans">
      
      <!-- Side Navigation Bar -->
      <aside class="w-64 flex-shrink-0 flex flex-col justify-between border-r border-slate-200/50 dark:border-slate-800/40 bg-white/70 dark:bg-slate-900/50 backdrop-blur-xl z-10">
        
        <div>
          <!-- Sidebar Brand Header -->
          <div class="h-16 flex items-center px-6 gap-3 border-b border-slate-200/50 dark:border-slate-800/40">
            <div class="w-9 h-9 flex items-center justify-center">
              <img src="assets/logo.png" alt="VidDrop Logo" class="w-full h-full object-contain drop-shadow-md" />
            </div>
            <div>
              <h1 class="font-bold text-sm leading-tight text-slate-900 dark:text-white tracking-wide">VidDrop</h1>
              <p class="text-xs text-slate-400 dark:text-slate-500 font-medium">Download Manager</p>
            </div>
          </div>

          <!-- Nav List -->
          <nav class="p-4 space-y-1">
            <a routerLink="/dashboard" routerLinkActive="bg-primary-50 text-primary-600 dark:bg-primary-500/10 dark:text-primary-400 font-semibold"
               class="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100/50 dark:hover:bg-slate-800/30 transition-all duration-200">
              <span class="material-icons-outlined text-lg">dashboard</span>
              <span>Dashboard</span>
            </a>

            <a routerLink="/history" routerLinkActive="bg-primary-50 text-primary-600 dark:bg-primary-500/10 dark:text-primary-400 font-semibold"
               class="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100/50 dark:hover:bg-slate-800/30 transition-all duration-200 relative">
              <span class="material-icons-outlined text-lg">history</span>
              <span>Recent Downloads</span>
              @if (historyCount() > 0) {
                <span class="absolute right-4 px-2 py-0.5 text-2xs font-bold bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-full">
                  {{ historyCount() }}
                </span>
              }
            </a>

            <a routerLink="/settings" routerLinkActive="bg-primary-50 text-primary-600 dark:bg-primary-500/10 dark:text-primary-400 font-semibold"
               class="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100/50 dark:hover:bg-slate-800/30 transition-all duration-200">
              <span class="material-icons-outlined text-lg">settings</span>
              <span>Settings</span>
            </a>
          </nav>
        </div>

        <!-- Sidebar footer status -->
        <div class="p-4 border-t border-slate-200/50 dark:border-slate-800/40 bg-slate-50/50 dark:bg-slate-900/20">
          <div class="flex items-center gap-3">
            <span class="relative flex h-2 w-2">
              @if (activeDownloads().length > 0) {
                <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span class="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              } @else {
                <span class="relative inline-flex rounded-full h-2 w-2 bg-slate-400"></span>
              }
            </span>
            <div class="text-xs">
              @if (activeDownloads().length > 0) {
                <p class="font-medium text-slate-700 dark:text-slate-300">Downloading {{ activeDownloads().length }} file(s)</p>
              } @else {
                <p class="text-slate-500 font-medium">No active tasks</p>
              }
            </div>
          </div>
        </div>

      </aside>

      <!-- Main Layout Body -->
      <div class="flex-1 flex flex-col h-full overflow-hidden">
        
        <!-- Top App Header -->
        <app-header class="flex-shrink-0"></app-header>

        <!-- View Body Content -->
        <main class="flex-1 overflow-y-auto p-8 bg-slate-50/50 dark:bg-slate-950/20">
          <router-outlet></router-outlet>
        </main>
        
      </div>
      
    </div>
  `,
  styles: [`
    :host {
      display: block;
      height: 100%;
    }
  `]
})
export class AppComponent {
  private readonly state = inject(DownloadState);
  
  public readonly activeDownloads = this.state.activeDownloads;
  public readonly historyCount = computed(() => this.state.completedHistory().length);
}
