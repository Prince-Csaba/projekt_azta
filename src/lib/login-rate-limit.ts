import { getStore } from "@netlify/blobs";
import { randomUUID } from "node:crypto";

const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 5;
const KEY = "shared-login";

type Attempt = {
  id: string;
  at: number;
  status: "pending" | "failed";
};

type RateState = {
  attempts: Attempt[];
  blockedUntil: number;
};

type Snapshot = {
  data: string;
  etag: string;
};

let developmentSnapshot: Snapshot | null = null;
let developmentRevision = 0;

function isAttempt(value: unknown): value is Attempt {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value && typeof value.id === "string" &&
    "at" in value && typeof value.at === "number" && Number.isFinite(value.at) &&
    "status" in value && (value.status === "pending" || value.status === "failed")
  );
}

function parseState(data: string): RateState {
  const value: unknown = JSON.parse(data);
  if (
    typeof value !== "object" || value === null ||
    !("attempts" in value) || !Array.isArray(value.attempts) ||
    !value.attempts.every(isAttempt) ||
    !("blockedUntil" in value) || typeof value.blockedUntil !== "number" ||
    !Number.isFinite(value.blockedUntil)
  ) {
    throw new Error("Invalid login rate-limit state");
  }
  return { attempts: value.attempts, blockedUntil: value.blockedUntil };
}

async function readSnapshot(): Promise<Snapshot | null> {
  if (process.env.NODE_ENV === "development") {
    return developmentSnapshot;
  }
  const store = getStore("login-attempts", { consistency: "strong" });
  const result = await store.getWithMetadata(KEY, { consistency: "strong" });
  if (result === null) return null;
  if (!result.etag) throw new Error("Login rate-limit store returned no ETag");
  return { data: result.data, etag: result.etag };
}

async function writeSnapshot(state: RateState, previous: Snapshot | null): Promise<boolean> {
  const data = JSON.stringify(state);
  if (process.env.NODE_ENV === "development") {
    if (developmentSnapshot?.etag !== previous?.etag) return false;
    developmentRevision += 1;
    developmentSnapshot = { data, etag: String(developmentRevision) };
    return true;
  }
  const store = getStore("login-attempts", { consistency: "strong" });
  const condition = previous ? { onlyIfMatch: previous.etag } : { onlyIfNew: true };
  const result = await store.set(KEY, data, condition);
  return result.modified;
}

function currentState(snapshot: Snapshot | null, now: number): RateState {
  const state = snapshot ? parseState(snapshot.data) : { attempts: [], blockedUntil: 0 };
  if (state.blockedUntil > 0 && state.blockedUntil <= now) {
    return { attempts: [], blockedUntil: 0 };
  }
  return {
    blockedUntil: state.blockedUntil,
    attempts: state.attempts.filter((attempt) => attempt.at > now - WINDOW_MS),
  };
}

export async function reserveLoginAttempt(): Promise<string | null> {
  const id = randomUUID();
  for (let retry = 0; retry < 20; retry++) {
    const snapshot = await readSnapshot();
    const now = Date.now();
    const state = currentState(snapshot, now);
    if (state.blockedUntil > now || state.attempts.length >= MAX_ATTEMPTS) {
      return null;
    }
    state.attempts.push({ id, at: now, status: "pending" });
    if (await writeSnapshot(state, snapshot)) return id;
  }
  throw new Error("Could not reserve a login attempt");
}

export async function completeLoginAttempt(id: string, success: boolean): Promise<void> {
  for (let retry = 0; retry < 20; retry++) {
    const snapshot = await readSnapshot();
    const now = Date.now();
    const state = currentState(snapshot, now);
    const attempt = state.attempts.find((entry) => entry.id === id && entry.status === "pending");
    if (!attempt) throw new Error("Login attempt reservation is unavailable");
    if (success) {
      state.attempts = state.attempts.filter((entry) => entry.id !== id);
    } else {
      attempt.status = "failed";
      attempt.at = now;
      if (state.attempts.filter((entry) => entry.status === "failed").length >= MAX_ATTEMPTS) {
        state.blockedUntil = now + WINDOW_MS;
      }
    }
    if (await writeSnapshot(state, snapshot)) return;
  }
  throw new Error("Could not complete a login attempt");
}
