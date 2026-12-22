'use client';

// The snippet of one embeddable tool, read only, with a copy button.
import { useState } from 'react';

export default function EmbedSnippet({ id, code }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      document.getElementById(id)?.select();
    }
  };
  return (
    <div className="tk-embed-snippet">
      <textarea id={id} readOnly rows={4} value={code} aria-label="Embed code" onFocus={(e) => e.target.select()} />
      <button type="button" className="tk-embed-copy" onClick={copy}>{copied ? 'Copied' : 'Copy code'}</button>
    </div>
  );
}
