import { GAME_NAME } from '@rebornmc/core';

/** Outils disponibles. Les entrées sont ajoutées phase par phase. */
const tools: Record<string, string> = {
  'atlas-gen': 'phase 1 : construit l’atlas de textures depuis les tuiles',
  'texture-gen': 'phase 8 : génère le pack de textures original',
  'sound-gen': 'phase 8 : synthétise les sons',
  'world-inspect': 'phase 2 : inspecte une sauvegarde',
};

const args = process.argv.slice(2);
if (args.length > 0 && args[0] in tools) {
  const name = args[0];
  console.log(`${name} : pas encore implémenté (${tools[name]})`);
  process.exit(1);
}

console.log(`${GAME_NAME} tools`);
for (const [tool, description] of Object.entries(tools)) {
  console.log(`  ${tool.padEnd(14)} ${description}`);
}
