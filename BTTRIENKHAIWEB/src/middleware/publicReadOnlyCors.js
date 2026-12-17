/**
 * This assignment exposes only public, read-only data and uses no cookies.
 * Wildcard CORS allows browser clients on another origin to read the API.
 * Revisit this policy before adding authentication or private data.
 */
export default function publicReadOnlyCors(req, res, next) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  return next();
}
