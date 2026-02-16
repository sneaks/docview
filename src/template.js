export function wrapHtml(bodyHtml, title = "DocView") {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }

    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      line-height: 1.6;
      color: #1a1a1a;
      background: #f5f5f5;
    }

    .container {
      max-width: 816px; /* ~8.5in at 96dpi */
      margin: 2rem auto;
      background: #fff;
      padding: 3rem 4rem;
      box-shadow: 0 1px 3px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.08);
      border-radius: 4px;
    }

    h1, h2, h3, h4, h5, h6 {
      margin-top: 1.5em;
      margin-bottom: 0.5em;
      line-height: 1.3;
      color: #111;
    }
    h1 { font-size: 2em; border-bottom: 2px solid #eee; padding-bottom: 0.3em; }
    h2 { font-size: 1.5em; border-bottom: 1px solid #eee; padding-bottom: 0.2em; }
    h3 { font-size: 1.25em; }

    p { margin-bottom: 1em; }

    table {
      border-collapse: collapse;
      width: 100%;
      margin: 1em 0;
    }
    th, td {
      border: 1px solid #ddd;
      padding: 8px 12px;
      text-align: left;
    }
    th { background: #f8f8f8; font-weight: 600; }
    tr:nth-child(even) { background: #fafafa; }

    img { max-width: 100%; height: auto; margin: 1em 0; }

    a { color: #0066cc; text-decoration: none; }
    a:hover { text-decoration: underline; }

    ul, ol { margin: 0.5em 0 1em 2em; }
    li { margin-bottom: 0.3em; }

    blockquote {
      border-left: 4px solid #ddd;
      padding: 0.5em 1em;
      margin: 1em 0;
      color: #555;
      background: #f9f9f9;
    }

    pre, code {
      font-family: "SF Mono", Menlo, Consolas, monospace;
      font-size: 0.9em;
    }
    pre {
      background: #f4f4f4;
      padding: 1em;
      border-radius: 4px;
      overflow-x: auto;
      margin: 1em 0;
    }

    hr {
      border: none;
      border-top: 1px solid #ddd;
      margin: 2em 0;
    }

    .docview-header {
      text-align: center;
      padding: 1rem;
      color: #888;
      font-size: 0.85em;
    }
  </style>
</head>
<body>
  <div class="container">
    ${bodyHtml}
  </div>
  <div class="docview-header">
    Rendered by DocView
  </div>
</body>
</html>`;
}

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
