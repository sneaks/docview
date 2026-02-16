#!/usr/bin/env node

import { program } from "commander";
import { readFile, writeFile, mkdtemp, access } from "node:fs/promises";
import { constants } from "node:fs";
import path from "node:path";
import { tmpdir } from "node:os";
import chalk from "chalk";
import { convertToHtml, extractRawText, convertToJson } from "../src/converter.js";
import { renderToTerminal } from "../src/renderer.js";
import { wrapHtml } from "../src/template.js";

program
  .name("docview")
  .description("A lightweight .docx viewer — render Word documents without Microsoft Office")
  .version("0.1.0")
  .argument("<file>", "Path to .docx file")
  .option("--html", "Output raw HTML to stdout")
  .option("--open", "Render HTML and open in default browser")
  .option("--output <path>", "Save rendered HTML to a file")
  .option("--json", "Output document structure as JSON")
  .action(async (file, options) => {
    try {
      const filePath = path.resolve(file);

      await validateFile(filePath);

      if (options.json) {
        const result = await convertToJson(filePath);
        process.stdout.write(JSON.stringify(result, null, 2) + "\n");
        return;
      }

      if (options.html) {
        const { html } = await convertToHtml(filePath);
        process.stdout.write(html + "\n");
        return;
      }

      if (options.open || options.output) {
        const { html } = await convertToHtml(filePath);
        const title = path.basename(filePath, ".docx");
        const fullHtml = wrapHtml(html, title);

        if (options.output) {
          const outputPath = path.resolve(options.output);
          await writeFile(outputPath, fullHtml, "utf-8");
          console.log(chalk.green(`✓ Saved to ${outputPath}`));
          return;
        }

        // --open: write to temp file and open
        const tmpDir = await mkdtemp(path.join(tmpdir(), "docview-"));
        const tmpFile = path.join(tmpDir, `${title}.html`);
        await writeFile(tmpFile, fullHtml, "utf-8");

        const open = (await import("open")).default;
        await open(tmpFile);
        console.log(chalk.green(`✓ Opened in browser`));
        return;
      }

      // Default: terminal rendering
      const { html, messages } = await convertToHtml(filePath);
      const rendered = renderToTerminal(html);

      console.log();
      console.log(
        chalk.dim(`── ${path.basename(filePath)} ──`)
      );
      console.log();
      console.log(rendered);
      console.log();

      if (messages.length > 0) {
        console.log(chalk.dim("─ Conversion notes ─"));
        for (const msg of messages) {
          console.log(chalk.yellow(`  ⚠ ${msg.message}`));
        }
      }
    } catch (err) {
      handleError(err);
    }
  });

program.parse();

async function validateFile(filePath) {
  // Check file exists and is readable
  try {
    await access(filePath, constants.R_OK);
  } catch {
    throw new DocViewError(
      `Cannot read file: ${filePath}\nCheck that the file exists and you have permission to read it.`
    );
  }

  // Check extension
  if (!filePath.toLowerCase().endsWith(".docx")) {
    throw new DocViewError(
      `Not a .docx file: ${path.basename(filePath)}\nDocView only supports .docx files.`
    );
  }
}

class DocViewError extends Error {
  constructor(message) {
    super(message);
    this.name = "DocViewError";
  }
}

function handleError(err) {
  if (err instanceof DocViewError) {
    console.error(chalk.red(`Error: ${err.message}`));
    process.exit(1);
  }

  // Mammoth or other unexpected errors
  if (err.message?.includes("Could not find")) {
    console.error(
      chalk.red(`Error: File appears to be corrupt or not a valid .docx file.`)
    );
    process.exit(1);
  }

  console.error(chalk.red(`Unexpected error: ${err.message}`));
  process.exit(1);
}
