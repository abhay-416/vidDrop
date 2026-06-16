import { Component, inject, signal, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { DownloadState } from '../../core/state/download.state';
import { StorageService } from '../../core/services/storage.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="max-w-2xl mx-auto space-y-6">
      
      <!-- Page Title -->
      <div>
        <h1 class="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Configuration Settings</h1>
        <p class="text-xs text-slate-400 dark:text-slate-500 font-medium">Manage default directories, interface layouts, and download parameters.</p>
      </div>

      <!-- Settings Panel Form -->
      <form [formGroup]="settingsForm" (ngSubmit)="saveSettings()" class="glass-panel p-6 rounded-2xl shadow-xl shadow-slate-900/5 dark:shadow-black/20 space-y-6">
        
        <!-- 1. Theme Selection -->
        <div class="space-y-2">
          <label class="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Visual Theme</label>
          <div class="grid grid-cols-2 gap-4">
            
            <!-- Dark Option -->
            <div (click)="setTheme('dark')"
                 class="p-4 rounded-xl border border-slate-200/50 dark:border-slate-800/40 hover:bg-slate-50/50 dark:hover:bg-slate-900/20 cursor-pointer flex items-center justify-between transition-all"
                 [class.border-primary-500]="settingsForm.get('theme')?.value === 'dark'"
                 [class.dark:border-primary-500]="settingsForm.get('theme')?.value === 'dark'"
                 [class.bg-sky-100]="settingsForm.get('theme')?.value === 'dark'"
                 [class.dark:bg-slate-900]="settingsForm.get('theme')?.value === 'dark'">
              <div class="flex items-center gap-3">
                <span class="material-icons-outlined text-slate-500 dark:text-slate-400">dark_mode</span>
                <span class="text-xs font-semibold text-slate-700 dark:text-slate-200">Dark Mode</span>
              </div>
              @if (settingsForm.get('theme')?.value === 'dark') {
                <span class="material-icons-outlined text-primary-500 text-sm">check_circle</span>
              }
            </div>

            <!-- Light Option -->
            <div (click)="setTheme('light')"
                 class="p-4 rounded-xl border border-slate-200/50 dark:border-slate-800/40 hover:bg-slate-50/50 dark:hover:bg-slate-900/20 cursor-pointer flex items-center justify-between transition-all"
                 [class.border-primary-500]="settingsForm.get('theme')?.value === 'light'"
                 [class.dark:border-primary-500]="settingsForm.get('theme')?.value === 'light'"
                 [class.bg-sky-100]="settingsForm.get('theme')?.value === 'light'"
                 [class.dark:bg-slate-900]="settingsForm.get('theme')?.value === 'light'">
              <div class="flex items-center gap-3">
                <span class="material-icons-outlined text-slate-500 dark:text-slate-400">light_mode</span>
                <span class="text-xs font-semibold text-slate-700 dark:text-slate-200">Light Mode</span>
              </div>
              @if (settingsForm.get('theme')?.value === 'light') {
                <span class="material-icons-outlined text-primary-500 text-sm">check_circle</span>
              }
            </div>

          </div>
        </div>

        <!-- Divider -->
        <hr class="border-slate-200/50 dark:border-slate-800/40">

        <!-- 2. Save Location Path -->
        <div class="space-y-2">
          <label class="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Default Save Path</label>
          <div class="flex gap-3">
            <input type="text"
                   formControlName="defaultPath"
                   placeholder="e.g., C:\Users\YourUser\Downloads"
                   class="flex-1 px-4 py-3 bg-slate-100 dark:bg-slate-900/60 text-xs rounded-xl border border-slate-200 dark:border-slate-800/40 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500">
            
            <button type="button"
                    (click)="browseFolder()"
                    class="px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800/40 hover:bg-slate-100/50 dark:hover:bg-slate-900/30 text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 transition-all">
              <span class="material-icons-outlined text-sm">folder_open</span>
              <span>Browse</span>
            </button>
          </div>
          <p class="text-3xs text-slate-400 dark:text-slate-500 font-medium">New analyze tasks will download into this folder by default.</p>
        </div>

        <!-- Divider -->
        <hr class="border-slate-200/50 dark:border-slate-800/40">

        <!-- 3. Maximum Concurrent Downloads -->
        <div class="space-y-3">
          <div class="flex justify-between items-center">
            <label class="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Max Concurrent Downloads</label>
            <span class="text-xs font-bold text-primary-500 bg-primary-500/10 px-2 py-0.5 rounded">{{ settingsForm.get('maxConcurrent')?.value }}</span>
          </div>
          <input type="range"
                 formControlName="maxConcurrent"
                 min="1"
                 max="5"
                 class="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-primary-500">
          <p class="text-3xs text-slate-400 dark:text-slate-500 font-medium">Maximum parallel file downloads. Additional tasks will wait in queue.</p>
        </div>

        <!-- Form Success Indicator -->
        @if (savedFeedback()) {
          <div class="text-xs flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3.5 py-2.5 rounded-xl">
            <span class="material-icons-outlined text-sm">check_circle</span>
            <span>Settings saved successfully! Visual options updated.</span>
          </div>
        }

        <!-- Save Button -->
        <div class="pt-2 flex justify-end">
          <button type="submit"
                  [disabled]="settingsForm.invalid"
                  class="bg-gradient-to-tr from-primary-600 to-sky-400 hover:from-primary-500 hover:to-sky-300 disabled:from-slate-200 disabled:to-slate-200 dark:disabled:from-slate-800 dark:disabled:to-slate-800 text-white disabled:text-slate-400 dark:disabled:text-slate-600 font-semibold px-6 py-3 rounded-xl text-xs tracking-wide shadow-md shadow-primary-500/10 hover:shadow-primary-500/20 transition-all duration-300">
            Save Configuration
          </button>
        </div>

      </form>
    </div>
  `
})
export class SettingsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly state = inject(DownloadState);
  private readonly storage = inject(StorageService);

  public readonly settingsForm: FormGroup;
  public readonly savedFeedback = signal<boolean>(false);

  constructor() {
    this.settingsForm = this.fb.group({
      theme: ['dark', Validators.required],
      defaultPath: ['', Validators.required],
      maxConcurrent: [2, [Validators.required, Validators.min(1), Validators.max(5)]]
    });
  }

  ngOnInit() {
    // Populate form with current values
    const current = this.state.settings();
    this.settingsForm.patchValue({
      theme: current.theme,
      defaultPath: current.defaultPath || this.state.selectedPath(),
      maxConcurrent: current.maxConcurrent
    });
  }

  public setTheme(theme: 'light' | 'dark') {
    this.settingsForm.patchValue({ theme });
  }

  public async browseFolder() {
    const selected = await this.storage.selectDirectory();
    if (selected) {
      this.settingsForm.patchValue({ defaultPath: selected });
    }
  }

  public saveSettings() {
    if (this.settingsForm.invalid) return;
    
    const newSettings = this.settingsForm.value;
    this.storage.saveSettings(newSettings);
    this.state.selectPath(newSettings.defaultPath);

    this.savedFeedback.set(true);
    setTimeout(() => {
      this.savedFeedback.set(false);
    }, 3000);
  }
}
