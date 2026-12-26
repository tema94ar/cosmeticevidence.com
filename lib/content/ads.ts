import type { AdSlotData } from '@/lib/types';

/** Reserved advertising spaces (placement map). WP: options page, one entry per code. */
export const ads: Record<string, AdSlotData> = {
  'HP-01': { code: 'HP-01', width: 970, height: 90, title: 'Homepage leaderboard', caption: 'Digital display advertising' },
  'HP-02': { code: 'HP-02', width: 970, height: 180, title: 'Founding Partner 2027', caption: 'Annual advertising programme' },
  'HP-03': { code: 'HP-03', width: 970, height: 250, title: 'Homepage display banner', caption: 'Digital display advertising' },
  'IS-01': { code: 'IS-01', width: 970, height: 180, title: 'Issue website partner', caption: 'Issue website partner' },
  'AR-01': { code: 'AR-01', width: 970, height: 90, title: 'Article library banner', caption: 'Digital display advertising' },
  'AR-03': { code: 'AR-03', width: 970, height: 90, title: 'Article end banner', caption: 'Digital display advertising' },
  'TP-01': { code: 'TP-01', width: 970, height: 90, title: 'Topics directory banner', caption: 'Digital display advertising' },
  'TP-02': { code: 'TP-02', width: 970, height: 180, title: 'Topic advertiser', caption: 'Topic advertising' },
};

export const ad = (code: string, title?: string): AdSlotData => ({ ...ads[code], ...(title ? { title } : {}) });
