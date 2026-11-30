import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { MOODS, type Mode, type Mood } from '../moods';
import { MoodService } from '../mood.service';
import { asset } from '../images';

/** Five little round windows, one per mood, plus the app's System/Light/Dark choice. */
@Component({
  selector: 'bn-mood-picker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <div role="radiogroup" aria-label="Theme" class="flex flex-wrap justify-center gap-3 sm:gap-5">
        @for (m of moods; track m.id) {
          <button type="button" role="radio" [attr.aria-checked]="m.id === mood()" (click)="setMood(m.id)"
            class="mood-chip group" [class.is-on]="m.id === mood()">
            <span class="mood-window" aria-hidden="true">
              <img [src]="asset('rooms/' + m.id + '-light.webp')" alt="" loading="lazy" class="mood-art" />
              <img [src]="asset('rooms/' + m.id + '-dark.webp')" alt="" loading="lazy" class="mood-art" style="clip-path: polygon(100% 0, 100% 100%, 0 100%)" />
            </span>
            <span class="text-sm font-bold">{{ m.label }}</span>
          </button>
        }
      </div>
      <p class="mt-5 min-h-[1.5em] text-center text-ink-soft" aria-live="polite">{{ current().tagline }}</p>
      <div role="radiogroup" aria-label="Light or dark" class="mx-auto mt-4 flex w-max gap-1 rounded-full bg-surface p-1 shadow-soft">
        @for (o of modes; track o.id) {
          <button type="button" role="radio" [attr.aria-checked]="mode() === o.id" (click)="setMode(o.id)"
            [class]="'rounded-full px-4 py-1.5 text-sm font-bold transition ' + (mode() === o.id ? 'bg-primary text-on-primary' : 'text-ink-soft hover:text-ink')">
            {{ o.label }}
          </button>
        }
      </div>
    </div>
  `,
})
export class MoodPicker {
  private readonly moodService = inject(MoodService);

  readonly asset = asset;
  readonly moods = MOODS;
  readonly modes: { id: Mode; label: string }[] = [
    { id: 'system', label: 'System' },
    { id: 'light', label: 'Day' },
    { id: 'dark', label: 'Night' },
  ];

  readonly mood = this.moodService.mood;
  readonly mode = this.moodService.mode;
  readonly current = computed<Mood>(() => MOODS.find((m) => m.id === this.mood()) as Mood);

  setMood(id: Mood['id']): void { this.moodService.setMood(id); }
  setMode(id: Mode): void { this.moodService.setMode(id); }
}
