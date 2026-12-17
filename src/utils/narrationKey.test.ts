import { describe, expect, it } from "vitest";
import { narrationKey } from "./narrationKey";

describe("narrationKey", () => {
  it("is stable, 8 hex chars, and changes with the text", () => {
    expect(narrationKey("")).toBe("811c9dc5");
    expect(narrationKey("Aldar Köse is a poor man.")).toMatch(/^[0-9a-f]{8}$/);
    expect(narrationKey("He has no coat.")).toBe(narrationKey("He has no coat."));
    expect(narrationKey("He has no coat.")).not.toBe(narrationKey("He has no coat!"));
  });
});
