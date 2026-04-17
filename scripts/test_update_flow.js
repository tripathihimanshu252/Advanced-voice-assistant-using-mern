import http from 'http';
import https from 'https';
import fetch from 'node-fetch';

const server = 'http://localhost:8000';

async function postSignin(email, password) {
  const res = await fetch(`${server}/api/auth/signin`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
    redirect: 'manual'
  });
  const text = await res.text();
  return { status: res.status, headers: res.headers.raw(), body: text };
}

function extractCookie(setCookieHeader) {
  if (!setCookieHeader) return null;
  // setCookieHeader can be array
  const arr = Array.isArray(setCookieHeader) ? setCookieHeader : [setCookieHeader];
  // find cookie that starts with token=
  for (const c of arr) {
    if (c.startsWith('token=')) {
      return c.split(';')[0];
    }
  }
  return null;
}

(async () => {
  try {
    console.log('Signing in...');
    const r1 = await postSignin('testbot@example.com', 'password123');
    console.log('Signin 1 status', r1.status);
    // console.log(r1.body);

    const setCookie = r1.headers['set-cookie'];
    console.log('set-cookie header:', setCookie);
    const cookie = extractCookie(setCookie);
    console.log('Parsed cookie:', cookie);

    console.log('Calling update-assistant with cookie...');
    const r2 = await fetch(`${server}/api/user/update-assistant`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Cookie: cookie || ''
      },
      body: JSON.stringify({ assistantName: 'NodeUpdatedAssistant' })
    });
    console.log('Update status', r2.status);
    console.log(await r2.text());

    console.log('Attempting signin again (fresh)...');
    const r3 = await postSignin('testbot@example.com', 'password123');
    console.log('Signin 2 status', r3.status);
    console.log(r3.body);
  } catch (err) {
    console.error('Error:', err);
  }
})();
