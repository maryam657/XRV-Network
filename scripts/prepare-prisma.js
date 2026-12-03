/**
 * Automatically aligns Prisma datasource provider with DATABASE_URL / NETLIFY_DATABASE_URL:
 *  - On Netlify / Vercel / Cloud with PostgreSQL (Neon, Supabase, Netlify DB): switches to "postgresql",
 *    generates Prisma Client with rhel-openssl-3.0.x Lambda binaries, pushes schema, and runs idempotent seed.
 *  - Locally with SQLite (file:./dev.db): keeps "sqlite" and generates Prisma Client cleanly.
 */
const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const ROOT = path.join(__dirname, "..");
const SCHEMA_PATH = path.join(ROOT, "prisma", "schema.prisma");
const ENV_PATH = path.join(ROOT, ".env");

function readDotEnvUrl() {
  if (!fs.existsSync(ENV_PATH)) return "";
  const content = fs.readFileSync(ENV_PATH, "utf8");
  const match = content.match(/^\s*DATABASE_URL\s*=\s*"?([^"\r\n]+)"?/m);
  return match ? match[1].trim() : "";
}

const rawDbUrl =
  (process.env.DATABASE_URL || "").trim() ||
  (process.env.NETLIFY_DATABASE_URL || "").trim() ||
  readDotEnvUrl();

const isPostgres =
  rawDbUrl.startsWith("postgres://") || rawDbUrl.startsWith("postgresql://");

let schema = fs.readFileSync(SCHEMA_PATH, "utf8");
const targetProvider = isPostgres ? "postgresql" : "sqlite";

const updatedSchema = schema.replace(
  /(datasource\s+db\s*\{[\s\S]*?provider\s*=\s*")[^"]+(")/,
  `$1${targetProvider}$2`
);

if (updatedSchema !== schema) {
  fs.writeFileSync(SCHEMA_PATH, updatedSchema, "utf8");
  console.log(`[prepare-prisma] Switched Prisma provider -> "${targetProvider}"`);
} else {
  console.log(`[prepare-prisma] Prisma provider already "${targetProvider}"`);
}

// Pass resolved DATABASE_URL to child commands (handles Netlify's NETLIFY_DATABASE_URL too)
const childEnv = {
  ...process.env,
  ...(rawDbUrl ? { DATABASE_URL: rawDbUrl } : {}),
};

const isCloudDeploy =
  process.env.NETLIFY === "true" ||
  process.env.VERCEL === "1" ||
  process.env.AUTO_DB_PUSH === "true";

if (isCloudDeploy && !isPostgres) {
  console.warn(
    "\n⚠️  [prepare-prisma] WARNING: Running cloud deploy WITHOUT a PostgreSQL DATABASE_URL!\n" +
      "   Netlify/Vercel serverless functions have a read-only filesystem, so SQLite cannot store users.\n" +
      "   Add a free Neon / Supabase / Netlify DB PostgreSQL connection string as DATABASE_URL in Netlify Site Settings -> Environment Variables.\n"
  );
}

// Always generate Prisma Client
execSync("npx prisma generate", { stdio: "inherit", cwd: ROOT, env: childEnv });

// On cloud deploys with PostgreSQL, automatically sync tables & ensure baseline seed
if (isCloudDeploy && isPostgres) {
  console.log("[prepare-prisma] Syncing PostgreSQL schema via prisma db push...");
  execSync("npx prisma db push --skip-generate", {
    stdio: "inherit",
    cwd: ROOT,
    env: childEnv,
  });

  console.log("[prepare-prisma] Running idempotent production baseline seed...");
  execSync("node scripts/ensure-seed.js", {
    stdio: "inherit",
    cwd: ROOT,
    env: childEnv,
  });
}
