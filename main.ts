// Turbo Sprout Grand Prix — entry self-check / packaging script (Node 22+).
// Run: node main.ts   → verifies deliverables and copies them into out/
import { readFileSync, existsSync, mkdirSync, cpSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
let pass = 0, fail = 0;
const check = (name: string, ok: boolean) => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}`);
  ok ? pass++ : fail++;
};

const gamePath = join(root, "game", "index.html");
check("game/index.html exists", existsSync(gamePath));
const html = existsSync(gamePath) ? readFileSync(gamePath, "utf8") : "";

check("no external http(s) resources", !/(src|href)\s*=\s*["']https?:\/\//i.test(html));
check("no network calls (fetch/XHR/WebSocket)", !/fetch\(|XMLHttpRequest|WebSocket/.test(html));
check("has a track (spline control points)", /CTRL\s*=/.test(html));
check("karts on a starting grid", /start grid|grid slots/i.test(html));
check("8 racers", (html.match(/name:'[A-Z]+'/g) || []).length >= 8);
check("item pickups (item boxes)", /item boxes|makeBoxes/.test(html));
check("four item types", ["turbo", "shield", "oil", "rocket"].every((i) => html.includes(i)));
check("lap counter HUD", /LAP /.test(html) && /TOTAL_LAPS/.test(html));
check("finish line + results screen", /FINISH/.test(html) && /results/.test(html));
check("AI opponents", /driveAI/.test(html));
check("keyboard controls", /keydown/.test(html));
check("mouse controls (buttons / item slot click)", /addEventListener\('click'/.test(html));
check("WebAudio synthesized sound", /AudioContext/.test(html));
check("countdown start", /GO!/.test(html));
check("minimap", /drawMinimap/.test(html));

for (const s of ["start.png", "race.png", "items.png", "finish.png"]) {
  const p = join(root, "screenshots", s);
  check(`screenshots/${s} exists and non-trivial`, existsSync(p) && statSync(p).size > 20000);
}
check("LICENSE exists", existsSync(join(root, "LICENSE")));
check("README.md exists", existsSync(join(root, "README.md")));

if (fail === 0) {
  const out = join(root, "out");
  mkdirSync(out, { recursive: true });
  cpSync(join(root, "game"), join(out, "game"), { recursive: true });
  cpSync(join(root, "screenshots"), join(out, "screenshots"), { recursive: true });
  cpSync(join(root, "README.md"), join(out, "README.md"));
  cpSync(join(root, "LICENSE"), join(out, "LICENSE"));
  console.log(`\nAll ${pass} checks passed. Packaged playable build into out/`);
  console.log("Open out/game/index.html in a desktop browser to play (fully offline).");
} else {
  console.log(`\n${pass} passed, ${fail} FAILED`);
  process.exit(1);
}
