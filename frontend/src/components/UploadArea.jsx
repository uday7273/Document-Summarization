import React, { useState, useRef } from 'react';
import { Upload, FileWarning } from 'lucide-react';


const MAX_SIZE_LIMIT = 10 * 1024 * 1024; // 10MB in bytes
const ALLOWED_EXTENSIONS = ['pdf', 'png', 'jpg', 'jpeg'];

export default function UploadArea({ onFileSelect }) {
  const [isDragActive, setIsDragActive] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  const validateAndProcessFile = (file) => {
    setError(null);
    if (!file) return;

    // Check size
    if (file.size > MAX_SIZE_LIMIT) {
      setError('File is too large. Please upload a file smaller than 10 MB.');
      return;
    }

    // Check extension
    const ext = file.name.split('.').pop().toLowerCase();
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      setError('Unsupported file type. Please upload a PDF, PNG, JPG, or JPEG file.');
      return;
    }

    // Pass up
    onFileSelect(file);
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragActive(true);
    } else if (e.type === 'dragleave') {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndProcessFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      validateAndProcessFile(e.target.files[0]);
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current.click();
  };

  return (
    <div className="w-full">
      <div
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={triggerFileSelect}
        className={`flex flex-col items-center justify-center w-full min-h-[220px] p-6 border-2 border-dashed rounded-2xl cursor-pointer transition-all duration-200 ${
          isDragActive
            ? 'border-primary-500 bg-primary-50/50 shadow-inner'
            : 'border-gray-300 bg-white hover:border-primary-400 hover:bg-gray-50/50'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept=".pdf,.png,.jpg,.jpeg"
          onChange={handleChange}
        />
        
        <div className="p-4 bg-primary-50 text-primary-600 rounded-full mb-4">
          <Upload className="w-8 h-8" />
        </div>

        <p className="text-gray-700 font-semibold text-center mb-1">
          Drag & drop your document here
        </p>
        <p className="text-primary-600 font-medium text-sm text-center mb-4">
          or choose a file
        </p>
        
        <p className="text-xs text-gray-400 text-center">
          Supported formats: PDF, PNG, JPG, JPEG (Max size: 10 MB)
        </p>
      </div>

      {error && (
        <div className="mt-4 flex items-start gap-2 p-4 bg-red-50 text-red-700 border border-red-100 rounded-xl text-sm">
          <FileWarning className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Validation Error</p>
            <p>{error}</p>
          </div>
        </div>
      )}
    </div>
  );
}
