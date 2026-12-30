// Cross-promotion to the other 10ten Studio apps, following the Moment Engine's site cross-promotion
// (10ten-command: netlify/lib/promo.mts, public/siblings.js):
//
// - The app reads https://command.10tenstudio.com/xp/paltest.json once per session. It is data only (both stores forbid
//   downloading code). `enabled: false` there hides every card without an app release; its lines and in-season flags win.
// - Every tap goes through /xp/go/paltest/<app>, which counts the click and sends phones to the store with
//   ct=xp-paltest (Apple) or utm_source=10ten-crosspromo (Play), desktops to the website, and phones whose
//   store doesn't have the app yet to its website.
// - Until the Moment Engine knows the paltest site (or when the request fails), the built-in copy below is used and taps
//   go straight to the store with the same campaign tags, so installs are still attributed.
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';

export type AppId = 'huntable' | 'shootable' | 'fishable' | 'campable';

export type PromoItem = {
  id: AppId;
  name: string;
  line: string;
  color: string;
  inSeason: boolean;
  soon: boolean;
  href: string;
};

const FEED = 'https://command.10tenstudio.com/xp/paltest.json';
const CAMPAIGN = 'paltest';

type Builtin = { name: string; line: string; color: string; months: number[]; soon: boolean; ios?: string; android?: string; iosPage?: string; androidListing?: string; web: string };

// iosPage and androidListing are the app's store pages for new PAL holders: Apple's custom product page id (ppid) and Google
// Play's custom listing name. If a store ever drops the page, the same link opens the app's main page.
// Names, lines, colours, seasons and store links copied from 10ten-command DEFAULT_APPS and DEFAULT_PROMO.
const BUILTIN: Record<AppId, Builtin> = {
  huntable: {
    name: 'Huntable',
    line: 'Can I hunt here today? Seasons in BC, Alberta, Saskatchewan, Ontario, NS and NB.',
    color: '#7A4A1C',
    months: [9, 10, 11],
    soon: false,
    ios: 'https://apps.apple.com/app/apple-store/id6827829619',
    android: 'https://play.google.com/store/apps/details?id=app.gethuntable',
    web: 'https://gethuntable.app',
  },
  fishable: {
    name: 'Fishable',
    line: 'Can I fish here, right now? Lake and river rules in BC, Alberta, Ontario and Saskatchewan.',
    color: '#1F5F8B',
    months: [4, 5, 6, 7, 8, 9, 10],
    soon: false,
    ios: 'https://apps.apple.com/app/apple-store/id6828685801',
    android: 'https://play.google.com/store/apps/details?id=app.getfishable',
    web: 'https://getfishable.app',
  },
  campable: {
    name: 'Campable',
    line: 'Can I camp here tonight, with a fire? Campsites and fire bans in BC, Alberta and Ontario.',
    color: '#2F5D3A',
    months: [5, 6, 7, 8, 9],
    soon: false,
    ios: 'https://apps.apple.com/app/apple-store/id6831671747',
    android: 'https://play.google.com/store/apps/details?id=app.campable',
    web: 'https://getcampable.app',
  },
  shootable: {
    name: 'Shootable',
    line: 'Where can I shoot today, with this firearm? For BC and Alberta PAL holders.',
    color: '#8E1B2E',
    months: [],
    soon: false,
    ios: 'https://apps.apple.com/app/apple-store/id6842218601',
    android: 'https://play.google.com/store/apps/details?id=app.getshootable',
    iosPage: 'bad2c140-481c-46f9-89ea-f4a02efcf677',
    androidListing: 'new-pal',
    web: 'https://getshootable.app',
  },
};

export const APP_ICONS: Record<AppId, number> = {
  huntable: require('../../assets/images/apps/huntable.png'),
  shootable: require('../../assets/images/apps/shootable.png'),
  fishable: require('../../assets/images/apps/fishable.png'),
  campable: require('../../assets/images/apps/campable.png'),
};

/**
 * Apple's provider token (App Store Connect → Analytics → Campaigns). It is public: it appears in every campaign link.
 * Without it Apple still opens the store, but App Analytics can't attribute installs to a campaign. Play needs no token.
 */
export const APPLE_PROVIDER_TOKEN = '129676545';
/** The App Store Connect campaign for every link from this app (set up by Milan). Placement detail is in Play's utm_content and our own handoff_click events. */
export const APPLE_CAMPAIGN = 'pal-test-app';

/** PAL Test Canada's own App Store listing (Apple ID 6838490033). Keep in step with APP_STORE_ID in tools/agent-files.mjs. */
export const PAL_TEST_APP_STORE_ID = '6838490033';
/**
 * The App Store link for the website's download buttons. It uses its own campaign (paltest-web) so installs that come
 * from paltest.ca show apart from the pal-test-app campaign used for links out of the app.
 */
export const PAL_TEST_APP_STORE_URL = `https://apps.apple.com/ca/app/pal-test-canada-cfsc-rpal/id${PAL_TEST_APP_STORE_ID}?pt=${APPLE_PROVIDER_TOKEN}&ct=paltest-web&mt=8`;

/** Which store to send this person to. On the website this reads the browser, so phones skip the landing page. */
export function deviceOs(os: string = Platform.OS): 'ios' | 'android' | 'other' {
  if (os === 'ios' || os === 'android') return os;
  if (typeof navigator === 'undefined') return 'other';
  const ua = navigator.userAgent.toLowerCase();
  // iPadOS reports a Mac user agent; touch support tells them apart.
  if (/iphone|ipad|ipod/.test(ua) || (/macintosh/.test(ua) && (navigator as { maxTouchPoints?: number }).maxTouchPoints! > 1)) return 'ios';
  if (/android/.test(ua)) return 'android';
  return 'other';
}

/**
 * Store link with campaign tags, matching the Moment Engine's /xp/go redirect (storeUrlFor in netlify/lib/apps.mts), plus
 * the placement so each spot can be compared on Play (`utm_content=<placement>`). Apple uses the single pal-test-app campaign.
 */
export function directLink(id: AppId, placement?: string, os: string = Platform.OS): string {
  const a = BUILTIN[id];
  const where = deviceOs(os);
  const spot = placement ? placement.replace(/[^a-z0-9_]/gi, '').slice(0, 28) : '';
  if (!a.soon && where === 'ios' && a.ios) {
    return `${a.ios}?${a.iosPage ? `ppid=${a.iosPage}&` : ''}pt=${APPLE_PROVIDER_TOKEN}&ct=${APPLE_CAMPAIGN}&mt=8`;
  }
  const utm = `utm_source=10ten-crosspromo&utm_medium=${Platform.OS === 'web' ? 'web' : 'app'}&utm_campaign=${CAMPAIGN}${spot ? `&utm_content=${spot}` : ''}`;
  if (!a.soon && where === 'android' && a.android) return `${a.android}${a.androidListing ? `&listing=${a.androidListing}` : ''}&referrer=${encodeURIComponent(utm)}`;
  return `${a.web}/?${utm}`;
}

/** The link for one tap: the remote redirect when the feed supplies one (it tags and counts), else a tagged direct link. */
export function hrefFor(item: PromoItem, placement: string): string {
  // iPhones go straight to the App Store with the pal-test-app campaign: the /xp/go redirect tags Apple links with its
  // own ct, which would split App Store attribution. Taps are still counted, with their placement, by our handoff_click event (lib/analytics.ts).
  if (!item.soon && deviceOs() === 'ios' && BUILTIN[item.id].ios) return directLink(item.id, placement);
  // Android phones skip the redirect too when the app has its own listing for new PAL holders, which the redirect doesn't know.
  if (!item.soon && deviceOs() === 'android' && BUILTIN[item.id].androidListing) return directLink(item.id, placement);
  if (item.href.includes('/xp/go/')) return `${item.href}${item.href.includes('?') ? '&' : '?'}placement=${encodeURIComponent(placement)}`;
  return directLink(item.id, placement);
}

/** Not out yet for this person: the app hasn't launched, or it's on Google Play only and they're on an iPhone. */
function comingSoon(id: AppId, launched = !BUILTIN[id].soon): boolean {
  return !launched || (deviceOs() === 'ios' && !BUILTIN[id].ios);
}

function builtinItems(month: number): PromoItem[] {
  return (Object.keys(BUILTIN) as AppId[]).map((id) => {
    const a = BUILTIN[id];
    return { id, name: a.name, line: a.line, color: a.color, inSeason: a.months.includes(month), soon: comingSoon(id), href: directLink(id) };
  });
}

type Feed = { enabled: boolean; items: { id: string; name: string; line: string; color: string; inSeason: boolean; soon: boolean; href: string }[] };

let cache: Promise<PromoItem[] | null> | null = null;

/** Remote feed when the Moment Engine serves one; built-in copy otherwise. Resolves to null when switched off remotely. */
function load(): Promise<PromoItem[] | null> {
  cache ??= fetch(FEED)
    .then((r) => (r.ok ? (r.json() as Promise<Feed>) : null))
    .then((feed) => {
      const fallback = builtinItems(new Date().getMonth() + 1);
      if (!feed) return fallback;
      if (!feed.enabled) return null;
      const remote = new Map(feed.items.map((i) => [i.id, i]));
      // Only the apps known here are shown; anything the feed doesn't list keeps the built-in copy.
      return fallback.map((b) => {
        const r = remote.get(b.id);
        return r && /^https:\/\//.test(r.href) ? { ...b, name: r.name, line: r.line, inSeason: r.inSeason, soon: comingSoon(b.id, !r.soon), href: r.href } : b;
      });
    })
    .catch(() => builtinItems(new Date().getMonth() + 1));
  return cache;
}

/** Apps that cover (or will soon cover) each province, most relevant first. Provinces not listed keep the default cards. */
export const APPS_BY_PROVINCE: Record<string, AppId[]> = {
  BC: ['huntable', 'fishable', 'campable', 'shootable'],
  AB: ['shootable', 'huntable', 'fishable', 'campable'],
  ON: ['huntable', 'fishable', 'campable'],
  SK: ['huntable', 'fishable'],
  NS: ['huntable'],
  NB: ['huntable'],
};

/**
 * The cards for someone in `province`: only the apps that cover it, most relevant first, so nobody is sent to an app
 * that has nothing for where they live. With no province chosen, or one we have no coverage list for, nothing changes.
 */
export function localApps(order: AppId[], more: AppId[], province: string | null): { order: AppId[]; more: AppId[] } {
  const covered = province ? APPS_BY_PROVINCE[province] : undefined;
  if (!covered) return { order, more };
  const offered = new Set([...order, ...more]);
  const local = covered.filter((id) => offered.has(id));
  if (!local.length) return { order, more };
  return { order: local.slice(0, order.length), more: local.slice(order.length) };
}

/** Items to show, in the order given. Starts with the built-in copy so cards never pop in late on a slow network. */
export function usePromo(order: AppId[]): PromoItem[] {
  const [items, setItems] = useState<PromoItem[] | null>(() => builtinItems(new Date().getMonth() + 1));
  useEffect(() => {
    let live = true;
    void load().then((v) => live && setItems(v));
    return () => {
      live = false;
    };
  }, []);
  if (!items) return [];
  return order.map((id) => items.find((i) => i.id === id)).filter((i): i is PromoItem => !!i);
}
