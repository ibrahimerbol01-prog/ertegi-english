/* File name for a pre-recorded narration: FNV-1a (32 bit) of the exact text, in hex.
   scripts/narration-build.mjs uses the same function, so a text that changes
   by one character simply misses its file and falls back to live synthesis. */
export function narrationKey(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, "0");
}
