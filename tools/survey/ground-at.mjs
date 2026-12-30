// Heights of a measured track in game units: node tools/survey/ground-at.mjs <track> < points.json   ([[x, z], ...] in, [y, ...] out)
import fs from 'node:fs';
import { surveyElev } from '../../app/src/physics/survey.js';
const T = JSON.parse(fs.readFileSync(new URL(`../../app/data/tracks/survey-${process.argv[2]}.json`, import.meta.url), 'utf8')), { f } = surveyElev(T);
console.log(JSON.stringify(JSON.parse(fs.readFileSync(0, 'utf8')).map(([x, z]) => Math.round(f(x, z) * 100) / 100)));
