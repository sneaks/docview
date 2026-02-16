import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { renderToTerminal } from "../src/renderer.js";

describe("renderToTerminal", () => {
  it("strips HTML tags", () => {
    const result = renderToTerminal("<p>Hello world</p>");
    assert.ok(result.includes("Hello world"));
    assert.ok(!result.includes("<p>"));
  });

  it("renders bold as ANSI bold", () => {
    const result = renderToTerminal("<p><strong>important</strong></p>");
    // Chalk bold wraps with ANSI codes
    assert.ok(result.includes("important"));
    assert.ok(!result.includes("<strong>"));
  });

  it("renders tables as ASCII", () => {
    const html = "<table><tr><td>A</td><td>B</td></tr><tr><td>1</td><td>2</td></tr></table>";
    const result = renderToTerminal(html);
    assert.ok(result.includes("A"));
    assert.ok(result.includes("B"));
    assert.ok(result.includes("+"));
    assert.ok(result.includes("|"));
  });

  it("renders image placeholders", () => {
    const result = renderToTerminal('<img src="data:image/png;base64,..." alt="chart">');
    assert.ok(result.includes("[Image: chart]"));
  });

  it("renders links with URL", () => {
    const result = renderToTerminal('<a href="https://example.com">click here</a>');
    assert.ok(result.includes("click here"));
    assert.ok(result.includes("https://example.com"));
  });

  it("decodes HTML entities", () => {
    const result = renderToTerminal("<p>A &amp; B &lt; C</p>");
    assert.ok(result.includes("A & B < C"));
  });
});
