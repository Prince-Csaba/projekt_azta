import assert from "node:assert/strict";
import test from "node:test";

process.env.NODE_ENV = "development";

test("five failures block attempts for fifteen minutes", async () => {
  const { reserveLoginAttempt, completeLoginAttempt } =
    await import("../src/lib/login-rate-limit.ts?lockout");
  const realNow = Date.now;
  let now = 1_000_000;
  Date.now = () => now;

  try {
    for (let i = 0; i < 5; i++) {
      const id = await reserveLoginAttempt();
      assert.ok(id);
      await completeLoginAttempt(id, false);
    }
    assert.equal(await reserveLoginAttempt(), null);
    now += 15 * 60 * 1000 - 1;
    assert.equal(await reserveLoginAttempt(), null);
    now += 1;
    assert.ok(await reserveLoginAttempt());
  } finally {
    Date.now = realNow;
  }
});

test("successful attempts do not count as failures", async () => {
  const { reserveLoginAttempt, completeLoginAttempt } =
    await import("../src/lib/login-rate-limit.ts?success");

  for (let i = 0; i < 7; i++) {
    const id = await reserveLoginAttempt();
    assert.ok(id);
    await completeLoginAttempt(id, true);
  }
  assert.ok(await reserveLoginAttempt());
});

test("concurrent attempts cannot exceed the shared limit", async () => {
  const { reserveLoginAttempt, completeLoginAttempt } =
    await import("../src/lib/login-rate-limit.ts?concurrent");

  const attempts = await Promise.all(
    Array.from({ length: 20 }, () => reserveLoginAttempt()),
  );
  const reserved = attempts.filter((id) => id !== null);
  assert.equal(reserved.length, 5);
  await Promise.all(reserved.map((id) => completeLoginAttempt(id, false)));
  assert.equal(await reserveLoginAttempt(), null);
});
