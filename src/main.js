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

// روابط تنزيل ثابتة لا تنتهي: العميل يرى نطاق Appwrite فقط،
// والملف يُجلب من جهة الخادم من أصول إصدار downloads-stable
// بأسماء ثابتة في مستودع الموقع العام. تحديث أي نسخة = استبدال
// الأصل بنفس الاسم هناك، دون تغيير أي رابط في التطبيقات أو الموقع.
const DOWNLOADS = {
  'download/muhasib.apk': {
    asset: 'Muhasib.apk',
    type: 'application/vnd.android.package-archive',
  },
  'download/support.apk': {
    asset: 'Muhasib-support.apk',
    type: 'application/vnd.android.package-archive',
  },
  'download/admin.apk': {
    asset: 'Muhasib-admin.apk',
    type: 'application/vnd.android.package-archive',
  },
  'download/windows.exe': {
    asset: 'Muhasib-Setup.exe',
    type: 'application/vnd.microsoft.portable-executable',
  },
};
const RELEASE_BASE =
  'https://github.com/osamasasa055-eng/muhasib-website/releases/download/downloads-stable/';

async function serveDownload(req, res, error, dl) {
  try {
    const headers = {};
    const range = req.headers && (req.headers.range || req.headers.Range);
    if (range) headers.range = range;
    const upstream = await fetch(RELEASE_BASE + dl.asset, { headers });
    if (!upstream.ok && upstream.status !== 206) {
      error('Download upstream failed: ' + upstream.status + ' for ' + dl.asset);
      return res.text('Download unavailable', 502);
    }
    const out = {
      'Content-Type': dl.type,
      'Content-Disposition': 'attachment; filename="' + dl.asset + '"',
      'Cache-Control': 'no-cache',
      'Accept-Ranges': 'bytes',
    };
    const len = upstream.headers.get('content-length');
    if (len) out['Content-Length'] = len;
    const cr = upstream.headers.get('content-range');
    if (cr) out['Content-Range'] = cr;
    // تمرير تدفقي: لا يُحمَّل الملف كاملًا في ذاكرة الدالة.
    return new Response(upstream.body, { status: upstream.status, headers: out });
  } catch (e) {
    error(String(e));
    return res.text('Download unavailable', 502);
  }
}

export default async ({ req, res, error }) => {
  const path = (req.path || '/').replace(/^\/+/, '').replace(/\/+$/, '');
  const dl = DOWNLOADS[path];
  if (dl) {
    return serveDownload(req, res, error, dl);
  }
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
