import chalk from "chalk";

export function renderToTerminal(html) {
  let text = html;

  // Headings
  text = text.replace(/<h1[^>]*>(.*?)<\/h1>/gi, (_, content) =>
    chalk.bold.underline.cyan(`\n${"=".repeat(60)}\n${stripTags(content)}\n${"=".repeat(60)}\n`)
  );
  text = text.replace(/<h2[^>]*>(.*?)<\/h2>/gi, (_, content) =>
    chalk.bold.cyan(`\n${stripTags(content)}\n${"-".repeat(40)}\n`)
  );
  text = text.replace(/<h3[^>]*>(.*?)<\/h3>/gi, (_, content) =>
    chalk.bold.yellow(`\n${stripTags(content)}\n`)
  );
  text = text.replace(/<h[4-6][^>]*>(.*?)<\/h[4-6]>/gi, (_, content) =>
    chalk.bold(`\n${stripTags(content)}\n`)
  );

  // Bold and italic
  text = text.replace(/<strong[^>]*>(.*?)<\/strong>/gi, (_, content) =>
    chalk.bold(content)
  );
  text = text.replace(/<em[^>]*>(.*?)<\/em>/gi, (_, content) =>
    chalk.italic(content)
  );

  // Links
  text = text.replace(/<a[^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/gi, (_, href, content) =>
    `${stripTags(content)} ${chalk.dim(`(${href})`)}`
  );

  // Images
  text = text.replace(/<img[^>]*alt="([^"]*)"[^>]*>/gi, (_, alt) =>
    chalk.dim(`[Image: ${alt || "embedded"}]`)
  );
  text = text.replace(/<img[^>]*>/gi, chalk.dim("[Image: embedded]"));

  // Lists
  text = text.replace(/<ul[^>]*>/gi, "\n");
  text = text.replace(/<\/ul>/gi, "");
  text = text.replace(/<ol[^>]*>/gi, "\n");
  text = text.replace(/<\/ol>/gi, "");
  text = text.replace(/<li[^>]*>(.*?)<\/li>/gi, (_, content) =>
    `  ${chalk.green("•")} ${stripTags(content)}\n`
  );

  // Tables
  text = renderTables(text);

  // Paragraphs and line breaks
  text = text.replace(/<p[^>]*>(.*?)<\/p>/gi, (_, content) => `${content}\n\n`);
  text = text.replace(/<br\s*\/?>/gi, "\n");

  // Horizontal rules / page breaks
  text = text.replace(/<hr[^>]*>/gi, `\n${chalk.dim("─".repeat(60))}\n`);

  // Strip remaining tags
  text = stripTags(text);

  // Clean up excessive whitespace
  text = text.replace(/\n{3,}/g, "\n\n");
  text = text.trim();

  return text;
}

function renderTables(html) {
  const tableRegex = /<table[^>]*>([\s\S]*?)<\/table>/gi;

  return html.replace(tableRegex, (_, tableContent) => {
    const rows = [];
    const rowRegex = /<tr[^>]*>([\s\S]*?)<\/tr>/gi;
    let rowMatch;

    while ((rowMatch = rowRegex.exec(tableContent)) !== null) {
      const cells = [];
      const cellRegex = /<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/gi;
      let cellMatch;

      while ((cellMatch = cellRegex.exec(rowMatch[1])) !== null) {
        cells.push(stripTags(cellMatch[1]).trim());
      }
      rows.push(cells);
    }

    if (rows.length === 0) return "";

    // Calculate column widths
    const colCount = Math.max(...rows.map((r) => r.length));
    const colWidths = Array(colCount).fill(0);
    for (const row of rows) {
      for (let i = 0; i < row.length; i++) {
        colWidths[i] = Math.max(colWidths[i], row[i].length);
      }
    }

    // Cap column widths
    const maxColWidth = 30;
    const cappedWidths = colWidths.map((w) => Math.min(w, maxColWidth));

    const separator = chalk.dim(
      "+" + cappedWidths.map((w) => "-".repeat(w + 2)).join("+") + "+"
    );

    let result = "\n" + separator + "\n";

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const cells = cappedWidths.map((w, j) => {
        const cell = (row[j] || "").slice(0, maxColWidth);
        return ` ${cell.padEnd(w)} `;
      });

      const rowStr = chalk.dim("|") + cells.join(chalk.dim("|")) + chalk.dim("|");
      result += rowStr + "\n";

      if (i === 0) {
        result +=
          chalk.dim(
            "+" + cappedWidths.map((w) => "=".repeat(w + 2)).join("+") + "+"
          ) + "\n";
      } else {
        result += separator + "\n";
      }
    }

    return result;
  });
}

function stripTags(html) {
  return html.replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, " ");
}
