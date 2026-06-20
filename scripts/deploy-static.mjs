import { cp, mkdir, readdir, rm, writeFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");
const buildDir = path.join(projectRoot, "out");
const deployDir = path.resolve(projectRoot, "..", "..", "panel", "usuario");
const basePath = (process.env.PANEL_BASE_PATH || "/anuncia/panel/usuario").replace(/\/$/, "");

function buildHtaccess() {
  return `Options -MultiViews
DirectoryIndex index.html

RewriteEngine On

RewriteCond %{REQUEST_FILENAME} -f [OR]
RewriteCond %{REQUEST_FILENAME} -d
RewriteRule ^ - [L]

RewriteRule ^ index.html [L]

<IfModule mod_headers.c>
  <FilesMatch "\\.(html)$">
    Header set Cache-Control "no-cache, no-store, must-revalidate"
  </FilesMatch>

  <FilesMatch "\\.(js|css|png|jpg|jpeg|gif|webp|svg|ico|woff|woff2)$">
    Header set Cache-Control "public, max-age=31536000, immutable"
  </FilesMatch>
</IfModule>

# Build base path: ${basePath}
`;
}

async function main() {
  await mkdir(deployDir, { recursive: true });

  if (process.platform === "win32") {
    const result = spawnSync(
      "robocopy",
      [buildDir, deployDir, "/MIR", "/XF", ".htaccess", "/R:1", "/W:1", "/NFL", "/NDL", "/NJH", "/NJS"],
      { stdio: "inherit" }
    );

    if (result.status !== null && result.status >= 8) {
      throw new Error(`robocopy fallo con codigo ${result.status}`);
    }
  } else {
    const currentEntries = await readdir(deployDir, { withFileTypes: true });
    await Promise.all(
      currentEntries
        .filter((entry) => entry.name !== ".htaccess")
        .map((entry) => rm(path.join(deployDir, entry.name), { recursive: true, force: true }))
    );
    await cp(buildDir, deployDir, { recursive: true });
  }

  await writeFile(path.join(deployDir, ".htaccess"), buildHtaccess(), "utf8");

  console.log(`Build desplegado en: ${deployDir}`);
}

main().catch((error) => {
  console.error("No se pudo copiar la compilacion estatica.", error);
  process.exit(1);
});
