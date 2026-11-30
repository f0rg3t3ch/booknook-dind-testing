import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { site } from '../site-info';

@Component({
  selector: 'bn-play-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `
    <a [href]="site.playUrl" [class]="'btn-primary ' + extraClass()">
      <svg viewBox="0 0 24 24" class="h-5 w-5" aria-hidden="true" fill="currentColor">
        <path d="M7 4.6v14.8c0 .8.9 1.3 1.6.9l11.7-7.4c.6-.4.6-1.4 0-1.8L8.6 3.7C7.9 3.3 7 3.8 7 4.6z" />
      </svg>
      <span>Get it on Google Play</span>
      <span class="price">{{ site.price }}</span>
    </a>
  `,
})
export class PlayButton {
  readonly site = site;
  readonly extraClass = input('');
}
