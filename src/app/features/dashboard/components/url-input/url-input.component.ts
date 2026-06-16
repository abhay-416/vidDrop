import { Component, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { UrlAnalysisService } from '../../../../core/services/url-analysis.service';
import { DownloadState } from '../../../../core/state/download.state';

@Component({
  selector: 'app-url-input',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="glass-panel p-6 rounded-2xl shadow-xl shadow-slate-900/5 dark:shadow-black/20">
      <h3 class="text-sm font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-4">Analyze Video Link</h3>
      
      <form [formGroup]="urlForm" (ngSubmit)="onAnalyze()" class="space-y-3">
        <div class="relative flex items-center">
          
          <!-- Input Icon -->
          <span class="material-icons-outlined absolute left-4 text-slate-400 dark:text-slate-500 pointer-events-none">link</span>
          
          <!-- Text Input -->
          <input type="text"
                 formControlName="url"
                 placeholder="Paste video URL here (e.g., https://www.youtube.com/watch?v=...)"
                 class="w-full pl-12 pr-28 py-3.5 bg-slate-100 dark:bg-slate-900/60 text-sm rounded-xl border border-slate-200 dark:border-slate-800/40 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:border-primary-500 transition-all duration-300"
                 [class.border-red-500]="isInvalid() && urlForm.touched"
                 [class.dark:border-red-500]="isInvalid() && urlForm.touched">
          
          <!-- Clear Input Button -->
          @if (urlForm.get('url')?.value) {
            <button type="button"
                    (click)="clearInput()"
                    class="absolute right-28 mr-2 p-1 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 transition-all">
              <span class="material-icons-outlined text-base">close</span>
            </button>
          }

          <!-- Analyze Action Button -->
          <button type="submit"
                  [disabled]="urlForm.invalid || isLoading()"
                  class="absolute right-2 bg-gradient-to-tr from-primary-600 to-sky-400 hover:from-primary-500 hover:to-sky-300 disabled:from-slate-200 disabled:to-slate-200 dark:disabled:from-slate-800 dark:disabled:to-slate-800 text-white disabled:text-slate-400 dark:disabled:text-slate-600 font-semibold px-5 py-2 rounded-lg text-xs tracking-wide shadow-md shadow-primary-500/10 hover:shadow-primary-500/25 transition-all duration-300 flex items-center gap-1.5">
            @if (isLoading()) {
              <svg class="animate-spin h-3.5 w-3.5" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" fill="none"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>Analyzing</span>
            } @else {
              <span class="material-icons-outlined text-sm">rocket_launch</span>
              <span>Analyze</span>
            }
          </button>

        </div>

        <!-- Error Feedback panel -->
        @if (errorMsg()) {
          <div class="mt-2 text-xs flex items-center gap-1.5 text-red-500 bg-red-500/10 border border-red-500/20 px-3.5 py-2.5 rounded-xl">
            <span class="material-icons-outlined text-sm">error_outline</span>
            <span>{{ errorMsg() }}</span>
          </div>
        }
      </form>
    </div>
  `
})
export class UrlInputComponent {
  private readonly fb = inject(FormBuilder);
  private readonly analyzer = inject(UrlAnalysisService);
  private readonly state = inject(DownloadState);

  public readonly urlForm: FormGroup;
  public readonly isLoading = signal<boolean>(false);
  public readonly errorMsg = signal<string | null>(null);

  constructor() {
    this.urlForm = this.fb.group({
      url: ['', [Validators.required, Validators.pattern(/https?:\/\/[^\s]+/)]]
    });
  }

  public isInvalid(): boolean {
    const control = this.urlForm.get('url');
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  public clearInput() {
    this.urlForm.reset();
    this.state.setVideoDetails(null);
    this.errorMsg.set(null);
  }

  public onAnalyze() {
    if (this.urlForm.invalid) return;
    
    const url = this.urlForm.get('url')?.value;
    this.isLoading.set(true);
    this.errorMsg.set(null);
    this.state.setVideoDetails(null);

    this.analyzer.analyzeUrl(url).subscribe({
      next: () => {
        this.isLoading.set(false);
      },
      error: (err) => {
        this.isLoading.set(false);
        this.errorMsg.set(err.message || 'Unknown error analyzing URL');
      }
    });
  }
}
