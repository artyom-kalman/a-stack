#!/usr/bin/env node
// Runs an existing Bombadil campaign against this worktree's stand with the saved login, without E2E provisioning.
// Usage (from the worktree root): bombadil-stand.mjs <campaign> [seconds] [state-file]
// Writes only into gitignored E2E folders, and archives the projects the campaign created
// (a cloud stand cannot purge stored files, so it cannot delete them).
import { spawnSync } from "node:child_process";
import { chmodSync, copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";

const [campaign, seconds = "60", stateArgument] = process.argv.slice(2);
const source = resolve(`tests/e2e/bombadil/${campaign}.spec.ts`);
if (!campaign || !existsSync(source)) {
  console.error("Usage: bombadil-stand.mjs <campaign> [seconds] [state-file], from a worktree that has tests/e2e/bombadil/<campaign>.spec.ts");
  process.exit(1);
}
const port = readFileSync(".env.local", "utf8").match(/^DEV_PORT=["']?(\d+)/m)?.[1];
const state = stateArgument ?? join(homedir(), `.cache/stand-login/${port}.json`);
if (!port || !existsSync(state)) {
  console.error(`No saved login at ${state}: run save-login.mjs first`);
  process.exit(1);
}

const run = resolve("tests/e2e/scratch/bombadil-stand");
const auth = resolve("tests/e2e/.auth/storageState.json");
if (existsSync(auth)) {
  console.error(`${auth} exists: an E2E run is using this checkout, or left it behind`);
  process.exit(1);
}

const client = `import type { Page } from "@playwright/test";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../../../../convex/_generated/api";
import { getE2ERunId } from "../../../../shared/e2eSandbox";

let opened: ConvexHttpClient | null = null;

export async function authenticatedE2EClient(page: Page): Promise<ConvexHttpClient> {
  const url = process.env.VITE_CONVEX_URL;
  if (!url || !process.env.CONVEX_DEPLOYMENT?.startsWith("dev:") || !process.env.STAND_NAME) {
    throw new Error("Not a stand worktree: .env.local must select a dev deployment and name the stand");
  }
  const session = await page.evaluate(async () => {
    const { authClient } = await import("/src/lib/auth-client.ts");
    return (await authClient.convex.token({ fetchOptions: { throw: false } })).data?.token;
  });
  if (!session) {
    throw new Error("The saved login has expired: run save-login.mjs again");
  }
  opened = new ConvexHttpClient(url);
  opened.setAuth(session);
  return opened;
}

export async function archiveCampaignProjects(): Promise<void> {
  const client = opened;
  if (!client) {
    return;
  }
  const projects = await client.query(api.platform.projects.list, {});
  for (const project of projects.filter(({ key }) => key.startsWith(getE2ERunId()))) {
    await client.mutation(api.platform.projects.archive, { projectId: project._id });
    console.log("Archived", project.key);
  }
}
`;

const config = `import { defineConfig, devices } from "@playwright/test";
import { config } from "dotenv";
import { createE2ESandbox, installE2ESandboxEnvironment } from "../../../../shared/e2eSandbox";

config({ path: ".env.local", quiet: true });
process.env.TMPDIR = "/tmp";
if (!process.env.E2E_RUN_ID) {
  installE2ESandboxEnvironment(createE2ESandbox());
}
process.env.E2E_BASE_URL = "http://localhost:${port}";

export default defineConfig({
  testDir: ".",
  outputDir: "../../test-results/bombadil-stand",
  timeout: 420_000,
  workers: 1,
  reporter: "line",
  use: { ...devices["Desktop Chrome"], baseURL: process.env.E2E_BASE_URL, actionTimeout: 30_000 },
});
`;

const spec = readFileSync(source, "utf8")
  .replaceAll('"../authenticatedBackend"', '"./client"')
  .replaceAll('"./runner"', '"../../bombadil/runner"')
  .replaceAll('"../../../', '"../../../../')
  .replaceAll('"../helpers/', '"../../helpers/');

let status = 1;
try {
  mkdirSync(run, { recursive: true });
  mkdirSync(resolve("tests/e2e/.auth"), { recursive: true });
  copyFileSync(state, auth);
  chmodSync(auth, 0o600);
  writeFileSync(join(run, "client.ts"), client);
  writeFileSync(join(run, "stand.config.ts"), config);
  writeFileSync(
    join(run, `${campaign}.spec.ts`),
    `import { archiveCampaignProjects } from "./client";\n${spec}\ntest.afterAll(archiveCampaignProjects);\n`,
  );
  status = spawnSync("npx", ["playwright", "test", "-c", join(run, "stand.config.ts")], {
    stdio: "inherit",
    env: { ...process.env, BOMBADIL_SECONDS: seconds },
  }).status ?? 1;
} finally {
  rmSync(run, { recursive: true, force: true });
  rmSync(auth, { force: true });
}
process.exit(status);
