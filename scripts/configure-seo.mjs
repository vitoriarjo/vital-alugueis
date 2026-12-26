import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export function configureSeo(html, { production, token = '', isHome = false }) {
  const robots = /<meta name="robots" content="[^"]*">/g;
  if ([...html.matchAll(robots)].length !== 1) throw new Error('Expected one robots meta tag');
  const verification = token.trim();
  if (production && verification && !/^[A-Za-z0-9_-]+$/.test(verification)) {
    throw new Error('GOOGLE_SITE_VERIFICATION must contain only the verification token, not the HTML tag.');
  }
  let result = html.replace(robots, '<meta name="robots" content="' + (production ? 'index, follow' : 'noindex, follow') + '">');
  // This is a public verification value, not an API credential. Only emit on the canonical home in production.
  result = result.replace(/<meta name="google-site-verification" content="[^"]*">\s*/g, '');
  if (production && isHome && verification) {
    result = result.replace('</head>', '<meta name="google-site-verification" content="' + verification + '">\n</head>');
  }
  return result;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const production = process.env.CONTEXT === 'production';
  const token = process.env.GOOGLE_SITE_VERIFICATION || '';
  for (const page of ['index.html','andaimes/index.html','betoneiras/index.html','escoramentos/index.html']) {
    const file = new URL('../' + page, import.meta.url);
    const html = readFileSync(file, 'utf8');
    writeFileSync(file, configureSeo(html, { production, token, isHome:page === 'index.html' }));
  }
}
