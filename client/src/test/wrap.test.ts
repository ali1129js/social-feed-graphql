import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

// jsdom does no layout, so the real check is in headless Chrome (see docs/LEARN.md).
// This test guards the rules themselves so they are not dropped by accident.
const css = readFileSync(resolve(__dirname, "../index.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

function rule(selector: string): string {
  const blocks = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)];
  return blocks
    .filter((m) => (m[1] ?? "").split(",").map((s) => s.trim()).includes(selector))
    .map((m) => m[2])
    .join("\n");
}

describe("long words wrap inside cards", () => {
  let style: HTMLStyleElement;

  beforeEach(() => {
    style = document.createElement("style");
    style.textContent = css;
    document.head.append(style);
  });

  afterEach(() => {
    style.remove();
    document.body.innerHTML = "";
  });

  for (const selector of [".post-body", ".comment-item p", ".post-author"]) {
    it(`${selector} breaks long unbroken words`, () => {
      expect(rule(selector)).toMatch(/overflow-wrap:\s*anywhere/);
    });
  }

  it("keeps pre-wrap on post bodies so line breaks are kept", () => {
    expect(rule(".post-body")).toMatch(/white-space:\s*pre-wrap/);
  });

  it("lets post and comment cards shrink below their content width", () => {
    expect(rule(".post-card")).toMatch(/min-width:\s*0/);
    expect(rule(".comment-item")).toMatch(/min-width:\s*0/);
  });
});
