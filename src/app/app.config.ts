import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withHashLocation } from '@angular/router';
import { provideAnimations } from '@angular/platform-browser/animations';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    // In Electron, use Hash Routing (withHashLocation) to ensure index.html paths resolve correctly
    provideRouter(routes, withHashLocation()),
    provideAnimations()
  ]
};
