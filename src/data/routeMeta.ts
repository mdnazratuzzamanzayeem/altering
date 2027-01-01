import { CATEGORY_META, SITE_META, type Essay, type EssayCategory } from './essays';

export const SITE_URL = 'https://altering.ai.studio';

export interface RouteMeta {
  title: string;
  description: string;
}

/** Title and description for a route. Used at runtime and by the build-time pre-renderer. */
export const getRouteMeta = (pathname: string, essay?: Essay): RouteMeta => {
  const page = (title: string, description: string): RouteMeta => ({
    title: `${title} — ${SITE_META.name}`,
    description,
  });

  if (pathname === '/') {
    return {
      title: `${SITE_META.name} — Independent Dispatches & Essays`,
      description: SITE_META.tagline,
    };
  }
  if (essay) return page(essay.shortTitle, essay.excerpt);
  if (pathname === '/journal') return page('Journal Archive', SITE_META.tagline);
  if (pathname.startsWith('/topics/')) {
    const cat = pathname.replace('/topics/', '');
    if (Object.prototype.hasOwnProperty.call(CATEGORY_META, cat)) {
      const { label, description } = CATEGORY_META[cat as EssayCategory];
      return page(label, description);
    }
    return page('Not Found', SITE_META.tagline);
  }
  if (pathname === '/about') return page('About', SITE_META.subTagline);
  if (pathname === '/contact') return page('Contact', 'Write to the Alter editorial desk.');
  if (pathname === '/privacy') return page('Privacy Policy', 'Privacy disclosures for Alter.');
  if (pathname === '/terms') return page('Terms of Use', 'Terms of use for Alter.');
  return page('404', 'This dispatch could not be found.');
};
