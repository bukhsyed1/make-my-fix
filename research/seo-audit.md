# makemyfix.com: site and SEO audit (2026-12-10)

## What a search engine saw before this audit

| Check | Result |
|---|---|
| Content without JavaScript | **Empty.** The page was a blank `<div id="app">`. Google would see one page with a title and a description and almost no text. |
| Indexable pages | **1.** Part pages lived at `/#/part/...`, and search engines ignore everything after `#`. |
| Sitemap | 1 URL |
| Structured data | None |
| Crawler access (Hostinger CDN) | Requests that claim to be Googlebot, Bingbot or Lighthouse from a non-Google/Bing address get **403**. DuckDuckBot, Facebook, X, Slack and WhatsApp get through. Hostinger is most likely blocking fake bots; the real Googlebot should pass, but only Search Console can prove it (see "Your to-do"). |
| Titles / descriptions | Home description was 178 characters (Google cuts off at about 155–160). |
| HTTPS, www redirect, security headers, robots.txt | Good |

## What changed

1. **34 crawlable pages instead of 1.**
   - **`/parts/<part>/` (32 pages, one per part).** Each has its own title, description and heading, plus:
     - what the part fixes and how to recognise it,
     - each measurement with its measuring tip and the measuring diagram,
     - how it works and the recommended print settings,
     - safety warnings and related parts,
     - a "Size my …" button that opens the part builder.

     The pages are built from the same part data as the app, so they stay in sync automatically.
   - **`/parts/` (the catalogue).** Every part grouped by category, plus a six-question FAQ.
   - **Home page.** Now contains real HTML content (headline, intro, full part list with links), which also paints before the app has loaded. The app replaces it on start.
2. **Structured data (JSON-LD)**:
   - WebSite and WebApplication (free offer) on the home page.
   - BreadcrumbList and WebPage on every part page.
   - ItemList and FAQPage on the catalogue.
3. **Sitemap** is generated at build time with all 34 URLs and today's date.
4. **Titles and descriptions:**
   - Every title is unique and 42–66 characters.
   - Every description is unique and within Google's length limit.
   - The home title now leads with what people search for: "3D print replacement parts that fit".
5. **Accessibility: 100 on every page type.**
   - The brand orange used for text and buttons (#f26b1d) only reached a 3.0 contrast ratio against white; WCAG asks for 4.5.
   - It is now #c2410c (5.2 on white). The privacy green and warning red were nudged too.
   - The bright orange stays in the logo, where it is decoration.
6. **Service-worker fix (a real bug).** The app served its own page from the offline cache first. After each upload, returning visitors therefore got one visit on the stale version, and the 3D engine could fail to load until they reloaded.
   - The page is now fetched from the network first.
   - The offline copy is kept as a fallback.
   - The static `/parts/` pages are never cached, so they can't be replaced by the app shell.
7. **"All parts" link** in the app footer, so the catalogue is reachable from inside the app.

## Lighthouse (local production build, mobile settings)

| Page | Performance | Accessibility | Best practices | SEO |
|---|---|---|---|---|
| Home | 85 (was 81) | 100 (was 97) | 100 | 100 |
| Part page | 99 | 100 | 100 | 100 |
| Catalogue | 99 | 100 | 100 | 100 |

Lighthouse could not test the live site: Hostinger's CDN blocks the Lighthouse crawler from this machine, the same as the fake-Googlebot test.

## Not changed (worth doing later)

- **Home-page JavaScript (677 KB).** Most of it is the 3D viewer (three.js), which the home page loads but doesn't need until a part is opened.
  - Loading the viewer only on part pages would lift home performance from 85 to about 95.
  - This is a bigger refactor of the app code.
- **Deploying is manual.** Every change means uploading the zip by hand. Hostinger's Git deploy (hPanel → Advanced → Git) can pull from GitHub automatically, but it would need a build step or a branch that holds the built files.
- **No backlinks yet.** The biggest ranking factor now is links from elsewhere, for example:
  - a MakerWorld profile or listing that links to the site,
  - posts in r/BambuLab and r/3Dprinting,
  - YouTube or Shorts demos of a part being measured and printed.

## Your to-do (needs your Google / Bing accounts)

1. **Google Search Console** (search.google.com/search-console). Add `makemyfix.com` as a Domain property and verify it with the DNS TXT record in Hostinger. Then:
   - Submit `https://makemyfix.com/sitemap.xml`.
   - Run **URL Inspection → Test live URL** on the home page and one `/parts/` page. "URL is available to Google" confirms Hostinger lets the real Googlebot through.
     - If it shows a 403, turn off bot protection in hPanel → Security, or allowlist Googlebot there.
2. **Bing Webmaster Tools** (bing.com/webmasters): import the site from Search Console. That also covers DuckDuckGo, Yahoo and ChatGPT search, which use Bing's index.
3. Re-upload after each change; Search Console shows new pages being indexed over the following days or weeks.
