import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const MANIFEST_PATH = path.join(ROOT, 'src', 'app', 'seo', 'seo-manifest.json');
const SRC_SITEMAP_PATH = path.join(ROOT, 'src', 'sitemap.xml');
const DIST_DIR = path.join(ROOT, 'dist', 'wrongfulssriconvictions');

const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
const { siteUrl, siteName, defaultImage, routes } = manifest;
const today = new Date().toISOString().split('T')[0];

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildJsonLd(entry, canonicalUrl, ogImage) {
  const graph = [
    {
      '@type': 'Organization',
      '@id': `${siteUrl}/#organization`,
      name: siteName,
      url: `${siteUrl}/`,
      logo: {
        '@type': 'ImageObject',
        url: defaultImage
      }
    },
    {
      '@type': 'WebSite',
      '@id': `${siteUrl}/#website`,
      url: `${siteUrl}/`,
      name: siteName,
      publisher: { '@id': `${siteUrl}/#organization` },
      inLanguage: 'en-US'
    }
  ];

  if (entry.path !== '/') {
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': `${canonicalUrl}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteUrl}/` },
        {
          '@type': 'ListItem',
          position: 2,
          name: entry.title.split('|')[0].trim(),
          item: canonicalUrl
        }
      ]
    });

    const schemaType =
      entry.type === 'scholarly'
        ? 'ScholarlyArticle'
        : entry.type === 'video'
          ? 'WebPage'
          : 'Article';

    graph.push({
      '@type': schemaType,
      '@id': `${canonicalUrl}#main`,
      headline: entry.title,
      description: entry.description,
      url: canonicalUrl,
      image: ogImage,
      inLanguage: 'en-US',
      articleSection: entry.section,
      isPartOf: { '@id': `${siteUrl}/#website` },
      publisher: { '@id': `${siteUrl}/#organization` }
    });
  } else {
    graph.push({
      '@type': 'WebPage',
      '@id': `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: entry.title,
      description: entry.description,
      isPartOf: { '@id': `${siteUrl}/#website` },
      inLanguage: 'en-US'
    });
  }

  if (entry.path === '/' || entry.path === '/akathisia' || entry.path === '/scientific-research') {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${canonicalUrl}#faq`,
      mainEntity: [
        {
          '@type': 'Question',
          name: 'What is SSRI-induced akathisia?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Akathisia is a medication-induced neuropsychiatric movement disorder characterized by extreme inner restlessness, agitation, and distress. Peer-reviewed medical studies and FDA warnings recognize akathisia as a potential adverse effect of SSRI antidepressants associated with suicide and impulsive violence.'
          }
        },
        {
          '@type': 'Question',
          name: 'How does CYP450 DNA testing relate to SSRI adverse reactions?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'CYP450 pharmacogenetic testing identifies genetic variants in liver enzymes such as CYP2C19 and CYP2D6 that metabolize SSRI antidepressants. Patients with diminished metabolizing capacity can accumulate toxic drug levels, significantly increasing the risk of akathisia, mania, psychosis, and other severe adverse reactions.'
          }
        },
        {
          '@type': 'Question',
          name: 'Where does the FDA adverse event data on this site come from?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'All adverse event statistics and detailed case narratives on Wrongful SSRI Convictions are sourced from the U.S. Food and Drug Administration Adverse Event Reporting System (FAERS), official FDA Advisory Committee hearing transcripts (1991–2006), FOIA disclosures, and peer-reviewed medical journals.'
          }
        }
      ]
    });
  }

  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
}

function generateSitemapXml() {
  const urls = routes
    .map((entry) => {
      const loc = entry.path === '/' ? `${siteUrl}/` : `${siteUrl}${entry.path}`;
      return [
        '  <url>',
        `    <loc>${escapeXml(loc)}</loc>`,
        `    <lastmod>${today}</lastmod>`,
        `    <changefreq>${escapeXml(entry.changefreq || 'monthly')}</changefreq>`,
        `    <priority>${escapeXml(entry.priority || '0.7')}</priority>`,
        '  </url>'
      ].join('\n');
    })
    .join('\n');

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    urls,
    '</urlset>',
    ''
  ].join('\n');
}

function injectRouteSeoIntoHtml(baseHtml, entry) {
  const canonicalUrl = entry.path === '/' ? `${siteUrl}/` : `${siteUrl}${entry.path}`;
  const ogImage = entry.image || defaultImage;
  const ogType = entry.type === 'website' ? 'website' : 'article';
  const jsonLd = buildJsonLd(entry, canonicalUrl, ogImage);

  let html = baseHtml;

  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(entry.title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${escapeHtml(entry.description)}">`
  );
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
    `<link rel="canonical" href="${escapeHtml(canonicalUrl)}">`
  );
  html = html.replace(
    /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:type" content="${escapeHtml(ogType)}">`
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${escapeHtml(entry.title)}">`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${escapeHtml(entry.description)}">`
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:url" content="${escapeHtml(canonicalUrl)}">`
  );
  html = html.replace(
    /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:image" content="${escapeHtml(ogImage)}">`
  );
  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${escapeHtml(entry.title)}">`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${escapeHtml(entry.description)}">`
  );
  html = html.replace(
    /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:image" content="${escapeHtml(ogImage)}">`
  );
  html = html.replace(
    /<script\s+type="application\/ld\+json"\s+data-seo-ld="true">[\s\S]*?<\/script>/i,
    `<script type="application/ld+json" data-seo-ld="true">${jsonLd}</script>`
  );

  // Semantic fallback inside <app-root> for non-JS crawlers, social scrapers, and AI engines.
  // Angular replaces <app-root> children immediately on bootstrap.
  const heading = entry.title.split('|')[0].trim();
  const fallbackContent = [
    '<app-root>',
    '  <main style="max-width:900px;margin:2rem auto;padding:1.5rem;font-family:system-ui,-apple-system,sans-serif;color:#111">',
    `    <h1>${escapeHtml(heading)}</h1>`,
    `    <p>${escapeHtml(entry.description)}</p>`,
    `    <p>${escapeHtml(entry.summary || '')}</p>`,
    `    <p><a href="${escapeHtml(canonicalUrl)}">${escapeHtml(siteName)}</a></p>`,
    '  </main>',
    '</app-root>'
  ].join('\n');

  html = html.replace(/<app-root>\s*<\/app-root>/i, fallbackContent);

  return html;
}

// 1. Write sitemap.xml into src/ (and dist/ if present)
const sitemapXml = generateSitemapXml();
fs.writeFileSync(SRC_SITEMAP_PATH, sitemapXml, 'utf8');
console.log(`Generated src/sitemap.xml with ${routes.length} URLs.`);

// 2. If production dist/ build exists, generate static per-route SEO HTML snapshots + copy sitemap.xml
const distIndexPath = path.join(DIST_DIR, 'index.html');
if (fs.existsSync(distIndexPath)) {
  const baseHtml = fs.readFileSync(distIndexPath, 'utf8');
  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf8');

  let generatedCount = 0;
  for (const entry of routes) {
    const rendered = injectRouteSeoIntoHtml(baseHtml, entry);
    if (entry.path === '/') {
      fs.writeFileSync(distIndexPath, rendered, 'utf8');
      generatedCount++;
      continue;
    }

    const relDir = entry.path.replace(/^\/+/, '');
    const outDir = path.join(DIST_DIR, relDir);
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, 'index.html'), rendered, 'utf8');
    generatedCount++;
  }

  console.log(`Generated ${generatedCount} static SEO HTML route snapshots in dist/wrongfulssriconvictions/.`);
}
