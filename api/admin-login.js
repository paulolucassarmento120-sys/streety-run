const crypto = require('crypto');

function b64(value) {
  return Buffer.from(value).toString('base64url');
}

function signature(payload, secret) {
  return crypto.createHmac('sha256', secret).update(payload).digest('base64url');
}

module.exports = (req, res) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const secret = process.env.ADMIN_PASSWORD;
  if (!secret) return res.status(500).json({ error: 'ADMIN_PASSWORD is not configured' });
  let body = req.body || {};
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch {} }
  if (!body || typeof body.password !== 'string' || body.password.length > 200) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const expected = crypto.createHash('sha256').update(secret).digest();
  const received = crypto.createHash('sha256').update(body.password).digest();
  if (!crypto.timingSafeEqual(expected, received)) return res.status(401).json({ error: 'Unauthorized' });

  const payload = b64(JSON.stringify({ exp: Date.now() + 8 * 60 * 60 * 1000 }));
  const token = `${payload}.${signature(payload, secret)}`;
  res.setHeader('Set-Cookie', `nocoin_admin=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=28800`);
  return res.status(200).json({ ok: true });
};
