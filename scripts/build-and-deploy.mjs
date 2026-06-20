import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");
const requestedBasePath = process.argv[2] || process.env.PANEL_BASE_PATH || "/anuncia/panel/usuario";
const basePath = requestedBasePath.replace(/\/$/, "");
const npmCommand = process.platform === "win32" ? "npm.cmd" : "npm";

function run(command, args, options = {}) {
  const result = spawnSync(command, args, {
    cwd: projectRoot,
    stdio: "inherit",
    shell: false,
    ...options
  });

  if (result.error) {
    console.error(`No se pudo ejecutar ${command}.`, result.error);
    process.exit(1);
  }

  if (result.status !== 0) {
    process.exit(result.status || 1);
  }
}

run(npmCommand, ["run", "build"], {
  env: {
    ...process.env,
    PANEL_BASE_PATH: basePath
  },
  shell: process.platform === "win32"
});

run(process.execPath, [path.join(projectRoot, "scripts", "deploy-static.mjs")], {
  env: {
    ...process.env,
    PANEL_BASE_PATH: basePath
  }
});
