import React, { useState, useEffect } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneLight, oneDark } from 'react-syntax-highlighter/dist/cjs/styles/prism';
import { FaCopy, FaCheck } from 'react-icons/fa';

interface CodeBlockProps {
  children: React.ReactNode;
  className?: string;
  language?: string;
  showLineNumbers?: boolean;
}

const CodeBlock: React.FC<CodeBlockProps> = ({
  children,
  className = '',
  language = 'text',
  showLineNumbers = false
}) => {
  const [copied, setCopied] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  // Determine language from className if not provided
  const detectedLanguage = language || (className?.split('language-')[1]?.split(' ')[0] || 'text');

  // Get code content from children
  let codeString = '';
  if (typeof children === 'string') {
    codeString = children;
  } else if (React.isValidElement(children)) {
    codeString = children.props.children || '';
  }

  // Check current theme
  useEffect(() => {
    const checkTheme = () => {
      const currentTheme = document.documentElement.getAttribute('data-theme');
      setTheme(currentTheme === 'dark' ? 'dark' : 'light');
    };

    // Initial check
    checkTheme();

    // Listen for theme changes
    const observer = new MutationObserver(checkTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    return () => observer.disconnect();
  }, []);

  // Copy to clipboard function
  const copyToClipboard = () => {
    navigator.clipboard.writeText(codeString).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000); // Reset after 2 seconds
    });
  };

  // Get the appropriate syntax highlighting style based on theme
  const syntaxStyle = theme === 'dark' ? oneDark : oneLight;

  return (
    <div className="relative group">
      <div className="absolute top-2 right-2 flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={copyToClipboard}
          className="p-1.5 rounded-md bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
          aria-label="Copy code to clipboard"
        >
          {copied ? <FaCheck className="text-green-500" /> : <FaCopy />}
        </button>
      </div>

      <div className="rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700">
        <SyntaxHighlighter
          language={detectedLanguage}
          style={syntaxStyle}
          customStyle={{
            margin: 0,
            padding: '1rem',
            fontSize: '0.875rem',
            borderRadius: 0,
            background: 'transparent',
          }}
          showLineNumbers={showLineNumbers}
          lineNumberStyle={{ userSelect: 'none', color: '#9ca3af', paddingRight: '1rem' }}
        >
          {codeString}
        </SyntaxHighlighter>
      </div>

      {detectedLanguage && (
        <div className="text-xs px-3 py-1 bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 font-mono">
          {detectedLanguage}
        </div>
      )}
    </div>
  );
};

export default CodeBlock;