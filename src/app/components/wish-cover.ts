import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { coverSources } from '../wishlist';

export interface WishCoverBook {
  title: string;
  cover_url?: string | null;
  isbn13?: string | null;
}

/** One book's spine on the wishlist shelf: the drawn title, with its cover over it when one loads. */
@Component({
  selector: 'bn-wish-cover',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `
    <span class="wish-cover">
      <span class="wish-drawn" aria-hidden="true">{{ book().title }}</span>
      @if (sources()[i()]; as src) {
        @for (s of [src]; track s) {
          <img [src]="s" alt="" loading="lazy" referrerpolicy="no-referrer" (error)="i.set(i() + 1)" />
        }
      }
    </span>
  `,
})
export class WishCover {
  readonly book = input.required<WishCoverBook>();

  readonly sources = computed(() => coverSources(this.book()));

  // Index of the source being tried: a failed load moves on to the next one.
  readonly i = signal(0);
}
