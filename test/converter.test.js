import { describe, it } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { convertToHtml, extractRawText, convertToJson } from "../src/converter.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const sampleDocx = path.join(__dirname, "fixtures", "sample.docx");

describe("convertToHtml", () => {
  it("returns html string", async () => {
    const result = await convertToHtml(sampleDocx);
    assert.ok(typeof result.html === "string");
    assert.ok(result.html.length > 0);
  });

  it("contains expected heading", async () => {
    const { html } = await convertToHtml(sampleDocx);
    assert.ok(html.includes("<h1>Test Document</h1>"));
  });

  it("contains bold and italic", async () => {
    const { html } = await convertToHtml(sampleDocx);
    assert.ok(html.includes("<strong>bold text</strong>"));
    assert.ok(html.includes("<em>italic text</em>"));
  });

  it("contains a table", async () => {
    const { html } = await convertToHtml(sampleDocx);
    assert.ok(html.includes("<table>"));
    assert.ok(html.includes("Alpha"));
  });

  it("throws on missing file", async () => {
    await assert.rejects(
      () => convertToHtml("/nonexistent/file.docx"),
      { code: "ENOENT" }
    );
  });
});

describe("extractRawText", () => {
  it("returns plain text", async () => {
    const { text } = await extractRawText(sampleDocx);
    assert.ok(text.includes("Test Document"));
    assert.ok(text.includes("bold text"));
    assert.ok(!text.includes("<strong>"));
  });
});

describe("convertToJson", () => {
  it("returns structured object", async () => {
    const result = await convertToJson(sampleDocx);
    assert.equal(result.filename, "sample.docx");
    assert.ok(typeof result.html === "string");
    assert.ok(typeof result.text === "string");
    assert.ok(Array.isArray(result.messages));
  });
});
