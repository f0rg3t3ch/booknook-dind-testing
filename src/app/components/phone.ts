import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { MoodService } from '../mood.service';
import { screenSet } from '../images';

/**
 * A screenshot in a soft phone frame. Shows the screen in the page's current
 * mood and light/dark. In 'system' mode before JS runs, a <picture> source
 * picks the dark shot from prefers-color-scheme, so the prerendered page is
 * right too. `mood` overrides the page's mood (the "peek inside" strip).
 */
@Component({
  selector: 'bn-phone',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `
    <div [class]="'phone ' + extraClass()">
      <picture>
        @if (!forced()) {
          <source media="(prefers-color-scheme: dark)" [attr.srcset]="night().srcSet" [attr.sizes]="sizes()" />
        }
        <img [src]="img().src" [attr.srcset]="img().srcSet" [attr.sizes]="sizes()" [alt]="alt()"
          width="1080" height="2400" [attr.loading]="eager() ? 'eager' : 'lazy'" decoding="async"
          class="block h-auto w-full" />
      </picture>
    </div>
  `,
})
export class Phone {
  private readonly mood = inject(MoodService);

  readonly screen = input.required<string>();
  readonly moodOverride = input<string | undefined>(undefined, { alias: 'mood' });
  readonly alt = input.required<string>();
  readonly sizes = input('(min-width: 1024px) 300px, 70vw');
  readonly extraClass = input('');
  readonly eager = input(false);

  private readonly currentMood = computed(() => this.moodOverride() ?? this.mood.mood());
  readonly light = computed(() => screenSet(this.currentMood(), 'light', this.screen()));
  readonly night = computed(() => screenSet(this.currentMood(), 'dark', this.screen()));

  // Forced by the picker (not 'system'), or known from the system after mount.
  readonly forced = computed(() => {
    const dark = this.mood.dark();
    return this.mood.mode() !== 'system' || dark !== null ? (dark ? this.night() : this.light()) : null;
  });

  readonly img = computed(() => this.forced() ?? this.light());
}
