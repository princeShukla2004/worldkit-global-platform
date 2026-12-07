import React, { createContext, useContext, useEffect, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import {
  resolveSeoMetadata,
  SITE_NAME,
  SUPPORTED_OG_LOCALES,
  type SeoArticleInfo,
} from '../../shared/seoMetadata';
import { TOOLS_CATALOG } from '../tools/toolsRegistry';
import { useApp } from '../context/AppContext';

interface SeoOverrideState {
  slug?: string;
  article?: SeoArticleInfo | null;
  missingArticle?: boolean;
}

interface SeoContextValue {
  setArticleSeo: (state: SeoOverrideState) => void;
}

const SeoContext = createContext<SeoContextValue>({
  setArticleSeo: () => {},
});

function upsertMetaTag(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function removeMetaTag(attr: 'name' | 'property', key: string) {
  const el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (el) el.remove();
}

function upsertLinkTag(rel: string, href: string) {
  let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function upsertJsonLd(data: Record<string, unknown>) {
  let script = document.getElementById('worldkit-jsonld') as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.id = 'worldkit-jsonld';
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(data);
}

export function SeoProvider({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { language } = useApp();
  const [articleOverride, setArticleSeo] = useState<SeoOverrideState>({});

  const toolSlug = location.pathname === '/tools' ? searchParams.get('tool') : null;
  const activeTool = toolSlug ? TOOLS_CATALOG.find((t) => t.slug === toolSlug) || null : null;

  useEffect(() => {
    if (!location.pathname.startsWith('/resources/') && articleOverride.slug) {
      setArticleSeo({});
    }
  }, [location.pathname, articleOverride.slug]);

  useEffect(() => {
    const origin = window.location.origin;
    const isCurrentSlug =
      location.pathname.startsWith('/resources/') &&
      articleOverride.slug === location.pathname.slice('/resources/'.length);

    const seo = resolveSeoMetadata({
      pathname: location.pathname,
      origin,
      tool: activeTool,
      article: isCurrentSlug ? articleOverride.article : null,
      missingArticle: isCurrentSlug ? articleOverride.missingArticle : false,
    });

    const canonicalUrl = `${origin}${seo.canonicalPath}`;
    const imageUrl = seo.imagePath.startsWith('http')
      ? seo.imagePath
      : `${origin}${seo.imagePath}`;
    const ogLocale = SUPPORTED_OG_LOCALES[language] || 'en_US';

    document.title = seo.title;
    upsertLinkTag('canonical', canonicalUrl);

    upsertMetaTag('name', 'description', seo.description);
    upsertMetaTag('name', 'robots', seo.robots);
    upsertMetaTag('property', 'og:type', seo.ogType);
    upsertMetaTag('property', 'og:site_name', SITE_NAME);
    upsertMetaTag('property', 'og:title', seo.ogTitle);
    upsertMetaTag('property', 'og:description', seo.description);
    upsertMetaTag('property', 'og:url', canonicalUrl);
    upsertMetaTag('property', 'og:image', imageUrl);
    upsertMetaTag('property', 'og:image:alt', seo.imageAlt);
    upsertMetaTag('property', 'og:locale', ogLocale);

    upsertMetaTag('name', 'twitter:card', 'summary_large_image');
    upsertMetaTag('name', 'twitter:title', seo.ogTitle);
    upsertMetaTag('name', 'twitter:description', seo.description);
    upsertMetaTag('name', 'twitter:image', imageUrl);
    upsertMetaTag('name', 'twitter:image:alt', seo.imageAlt);

    if (seo.ogType === 'article' && seo.publishedTime) {
      upsertMetaTag('property', 'article:published_time', seo.publishedTime);
      if (seo.modifiedTime) upsertMetaTag('property', 'article:modified_time', seo.modifiedTime);
      if (seo.section) upsertMetaTag('property', 'article:section', seo.section);
    } else {
      removeMetaTag('property', 'article:published_time');
      removeMetaTag('property', 'article:modified_time');
      removeMetaTag('property', 'article:section');
    }

    upsertJsonLd(seo.structuredData);
  }, [location.pathname, activeTool, language, articleOverride]);

  return (
    <SeoContext.Provider value={{ setArticleSeo }}>
      {children}
    </SeoContext.Provider>
  );
}

export function useSeoArticle(
  slug: string | undefined,
  article: SeoArticleInfo | null | undefined,
  missing: boolean,
) {
  const { setArticleSeo } = useContext(SeoContext);

  useEffect(() => {
    if (!slug) {
      setArticleSeo({});
      return;
    }
    setArticleSeo({
      slug,
      article: article || null,
      missingArticle: missing,
    });
  }, [slug, article, missing, setArticleSeo]);
}
