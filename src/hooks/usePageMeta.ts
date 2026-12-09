import { useEffect } from 'react';

export const SITE_NAME = 'Curbside Health';
export const DEFAULT_TITLE = 'Curbside Health — Clinician-led online care';

/**
 * Sets the browser tab title and the meta description for the current page.
 * Pass no title for the home page. Search engines that run JavaScript (Google)
 * read these; link previews in chat apps use the defaults in index.html.
 */
export function usePageMeta(title: string | null, description: string) {
  useEffect(() => {
    document.title = title ? `${title} | ${SITE_NAME}` : DEFAULT_TITLE;
    let meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'description';
      document.head.appendChild(meta);
    }
    meta.content = description;
  }, [title, description]);
}
