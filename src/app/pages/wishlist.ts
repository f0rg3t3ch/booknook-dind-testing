import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  afterNextRender,
  inject,
  signal,
} from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { Layout } from '../components/layout';
import { Icon } from '../components/icon';
import { WishNook, type WishNookBook } from '../components/wish-nook';
import { MoodService } from '../mood.service';
import { prefix } from '../images';
import { SeoService } from '../seo.service';
import { fetchWishlist, look } from '../wishlist';

interface WishList {
  name?: string | null;
  mood?: string | null;
  mode?: string | null;
  books: WishNookBook[];
}

interface State {
  status: 'loading' | 'gone' | 'error' | 'ready';
  list?: WishList;
}

/*
 * A shared wishlist: /wishlist/#<token>. The token is the URL fragment, so it is
 * only known in the browser: the prerendered page is "loading".
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Layout, Icon, WishNook],
  template: `
    <bn-layout [header]="false">
      <a [href]="home" class="nook-home">
        <bn-icon imgClass="h-8 w-8" />
        BookNook
      </a>
      <main>
        @switch (state().status) {
          @case ('ready') {
            <bn-wish-nook [name]="state().list?.name ?? null" [books]="state().list?.books ?? []" />
          }
          @case ('gone') {
            <div class="mx-auto mt-28 max-w-md rounded-xl bg-surface px-6 py-10 text-center shadow-soft" role="status">
              <h1 class="font-display text-3xl text-ink">This wishlist isn’t shared</h1>
              <div class="mt-3 text-ink-soft">The link may have been switched off, or part of it is missing. Ask for a fresh one.</div>
            </div>
          }
          @case ('error') {
            <div class="mx-auto mt-28 max-w-md rounded-xl bg-surface px-6 py-10 text-center shadow-soft" role="status">
              <h1 class="font-display text-3xl text-ink">Couldn’t open the nook</h1>
              <div class="mt-3 text-ink-soft">
                <p>Check your connection and try again.</p>
                <button type="button" class="btn-primary mt-5 !pr-5" (click)="load()">Try again</button>
              </div>
            </div>
          }
          @default {
            <div class="mx-auto mt-28 max-w-md rounded-xl bg-surface px-6 py-10 text-center shadow-soft" role="status">
              <h1 class="font-display text-3xl text-ink">Opening the nook…</h1>
              <div class="mt-3 text-ink-soft">One moment.</div>
            </div>
          }
        }
      </main>
    </bn-layout>
  `,
})
export class Wishlist {
  readonly home = prefix();
  private readonly mood = inject(MoodService);
  private readonly destroyRef = inject(DestroyRef);

  readonly state = signal<State>({ status: 'loading' });

  constructor() {
    inject(SeoService).set({
      title: 'A BookNook wishlist',
      description: 'Books someone would love to read.',
      path: 'wishlist/',
    });
    // Personal lists stay out of search engines.
    inject(Meta).updateTag({ name: 'robots', content: 'noindex' });

    afterNextRender(() => {
      this.load();
      const onHash = () => this.load();
      window.addEventListener('hashchange', onHash);
      this.destroyRef.onDestroy(() => window.removeEventListener('hashchange', onHash));
    });
  }

  async load(): Promise<void> {
    this.state.set({ status: 'loading' });
    try {
      const list = (await fetchWishlist(window.location.hash.slice(1))) as WishList | null;
      if (!list) {
        this.state.set({ status: 'gone' });
        return;
      }
      this.mood.wear(...look(list));
      this.state.set({ status: 'ready', list });
    } catch {
      this.state.set({ status: 'error' });
    }
  }
}
