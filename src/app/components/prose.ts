import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Layout } from './layout';

/** A legal page: one card of readable prose, one directory below the root. */
@Component({
  selector: 'bn-prose',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Layout],
  template: `
    <bn-layout>
      <main class="mx-auto max-w-2xl px-4 pt-10 sm:px-6">
        <article class="prose-card">
          <h1 class="font-display text-4xl font-semibold text-ink">{{ title() }}</h1>
          <ng-content />
        </article>
      </main>
    </bn-layout>
  `,
})
export class Prose {
  readonly title = input.required<string>();
}
