// Convert markdown heading text → HTML anchor id (GitHub-style)
export function toAnchor(heading: string): string {
  return heading
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')   // remove special chars except word chars, spaces, hyphens
    .trim()
    .replace(/\s+/g, '-');
}

// Find the nearest heading ABOVE a given line index in a markdown file
export function findNearestHeading(lines: string[], fromLine: number): string | null {
  for (let i = fromLine; i >= 0; i--) {
    const m = lines[i].match(/^#{1,4} (.+)/);
    if (m) return m[1].trim();
  }
  return null;
}
