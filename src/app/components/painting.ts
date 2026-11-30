import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { MoodService } from '../mood.service';
import { moodById } from '../moods';
import { asset } from '../images';

// Fixed spots (left %, top %), because the page is prerendered. They stay clear of the title.
const MOTES = [[8, 62], [17, 82], [24, 48], [33, 70], [44, 18], [52, 56], [61, 34], [68, 76], [74, 24], [83, 58], [90, 40], [95, 80]];

/** The mood's painted nook, by day or by night, with a few drifting motes: the app's home header. */
@Component({
  selector: 'bn-painting',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `
    <img [src]="src()" width="1344" height="768"
      [alt]="alt()" class="absolute inset-0 h-full w-full object-cover" />
    <span aria-hidden="true">
      @for (m of motes; track $index; let i = $index) {
        <span class="mote anim-firefly"
          [style.left.%]="m[0]" [style.top.%]="m[1]" [style.animation-delay.s]="-i * 0.9"></span>
      }
    </span>
  `,
})
export class Painting {
  private readonly mood = inject(MoodService);

  readonly motes = MOTES;

  private readonly info = computed(() => moodById(this.mood.mood()));

  // dark is null only before mount in system mode; the default look is the night one.
  readonly src = computed(() =>
    asset(`rooms/${this.mood.mood()}-${this.mood.dark() === false ? 'light' : 'dark'}.webp`),
  );

  readonly alt = computed(() => `${this.info().label}: ${this.info().tagline}`);
}
