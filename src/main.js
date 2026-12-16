const BASE = 'https://raw.githubusercontent.com/osamasasa055-eng/muhasib-website/main/';
const FILES = {
  '': 'index.html',
  'index.html': 'index.html',
  'icon.png': 'icon.png',
  'logo.png': 'logo.png',
  'favicon.ico': 'icon.png',
};
const TYPES = {
  'index.html': 'text/html; charset=utf-8',
  'icon.png': 'image/png',
  'logo.png': 'image/png',
};

export default async ({ req, res, error }) => {
  const path = (req.path || '/').replace(/^\/+/, '').replace(/\/+$/, '');
  const file = FILES[path];
  if (!file) {
    return res.text('Not found', 404);
  }
  try {
    const upstream = await fetch(BASE + file);
    if (!upstream.ok) {
      error('Upstream fetch failed: ' + upstream.status + ' for ' + file);
      return res.text('Upstream error', 502);
    }
    const body = Buffer.from(await upstream.arrayBuffer());
    return new Response(body, {
      status: 200,
      headers: {
        'Content-Type': TYPES[file],
        'Cache-Control': 'public, max-age=60',
      },
    });
  } catch (e) {
    error(String(e));
    return res.text('Upstream error', 502);
  }
};
