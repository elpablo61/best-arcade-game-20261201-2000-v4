// Chroma Surge — entry program (Node 22, standard library only).
//
// Chroma Surge is a twin-flame lantern arcade: you guide a lantern
// carrying twin flames through a rising surge of colour — keep both
// flames lit and in step as the pace builds. The full rules, scoring
// and controls are implemented in the game itself (game/).
//
// The game lives in game/ as plain static files: index.html plus ES
// modules, no build step, no network request. This program hands it in:
// it copies game/ and screenshots/ beside this file into the output
// directory and writes /output/dossier.json, the summary the judge
// reads, using the vendored make.fun library.
//
// Run it locally to check the entry before submitting:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Then serve the result: `node serve.ts` is not shipped here; any
// static server over out/game works, e.g. `npx serve out/game` or
// `python3 -m http.server --directory out/game`.
//
// Second pass (finisher): guard the hand-in so a missing game folder
// fails loudly here instead of shipping an empty entry to the grader.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DossierError,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const slug = 'best-arcade-game-20261201-2000';

// Caps the scorer enforces (see the kit's reference/gate.json): the
// dossier text is capped at 160 KiB, at most 4 screenshots of 256 KiB
// each, at most 993 files / 48 MiB under game/, paths under 1000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function handIn(): void {
  // Guard: never hand in an entry without its game folder at all.
  if (!existsSync(join(here, 'game'))) {
    console.error('main.ts: game/ directory is missing — refusing an empty entry.');
    process.exitCode = 1;
    return;
  }
  // Guard: never hand in an entry without its game and its cover shot.
  if (!existsSync(join(here, 'game', 'index.html'))) {
    console.error('main.ts: game/index.html is missing — refusing an empty entry.');
    process.exitCode = 1;
    return;
  }
  if (!existsSync(join(here, 'screenshots', '1-start.jpg'))) {
    console.error('main.ts: screenshots/1-start.jpg (the cover) is missing.');
    process.exitCode = 1;
    return;
  }
  mkdirSync(out, { recursive: true });
  cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
  mkdirSync(join(out, 'screenshots'), { recursive: true });
  if (existsSync(join(here, 'screenshots'))) {
    cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
  }
  let dossier: string;
  try {
    dossier = buildDossier(out, caps);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`main.ts: dossier refused for ${slug}: ${err.message}`);
      process.exitCode = 1;
      return;
    }
    throw err;
  }
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`main.ts: handed in Chroma Surge for ${slug} -> ${out}`);
}

handIn();
