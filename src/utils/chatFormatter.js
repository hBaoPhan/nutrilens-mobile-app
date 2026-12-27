/**
 * Converts Markdown-formatted assistant replies into clean, readable plain text
 * (removes **bold**, *italic*, headings, backticks, markdown links, and raw list markers).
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

  // Collapse excessive empty lines
  text = text.replace(/\n{3,}/g, '\n\n');

  return text.trim();
}
