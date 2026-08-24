import React from 'react';
import { Lightbulb } from 'lucide-react';

export default function KeyPoints({ keyPoints = [] }) {
  if (!keyPoints || keyPoints.length === 0) return null;

  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
      <div className="flex items-center gap-2 border-b border-gray-100 pb-4 mb-4">
        <div className="p-1.5 bg-amber-50 text-amber-600 rounded-lg">
          <Lightbulb className="w-5 h-5" />
        </div>
        <h3 className="text-lg font-bold text-gray-800">Key Takeaways</h3>
      </div>

      <ul className="space-y-3">
        {keyPoints.map((point, index) => (
          <li key={index} className="flex items-start gap-3">
            <span className="flex-shrink-0 w-2 h-2 rounded-full bg-primary-500 mt-2"></span>
            <span className="text-gray-700 text-sm leading-relaxed">{point}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
