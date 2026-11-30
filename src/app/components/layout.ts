import { ChangeDetectionStrategy, Component, input, inject } from '@angular/core';
import { MoodService } from '../mood.service';
import { site } from '../site-info';
import { prefix } from '../images';
import { Icon } from './icon';

/** Every page: a small header, the page content, the footer. Every page has <base href> at the site root, so links are root-relative to the base. */
@Component({
  selector: 'bn-layout',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon],
  template: `
    <div class="min-h-screen text-ink">
      @if (header()) {
        <header class="mx-auto flex max-w-6xl items-center px-4 pt-5 sm:px-6">
          <a [href]="home" class="flex items-center gap-2.5 font-display text-xl font-semibold text-ink no-underline">
            <bn-icon imgClass="h-9 w-9 drop-shadow-sm" />
            BookNook
          </a>
        </header>
      }
      <ng-content />
      <footer class="mx-auto max-w-6xl px-4 pb-10 pt-16 text-sm text-ink-soft sm:px-6">
        <nav class="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
          <a href="privacy/">Privacy</a>
          <a href="terms/">Terms</a>
          <a href="delete-account/">Delete account</a>
          <a [href]="'mailto:' + site.email">{{ site.email }}</a>
        </nav>
        <p class="mt-4 text-center opacity-80">
          © {{ year }} <a [href]="site.companyUrl">{{ site.company }}</a> · Book data from
          <a href="https://openlibrary.org">Open Library</a>
        </p>
      </footer>
    </div>
  `,
})
export class Layout {
  readonly header = input(true);
  readonly home = prefix();
  readonly site = site;
  readonly year = new Date().getFullYear();

  constructor() {
    // Created on every page, not only where the picker is: this is what puts the mood CSS into the head.
    inject(MoodService);
  }
}
