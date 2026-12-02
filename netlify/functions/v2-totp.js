'use strict';

const auth = require('./_supabase-auth');
const session = require('./_session');
const { withUser, translateDbError } = require('./_db');
const { handleError, json, parseBody, withCookies } = require('./_http');

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return json(405, { ok: false, error: { code: 'METHOD_NOT_ALLOWED', message: 'Method not allowed' } });
  }
  try {
    const claims = await session.requireSession(event);
    if (claims.authUserId !== claims.userId) {
      throw auth.authError('FORBIDDEN', '請使用手機號碼與密碼登入，以設定或使用驗證器');
    }
    await withUser(claims.userId, (client) => session.assertSessionActive(client, claims));
    const { action, factorId, code } = parseBody(event);
    if (!['status', 'enroll', 'verify'].includes(action)) {
      throw auth.authError('VALIDATION_ERROR', '不支援的驗證操作');
    }
    const factors = await auth.listTotpFactors(claims.accessToken);
    const verified = factors.filter((factor) => factor.status === 'verified');
    if (action === 'status') {
      return json(200, { ok: true, data: { verified: claims.aal === 'aal2',
        factors: verified.map(({ id, friendly_name }) => ({ id, label: friendly_name || '驗證器' })) } });
    }
    if (action === 'enroll') {
      if (verified.length && claims.aal !== 'aal2') {
        throw auth.authError('MFA_REQUIRED', '請先使用已設定的驗證器');
      }
      const data = await auth.enrollTotp(claims.accessToken);
      return json(200, { ok: true, data });
    }
    const allowed = (verified.length && claims.aal !== 'aal2' ? verified : factors)
      .some((factor) => factor.id === factorId);
    if (!allowed || typeof code !== 'string' || !/^[0-9]{6}$/.test(code)) {
      throw auth.authError('VALIDATION_ERROR', '請選擇驗證器並輸入六位數驗證碼');
    }
    const tokens = await auth.verifyTotp(claims.accessToken, factorId, code);
    const elevated = await auth.verifyAccessToken(tokens.accessToken);
    if (elevated.aal !== 'aal2' || elevated.authUserId !== claims.authUserId || elevated.userId !== claims.userId) {
      throw auth.authError('AUTH_PROVIDER_UNAVAILABLE', '無法完成雙因素驗證，請重新登入後再試');
    }
    return withCookies(json(200, { ok: true, data: { verified: true } }), session.sessionCookies(event, tokens));
  } catch (error) {
    return handleError(translateDbError(error));
  }
};
