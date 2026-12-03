import { Fragment, type ReactNode } from 'react';

// A tiny, safe renderer for class notes: ## headings, paragraphs, - and 1. lists, > tips, ``` code blocks, `code` and **bold**.
// It builds React elements (never raw HTML), so notes cannot inject scripts.
function inline(text: string): ReactNode[] {
  return text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).map((part, i) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) return <code key={i} className="rounded bg-navy-50 px-1.5 py-0.5 text-[0.9em] text-navy-800">{part.slice(1, -1)}</code>;
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) return <strong key={i} className="font-semibold text-navy-900">{part.slice(2, -2)}</strong>;
    return <Fragment key={i}>{part}</Fragment>;
  });
}

export default function Markdown({ text }: { text: string }) {
  const lines = text.trim().split('\n');
  const out: ReactNode[] = [];
  const special = (l: string) => /^(## |- |\d+\. |> |```)/.test(l);
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }

    if (line.startsWith('```')) {
      const code: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith('```')) code.push(lines[i++]);
      i++;
      out.push(<pre key={out.length} className="overflow-x-auto rounded-xl bg-navy-950 p-4 text-sm leading-relaxed text-cream-100"><code>{code.join('\n')}</code></pre>);
    } else if (line.startsWith('## ')) {
      out.push(<h3 key={out.length} className="pt-2 text-lg font-bold text-navy-900">{inline(line.slice(3))}</h3>);
      i++;
    } else if (/^- /.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^- /.test(lines[i])) items.push(lines[i++].slice(2));
      out.push(<ul key={out.length} className="list-disc space-y-1.5 pl-5">{items.map((t, k) => <li key={k}>{inline(t)}</li>)}</ul>);
    } else if (/^\d+\. /.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\. /.test(lines[i])) items.push(lines[i++].replace(/^\d+\. /, ''));
      out.push(<ol key={out.length} className="list-decimal space-y-1.5 pl-5">{items.map((t, k) => <li key={k}>{inline(t)}</li>)}</ol>);
    } else if (line.startsWith('> ')) {
      out.push(<p key={out.length} className="rounded-xl border-l-4 border-brand-400 bg-brand-50 p-4 text-navy-800">{inline(line.slice(2))}</p>);
      i++;
    } else {
      const para: string[] = [];
      while (i < lines.length && lines[i].trim() && !special(lines[i])) para.push(lines[i++]);
      out.push(<p key={out.length}>{inline(para.join(' '))}</p>);
    }
  }
  return <div className="space-y-4 text-[15px] leading-relaxed text-navy-700">{out}</div>;
}
