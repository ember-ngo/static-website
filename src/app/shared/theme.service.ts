import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, effect, inject, signal } from '@angular/core';

export type ThemeMode = 'light' | 'dark' | 'system';

const STORAGE_KEY = 'theme';

/**
 * Light / Dark / System theme. The choice is stored in localStorage and applied
 * as `data-theme` on <html>, which sets the CSS `color-scheme` that Material 3's
 * `light-dark()` tokens follow. An inline script in index.html applies the saved
 * choice before first paint to avoid a flash.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly mode = signal<ThemeMode>(this.readStored());

  constructor() {
    effect(() => {
      const mode = this.mode();
      if (!this.isBrowser) return;
      this.document.documentElement.dataset['theme'] = mode;
      try {
        localStorage.setItem(STORAGE_KEY, mode);
      } catch {
        // Storage unavailable (private mode etc.): the choice lasts for this page only.
      }
    });
  }

  private readStored(): ThemeMode {
    if (!this.isBrowser) return 'system';
    try {
      const value = localStorage.getItem(STORAGE_KEY);
      if (value === 'light' || value === 'dark' || value === 'system') return value;
    } catch {
      // ignore
    }
    return 'system';
  }
}
