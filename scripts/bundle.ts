/**
 * Génère la variante « bundled » mono-fichier de la collection à partir de
 * l'arborescence OpenCollection, pour l'entrée Import Collection → File de Bruno
 * (qui n'accepte pas une arborescence).
 *
 * L'arborescence reste la source de vérité : ce fichier est un artefact dérivé.
 *
 *   bun run scripts/bundle.ts KWfinder bundled/mangools-kwfinder.opencollection.yml
 */
import { readFileSync, writeFileSync, readdirSync, statSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import YAML from "yaml";

const [srcDir, outFile] = process.argv.slice(2);
if (!srcDir || !outFile) {
  console.error("usage: bun run scripts/bundle.ts <collection-dir> <out-file>");
  process.exit(1);
}

const read = (p: string) => YAML.parse(readFileSync(p, "utf8"));
const ymlFiles = (dir: string) =>
  readdirSync(dir)
    .filter((e) => e.endsWith(".yml") && e !== "folder.yml")
    .map((e) => join(dir, e));

const bySeq = (a: any, b: any) => (a?.info?.seq ?? 0) - (b?.info?.seq ?? 0);

const collection = read(join(srcDir, "opencollection.yml"));

// Environnements : fichiers séparés sur disque, embarqués sous config.environments
// dans la forme bundled.
const envDir = join(srcDir, "environments");
const environments: any[] = [];
try {
  if (statSync(envDir).isDirectory()) {
    for (const f of readdirSync(envDir).filter((e) => e.endsWith(".yml")).sort()) {
      environments.push(read(join(envDir, f)));
    }
  }
} catch {
  /* pas d'environnements */
}

// Dossiers : chaque sous-dossier porteur d'un folder.yml devient un item de type folder.
const folders = readdirSync(srcDir)
  .map((e) => join(srcDir, e))
  .filter((p) => {
    if (!statSync(p).isDirectory() || p.endsWith("/environments")) return false;
    try {
      return statSync(join(p, "folder.yml")).isFile();
    } catch {
      return false;
    }
  })
  .map((dir) => {
    const meta = read(join(dir, "folder.yml"));
    const items = ymlFiles(dir).map(read).sort(bySeq);
    const folder: any = { info: meta.info, items };
    if (meta.request) folder.request = meta.request;
    if (meta.docs) folder.docs = meta.docs;
    return folder;
  })
  .sort(bySeq);

const bundled: any = {
  opencollection: "1.0.0",
  info: collection.info,
  bundled: true,
};
const config = { ...(collection.config ?? {}), ...(environments.length ? { environments } : {}) };
if (Object.keys(config).length) bundled.config = config;
if (collection.request) bundled.request = collection.request;
bundled.items = folders;
if (collection.docs) bundled.docs = collection.docs;

// `1.0.0` est déjà une chaîne pour tout parseur YAML, mais la spec OpenCollection
// l'écrit guillemetée — on s'aligne.
const out = YAML.stringify(bundled, { lineWidth: 0, blockQuote: "literal" }).replace(
  /^opencollection: 1\.0\.0$/m,
  'opencollection: "1.0.0"',
);
mkdirSync(dirname(outFile), { recursive: true });
writeFileSync(outFile, out);

const count = folders.reduce((n, f) => n + f.items.length, 0);
console.log(`${outFile} — ${folders.length} dossiers, ${count} requêtes, ${environments.length} environnement(s)`);
