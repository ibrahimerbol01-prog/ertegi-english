import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

/* Redesign stage 3 ("steppe zine", docs/design-system.md): surfaces are flat. A solid
   coloured shape gets the one quiet shadow (.btn or .lift), never the old Duolingo-style
   3D bottom edge (`shadow-[0_5px_0_…]`) that made the app look like a template. */

const root = join(__dirname, "..");
const files = (dir: string): string[] => readdirSync(join(root, dir)).flatMap((n) => {
  const p = join(dir, n);
  return statSync(join(root, p)).isDirectory() ? files(p) : [relative(root, join(root, p)).replace(/\\/g, "/")];
});
const code = files("src").filter((f) => /\.(ts|tsx)$/.test(f) && !/\.test\.tsx?$/.test(f));

describe("design system: flat surfaces", () => {
  it("no 3D bottom edges (a hard shadow with no blur straight down)", () => {
    const hits = code.flatMap((f) => {
      const src = readFileSync(join(root, f), "utf8");
      return [...src.matchAll(/shadow-\[0_\d+px_0[_\]]/g)].map((m) => `${f}: ${m[0]}`);
    });
    expect(hits).toEqual([]);
  });

  it(".lift exists, so a round button or a badge has a shadow to use", () => {
    const css = readFileSync(join(root, "src/index.css"), "utf8");
    expect(css).toMatch(/\.lift \{ box-shadow:/);
  });
});
