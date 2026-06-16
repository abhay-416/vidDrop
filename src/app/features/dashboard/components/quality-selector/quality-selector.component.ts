import { Component, inject } from '@angular/core';
import { DownloadState } from '../../../../core/state/download.state';
import { VideoFormat } from '../../../../core/models/download.model';

@Component({
  selector: 'app-quality-selector',
  standalone: true,
  template: `
    @if (video()) {
      <div class="glass-panel p-6 rounded-2xl shadow-xl shadow-slate-900/5 dark:shadow-black/20">
        <h3 class="text-sm font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-4">Select Output Quality</h3>
        
        <!-- Quality Grid Table -->
        <div class="border border-slate-200/50 dark:border-slate-800/40 rounded-xl overflow-hidden">
          <table class="w-full text-left border-collapse text-xs">
            
            <!-- Table Header -->
            <thead class="bg-slate-100/50 dark:bg-slate-900/50 border-b border-slate-200/50 dark:border-slate-800/40 text-slate-500 font-semibold uppercase tracking-wider">
              <tr>
                <th class="py-3 px-4">Quality</th>
                <th class="py-3 px-4">Format</th>
                <th class="py-3 px-4 text-right">Est. Size</th>
                <th class="py-3 px-4 text-center">Select</th>
              </tr>
            </thead>

            <!-- Table Body -->
            <tbody class="divide-y divide-slate-200/40 dark:divide-slate-800/30">
              @for (fmt of video()?.formats; track fmt.quality) {
                <tr (click)="selectFormat(fmt)"
                    class="group hover:bg-slate-50/50 dark:hover:bg-slate-900/20 cursor-pointer transition-all duration-200"
                    [class.bg-sky-100]="selectedQuality()?.quality === fmt.quality"
                    [class.dark:bg-slate-900]="selectedQuality()?.quality === fmt.quality">
                  
                  <!-- Quality Column -->
                  <td class="py-3 px-4 font-semibold text-slate-700 dark:text-slate-200">
                    <div class="flex items-center gap-2">
                      @if (fmt.quality === '1080p') {
                        <span class="w-2 h-2 rounded-full bg-cyan-400 shadow shadow-cyan-400/50 animate-pulse"></span>
                      } @else if (fmt.quality === '720p') {
                        <span class="w-2 h-2 rounded-full bg-emerald-400"></span>
                      } @else {
                        <span class="w-2 h-2 rounded-full bg-slate-400"></span>
                      }
                      <span>{{ fmt.quality }}</span>
                    </div>
                  </td>
                  
                  <!-- Format Column -->
                  <td class="py-3 px-4 text-slate-500 dark:text-slate-400">
                    <span class="px-2 py-0.5 rounded font-mono bg-slate-100 dark:bg-slate-800 uppercase text-3xs font-bold">{{ fmt.format }}</span>
                  </td>
                  
                  <!-- Size Column -->
                  <td class="py-3 px-4 text-right font-medium text-slate-700 dark:text-slate-200">
                    {{ formatSize(fmt.sizeBytes) }}
                  </td>
                  
                  <!-- Action Radio -->
                  <td class="py-3 px-4 text-center">
                    <div class="inline-flex items-center justify-center">
                      <input type="radio" 
                             name="quality" 
                             [checked]="selectedQuality()?.quality === fmt.quality"
                             class="w-4 h-4 text-primary-600 border-slate-300 dark:border-slate-700 focus:ring-primary-500 dark:focus:ring-offset-slate-900"
                             (click)="$event.stopPropagation(); selectFormat(fmt)">
                    </div>
                  </td>

                </tr>
              }
            </tbody>

          </table>
        </div>

      </div>
    }
  `
})
export class QualitySelectorComponent {
  private readonly state = inject(DownloadState);

  public readonly video = this.state.selectedVideo;
  public readonly selectedQuality = this.state.selectedQuality;

  public selectFormat(format: VideoFormat) {
    this.state.selectQuality(format);
  }

  public formatSize(bytes: number): string {
    if (!bytes || bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  }
}
