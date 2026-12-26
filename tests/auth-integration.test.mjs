import assert from "node:assert/strict";
import { createServer } from "node:http";
import { once } from "node:events";
import test from "node:test";

test("production login protects content and enforces the shared limit", async () => {
  process.env.NODE_ENV = "production";
  process.env.SITE_PASSWORD = "local-test-password-only";
  process.env.SESSION_SECRET = "local-test-secret-only-0123456789abcdef";
  process.env.NETLIFY_BLOBS_CONTEXT = Buffer.from(JSON.stringify({
    siteID: "test-site",
    token: "test-token",
    edgeURL: "https://blobs.test.invalid",
    uncachedEdgeURL: "https://blobs.test.invalid",
  })).toString("base64");

  const { default: next } = await import("next");
  const app = next({ dev: false, dir: process.cwd() });
  await app.prepare();
  const handler = app.getRequestHandler();
  const server = createServer((request, response) => handler(request, response));
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const base = `http://127.0.0.1:${server.address().port}`;

  const originalFetch = globalThis.fetch;
  let blob = null;
  let revision = 0;
  let storeUnavailable = false;
  globalThis.fetch = async (input, init) => {
    const url = new URL(typeof input === "string" ? input : input.url);
    if (url.hostname !== "blobs.test.invalid") return originalFetch(input, init);
    if (storeUnavailable) return new Response("Unavailable", { status: 503 });
    const headers = new Headers(init?.headers);
    if (init?.method === "get") {
      return blob
        ? new Response(blob.data, { status: 200, headers: { etag: blob.etag } })
        : new Response(null, { status: 404 });
    }
    if (init?.method === "put") {
      if (
        (headers.get("if-none-match") === "*" && blob) ||
        (headers.has("if-match") && headers.get("if-match") !== blob?.etag)
      ) {
        return new Response(null, { status: 412 });
      }
      revision += 1;
      blob = { data: String(init.body), etag: `"${revision}"` };
      return new Response(null, { status: 200, headers: { etag: blob.etag } });
    }
    throw new Error(`Unexpected mock storage method: ${init?.method}`);
  };

  async function get(path, cookie) {
    return fetch(`${base}${path}`, {
      redirect: "manual",
      headers: cookie ? { cookie } : {},
    });
  }

  function actionId(html) {
    const match = html.match(/name="(\$ACTION_ID_[^"]+)"/);
    assert.ok(match, "server action form is present");
    return match[1];
  }

  async function submit(action, password, cookie) {
    const form = new FormData();
    form.set(action, "");
    if (password !== null) form.set("password", password);
    return fetch(`${base}${password === null ? "/" : "/login"}`, {
      method: "POST",
      body: form,
      redirect: "manual",
      headers: { origin: base, ...(cookie ? { cookie } : {}) },
    });
  }

  try {
    const guest = await get("/");
    assert.equal(guest.status, 307);
    assert.equal(guest.headers.get("location"), "/login");
    assert.match(guest.headers.get("cache-control"), /no-store/);
    assert.doesNotMatch(await guest.text(), /Charleston Follies|csodafegyver/);

    const forged = await get("/", "__Host-azta-session=not-a-valid-session");
    assert.equal(forged.status, 307);

    const rsc = await fetch(`${base}/?_rsc=test`, {
      redirect: "manual",
      headers: { RSC: "1" },
    });
    assert.doesNotMatch(await rsc.text(), /Charleston Follies|csodafegyver/);

    const loginPage = await get("/login");
    const loginHtml = await loginPage.text();
    assert.match(loginHtml, /Bejelentkezés/);
    assert.doesNotMatch(loginHtml, /Azta|Charleston Follies|csodafegyver/);
    const loginAction = actionId(loginHtml);

    delete process.env.SESSION_SECRET;
    const misconfigured = await submit(loginAction, process.env.SITE_PASSWORD);
    assert.match(misconfigured.headers.get("location"), /error=unavailable/);
    assert.equal(misconfigured.headers.get("set-cookie"), null);
    process.env.SESSION_SECRET = "local-test-secret-only-0123456789abcdef";

    storeUnavailable = true;
    const unavailable = await submit(loginAction, process.env.SITE_PASSWORD);
    assert.match(unavailable.headers.get("location"), /error=unavailable/);
    assert.equal(unavailable.headers.get("set-cookie"), null);
    storeUnavailable = false;

    const incorrect = await submit(loginAction, "incorrect");
    assert.match(incorrect.headers.get("location"), /error=invalid/);
    assert.equal(incorrect.headers.get("set-cookie"), null);

    const correct = await submit(loginAction, process.env.SITE_PASSWORD);
    assert.equal(correct.headers.get("location"), "/");
    const setCookie = correct.headers.get("set-cookie");
    assert.match(setCookie, /__Host-azta-session=/);
    assert.match(setCookie, /HttpOnly/i);
    assert.match(setCookie, /Secure/i);
    assert.match(setCookie, /SameSite=lax/i);
    assert.doesNotMatch(setCookie, /Max-Age|Expires/i);
    const cookie = setCookie.split(";")[0];

    const protectedPage = await get("/", cookie);
    assert.equal(protectedPage.status, 200);
    assert.match(protectedPage.headers.get("cache-control"), /no-store/);
    const protectedHtml = await protectedPage.text();
    assert.match(protectedHtml, /Charleston Follies/);
    const logout = await submit(actionId(protectedHtml), null, cookie);
    assert.equal(logout.headers.get("location"), "/login");
    assert.match(logout.headers.get("set-cookie"), /Max-Age=0/i);

    for (let i = 0; i < 4; i++) {
      const failed = await submit(loginAction, "incorrect");
      assert.match(failed.headers.get("location"), /error=invalid/);
    }
    const limited = await submit(loginAction, process.env.SITE_PASSWORD);
    assert.match(limited.headers.get("location"), /error=limited/);
    assert.equal(limited.headers.get("set-cookie"), null);
  } finally {
    globalThis.fetch = originalFetch;
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    await app.close();
  }
});
