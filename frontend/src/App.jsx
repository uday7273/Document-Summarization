import React, { useState, useEffect } from 'react';
import { Sparkles, RefreshCw, AlertTriangle, HelpCircle } from 'lucide-react';
import UploadArea from './components/UploadArea';
import FileInfo from './components/FileInfo';
import SummaryOptions from './components/SummaryOptions';
import SummaryResult from './components/SummaryResult';
import KeyPoints from './components/KeyPoints';
import ExtractedText from './components/ExtractedText';
import LoadingState from './components/LoadingState';
import HistoryList from './components/HistoryList';
import { extractDocument, generateAISummary, checkHealth } from './services/api';

export default function App() {
  // Document state
  const [file, setFile] = useState(null);
  const [metadata, setMetadata] = useState(null);
  const [extractedText, setExtractedText] = useState('');
  const [scannedWarning, setScannedWarning] = useState(false);

  // Output summary state
  const [summary, setSummary] = useState('');
  const [keyPoints, setKeyPoints] = useState([]);
  const [summaryLength, setSummaryLength] = useState('medium');

  // Loading & error states
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [error, setError] = useState(null);
  const [apiOnline, setApiOnline] = useState(true);

  // History state
  const [history, setHistory] = useState([]);

  // Verify backend health on mount
  useEffect(() => {
    async function verifyBackend() {
      try {
        await checkHealth();
        setApiOnline(true);
      } catch (err) {
        setApiOnline(false);
        setError('Could not connect to the backend server. Please verify the backend is running.');
      }
    }
    verifyBackend();

    // Load history
    const storedHistory = localStorage.getItem('document_summary_history');
    if (storedHistory) {
      try {
        setHistory(JSON.parse(storedHistory));
      } catch (e) {
        console.error('Error parsing summary history', e);
      }
    }
  }, []);

  const handleFileSelect = async (selectedFile) => {
    setFile(selectedFile);
    setError(null);
    setScannedWarning(false);
    setSummary('');
    setKeyPoints([]);
    setExtractedText('');

    setLoading(true);
    setLoadingMessage('Extracting text from document...');

    try {
      const data = await extractDocument(selectedFile);
      setExtractedText(data.text);
      setMetadata({
        name: data.file_name,
        type: data.file_type,
        size: data.file_size,
        pageCount: data.page_count,
        textLength: data.text?.length || 0
      });

      if (data.scanned) {
        setScannedWarning(true);
      }
    } catch (err) {
      console.error(err);
      setError(err.message || 'Text extraction failed. Please try again.');
      setFile(null); // reset file state on failure
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateSummary = async () => {
    if (!extractedText) return;

    setLoading(true);
    setLoadingMessage('AI is analyzing content and generating summary...');
    setError(null);

    try {
      const data = await generateAISummary(extractedText, summaryLength);
      setSummary(data.summary);
      setKeyPoints(data.key_points);

      // Save to localStorage history
      const newHistoryItem = {
        id: Date.now().toString(),
        fileName: file ? file.name : metadata.name,
        timestamp: new Date().toISOString(),
        lengthOption: summaryLength,
        summary: data.summary,
        keyPoints: data.key_points,
        extractedText: extractedText,
        metadata: metadata || { name: file ? file.name : 'Unknown File' }
      };

      const updatedHistory = [newHistoryItem, ...history].slice(0, 15); // limit to 15 items
      setHistory(updatedHistory);
      localStorage.setItem('document_summary_history', JSON.stringify(updatedHistory));
    } catch (err) {
      console.error(err);
      setError(err.message || 'Summary generation failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFile = () => {
    setFile(null);
    setMetadata(null);
    setExtractedText('');
    setScannedWarning(false);
    setSummary('');
    setKeyPoints([]);
    setError(null);
  };

  const handleSelectHistoryItem = (item) => {
    setFile({ name: item.fileName, size: item.metadata?.size || 0 });
    setMetadata(item.metadata);
    setExtractedText(item.extractedText);
    setSummary(item.summary);
    setKeyPoints(item.keyPoints);
    setSummaryLength(item.lengthOption);
    setScannedWarning(false);
    setError(null);
  };

  const handleClearHistory = () => {
    setHistory([]);
    localStorage.removeItem('document_summary_history');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      {/* Top Navigation */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-primary-600 text-white rounded-xl shadow-md">
              <Sparkles className="w-5 h-5" />
            </div>
            <span className="font-bold text-xl text-gray-800 tracking-tight">Document Summary Assistant</span>
          </div>

          <div className="flex items-center gap-2">
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
              apiOnline ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
            }`}>
              <span className={`w-1.5 h-1.5 rounded-full ${apiOnline ? 'bg-green-500' : 'bg-red-500'}`}></span>
              {apiOnline ? 'Server Online' : 'Server Offline'}
            </span>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight md:text-4xl">
            AI-Powered Document Summarization
          </h1>
          <p className="mt-3 text-lg text-gray-500 max-w-2xl mx-auto">
            Upload a document and get a clear, concise AI-generated summary and key takeaways in seconds.
          </p>
        </div>

        {/* Layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Upload and File Settings */}
          <div className="lg:col-span-1 space-y-6">
            {!file ? (
              <UploadArea onFileSelect={handleFileSelect} />
            ) : (
              <div className="space-y-4">
                <FileInfo file={file} onRemove={handleRemoveFile} />
                
                {scannedWarning && (
                  <div className="p-4 bg-amber-50 border border-amber-100 text-amber-800 rounded-xl text-xs flex gap-2">
                    <AlertTriangle className="w-5 h-5 flex-shrink-0 text-amber-500" />
                    <div>
                      <p className="font-semibold">Scanned Document Detected</p>
                      <p className="mt-0.5 leading-relaxed">
                        This PDF contains little to no selectable text and appears to be a scan. Summary quality might be poor. Try converting page images to PNG/JPG to extract text via OCR.
                      </p>
                    </div>
                  </div>
                )}

                {metadata && (
                  <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 text-xs text-gray-500 space-y-1.5">
                    <p className="font-semibold text-gray-700">Document Metadata</p>
                    <div className="flex justify-between">
                      <span>File extension:</span>
                      <span className="font-mono font-semibold">{metadata.name.split('.').pop().toUpperCase()}</span>
                    </div>
                    {metadata.pageCount > 0 && (
                      <div className="flex justify-between">
                        <span>Total pages:</span>
                        <span className="font-semibold">{metadata.pageCount}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span>Extracted text size:</span>
                      <span className="font-semibold">{metadata.textLength.toLocaleString()} characters</span>
                    </div>
                  </div>
                )}

                {extractedText && (
                  <SummaryOptions
                    selectedLength={summaryLength}
                    onLengthChange={setSummaryLength}
                    onGenerate={handleGenerateSummary}
                    disabled={loading || !extractedText}
                  />
                )}
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="p-4 bg-red-50 border border-red-100 text-red-700 rounded-xl text-sm leading-relaxed">
                <p className="font-semibold">An Error Occurred</p>
                <p className="mt-0.5">{error}</p>
                {error.includes('connect') && (
                  <button
                    onClick={async () => {
                      setLoading(true);
                      try {
                        await checkHealth();
                        setApiOnline(true);
                        setError(null);
                      } catch (e) {
                        setApiOnline(false);
                      } finally {
                        setLoading(false);
                      }
                    }}
                    className="mt-3 flex items-center gap-1 text-xs text-red-800 bg-red-100 hover:bg-red-200 px-3 py-1.5 rounded-lg font-semibold transition-colors"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Retry Connection
                  </button>
                )}
              </div>
            )}

            {/* History List */}
            <HistoryList
              history={history}
              onSelect={handleSelectHistoryItem}
              onClear={handleClearHistory}
            />
          </div>

          {/* Right Columns: Loaders, Output and Extracted Text */}
          <div className="lg:col-span-2 space-y-6">
            {loading ? (
              <LoadingState message={loadingMessage} />
            ) : summary ? (
              <div className="space-y-6">
                <SummaryResult summary={summary} fileName={metadata?.name || 'document'} />
                
                {keyPoints && keyPoints.length > 0 && (
                  <KeyPoints keyPoints={keyPoints} />
                )}

                <ExtractedText text={extractedText} />

                {/* Upload Another Button */}
                <div className="flex justify-end">
                  <button
                    onClick={handleRemoveFile}
                    className="py-2.5 px-5 bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 font-semibold rounded-xl text-sm shadow-sm transition-colors duration-150"
                  >
                    Upload Another Document
                  </button>
                </div>
              </div>
            ) : (
              /* Empty state */
              <div className="flex flex-col items-center justify-center min-h-[350px] bg-white border border-gray-100 rounded-2xl shadow-sm text-center p-8">
                <div className="p-4 bg-gray-50 text-gray-400 rounded-full mb-4">
                  <HelpCircle className="w-10 h-10" />
                </div>
                <h3 className="text-lg font-bold text-gray-800">No Document Ready</h3>
                <p className="text-gray-400 text-sm max-w-sm mt-2 leading-relaxed">
                  Upload a PDF or image in the left panel to begin. We'll extract its content and summarize it using Gemini AI.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
