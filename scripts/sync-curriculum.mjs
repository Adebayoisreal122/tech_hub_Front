// Usage: node scripts/sync-curriculum.mjs ../isrealight-tech-hub-api/src/seed-data/curriculum.json
// The API's curriculum.json is the single source of truth. This copies it into the frontend as:
//   lib/demo-content.json : the full classes, used only in demo mode
//   lib/catalog.json      : the public syllabus (no notes, videos or exercises), safe to ship to everyone
import { readFileSync, writeFileSync } from 'fs';

const source = process.argv[2];
if (!source) { console.error('Pass the path to the API curriculum.json'); process.exit(1); }
const course = JSON.parse(readFileSync(source, 'utf8'));

const catalog = structuredClone(course);
for (const m of catalog.modules) for (const l of m.lessons) { delete l.notes; delete l.watch; delete l.exercise; }

writeFileSync('lib/demo-content.json', JSON.stringify(course, null, 2));
writeFileSync('lib/catalog.json', JSON.stringify(catalog, null, 2));
console.log(`Synced ${course.modules.reduce((n, m) => n + m.lessons.length, 0)} classes.`);
