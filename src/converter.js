import mammoth from "mammoth";
import { readFile } from "node:fs/promises";
import path from "node:path";

export async function convertToHtml(filePath) {
  const buffer = await readFile(filePath);
  const result = await mammoth.convertToHtml({ buffer });
  return {
    html: result.value,
    messages: result.messages,
  };
}

export async function extractRawText(filePath) {
  const buffer = await readFile(filePath);
  const result = await mammoth.extractRawText({ buffer });
  return {
    text: result.value,
    messages: result.messages,
  };
}

export async function convertToJson(filePath) {
  const buffer = await readFile(filePath);
  const htmlResult = await mammoth.convertToHtml({ buffer });
  const textResult = await mammoth.extractRawText({ buffer });
  return {
    filename: path.basename(filePath),
    html: htmlResult.value,
    text: textResult.value,
    messages: htmlResult.messages,
  };
}
