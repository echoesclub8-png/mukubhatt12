import { useEffect } from 'react';

interface SeoProps {
  title: string;
  description: string;
  path?: string;
}

function setMeta(selector: string, attr: string, value: string, createAttrs?: Record<string, string>) {
  let el = document.head.querySelector(selector);
  if (!el && createAttrs) {
    el = document.createElement('meta');
    Object.entries(createAttrs).forEach(([k, v]) => el!.setAttribute(k, v));
    document.head.appendChild(el);
  }
  if (el) el.setAttribute(attr, value);
}

export function useSeo({ title, description, path }: SeoProps) {
  useEffect(() => {
    const fullTitle = title.includes('YouthVerse') ? title : `${title} | YouthVerse`;
    document.title = fullTitle;
    setMeta('meta[name="description"]', 'content', description, { name: 'description' });
    setMeta('meta[property="og:title"]', 'content', fullTitle, { property: 'og:title' });
    setMeta('meta[property="og:description"]', 'content', description, { property: 'og:description' });
    setMeta('meta[name="twitter:title"]', 'content', fullTitle, { name: 'twitter:title' });
    setMeta('meta[name="twitter:description"]', 'content', description, { name: 'twitter:description' });

    const canonicalUrl = `${window.location.origin}${path || window.location.pathname}`;
    let canonical = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;
  }, [title, description, path]);
}
