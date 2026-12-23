/**
 * What the app makes of the address when someone opens a link from an email.
 * The addresses are the ones Supabase sends people back to.
 *
 * Run: npm test
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { linkTarget, readArrival } from '../src/lib/auth-links.js';

const SITE = 'https://staging.brandbookdemo.site';
const token = (sub: unknown) => `x.${Buffer.from(JSON.stringify({ sub, name: 'Adé' })).toString('base64url')}.y`;
const good = (type: string, sub = 'ada') => `access_token=${token(sub)}&expires_in=3600&refresh_token=r&token_type=bearer&type=${type}`;
const OLD = 'error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired';

test('each link goes back to the site it came from', () => {
  for (const site of [SITE, 'https://www.brandbookdemo.site', 'http://localhost:5173']) {
    assert.equal(linkTarget('reset', site), `${site}/?link=reset`);
    assert.equal(linkTarget('confirm', site), `${site}/?link=confirm`);
  }
});

test('an ordinary address is left alone', () => {
  for (const a of ['/', '/#/start', '/?pay=abc&cancelled=1', '/preview']) {
    assert.deepEqual(readArrival(SITE + a), { address: null, recovering: null });
  }
});

test('a good password link names the account, and leaves the session for Supabase to read', () => {
  const a = readArrival(`${SITE}/?link=reset#${good('recovery')}`);
  assert.equal(a.recovering, 'ada');
  assert.equal(a.address, `${SITE}/#${good('recovery')}`);
});

test('a good password link still counts when its note is lost on the way', () => {
  assert.equal(readArrival(`${SITE}/#${good('recovery')}`).recovering, 'ada');
});

test('a good "check your email" link never asks for a new password', () => {
  const a = readArrival(`${SITE}/?link=confirm#${good('signup')}`);
  assert.equal(a.recovering, null);
  assert.equal(a.address, `${SITE}/#${good('signup')}`);
});

test('an old or used link gets its own address, which a refresh keeps', () => {
  assert.equal(readArrival(`${SITE}/?link=reset#${OLD}`).address, `${SITE}/#/old-link/reset`);
  assert.equal(readArrival(`${SITE}/?link=confirm#${OLD}&sb=`).address, `${SITE}/#/old-link/confirm`);
  assert.equal(readArrival(`${SITE}/#${OLD}`).address, `${SITE}/#/old-link/reset`);
  assert.deepEqual(readArrival(`${SITE}/#/old-link/reset`), { address: null, recovering: null });
});

test('a token that makes no sense picks no account', () => {
  for (const t of ['nonsense', 'a.b.c', token(null), token(7)]) {
    assert.equal(readArrival(`${SITE}/?link=reset#access_token=${t}&type=recovery`).recovering, null);
  }
});

test('coming back from Paystack keeps its reference', () => {
  assert.match(readArrival(`${SITE}/?pay=abc&link=confirm#${good('signup')}`).address!, /\?pay=abc#/);
});
