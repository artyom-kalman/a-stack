#!/usr/bin/env node
// Signs in once and saves the browser state for playwright-cli's `state-load`.
// Usage: save-login.mjs <base-url> <state-file>
// Reads the Infisical identity from STAND_LOGIN_IDENTITY or ~/.config/stand-login.env. Never prints secrets.
import { chmodSync, mkdirSync, readFileSync, realpathSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { homedir } from "node:os";
import { dirname, join } from "node:path";

const [baseUrl, stateFile] = process.argv.slice(2);
if (!baseUrl || !stateFile) {
  console.error("Usage: save-login.mjs <base-url> <state-file>");
  process.exit(1);
}

const cli = realpathSync(execFileSync("which", ["playwright-cli"], { encoding: "utf8" }).trim());
const { chromium } = createRequire(cli)("playwright-core");

const identity = Object.fromEntries(
  readFileSync(process.env.STAND_LOGIN_IDENTITY || join(homedir(), ".config/stand-login.env"), "utf8")
    .split("\n")
    .map((line) => line.match(/^([A-Z_]+)=(.*)$/))
    .filter(Boolean)
    .map(([, key, value]) => [key, value.replace(/^(["'])(.*)\1$/, "$2")]),
);

async function infisical(path, init) {
  const response = await fetch(`https://app.infisical.com/api${path}`, { ...init, signal: AbortSignal.timeout(10_000) });
  if (!response.ok) {
    throw new Error(`Infisical returned HTTP ${response.status}`);
  }
  return response.json();
}

const { accessToken } = await infisical("/v1/auth/universal-auth/login", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ clientId: identity.INFISICAL_CLIENT_ID, clientSecret: identity.INFISICAL_CLIENT_SECRET }),
});
const query = new URLSearchParams({
  workspaceId: identity.INFISICAL_PROJECT_ID,
  environment: identity.INFISICAL_ENV,
  secretPath: identity.INFISICAL_PATH || "/",
});
const { secrets } = await infisical(`/v3/secrets/raw?${query}`, { headers: { Authorization: `Bearer ${accessToken}` } });
const secret = (key) => {
  const value = secrets.find((item) => item.secretKey === key)?.secretValue;
  if (!value) {
    throw new Error(`Infisical folder has no ${key}`);
  }
  return value;
};

const browser = await chromium.launch();
try {
  const context = await browser.newContext({ baseURL: baseUrl });
  const page = await context.newPage();
  await page.goto("/login", { timeout: 120_000 });
  await page.getByTestId("login-email").fill(secret("STAND_LOGIN_EMAIL"), { timeout: 120_000 });
  await page.getByTestId("login-password").fill(secret("STAND_LOGIN_PASSWORD"));
  await page.getByTestId("login-submit").click();
  await page.waitForURL((url) => !url.pathname.startsWith("/login"), { timeout: 60_000 });
  mkdirSync(dirname(stateFile), { recursive: true, mode: 0o700 });
  await context.storageState({ path: stateFile });
  chmodSync(stateFile, 0o600);
  console.log(`Signed in at ${baseUrl}; state saved to ${stateFile}`);
} catch (error) {
  // The rest of a Playwright message can quote the filled values.
  const message = error instanceof Error ? error.message.split("\n")[0] : "unknown error";
  console.error(`Sign-in failed at ${baseUrl}: ${message}`);
  process.exitCode = 1;
} finally {
  await browser.close();
}
