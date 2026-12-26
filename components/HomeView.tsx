import type { AdSlotData, Discipline, Format, HomePage } from '@/lib/types';
import { Hero } from '@/components/sections/Hero';
import { IssueSpotlight } from '@/components/sections/IssueSpotlight';
import { ArticlesGrid } from '@/components/sections/ArticlesGrid';
import { Editions } from '@/components/sections/Editions';
import { Newsletter } from '@/components/sections/Newsletter';
import { EventsSection, FormatsSection, ScopeSection } from '@/components/sections/Scope';
import { AdSlot, Stats } from '@/components/blocks';

export function HomeView({
  data,
  disciplines,
  formats,
  ads,
}: {
  data: HomePage;
  disciplines: Discipline[];
  formats: Format[];
  ads: { top: AdSlotData; partner: AdSlotData; display: AdSlotData };
}) {
  return (
    <>
      <AdSlot ad={ads.top} className="ad-band--top" />
      <Hero data={data.hero} />
      <div className="stats-band">
        <div className="container">
          <Stats items={data.stats} note={data.statsNote} />
        </div>
      </div>
      <IssueSpotlight data={data.spotlight} />
      <AdSlot ad={ads.partner} />
      <ArticlesGrid data={data.articles} />
      <AdSlot ad={ads.display} />
      <ScopeSection head={data.scope} items={disciplines} anchor="editorial-scope" />
      <FormatsSection head={data.formats} items={formats} />
      <EventsSection data={data.events} />
      <Editions data={data.editions} className="section--editions" />
      <Newsletter data={data.newsletter} />
    </>
  );
}
