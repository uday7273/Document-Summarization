import React from 'react';
import { Sparkles } from 'lucide-react';

export default function SummaryOptions({ selectedLength, onLengthChange, onGenerate, disabled }) {
  const options = [
    { value: 'short', label: 'Short', desc: '100-150 words' },
    { value: 'medium', label: 'Medium', desc: '200-300 words' },
    { value: 'long', label: 'Long', desc: '350-500 words' }
  ];

  return (
    <div className="p-5 bg-white border border-gray-100 rounded-2xl shadow-sm">
      <h3 className="text-sm font-semibold text-gray-700 mb-3">Select Summary Length</h3>
      
      <div className="grid grid-cols-3 gap-3 mb-4">
        {options.map((opt) => (
          <button
            key={opt.value}
            type="button"
            disabled={disabled}
            onClick={() => onLengthChange(opt.value)}
            className={`flex flex-col items-center justify-center p-3 border rounded-xl transition-all duration-150 ${
              selectedLength === opt.value
                ? 'border-primary-500 bg-primary-50/50 ring-2 ring-primary-500/20'
                : 'border-gray-200 hover:border-gray-300 bg-white hover:bg-gray-50'
            } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
          >
            <span className={`font-semibold text-sm ${
              selectedLength === opt.value ? 'text-primary-700' : 'text-gray-700'
            }`}>
              {opt.label}
            </span>
            <span className="text-[10px] text-gray-400 mt-0.5">{opt.desc}</span>
          </button>
        ))}
      </div>

      <button
        onClick={onGenerate}
        disabled={disabled}
        className={`w-full flex items-center justify-center gap-2 py-3 px-4 bg-primary-600 hover:bg-primary-700 text-white font-semibold rounded-xl shadow-sm transition-all duration-150 ${
          disabled ? 'opacity-50 cursor-not-allowed bg-primary-400' : ''
        }`}
      >
        <Sparkles className="w-5 h-5" />
        <span>Generate AI Summary</span>
      </button>
    </div>
  );
}
