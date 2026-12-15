import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

// Next.js evaluates headers and static metadata while building. Setting these
// variables only when the Playwright web server starts is too late.
const result = spawnSync(
  process.execPath,
  [require.resolve("next/dist/bin/next"), "build"],
  {
    cwd: process.cwd(),
    env: {
      ...process.env,
      VERCEL_ENV: "preview",
      NEXT_PUBLIC_VERCEL_ENV: "preview",
      SEO_INDEXABLE: "false",
    },
    stdio: "inherit",
  },
);

if (result.error) console.error(result.error);
process.exit(result.status ?? 1);
