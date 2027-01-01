import type { Glossary, GlossaryEntry, TextToken } from "./types";

type PhraseMatcher = {
  wordId: string;
  entry: GlossaryEntry;
  parts: string[];
};

function normalizePart(value: string): string {
  return value
    .normalize("NFC")
    .toLowerCase()
    .replace(/[.…]+$/g, "")
    .replace(/[?!.,;:¡¿„“”"']/g, "");
}

function buildMatchers(glossary: Glossary): PhraseMatcher[] {
  return Object.entries(glossary)
    .map(([wordId, entry]) => ({
      wordId,
      entry,
      parts: entry.de
        .trim()
        .split(/\s+/)
        .map(normalizePart)
        .filter(Boolean),
    }))
    .filter((item) => item.parts.length > 0)
    .sort((a, b) => b.parts.length - a.parts.length || b.entry.de.length - a.entry.de.length);
}

type RawPiece =
  | { kind: "word"; value: string }
  | { kind: "other"; value: string };

function splitRaw(text: string): RawPiece[] {
  const pieces: RawPiece[] = [];
  const pattern = /(\p{L}+(?:['’]\p{L}+)?|\d+(?:[.,]\d+)?)/gu;
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(text)) !== null) {
    if (match.index > last) {
      pieces.push({ kind: "other", value: text.slice(last, match.index) });
    }
    pieces.push({ kind: "word", value: match[0] });
    last = match.index + match[0].length;
  }
  if (last < text.length) {
    pieces.push({ kind: "other", value: text.slice(last) });
  }
  return pieces;
}

/**
 * Split German display text into tappable glossary tokens + plain text.
 * Longer phrases win (e.g. "Guten Tag"). Unknown words stay plain text.
 */
export function tokenizeGerman(text: string, glossary: Glossary | null | undefined): TextToken[] {
  if (!text) return [];
  if (!glossary || Object.keys(glossary).length === 0) {
    return [{ type: "text", value: text }];
  }

  const matchers = buildMatchers(glossary);
  const pieces = splitRaw(text);
  const tokens: TextToken[] = [];
  let i = 0;

  while (i < pieces.length) {
    const piece = pieces[i];
    if (piece.kind === "other") {
      tokens.push({ type: "text", value: piece.value });
      i += 1;
      continue;
    }

    let matched: PhraseMatcher | null = null;
    let matchedSpan = 0;

    for (const matcher of matchers) {
      const needed = matcher.parts.length;
      let wordCount = 0;
      let cursor = i;
      const surface: string[] = [];

      while (cursor < pieces.length && wordCount < needed) {
        const current = pieces[cursor];
        if (current.kind === "other") {
          if (current.value.trim() === "") {
            surface.push(current.value);
            cursor += 1;
            continue;
          }
          break;
        }
        if (normalizePart(current.value) !== matcher.parts[wordCount]) {
          break;
        }
        surface.push(current.value);
        wordCount += 1;
        cursor += 1;
      }

      if (wordCount === needed) {
        matched = matcher;
        matchedSpan = cursor - i;
        tokens.push({
          type: "word",
          value: surface.join(""),
          wordId: matcher.wordId,
          entry: matcher.entry,
        });
        break;
      }
    }

    if (matched) {
      i += matchedSpan;
      continue;
    }

    tokens.push({ type: "text", value: piece.value });
    i += 1;
  }

  return tokens;
}
