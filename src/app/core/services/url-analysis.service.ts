import { Injectable, inject } from '@angular/core';
import { Observable, from, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { DownloadState } from '../state/download.state';
import { VideoDetails } from '../models/download.model';

@Injectable({
  providedIn: 'root'
})
export class UrlAnalysisService {
  private readonly state = inject(DownloadState);

  constructor() {}

  /**
   * Validates if a URL is structured correctly
   */
  public isValidUrl(url: string): boolean {
    if (!url) return false;
    try {
      const parsed = new URL(url);
      return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch (_) {
      return false;
    }
  }

  /**
   * Dispatches the video URL for analysis via Electron Main IPC and updates State.
   */
  public analyzeUrl(url: string): Observable<VideoDetails> {
    if (!this.isValidUrl(url)) {
      return throwError(() => new Error('Please enter a valid HTTP or HTTPS video URL.'));
    }

    if (!window.electronAPI) {
      // Mock for browser developer preview
      return from(new Promise<VideoDetails>((resolve) => {
        setTimeout(() => {
          resolve({
            url,
            title: 'Mock Video Download (Web Developer Preview Mode)',
            duration: '04:20',
            thumbnail: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=60',
            formats: [
              { quality: '1080p', format: 'mp4', sizeBytes: 124000000, url },
              { quality: '720p', format: 'mp4', sizeBytes: 68000000, url },
              { quality: '360p', format: 'mp4', sizeBytes: 24000000, url }
            ]
          });
        }, 1500);
      })).pipe(
        map(details => {
          this.state.setVideoDetails(details);
          return details;
        })
      );
    }

    return from(window.electronAPI.analyzeUrl(url)).pipe(
      map((details) => {
        this.state.setVideoDetails(details);
        return details;
      }),
      catchError((error) => {
        console.error('IPC analyze error:', error);
        return throwError(() => new Error(error.message || 'Failed to fetch video details. Check network connection.'));
      })
    );
  }
}
