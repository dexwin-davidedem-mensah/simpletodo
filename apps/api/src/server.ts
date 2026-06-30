import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { buildApp, buildDeps } from './app';
import { loadConfig } from './config';

async function main() {
  const config = loadConfig();
  mkdirSync(dirname(config.databasePath), { recursive: true });

  const deps = buildDeps(config);
  const app = await buildApp(deps);

  await app.listen({ host: config.host, port: config.port });
  console.log(`API listening on http://${config.host}:${config.port}`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
