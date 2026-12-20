import { format, isValid, parseISO } from "date-fns";

export function countWords(markdown: string): number {
  const plain = markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`]*`/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_~\-]+/g, " ");
  const words = plain.trim().split(/\s+/).filter(Boolean);
  return words.length;
}

export function getReadingTimeMinutes(markdown: string): number {
  const words = countWords(markdown);
  return Math.max(1, Math.round(words / 200));
}

export function getMarkdownExcerpt(markdown: string, maxLength = 140): string {
  const plain = markdown
    .replace(/^#{1,6}\s+.*$/gm, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[*_`>#~-]/g, "")
    .replace(/\s+/g, " ")
    .trim();

  if (plain.length <= maxLength) return plain;
  return `${plain.slice(0, maxLength).trimEnd()}...`;
}

export function formatDisplayDate(isoDate: string): string {
  const parsed = parseISO(isoDate);
  if (!isValid(parsed)) return isoDate;
  return format(parsed, "MMM d, yyyy");
}
