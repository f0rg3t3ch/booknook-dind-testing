import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { MoodService } from '../mood.service';
import { asset } from '../images';
import { WishCover } from './wish-cover';

export interface WishNookBook {
  id: string | number;
  title: string;
  authors?: string[] | null;
  cover_url?: string | null;
  isbn13?: string | null;
}

/** The shared wishlist's painted nook, with the books on its shelf. Wears the sharer's look via MoodService. */
@Component({
  selector: 'bn-wish-nook',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [WishCover],
  host: { style: 'display: contents' },
  template: `
    @if (art(); as a) {
      <div class="nook-backdrop" aria-hidden="true" [style.background-image]="'url(' + a + ')'"></div>
    }
    <div class="nook-hero">
      @if (art(); as a) {
        <img [src]="a" alt="" width="1344" height="768" />
      }
    </div>
    <h1 class="wish-sign">{{ name() ? name() + '’s wishlist' : 'A wishlist' }}</h1>
    <p class="wish-tag mt-3">
      {{ books().length === 0
        ? 'Nothing on it just yet.'
        : books().length + ' ' + (books().length === 1 ? 'book' : 'books') + ' waiting for a spot on the shelf' }}
    </p>
    @if (books().length > 0) {
      <ul class="wish-case">
        @for (b of books(); track b.id) {
          <li>
            <bn-wish-cover [book]="b" />
            <span class="wish-plank" aria-hidden="true"></span>
            <span class="wish-label">
              <span class="block break-words font-display leading-tight text-ink">{{ b.title }}</span>
              <span class="mt-1 block text-sm text-ink-soft">{{ (b.authors ?? []).join(', ') }}</span>
            </span>
          </li>
        }
      </ul>
    }
  `,
})
export class WishNook {
  private readonly mood = inject(MoodService);

  readonly name = input<string | null>(null);
  readonly books = input<WishNookBook[]>([]);

  // dark is null only before mount in system mode: wait, so only one picture is fetched.
  readonly art = computed(() =>
    this.mood.dark() === null
      ? null
      : asset(`rooms/${this.mood.mood()}-${this.mood.dark() ? 'dark' : 'light'}.webp`),
  );
}
