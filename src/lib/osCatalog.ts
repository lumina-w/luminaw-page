type Lang = 'es' | 'en';

export interface OsProductCopy {
  status_label: string;
  tagline: string;
  description: string;
  features_heading: string;
  features: string[];
  chips: string[];
  note: string;
  cta_label: string;
}

export interface OsPublicProduct {
  slug: string;
  name: string;
  product_type: string;
  commercial_status: string;
  is_featured: boolean;
  public_url: string;
  docs_url: string;
  image: string;
  display_order: number;
  copy: Record<Lang, OsProductCopy>;
}

export interface OsServiceCopy {
  tag: string;
  title: string;
  description: string;
  scope: string;
  features: string[];
  cta_label: string;
  cta_secondary_label: string;
}

export interface OsPublicService {
  slug: string;
  name: string;
  is_primary: boolean;
  cta_href: string;
  cta_secondary_href: string;
  display_order: number;
  copy: Record<Lang, OsServiceCopy>;
}

export interface OsLandingPayload {
  version: string;
  lang: string;
  services: OsPublicService[];
  products: OsPublicProduct[];
}

let cachedPromise: Promise<OsLandingPayload | null> | null = null;

function readEnv(key: string): string {
  const fromProcess =
    typeof process !== 'undefined' && process.env ? process.env[key] : '';
  return (fromProcess || '').trim();
}

export function getOsLandingCatalog(): Promise<OsLandingPayload | null> {
  if (cachedPromise) return cachedPromise;

  const baseUrl = readEnv('OS_API_URL').replace(/\/+$/, '');
  if (!baseUrl) {
    cachedPromise = Promise.resolve(null);
    return cachedPromise;
  }

  const token = readEnv('OS_CATALOG_TOKEN');
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  cachedPromise = (async () => {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      const res = await fetch(`${baseUrl}/api/public/v1/landing/?lang=all`, {
        headers,
        signal: controller.signal,
      });
      clearTimeout(timeout);
      if (!res.ok) return null;
      return (await res.json()) as OsLandingPayload;
    } catch {
      return null;
    }
  })();

  return cachedPromise;
}

export interface NavProductItem {
  href: string;
  label: string;
  external: boolean;
  status: 'live' | 'soon';
  badge: string;
}

export async function resolveNavProductItems(
  lang: Lang,
  fallback: readonly NavProductItem[]
): Promise<readonly NavProductItem[]> {
  const payload = await getOsLandingCatalog();
  if (!payload || payload.products.length === 0) return fallback;

  return payload.products.map((product) => {
    const copy = product.copy[lang] || product.copy.es;
    const isLive =
      product.commercial_status === 'live' ||
      product.commercial_status === 'presale' ||
      product.commercial_status === 'beta';
    return {
      href: product.public_url || '/productos',
      label: product.name,
      external: Boolean(product.public_url),
      status: isLive ? 'live' : 'soon',
      badge: copy.status_label || '',
    };
  });
}

export interface ProductCardItem {
  status: 'live' | 'soon';
  statusLabel: string;
  name: string;
  tagline: string;
  description: string;
  featsHead: string;
  feats: readonly string[];
  chips: readonly string[];
  ctaLabel: string;
  ctaHref: string;
  ctaSecondaryLabel: string;
  ctaSecondaryHref: string;
  note: string;
  image: string;
}

export async function resolveProductCards(
  lang: Lang,
  fallback: readonly ProductCardItem[],
  defaultFeatsHead: string
): Promise<readonly ProductCardItem[]> {
  const payload = await getOsLandingCatalog();
  if (!payload || payload.products.length === 0) return fallback;

  const fallbackByName = new Map(
    fallback.map((item) => [item.name.toLowerCase(), item])
  );

  return payload.products.map((product) => {
    const copy = product.copy[lang] || product.copy.es;
    const fb = fallbackByName.get(product.name.toLowerCase());
    const isLive =
      product.commercial_status === 'live' ||
      product.commercial_status === 'presale' ||
      product.commercial_status === 'beta';
    return {
      status: isLive ? 'live' : 'soon',
      statusLabel: copy.status_label || fb?.statusLabel || '',
      name: product.name,
      tagline: copy.tagline || fb?.tagline || '',
      description: copy.description || fb?.description || '',
      featsHead: copy.features_heading || fb?.featsHead || defaultFeatsHead,
      feats: copy.features.length > 0 ? copy.features : fb?.feats || [],
      chips: copy.chips.length > 0 ? copy.chips : fb?.chips || [],
      ctaLabel: copy.cta_label || fb?.ctaLabel || product.name,
      ctaHref: product.public_url || fb?.ctaHref || '/contacto',
      ctaSecondaryLabel: fb?.ctaSecondaryLabel || '',
      ctaSecondaryHref: fb?.ctaSecondaryHref || '',
      note: copy.note || fb?.note || '',
      image: product.image || fb?.image || '',
    };
  });
}

export interface SolutionServiceItem {
  tag: string;
  title: string;
  description: string;
  features: readonly string[];
  icon: string;
  inverse: boolean;
  primary: boolean;
  ctaLabel: string;
  ctaHref: string;
  ctaExternal: boolean;
  ctaSecondaryLabel?: string;
  ctaSecondaryHref?: string;
}

export async function resolveSolutionServices(
  lang: Lang,
  fallback: readonly SolutionServiceItem[]
): Promise<readonly SolutionServiceItem[]> {
  const payload = await getOsLandingCatalog();
  if (!payload || payload.services.length === 0) return fallback;

  return payload.services.map((service, index) => {
    const copy = service.copy[lang] || service.copy.es;
    const fb = fallback[index];
    const primary = service.is_primary || (index === 0 && Boolean(fb?.primary));
    const ctaHref = service.cta_href || fb?.ctaHref || '/contacto';
    return {
      tag: copy.tag || fb?.tag || service.name,
      title: copy.title || service.name,
      description: copy.description || fb?.description || '',
      features: copy.features.length > 0 ? copy.features : fb?.features || [],
      icon: fb?.icon || (primary ? 'custom' : 'saas'),
      inverse: !primary,
      primary,
      ctaLabel: copy.cta_label || fb?.ctaLabel || service.name,
      ctaHref,
      ctaExternal: /^https?:\/\//.test(ctaHref),
      ctaSecondaryLabel: copy.cta_secondary_label || fb?.ctaSecondaryLabel,
      ctaSecondaryHref: service.cta_secondary_href || fb?.ctaSecondaryHref,
    };
  });
}
