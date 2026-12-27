const EMOJI_AND_ICON_REGEX =
  /(?:[0-9#*]\uFE0F?\u20E3|[\u{1F1E6}-\u{1F1FF}]{2}|[\u{1F000}-\u{1FAFF}]|[\u{2600}-\u{27BF}]|[\u{2300}-\u{23FF}]|[\u{2B00}-\u{2BFF}]|\u200D|[\u{FE00}-\u{FE0F}])/gu;

/**
 * Strips decorative Unicode emojis and pictograph icons while preserving
 * Vietnamese diacritics, numbers, standard punctuation, and plain bullets.
 */
export function stripEmojisAndIcons(rawText) {
  if (rawText === null || rawText === undefined) return '';
  return String(rawText)
    .replace(EMOJI_AND_ICON_REGEX, '')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/^ +| +$/gm, '')
    .replace(/^•\s+/gm, '• ');
}

/**
 * Converts Markdown-formatted AI replies into clean, readable plain text
 * (removes **bold**, *italic*, headings, backticks, markdown links,
 * raw list markers, and decorative emoji icons).
 */
export function formatAssistantPlainText(rawText) {
  if (rawText === null || rawText === undefined) return '';
  let text = String(rawText).replace(/\r\n?/g, '\n');

  // Unwrap fenced code blocks while preserving inner content
  text = text.replace(/```[a-zA-Z0-9_-]*\n?([\s\S]*?)```/g, '$1');

  // Convert Markdown images & links to readable labels
  text = text.replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1');
  text = text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');

  // Strip headings, blockquotes, and horizontal rules line by line
  text = text
    .split('\n')
    .map((line) => {
      if (/^\s*([-*_])\1{2,}\s*$/.test(line)) return '';
      let cleaned = line.replace(/^\s*#{1,6}\s+/, '');
      cleaned = cleaned.replace(/^\s*>\s?/, '');
      cleaned = cleaned.replace(/^\s*[-*+]\s+/, '• ');
      return cleaned;
    })
    .join('\n');

  // Strip inline Markdown emphasis, strikethrough, and inline code
  text = text.replace(/\*\*\*([\s\S]+?)\*\*\*/g, '$1');
  text = text.replace(/___([\s\S]+?)___/g, '$1');
  text = text.replace(/\*\*([\s\S]+?)\*\*/g, '$1');
  text = text.replace(/__([\s\S]+?)__/g, '$1');
  text = text.replace(/~~([\s\S]+?)~~/g, '$1');
  text = text.replace(/`([^`]+)`/g, '$1');
  text = text.replace(/(^|[^\w*])\*([^\s*][^*\n]*?[^\s*]|[^\s*])\*(?=[^\w*]|$)/g, '$1$2');
  text = text.replace(/\*\*/g, '');

  // Strip decorative emojis / pictograph icons from AI prose
  text = stripEmojisAndIcons(text);

  // Clean up stray punctuation spacing left after stripping emojis
  text = text.replace(/\s+([,.;!?])/g, '$1');

  // Collapse excessive empty lines
  text = text.replace(/\n{3,}/g, '\n\n');

  return text.trim();
}
