/* Pre-records the tale narration with the same Azure voice the app uses live.
   Writes public/narration/<key>.mp3 and <key>.json ({ words: [{ time, text }] }),
   key = narrationKey(text). Existing files are kept, so a re-run only records
   texts that are new or changed. Run by .github/workflows/narration.yml:
     AZURE_SPEECH_KEY=… AZURE_SPEECH_REGION=… node scripts/narration-build.mjs [--study]
   --study: only the five study tales (all levels). --list: show the texts and stop. */
import { mkdirSync, existsSync, writeFileSync, readdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { runnerImport } from "vite";
import * as SDK from "microsoft-cognitiveservices-speech-sdk";

// App sources go through Vite (as in wordbank-build.mjs), so its build-time flags resolve.
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const load = async (p) => (await runnerImport(resolve(root, p), { root, configFile: false, logLevel: "error" })).module;
globalThis.__ERTEGI_RESEARCH__ = false; // build-time flag of the app; the texts are the same in both builds
const { STORIES } = await load("src/constants.ts");
const { STUDY_STORY_IDS } = await load("src/research/stories.ts");
const { narrationKey } = await load("src/utils/narrationKey.ts");

const VOICE = "en-US-AvaMultilingualNeural"; // first voice of src/utils/narration.ts
const OUT = resolve(root, "public/narration");
const study = process.argv.includes("--study");

const texts = new Map(); // key → text
for (const s of STORIES) {
  if (study && !STUDY_STORY_IDS.includes(s.id)) continue;
  for (const t of Object.values(s.levels)) if (typeof t === "string" && t.trim()) texts.set(narrationKey(t), t);
}

// --list: print what would be recorded and stop (no key needed).
if (process.argv.includes("--list")) {
  for (const [key, text] of texts) console.log(key, existsSync(`${OUT}/${key}.mp3`) ? "ok     " : "missing", text.slice(0, 50));
  process.exit(0);
}
const KEY = (process.env.AZURE_SPEECH_KEY || "").trim();
const REGION = (process.env.AZURE_SPEECH_REGION || "").trim();
if (!KEY || !REGION) { console.error("AZURE_SPEECH_KEY and AZURE_SPEECH_REGION are required"); process.exit(1); }

function record(text) {
  const config = SDK.SpeechConfig.fromSubscription(KEY, REGION);
  config.speechSynthesisVoiceName = VOICE;
  config.speechSynthesisOutputFormat = SDK.SpeechSynthesisOutputFormat.Audio24Khz48KBitRateMonoMp3;
  const synth = new SDK.SpeechSynthesizer(config, null);
  const words = [];
  synth.wordBoundary = (_s, e) => {
    if (e.boundaryType === SDK.SpeechSynthesisBoundaryType.Word) words.push({ time: Math.round(e.audioOffset / 1e4) / 1e3, text: e.text });
  };
  return new Promise((resolve, reject) => {
    synth.speakTextAsync(text, (r) => {
      synth.close();
      if (r.reason === SDK.ResultReason.SynthesizingAudioCompleted) resolve({ audio: r.audioData, words });
      else reject(new Error(r.errorDetails || "Synthesis failed"));
    }, (err) => { synth.close(); reject(new Error(String(err))); });
  });
}

mkdirSync(OUT, { recursive: true });
let made = 0, kept = 0;
for (const [key, text] of texts) {
  if (existsSync(`${OUT}/${key}.mp3`) && existsSync(`${OUT}/${key}.json`)) { kept++; continue; }
  const { audio, words } = await record(text);
  if (words.length < text.split(/\s+/).length * 0.8) throw new Error(`${key}: only ${words.length} word timings`);
  writeFileSync(`${OUT}/${key}.mp3`, Buffer.from(audio));
  writeFileSync(`${OUT}/${key}.json`, JSON.stringify({ voice: VOICE, words }));
  made++;
  console.log(`recorded ${key} (${words.length} words, ${Math.round(audio.byteLength / 1024)} KB)`);
}
// Files whose text no longer exists are reported, not deleted: the owner decides.
const stale = readdirSync(OUT).filter((f) => /\.json$/.test(f) && !texts.has(f.slice(0, 8)));
console.log(`${made} recorded, ${kept} already there, ${texts.size} texts${study ? " (study)" : ""}${stale.length && !study ? `; not used any more: ${stale.join(", ")}` : ""}`);
