# Roadmap: Lúmina W landing

> Last updated: 2026-10-02

What is pending. Items marked "decision" need the owner (product or legal) before any code changes.

## Copy against code

- [ ] Decision: the contact step says "Recibes confirmación inmediata por correo" (es) and "immediate confirmation by email" (en), but `api/contact.ts` only emails the internal inbox (`CONTACT_TO`). Either send a confirmation to the lead through Brevo, or change the copy in `src/i18n/es.ts` and `src/i18n/en.ts`.
- [ ] Decision: the SaaS process promises support "8x5, 12x6 o 24x7. SLA explícito" and "disponibilidad garantizada con SLA explícito", while the Terms say the provider does not guarantee 24/7 availability and that SaaS has its own terms, which are not in this repository.
- [ ] Decision: product status. TerraCore and OKroot are `live` in the dictionaries with the label "Preventa activa", the Fork says TerraCore "ya existe. Úsalo desde hoy", and the FAQ says "estamos en preventa". Pick one wording per product.
- [ ] Decision: the retainer price, weekly hours, extra hours and cancellation terms are in the Terms and in `public/llms.txt` but not on the landing. Decide if the landing should show them.
- [ ] Align `public/llms.txt` with the landing: it lists three phases (Discovery, Build, Launch) while the landing has four (Discovery, Design and build, Launch, Operate), and its stack line (Django, AWS, Railway) is not backed by this repository.

## Legal pages (decision, needs legal review)

- [ ] The Cookies policy lists technical cookies for session, remembering the decision and CSRF protection. The site sets no cookies: the decision is in `localStorage` (`lw_cookies`).
- [ ] The Cookies policy mentions IP anonymization and limited retention for Analytics. `src/scripts/cookies.ts` applies none of those settings.
- [ ] The Privacy page lists the IP address as collected technical data. The form stores no IP.
- [ ] The Privacy page lists retention periods (24 months for leads that do not convert, and others) that nothing enforces: `public.leads` has no TTL or cleanup job.
- [ ] The processors list names AWS, Google Cloud, Cloudflare and Railway. The code uses Vercel, Supabase, Brevo, Google Analytics and Fontshare. Fontshare and Brevo should be named.
- [ ] Remove the stray em dashes and en dashes from `terms.astro` and `privacy.astro` (project rule: no dashes in UI copy).

## Contact flow

- [ ] A repeat of the same email keeps only the first message in `public.leads`; the internal notice says so. Decide whether to store repeats.
- [ ] The form always fails on stg and preview deployments (`503 storage_disabled`, shown as the generic error). Show a clearer message there, or give stg its own database.
- [ ] `en/contact.astro` and `contacto.astro` hardcode the page title and description; move them into the dictionaries.

## Tooling

- [ ] ESLint 10 only reads flat config; `.eslintrc.mjs` is the legacy name, and there is no `lint` script or CI step. Migrate to `eslint.config.mjs` and add `npm run lint` to `ci.yml`.
- [ ] No test runner. Vitest with Astro's container API is the natural fit when the surface grows.
- [ ] Store a Lighthouse run (or add it to CI). The target of 95 is documented but no score is measured.
- [ ] `vercel.json` has a 30-day cache rule for `/videos`; there is no `/videos` directory.
- [ ] `og-image.png` is declared 1200 by 800; the Open Graph size is 1200 by 630.

## Security and SEO

- [ ] No Content-Security-Policy. Add it to `vercel.json` once the allowlists for Fontshare, Google Analytics and the `/api/contact` Function are settled.
- [ ] Verification IDs for Google Search Console and Bing Webmaster are placeholders in `Layout.astro`.
- [ ] `twitter:site` is the author's personal handle (`@wavival0`), not the company's.
- [ ] Hreflang covers `es-CO`, `en` and `x-default`; add pairs if other markets open.

## Code

- [ ] React is a dependency (`@astrojs/react`, `react`, `react-dom`) but `react()` is not registered and nothing renders React. Drop the packages or register the integration when the first island appears.
- [ ] `global.css` still has `box-shadow` on a few focus rings and states (the rule says no shadows). Decide whether the rule or the code changes.
