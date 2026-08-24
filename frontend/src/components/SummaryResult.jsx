import React, { useState } from 'react';
import { Copy, Check, Download } from 'lucide-react';

export default function SummaryResult({ summary, fileName = 'summary' }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const handleDownload = () => {
    const element = document.createElement("a");
    const file = new Blob([summary], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    
    // Clean extension and append _summary.txt
    const baseName = fileName.substring(0, fileName.lastIndexOf('.')) || fileName;
    element.download = `${baseName}_summary.txt`;
    
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
      <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-4">
        <h3 className="text-lg font-bold text-gray-800">Summary</h3>
        
        <div className="flex gap-2">
          {/* Copy Button */}
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-gray-600 hover:text-primary-600 hover:bg-primary-50 rounded-lg border border-gray-200 hover:border-primary-100 transition-colors duration-150"
            title="Copy summary to clipboard"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-green-600" />
                <span className="text-green-600">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>

          {/* Download Button */}
          <button
            onClick={handleDownload}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-gray-600 hover:text-primary-600 hover:bg-primary-50 rounded-lg border border-gray-200 hover:border-primary-100 transition-colors duration-150"
            title="Download summary as TXT"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download</span>
          </button>
        </div>
      </div>

      <div className="text-gray-700 leading-relaxed text-sm whitespace-pre-wrap">
        {summary}
      </div>
    </div>
  );
}
