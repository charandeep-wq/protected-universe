'use client';

import React, { useState, useEffect } from 'react';
import { X, Download, ZoomIn, ZoomOut, RotateCw, FileText, DownloadCloud, Loader2 } from 'lucide-react';

export interface FileItem {
  id: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  createdAt: string;
  updatedAt: string;
}

interface FilePreviewModalProps {
  file: FileItem | null;
  onClose: () => void;
}

export function FilePreviewModal({ file, onClose }: FilePreviewModalProps) {
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [textContent, setTextContent] = useState<string | null>(null);

  useEffect(() => {
    if (!file) {
      setDownloadUrl(null);
      setTextContent(null);
      return;
    }

    setLoading(true);
    setError(null);
    setZoom(1);
    setRotation(0);

    // Fetch presigned URL for preview
    fetch(`/api/files/${file.id}/download?inline=true`)
      .then((res) => res.json())
      .then(async (data) => {
        if (data.error) throw new Error(data.error);
        setDownloadUrl(data.downloadUrl);

        // If plain text or csv, fetch content for text viewer
        if (file.mimeType.startsWith('text/') || file.mimeType.includes('csv')) {
          try {
            const textRes = await fetch(data.downloadUrl);
            const text = await textRes.text();
            setTextContent(text);
          } catch {
            // ignore fetch text error
          }
        }
      })
      .catch((err) => setError(err.message || 'Failed to load preview'))
      .finally(() => setLoading(false));
  }, [file]);

  if (!file) return null;

  const isImage = file.mimeType.startsWith('image/');
  const isPdf = file.mimeType === 'application/pdf';
  const isText = file.mimeType.startsWith('text/') || file.mimeType.includes('csv');

  const handleDownload = () => {
    window.open(`/api/files/${file.id}/download`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-4xl glass-panel rounded-3xl overflow-hidden border border-white/10 shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-slate-900/60">
          <div className="flex items-center gap-3 min-w-0">
            <FileText className="w-5 h-5 text-brand-400 flex-shrink-0" />
            <div className="min-w-0">
              <h3 className="font-bold text-white text-base truncate">{file.originalName}</h3>
              <p className="text-xs text-gray-400">
                {(file.sizeBytes / (1024 * 1024)).toFixed(2)} MB • {file.mimeType}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isImage && downloadUrl && (
              <>
                <button
                  onClick={() => setZoom((z) => Math.min(z + 0.25, 3))}
                  className="p-2 rounded-xl text-gray-300 hover:text-white hover:bg-white/10"
                  title="Zoom In"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setZoom((z) => Math.max(z - 0.25, 0.5))}
                  className="p-2 rounded-xl text-gray-300 hover:text-white hover:bg-white/10"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setRotation((r) => (r + 90) % 360)}
                  className="p-2 rounded-xl text-gray-300 hover:text-white hover:bg-white/10"
                  title="Rotate"
                >
                  <RotateCw className="w-4 h-4" />
                </button>
              </>
            )}

            <button
              onClick={handleDownload}
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-semibold shadow-md shadow-brand-600/30 transition-all"
            >
              <Download className="w-4 h-4" />
              <span>Download</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Preview Container */}
        <div className="flex-1 overflow-auto p-6 flex items-center justify-center bg-slate-950/80 min-h-[400px]">
          {loading && (
            <div className="flex flex-col items-center gap-3 text-gray-400">
              <Loader2 className="w-8 h-8 text-brand-400 animate-spin" />
              <p className="text-sm">Preparing secure preview...</p>
            </div>
          )}

          {error && (
            <div className="text-center text-rose-400 space-y-2">
              <p className="font-semibold">{error}</p>
              <button
                onClick={handleDownload}
                className="px-4 py-2 rounded-xl bg-slate-800 text-white text-xs hover:bg-slate-700"
              >
                Download directly instead
              </button>
            </div>
          )}

          {!loading && !error && downloadUrl && (
            <>
              {isImage && (
                <div className="overflow-auto max-h-[70vh] flex items-center justify-center p-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={downloadUrl}
                    alt={file.originalName}
                    style={{
                      transform: `scale(${zoom}) rotate(${rotation}deg)`,
                      transition: 'transform 0.2s ease',
                    }}
                    className="max-h-[65vh] object-contain rounded-lg shadow-2xl"
                  />
                </div>
              )}

              {isPdf && (
                <iframe
                  src={`${downloadUrl}#toolbar=1`}
                  title={file.originalName}
                  className="w-full h-[70vh] rounded-xl border border-white/10 bg-white"
                />
              )}

              {isText && (
                <pre className="w-full max-h-[65vh] overflow-auto p-4 rounded-xl bg-slate-900 border border-white/10 text-xs font-mono text-gray-200 whitespace-pre-wrap">
                  {textContent || 'Loading text file content...'}
                </pre>
              )}

              {!isImage && !isPdf && !isText && (
                <div className="text-center space-y-4 max-w-sm">
                  <div className="w-20 h-20 mx-auto rounded-3xl bg-brand-500/10 border border-brand-500/30 flex items-center justify-center text-brand-400">
                    <DownloadCloud className="w-10 h-10" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-lg">{file.originalName}</h4>
                    <p className="text-xs text-gray-400 mt-1">
                      No inline preview available for {file.mimeType}.
                    </p>
                  </div>
                  <button
                    onClick={handleDownload}
                    className="w-full py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-medium text-sm shadow-lg shadow-brand-600/30 transition-all"
                  >
                    Download File
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
