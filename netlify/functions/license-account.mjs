import { getStore } from '@netlify/blobs';

const json = (status, data) => new Response(JSON.stringify(data), {
  status,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
});
const cleanUser = (v) => String(v || '').trim().toLowerCase();
const validHash = (v) => /^[a-f0-9]{64}$/i.test(String(v || ''));
const validSalt = (v) => typeof v === 'string' && v.length >= 8 && v.length <= 128;
const validDevice = (v) => /^[a-f0-9]{32}$/i.test(String(v || ''));

export default async (request) => {
  if (request.method !== 'POST') return json(405, { error: 'روش درخواست پشتیبانی نمی‌شود.' });
  let body;
  try { body = await request.json(); } catch { return json(400, { error: 'درخواست نامعتبر است.' }); }
  const username = cleanUser(body.username);
  if (!/^[\p{L}\p{N}_.-]{2,64}$/u.test(username)) return json(400, { error: 'آیدی کاربر معتبر نیست.' });

  const store = getStore('ketabcha-license-accounts');
  const key = `account:${username}`;
  const current = await store.get(key, { type: 'json' });

  if (body.action === 'lookup') {
    if (!current) return json(404, { error: 'این حساب برای بازیابی ثبت نشده است.' });
    return json(200, { salt: current.salt });
  }

  if (body.action === 'register') {
    if (!validSalt(body.salt) || !validHash(body.hash) || !validDevice(body.deviceId) || typeof body.licenseToken !== 'string' || body.licenseToken.length > 20000) {
      return json(400, { error: 'اطلاعات حساب یا لایسنس معتبر نیست.' });
    }
    if (current) {
      if (current.hash !== body.hash) return json(409, { error: 'این آیدی قبلاً در سرور ثبت شده؛ برای تغییر رمز از رمز قبلی استفاده کنید.' });
      if (current.deviceId !== body.deviceId) return json(409, { error: 'این حساب به دستگاه دیگری متصل است.' });
      return json(200, { ok: true, existing: true });
    }
    const account = {
      username, salt: body.salt, hash: body.hash,
      role: body.role === 'admin' ? 'admin' : 'user',
      deviceId: body.deviceId, licenseToken: body.licenseToken,
      createdAt: Date.now()
    };
    await store.setJSON(key, account);
    return json(201, { ok: true });
  }

  if (body.action === 'login') {
    if (!current || !validHash(body.hash) || current.hash !== body.hash) return json(401, { error: 'آیدی یا رمز عبور نادرست است.' });
    return json(200, { account: current });
  }

  if (body.action === 'change-password') {
    if (!current || !validHash(body.oldHash) || current.hash !== body.oldHash || !validSalt(body.salt) || !validHash(body.hash)) {
      return json(401, { error: 'تأیید رمز قبلی انجام نشد.' });
    }
    current.salt = body.salt;
    current.hash = body.hash;
    await store.setJSON(key, current);
    return json(200, { ok: true });
  }

  return json(400, { error: 'عملیات ناشناخته است.' });
};
