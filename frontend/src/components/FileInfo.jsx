import React from 'react';
import { FileText, Image, Trash2 } from 'lucide-react';

export default function FileInfo({ file, onRemove }) {
  if (!file) return null;

  // Format bytes to human-readable size
  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const isPDF = file.name.split('.').pop().toLowerCase() === 'pdf';

  return (
    <div className="flex items-center justify-between p-4 bg-white border border-gray-100 rounded-xl shadow-sm">
      <div className="flex items-center gap-3 min-w-0">
        <div className={`p-2.5 rounded-lg flex-shrink-0 ${
          isPDF ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'
        }`}>
          {isPDF ? <FileText className="w-6 h-6" /> : <Image className="w-6 h-6" />}
        </div>
        
        <div className="min-w-0">
          <p className="text-sm font-semibold text-gray-800 truncate" title={file.name}>
            {file.name}
          </p>
          <div className="flex gap-2 text-xs text-gray-400 mt-0.5">
            <span>{isPDF ? 'PDF Document' : 'Image'}</span>
            <span>•</span>
            <span>{formatBytes(file.size)}</span>
          </div>
        </div>
      </div>

      <button
        onClick={onRemove}
        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-150"
        title="Remove file"
      >
        <Trash2 className="w-5 h-5" />
      </button>
    </div>
  );
}
