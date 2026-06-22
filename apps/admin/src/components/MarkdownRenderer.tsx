// Lightweight markdown-to-JSX renderer (no external deps)
// Supports: headings (with id anchors), bold, italic, inline code, code blocks, tables, lists, blockquotes, hr
import { toAnchor } from '../lib/mdAnchor';

export function MarkdownRenderer({ content }: { content: string }) {
  const lines = content.split('\n');
  const elements: React.ReactNode[] = [];
  let i = 0;

  const parseInline = (text: string): React.ReactNode => {
    const parts: React.ReactNode[] = [];
    let remaining = text;
    let key = 0;

    while (remaining.length > 0) {
      // Code block inline
      const codeMatch = remaining.match(/^(.*?)`([^`]+)`(.*)/s);
      // Bold + italic
      const boldItalicMatch = remaining.match(/^(.*?)\*\*\*([^*]+)\*\*\*(.*)/s);
      const boldMatch = remaining.match(/^(.*?)\*\*([^*]+)\*\*(.*)/s);
      const italicMatch = remaining.match(/^(.*?)(?<!\*)\*([^*]+)\*(?!\*)(.*)/s);

      if (boldItalicMatch && (!codeMatch || boldItalicMatch[1].length <= (codeMatch[1].length))) {
        if (boldItalicMatch[1]) parts.push(boldItalicMatch[1]);
        parts.push(<strong key={key++}><em>{boldItalicMatch[2]}</em></strong>);
        remaining = boldItalicMatch[3];
      } else if (boldMatch && (!codeMatch || boldMatch[1].length <= (codeMatch[1].length))) {
        if (boldMatch[1]) parts.push(boldMatch[1]);
        parts.push(<strong key={key++}>{boldMatch[2]}</strong>);
        remaining = boldMatch[3];
      } else if (italicMatch && (!codeMatch || italicMatch[1].length <= (codeMatch[1].length))) {
        if (italicMatch[1]) parts.push(italicMatch[1]);
        parts.push(<em key={key++}>{italicMatch[2]}</em>);
        remaining = italicMatch[3];
      } else if (codeMatch) {
        if (codeMatch[1]) parts.push(codeMatch[1]);
        parts.push(<code key={key++} className="bg-gray-100 text-red-600 px-1 py-0.5 rounded text-xs font-mono">{codeMatch[2]}</code>);
        remaining = codeMatch[3];
      } else {
        parts.push(remaining);
        break;
      }
    }
    return parts.length === 1 ? parts[0] : <>{parts}</>;
  };

  while (i < lines.length) {
    const line = lines[i];

    // Code fence
    if (line.startsWith('```')) {
      const lang = line.slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      elements.push(
        <pre key={i} className="bg-gray-900 text-gray-100 rounded-lg p-4 overflow-x-auto text-xs font-mono my-4 leading-relaxed">
          {lang && <div className="text-gray-500 text-xs mb-2">{lang}</div>}
          <code>{codeLines.join('\n')}</code>
        </pre>
      );
      i++;
      continue;
    }

    // Horizontal rule
    if (/^---+$/.test(line.trim()) || /^\*\*\*+$/.test(line.trim())) {
      elements.push(<hr key={i} className="border-gray-200 my-6" />);
      i++;
      continue;
    }

    // Headings
    const h1 = line.match(/^# (.+)/);
    const h2 = line.match(/^## (.+)/);
    const h3 = line.match(/^### (.+)/);
    const h4 = line.match(/^#### (.+)/);
    if (h1) { const id = toAnchor(h1[1]); elements.push(<h1 id={id} key={i} className="text-2xl font-bold text-gray-900 mt-6 mb-3 scroll-mt-4">{parseInline(h1[1])}</h1>); i++; continue; }
    if (h2) { const id = toAnchor(h2[1]); elements.push(<h2 id={id} key={i} className="text-xl font-bold text-gray-800 mt-6 mb-2 pb-1 border-b border-gray-200 scroll-mt-4">{parseInline(h2[1])}</h2>); i++; continue; }
    if (h3) { const id = toAnchor(h3[1]); elements.push(<h3 id={id} key={i} className="text-base font-semibold text-gray-800 mt-4 mb-2 scroll-mt-4">{parseInline(h3[1])}</h3>); i++; continue; }
    if (h4) { const id = toAnchor(h4[1]); elements.push(<h4 id={id} key={i} className="text-sm font-semibold text-gray-700 mt-3 mb-1 scroll-mt-4">{parseInline(h4[1])}</h4>); i++; continue; }

    // Blockquote
    if (line.startsWith('> ')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].startsWith('> ')) {
        quoteLines.push(lines[i].slice(2));
        i++;
      }
      elements.push(
        <blockquote key={i} className="border-l-4 border-blue-400 bg-blue-50 pl-4 py-2 my-3 text-sm text-blue-800 rounded-r">
          {quoteLines.map((l, qi) => <p key={qi}>{parseInline(l)}</p>)}
        </blockquote>
      );
      continue;
    }

    // Table
    if (line.includes('|') && lines[i + 1]?.match(/^\|[-| :]+\|/)) {
      const tableLines: string[] = [];
      while (i < lines.length && lines[i].includes('|')) {
        tableLines.push(lines[i]);
        i++;
      }
      const headerCells = tableLines[0].split('|').filter(Boolean).map(c => c.trim());
      const bodyRows = tableLines.slice(2).map(r => r.split('|').filter(Boolean).map(c => c.trim()));
      elements.push(
        <div key={i} className="overflow-x-auto my-4">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-gray-100">
                {headerCells.map((h, ci) => (
                  <th key={ci} className="border border-gray-200 px-3 py-2 text-left font-semibold text-gray-700 text-xs">{parseInline(h)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {bodyRows.map((row, ri) => (
                <tr key={ri} className={ri % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                  {row.map((cell, ci) => (
                    <td key={ci} className="border border-gray-200 px-3 py-2 text-gray-700 text-xs">{parseInline(cell)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Unordered list
    if (/^[-*] /.test(line) || /^  [-*] /.test(line)) {
      const items: { text: string; depth: number }[] = [];
      while (i < lines.length && (/^[-*] /.test(lines[i]) || /^  +[-*] /.test(lines[i]))) {
        const depth = lines[i].match(/^(\s+)/)?.[1].length ?? 0;
        items.push({ text: lines[i].replace(/^\s*[-*] /, ''), depth: Math.floor(depth / 2) });
        i++;
      }
      elements.push(
        <ul key={i} className="list-none my-2 space-y-1">
          {items.map((item, ii) => (
            <li key={ii} className="text-sm text-gray-700 flex gap-2" style={{ paddingLeft: `${item.depth * 16}px` }}>
              <span className="text-gray-400 mt-0.5">•</span>
              <span>{parseInline(item.text)}</span>
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list
    if (/^\d+\. /.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\. /.test(lines[i])) {
        items.push(lines[i].replace(/^\d+\. /, ''));
        i++;
      }
      elements.push(
        <ol key={i} className="list-none my-2 space-y-1 counter-reset-list">
          {items.map((item, ii) => (
            <li key={ii} className="text-sm text-gray-700 flex gap-2">
              <span className="text-gray-400 shrink-0 w-5 text-right">{ii + 1}.</span>
              <span>{parseInline(item)}</span>
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Checkbox list
    if (/^- \[[ x]\] /.test(line)) {
      const items: { checked: boolean; text: string }[] = [];
      while (i < lines.length && /^- \[[ x]\] /.test(lines[i])) {
        items.push({ checked: lines[i][3] === 'x', text: lines[i].slice(6) });
        i++;
      }
      elements.push(
        <ul key={i} className="my-2 space-y-1">
          {items.map((item, ii) => (
            <li key={ii} className="flex items-start gap-2 text-sm text-gray-700">
              <span className={`mt-0.5 text-base ${item.checked ? 'text-green-500' : 'text-gray-300'}`}>{item.checked ? '☑' : '☐'}</span>
              <span className={item.checked ? 'line-through text-gray-400' : ''}>{parseInline(item.text)}</span>
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Empty line
    if (line.trim() === '') {
      elements.push(<div key={i} className="h-2" />);
      i++;
      continue;
    }

    // Paragraph
    elements.push(
      <p key={i} className="text-sm text-gray-700 leading-relaxed">{parseInline(line)}</p>
    );
    i++;
  }

  return <div className="prose-custom">{elements}</div>;
}
