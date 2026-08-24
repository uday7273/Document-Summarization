import React from 'react';
import { History, FileText, Trash2, Calendar, BookOpen } from 'lucide-react';

export default function HistoryList({ history = [], onSelect, onClear }) {
  if (history.length === 0) return null;

  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
      <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-4">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-blue-50 text-blue-600 rounded-lg">
            <History className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-bold text-gray-800">Recent Summaries</h3>
        </div>

        <button
          onClick={onClear}
          className="text-xs text-gray-400 hover:text-red-600 flex items-center gap-1 p-1 hover:bg-red-50 rounded transition-colors duration-150"
          title="Clear history"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Clear All</span>
        </button>
      </div>

      <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
        {history.map((item, idx) => {
          const formattedDate = new Date(item.timestamp).toLocaleString(undefined, {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          });

          return (
            <div
              key={item.id || idx}
              onClick={() => onSelect(item)}
              className="flex items-start justify-between p-3 border border-gray-100 hover:border-primary-200 hover:bg-primary-50/20 rounded-xl cursor-pointer transition-all duration-150"
            >
              <div className="min-w-0 flex-1 mr-2">
                <p className="text-xs font-semibold text-gray-800 truncate" title={item.fileName}>
                  {item.fileName}
                </p>
                <div className="flex items-center gap-3 mt-1.5 text-[10px] text-gray-400">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {formattedDate}
                  </span>
                  <span className="flex items-center gap-1 uppercase">
                    <BookOpen className="w-3 h-3" />
                    {item.lengthOption}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
