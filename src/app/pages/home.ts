import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Layout } from '../components/layout';
import { Painting } from '../components/painting';
import { Phone } from '../components/phone';
import { MoodPicker } from '../components/mood-picker';
import { PlayButton } from '../components/play-button';
import { SeoService } from '../seo.service';
import { site } from '../site-info';

// The "peek inside" strip: screen name (file slug) and its caption.
const PEEK = [
  { screen: 'shelf', caption: 'Spines' },
  { screen: 'stats', caption: 'Your year in stacks' },
  { screen: 'book', caption: 'Notes & stars' },
  { screen: 'themes', caption: 'Five nooks' },
];

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'MobileApplication',
  name: site.name,
  url: site.url,
  operatingSystem: 'Android 8.0+',
  applicationCategory: 'LifestyleApplication',
  installUrl: site.playUrl,
  offers: { '@type': 'Offer', price: site.priceValue, priceCurrency: 'USD' },
  publisher: { '@type': 'Organization', name: site.company, url: site.companyUrl },
};

@Component({
  selector: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Layout, Painting, Phone, MoodPicker, PlayButton],
  template: `
    <bn-layout [header]="false">
      <main>
        <section class="mx-auto grid max-w-6xl items-start gap-10 px-4 pt-4 sm:px-6 sm:pt-6 lg:grid-cols-[1fr_320px] lg:gap-14">
          <div>
            <div class="window">
              <bn-painting />
              <h1 class="absolute left-5 top-4 font-display text-5xl font-semibold text-[#FFF4E6] sm:left-8 sm:top-6 sm:text-7xl">
                BookNook
              </h1>
            </div>
            <div class="pt-8 text-center lg:text-left">
              <p class="mx-auto max-w-xl font-display text-2xl leading-snug text-ink sm:text-3xl lg:mx-0">
                A cozy little reading nook. Shelves for your books, and a cup of tea.
              </p>
              <div class="mt-7 flex flex-col items-center gap-3 lg:items-start">
                <bn-play-button />
                <p class="text-sm text-ink-soft opacity-70">Android 8.0 and up · one-time purchase, no ads</p>
              </div>
            </div>
          </div>
          <div class="mx-auto w-64 sm:w-72 lg:w-full">
            <bn-phone screen="home" [eager]="true" alt="BookNook's home screen: a painted reading scene above shelves of book covers and spines" />
          </div>
          <div class="rounded-xl bg-surface px-4 py-7 shadow-soft sm:px-8 lg:col-span-2">
            <h2 class="text-center font-display text-2xl text-ink">Pick your nook</h2>
            <div class="mt-5"><bn-mood-picker /></div>
          </div>
        </section>

        <section class="mx-auto max-w-6xl pt-20" aria-labelledby="peek">
          <h2 id="peek" class="px-4 text-center font-display text-3xl text-ink sm:px-6">A peek inside</h2>
          <ul class="peek mt-8">
            @for (p of peek; track p.screen) {
              <li>
                <bn-phone [screen]="p.screen" [alt]="p.caption" sizes="(min-width: 1024px) 240px, 60vw" />
                <p class="mt-3 text-center font-display text-lg text-ink-soft">{{ p.caption }}</p>
              </li>
            }
          </ul>
        </section>
      </main>
    </bn-layout>
  `,
})
export class Home {
  readonly peek = PEEK;

  constructor() {
    inject(SeoService).set({
      title: 'BookNook: a cozy reading tracker for Android',
      description:
        "Keep the books you've read, are reading and want to read on three little shelves, in cozy painted nooks. One-time $2.99 on Google Play.",
      jsonLd,
    });
  }
}
