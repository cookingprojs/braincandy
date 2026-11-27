/**
 * Renders the emphasis marks used in plain-text books: _italic_ becomes italic. The marks
 * are formatting, not words; every word of the text is shown unchanged.
 */
const EMPHASIS = /_([^_\n]+)_/g;

export function InlineText({ text }: { text: string }) {
  const parts: React.ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(EMPHASIS)) {
    if (match.index > last) parts.push(text.slice(last, match.index));
    parts.push(<em key={match.index}>{match[1]}</em>);
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return <>{parts}</>;
}
