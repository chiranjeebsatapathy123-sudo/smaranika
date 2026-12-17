import app from '../server/app.js';

export default function handler(req, res) {
  const urlObj = new URL(req.url, 'http://localhost');
  const rewrittenPath = urlObj.searchParams.get('__path');
  if (rewrittenPath) {
    urlObj.searchParams.delete('__path');
    const qs = urlObj.searchParams.toString();
    req.url = rewrittenPath + (qs ? `?${qs}` : '');
  }
  return app(req, res);
}
