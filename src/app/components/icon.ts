import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { asset } from '../images';

/** The app's launcher icon. Classes come from the host's `imgClass` input; the host is `display: contents`. */
@Component({
  selector: 'bn-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `<img [src]="src" width="128" height="128" alt="" [class]="imgClass()">`,
})
export class Icon {
  readonly src = asset('icon.png');
  readonly imgClass = input('');
}
