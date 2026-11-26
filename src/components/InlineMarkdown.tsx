import React from 'react';

function renderCodeSpans(text: string, keyPrefix: string): React.ReactNode {
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={`${keyPrefix}-c-${idx}`}
          className="px-1.5 py-0.5 rounded bg-brand-50 border border-brand-200/60 text-brand-900 font-mono text-[0.86em] font-medium"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={`${keyPrefix}-t-${idx}`}>{part}</React.Fragment>;
  });
}

export function renderInlineMarkdown(text: string): React.ReactNode {
  const tokens = text.split(/(\*\*[^*]+\*\*)/g);
  return tokens.map((tok, i) => {
    if (tok.startsWith('**') && tok.endsWith('**')) {
      return (
        <strong key={`b-${i}`} className="font-semibold text-slate-900">
          {renderCodeSpans(tok.slice(2, -2), `b-${i}`)}
        </strong>
      );
    }
    return <React.Fragment key={`p-${i}`}>{renderCodeSpans(tok, `p-${i}`)}</React.Fragment>;
  });
}
