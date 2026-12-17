// Vercel serverless function — POST /api/narration-record
// Records one tale text with the app's narration voice and returns the MP3
// (base64) and the word timings. Only the repository's "Narration" workflow may
// call it: it proves who it is with a GitHub OIDC token, so no secret leaves
// Vercel and nobody has to copy the Azure key anywhere.
import * as SDK from "microsoft-cognitiveservices-speech-sdk";
import { verifyGithubOidc } from "./_ghoidc.js";

export const AUDIENCE = "ertegi-narration";
const REPOSITORY = "ibrahimerbol01-prog/ertegi-english";
const WORKFLOW = "narration.yml";
const VOICE = "en-US-AvaMultilingualNeural"; // same as src/utils/narration.ts
const MAX_CHARS = 6000; // the longest tale text is about 2 200

export default async function handler(req, res) {
  if (req.method !== "POST") { res.status(405).json({ error: "Method not allowed" }); return; }
  const token = String(req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  const claims = await verifyGithubOidc(token, { audience: AUDIENCE, repository: REPOSITORY, workflow: WORKFLOW });
  if (!claims) { res.status(401).json({ error: "Not allowed" }); return; }

  const text = typeof req.body?.text === "string" ? req.body.text : "";
  if (!text.trim() || text.length > MAX_CHARS) { res.status(400).json({ error: "Bad text" }); return; }

  const key = (process.env.AZURE_SPEECH_KEY || "").trim();
  const region = (process.env.AZURE_SPEECH_REGION || "").trim();
  if (!key || !region) { res.status(500).json({ error: "Speech is not set up on the server." }); return; }

  try {
    const config = SDK.SpeechConfig.fromSubscription(key, region);
    config.speechSynthesisVoiceName = VOICE;
    config.speechSynthesisOutputFormat = SDK.SpeechSynthesisOutputFormat.Audio24Khz48KBitRateMonoMp3;
    const synth = new SDK.SpeechSynthesizer(config, null);
    const words = [];
    synth.wordBoundary = (_s, e) => {
      if (e.boundaryType === SDK.SpeechSynthesisBoundaryType.Word) words.push({ time: Math.round(e.audioOffset / 1e4) / 1e3, text: e.text });
    };
    const audio = await new Promise((resolve, reject) => {
      synth.speakTextAsync(text, (r) => {
        synth.close();
        if (r.reason === SDK.ResultReason.SynthesizingAudioCompleted) resolve(r.audioData);
        else reject(new Error(r.errorDetails || "Synthesis failed"));
      }, (err) => { synth.close(); reject(new Error(String(err))); });
    });
    console.log(`[narration-record] run ${claims.run_id}: ${text.length} chars, ${words.length} words`);
    res.status(200).json({ voice: VOICE, words, mp3: Buffer.from(audio).toString("base64") });
  } catch (err) {
    console.error("[narration-record]", String(err).slice(0, 300));
    res.status(502).json({ error: "Synthesis failed" });
  }
}
