export type MarkdownInlineNode =
  | { type: 'text'; value: string }
  | { type: 'strong'; children: MarkdownInlineNode[] }
  | { type: 'em'; children: MarkdownInlineNode[] }
  | { type: 'del'; children: MarkdownInlineNode[] }
  | { type: 'code'; value: string }
  | {
      type: 'link';
      href: string;
      external: boolean;
      children: MarkdownInlineNode[];
    }
  | { type: 'break' };

export type MarkdownBlockNode =
  | { type: 'paragraph'; children: MarkdownInlineNode[] }
  | { type: 'heading'; level: 1 | 2 | 3 | 4; children: MarkdownInlineNode[] }
  | { type: 'list'; ordered: boolean; items: MarkdownInlineNode[][] }
  | { type: 'blockquote'; children: MarkdownBlockNode[] }
  | { type: 'code'; language: string | null; value: string }
  | { type: 'hr' }
  | {
      type: 'table';
      headers: MarkdownInlineNode[][];
      rows: MarkdownInlineNode[][][];
    };

const SAFE_EXTERNAL_PROTOCOL_RE = /^(https?:|mailto:|tel:)/i;

export function sanitizeMarkdownHref(
  rawHref: string,
): { href: string; external: boolean } | null {
  const trimmed = rawHref.trim();
  if (!trimmed) return null;

  // Reject control chars or protocol-relative URLs
  if (/[\u0000-\u001F\u007F]/.test(trimmed) || trimmed.startsWith('//')) {
    return null;
  }

  if (trimmed.startsWith('/')) {
    return { href: trimmed, external: false };
  }

  if (SAFE_EXTERNAL_PROTOCOL_RE.test(trimmed)) {
    return { href: trimmed, external: true };
  }

  return null;
}

function findClosingDelimiter(
  text: string,
  delimiter: string,
  fromIndex: number,
): number {
  let idx = fromIndex;
  while (idx < text.length) {
    if (text[idx] === '\\') {
      idx += 2;
      continue;
    }
    if (text.startsWith(delimiter, idx)) {
      // Avoid matching opening whitespace before closing delimiter
      if (idx > fromIndex && text[idx - 1] !== ' ') {
        return idx;
      }
    }
    idx += 1;
  }
  return -1;
}

function isWordChar(ch: string | undefined): boolean {
  return ch !== undefined && /[A-Za-z0-9]/.test(ch);
}

export function parseInlineMarkdown(
  input: string,
  depth = 0,
): MarkdownInlineNode[] {
  if (!input) return [];
  if (depth > 6) return [{ type: 'text', value: input }];

  const nodes: MarkdownInlineNode[] = [];
  let buffer = '';

  const flushBuffer = () => {
    if (buffer) {
      nodes.push({ type: 'text', value: buffer });
      buffer = '';
    }
  };

  let i = 0;
  while (i < input.length) {
    const ch = input[i];

    // Hard/soft line break preserved inside paragraphs
    if (ch === '\n') {
      flushBuffer();
      nodes.push({ type: 'break' });
      i += 1;
      continue;
    }

    // Backslash escape for common markdown punctuation
    if (
      ch === '\\' &&
      i + 1 < input.length &&
      /[*_`~[\]()\\>-]/.test(input[i + 1])
    ) {
      buffer += input[i + 1];
      i += 2;
      continue;
    }

    // Inline code: `code`
    if (ch === '`') {
      const end = input.indexOf('`', i + 1);
      if (end > i + 1) {
        flushBuffer();
        nodes.push({ type: 'code', value: input.slice(i + 1, end) });
        i = end + 1;
        continue;
      }
    }

    // Link: [label](href)
    if (ch === '[') {
      const closeBracket = input.indexOf(']', i + 1);
      if (closeBracket > i + 1 && input[closeBracket + 1] === '(') {
        const closeParen = input.indexOf(')', closeBracket + 2);
        if (closeParen > closeBracket + 2) {
          const rawLabel = input.slice(i + 1, closeBracket);
          const rawHref = input.slice(closeBracket + 2, closeParen);
          const sanitized = sanitizeMarkdownHref(rawHref);
          if (sanitized) {
            flushBuffer();
            nodes.push({
              type: 'link',
              href: sanitized.href,
              external: sanitized.external,
              children: parseInlineMarkdown(rawLabel, depth + 1),
            });
            i = closeParen + 1;
            continue;
          }
        }
      }
    }

    // Bold + Italic: ***text*** or ___text___
    if (input.startsWith('***', i) || input.startsWith('___', i)) {
      const delim = input.slice(i, i + 3);
      if (input[i + 3] && input[i + 3] !== ' ') {
        const end = findClosingDelimiter(input, delim, i + 3);
        if (end !== -1) {
          flushBuffer();
          nodes.push({
            type: 'strong',
            children: [
              {
                type: 'em',
                children: parseInlineMarkdown(
                  input.slice(i + 3, end),
                  depth + 1,
                ),
              },
            ],
          });
          i = end + 3;
          continue;
        }
      }
    }

    // Bold: **text** or __text__
    if (input.startsWith('**', i) || input.startsWith('__', i)) {
      const delim = input.slice(i, i + 2);
      const canOpen =
        delim === '**' || (!isWordChar(input[i - 1]) && input[i + 2] !== ' ');
      if (canOpen && input[i + 2] && input[i + 2] !== ' ') {
        const end = findClosingDelimiter(input, delim, i + 2);
        if (end !== -1 && (delim === '**' || !isWordChar(input[end + 2]))) {
          flushBuffer();
          nodes.push({
            type: 'strong',
            children: parseInlineMarkdown(input.slice(i + 2, end), depth + 1),
          });
          i = end + 2;
          continue;
        }
      }
    }

    // Strikethrough: ~~text~~
    if (input.startsWith('~~', i) && input[i + 2] && input[i + 2] !== ' ') {
      const end = findClosingDelimiter(input, '~~', i + 2);
      if (end !== -1) {
        flushBuffer();
        nodes.push({
          type: 'del',
          children: parseInlineMarkdown(input.slice(i + 2, end), depth + 1),
        });
        i = end + 2;
        continue;
      }
    }

    // Italic: *text* or _text_
    if (ch === '*' || ch === '_') {
      const canOpen =
        ch === '*'
          ? input[i + 1] !== undefined &&
            input[i + 1] !== ' ' &&
            input[i + 1] !== '*'
          : !isWordChar(input[i - 1]) &&
            input[i + 1] !== undefined &&
            input[i + 1] !== ' ' &&
            input[i + 1] !== '_';
      if (canOpen) {
        const end = findClosingDelimiter(input, ch, i + 1);
        if (end !== -1 && (ch === '*' || !isWordChar(input[end + 1]))) {
          flushBuffer();
          nodes.push({
            type: 'em',
            children: parseInlineMarkdown(input.slice(i + 1, end), depth + 1),
          });
          i = end + 1;
          continue;
        }
      }
    }

    buffer += ch;
    i += 1;
  }

  flushBuffer();
  return nodes;
}

const HEADING_RE = /^(#{1,4})\s+(.+?)\s*#*$/;
const HR_RE = /^\s*(?:[-*_]\s*){3,}$/;
const UL_ITEM_RE = /^\s*[-*+]\s+(.+)$/;
const OL_ITEM_RE = /^\s*\d+[.)]\s+(.+)$/;
const BLOCKQUOTE_RE = /^\s*>\s?(.*)$/;
const FENCE_RE = /^\s*```([A-Za-z0-9_-]+)?\s*$/;
const TABLE_SEPARATOR_RE =
  /^\s*\|?\s*:?-{3,}:?\s*(?:\|\s*:?-{3,}:?\s*)+\|?\s*$/;

function splitTableRow(line: string): string[] {
  let trimmed = line.trim();
  if (trimmed.startsWith('|')) trimmed = trimmed.slice(1);
  if (trimmed.endsWith('|')) trimmed = trimmed.slice(0, -1);
  return trimmed.split('|').map((cell) => cell.trim());
}

function isBlockStart(lines: string[], index: number): boolean {
  const line = lines[index];
  if (!line.trim()) return true;
  if (FENCE_RE.test(line)) return true;
  if (HEADING_RE.test(line)) return true;
  if (HR_RE.test(line)) return true;
  if (UL_ITEM_RE.test(line)) return true;
  if (OL_ITEM_RE.test(line)) return true;
  if (BLOCKQUOTE_RE.test(line)) return true;
  if (
    line.includes('|') &&
    index + 1 < lines.length &&
    TABLE_SEPARATOR_RE.test(lines[index + 1])
  ) {
    return true;
  }
  return false;
}

export function parseChatMarkdown(input: string): MarkdownBlockNode[] {
  const normalized = input.replace(/\r\n?/g, '\n').trim();
  if (!normalized) return [];

  const lines = normalized.split('\n');
  const blocks: MarkdownBlockNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Skip blank lines
    if (!line.trim()) {
      i += 1;
      continue;
    }

    // Fenced code block
    const fenceMatch = FENCE_RE.exec(line);
    if (fenceMatch) {
      const language = fenceMatch[1] ?? null;
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !/^\s*```\s*$/.test(lines[i])) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1;
      blocks.push({
        type: 'code',
        language,
        value: codeLines.join('\n'),
      });
      continue;
    }

    // Heading
    const headingMatch = HEADING_RE.exec(line);
    if (headingMatch) {
      const level = headingMatch[1].length as 1 | 2 | 3 | 4;
      blocks.push({
        type: 'heading',
        level,
        children: parseInlineMarkdown(headingMatch[2]),
      });
      i += 1;
      continue;
    }

    // Horizontal rule
    if (HR_RE.test(line)) {
      blocks.push({ type: 'hr' });
      i += 1;
      continue;
    }

    // Table
    if (
      line.includes('|') &&
      i + 1 < lines.length &&
      TABLE_SEPARATOR_RE.test(lines[i + 1])
    ) {
      const headers = splitTableRow(line).map((cell) =>
        parseInlineMarkdown(cell),
      );
      i += 2;
      const rows: MarkdownInlineNode[][][] = [];
      while (i < lines.length && lines[i].trim() && lines[i].includes('|')) {
        const cells = splitTableRow(lines[i]).map((cell) =>
          parseInlineMarkdown(cell),
        );
        rows.push(cells);
        i += 1;
      }
      blocks.push({ type: 'table', headers, rows });
      continue;
    }

    // Blockquote
    if (BLOCKQUOTE_RE.test(line)) {
      const quoteLines: string[] = [];
      while (i < lines.length) {
        const match = BLOCKQUOTE_RE.exec(lines[i]);
        if (!match) break;
        quoteLines.push(match[1]);
        i += 1;
      }
      blocks.push({
        type: 'blockquote',
        children: parseChatMarkdown(quoteLines.join('\n')),
      });
      continue;
    }

    // Unordered list
    if (UL_ITEM_RE.test(line)) {
      const items: MarkdownInlineNode[][] = [];
      while (i < lines.length) {
        const match = UL_ITEM_RE.exec(lines[i]);
        if (!match) break;
        items.push(parseInlineMarkdown(match[1]));
        i += 1;
      }
      blocks.push({ type: 'list', ordered: false, items });
      continue;
    }

    // Ordered list
    if (OL_ITEM_RE.test(line)) {
      const items: MarkdownInlineNode[][] = [];
      while (i < lines.length) {
        const match = OL_ITEM_RE.exec(lines[i]);
        if (!match) break;
        items.push(parseInlineMarkdown(match[1]));
        i += 1;
      }
      blocks.push({ type: 'list', ordered: true, items });
      continue;
    }

    // Paragraph (collect consecutive non-block lines)
    const paragraphLines: string[] = [line];
    i += 1;
    while (i < lines.length && !isBlockStart(lines, i)) {
      paragraphLines.push(lines[i]);
      i += 1;
    }
    blocks.push({
      type: 'paragraph',
      children: parseInlineMarkdown(paragraphLines.join('\n')),
    });
  }

  return blocks;
}
