import React from 'react';
import { Check, Copy } from 'lucide-react';
import { highlight } from '@/lib/highlight';
import '../code.css';

interface CodeBlockProps {
  code: string;
  language?: string;
  fileName?: string;
  className?: string;
}

const CodeBlock = ({ code, language = 'cpp', fileName, className = '' }: CodeBlockProps) => {
  const [copied, setCopied] = React.useState(false);

  const copy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`code-block ${className}`}>
      {fileName && <div className="code-block-title">{fileName}</div>}
      <pre tabIndex={0}>
        <code dangerouslySetInnerHTML={{ __html: highlight(code, language) }} />
      </pre>
      <button type="button" className="code-block-copy" onClick={copy} aria-label="Copy code">
        {copied ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />}
        <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
      </button>
    </div>
  );
};

export default CodeBlock;
