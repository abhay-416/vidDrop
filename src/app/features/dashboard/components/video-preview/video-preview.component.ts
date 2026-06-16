import { Component, inject } from '@angular/core';
import { DownloadState } from '../../../../core/state/download.state';

@Component({
  selector: 'app-video-preview',
  standalone: true,
  template: `
    @if (video()) {
      <div class="glass-panel p-5 rounded-2xl shadow-xl shadow-slate-900/5 dark:shadow-black/20 flex flex-col gap-4">
        
        <!-- Header status -->
        <div class="flex items-center justify-between">
          <span class="text-2xs font-bold bg-primary-500/10 text-primary-500 border border-primary-500/20 px-2 py-0.5 rounded uppercase tracking-wider">Video Analyzed</span>
          <button (click)="clearSelected()" 
                  class="flex items-center gap-1 text-2xs font-semibold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
            <span class="material-icons-outlined text-xs">close</span>
            <span>Clear</span>
          </button>
        </div>

        <!-- Thumbnail section -->
        <div class="relative rounded-xl overflow-hidden group aspect-video bg-slate-900 shadow-inner">
          <img [src]="video()?.thumbnail" 
               [alt]="video()?.title"
               class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500">
          
          <!-- Play Icon overlay -->
          <div class="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity">
            <div class="w-12 h-12 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white border border-white/30">
              <span class="material-icons-outlined text-2xl pl-0.5">play_arrow</span>
            </div>
          </div>

          <!-- Video Duration stamp -->
          <div class="absolute bottom-2.5 right-2.5 bg-black/75 backdrop-blur-sm text-2xs font-bold text-white px-2 py-1 rounded">
            {{ video()?.duration }}
          </div>
        </div>

        <!-- Meta Details -->
        <div>
          <h4 class="font-bold text-slate-900 dark:text-white line-clamp-2 text-sm leading-snug tracking-wide" 
              [title]="video()?.title">
            {{ video()?.title }}
          </h4>
          <p class="text-3xs text-slate-400 dark:text-slate-500 mt-1 uppercase font-bold tracking-wider">Title Metadata</p>
        </div>

      </div>
    }
  `
})
export class VideoPreviewComponent {
  private readonly state = inject(DownloadState);
  
  public readonly video = this.state.selectedVideo;

  public clearSelected() {
    this.state.setVideoDetails(null);
  }
}
