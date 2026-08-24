import React, { useState } from 'react';
import { ChevronDown, ChevronUp, FileText } from 'lucide-react';

export default function ExtractedText({ text }) {
  const [isOpen, setIsOpen] = useState(false);

  if (!text) return null;

  return (
    <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-5 hover:bg-gray-50/50 transition-colors duration-150 text-left"
      >
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-gray-50 text-gray-500 rounded-lg">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <span className="font-bold text-gray-800">Extracted Document Text</span>
            <span className="text-xs text-gray-400 block mt-0.5">
              {text.length.toLocaleString()} characters
            </span>
          </div>
        </div>

        {isOpen ? (
          <ChevronUp className="w-5 h-5 text-gray-400" />
        ) : (
          <ChevronDown className="w-5 h-5 text-gray-400" />
        )}
      </button>

      {isOpen && (
        <div className="border-t border-gray-100 bg-gray-50/50 p-5">
          <div className="max-h-[350px] overflow-y-auto bg-white border border-gray-200 rounded-xl p-4 text-xs font-mono text-gray-600 leading-relaxed whitespace-pre-wrap shadow-inner">
            {text}
          </div>
        </div>
      )}
    </div>
  );
}
