'use client';

import React, { useState, useRef } from 'react';
import { UploadCloud, X, File, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';

interface FileUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUploadSuccess?: () => void;
  currentFolderId?: string | null;
}

interface UploadingFile {
  id: string;
  file: File;
  progress: number;
  status: 'pending' | 'uploading' | 'completed' | 'error';
  errorMessage?: string;
}

export function FileUploadModal({
  isOpen,
  onClose,
  onUploadSuccess,
  currentFolderId,
}: FileUploadModalProps) {
  const [fileQueue, setFileQueue] = useState<UploadingFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFilesAdded = (files: FileList | File[]) => {
    const newItems: UploadingFile[] = Array.from(files).map((f) => ({
      id: crypto.randomUUID(),
      file: f,
      progress: 0,
      status: 'pending',
    }));
    setFileQueue((prev) => [...prev, ...newItems]);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFilesAdded(e.dataTransfer.files);
    }
  };

  const startUpload = async () => {
    setIsProcessing(true);

    for (let i = 0; i < fileQueue.length; i++) {
      const item = fileQueue[i];
      if (item.status === 'completed') continue;

      setFileQueue((prev) =>
        prev.map((f) => (f.id === item.id ? { ...f, status: 'uploading', progress: 10 } : f))
      );

      try {
        // Step 1: Request presigned upload URL from application server
        const res = await fetch('/api/files/upload-url', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            originalName: item.file.name,
            mimeType: item.file.type || 'application/octet-stream',
            sizeBytes: item.file.size,
            folderId: currentFolderId || null,
          }),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to authorize upload');

        setFileQueue((prev) =>
          prev.map((f) => (f.id === item.id ? { ...f, progress: 40 } : f))
        );

        // Step 2: Upload binary payload directly to S3 storage endpoint
        const uploadRes = await fetch(data.uploadUrl, {
          method: 'PUT',
          headers: { 'Content-Type': item.file.type || 'application/octet-stream' },
          body: item.file,
        });

        if (!uploadRes.ok) throw new Error('Direct storage upload failed');

        setFileQueue((prev) =>
          prev.map((f) => (f.id === item.id ? { ...f, progress: 80 } : f))
        );

        // Step 3: Confirm upload completion with server to record metadata in PostgreSQL
        const confirmRes = await fetch('/api/files/confirm', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            storageKey: data.storageKey,
            originalName: item.file.name,
            mimeType: item.file.type || 'application/octet-stream',
            sizeBytes: item.file.size,
            folderId: currentFolderId || null,
          }),
        });

        if (!confirmRes.ok) throw new Error('Failed to record file metadata');

        setFileQueue((prev) =>
          prev.map((f) => (f.id === item.id ? { ...f, status: 'completed', progress: 100 } : f))
        );
      } catch (err) {
        setFileQueue((prev) =>
          prev.map((f) =>
            f.id === item.id
              ? { ...f, status: 'error', errorMessage: (err as Error).message || 'Upload failed' }
              : f
          )
        );
      }
    }

    setIsProcessing(false);
    if (onUploadSuccess) onUploadSuccess();
  };

  const removeFile = (id: string) => {
    setFileQueue((prev) => prev.filter((f) => f.id !== id));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-xl glass-panel rounded-3xl p-6 border border-white/10 shadow-2xl space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-brand-500/20 text-brand-400">
              <UploadCloud className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Upload Files</h2>
              <p className="text-xs text-gray-400">
                Direct-to-Object-Storage secure upload (Max 50MB per file)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-gray-400 hover:text-white hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Dropzone */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
            isDragging
              ? 'border-brand-400 bg-brand-500/10 scale-[0.99]'
              : 'border-white/15 bg-slate-900/40 hover:border-brand-500/50 hover:bg-slate-900/80'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/gif,application/pdf,text/plain,text/csv,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/zip,.jpg,.jpeg,.png,.webp,.gif,.pdf,.txt,.csv,.docx,.zip"
            className="hidden"
            onChange={(e) => e.target.files && handleFilesAdded(e.target.files)}
          />
          <UploadCloud className="w-10 h-10 text-brand-400 mx-auto mb-3 animate-bounce" />
          <p className="text-sm font-medium text-white mb-1">
            Click to upload or drag & drop files here
          </p>
          <p className="text-xs text-gray-400">
            Supported: JPEG, PNG, WebP, GIF, PDF, TXT, CSV, DOCX, ZIP
          </p>
        </div>

        {/* Queue List */}
        {fileQueue.length > 0 && (
          <div className="max-h-56 overflow-y-auto space-y-3 pr-1">
            {fileQueue.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-4 p-3 rounded-xl bg-slate-900/60 border border-white/5 text-sm"
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <File className="w-5 h-5 text-brand-400 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-white truncate">{item.file.name}</p>
                    <div className="flex items-center gap-2 text-xs text-gray-400">
                      <span>{(item.file.size / (1024 * 1024)).toFixed(2)} MB</span>
                      {item.status === 'uploading' && <span>• Uploading {item.progress}%</span>}
                      {item.status === 'error' && (
                        <span className="text-rose-400">• {item.errorMessage}</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {item.status === 'completed' && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  )}
                  {item.status === 'error' && <AlertCircle className="w-5 h-5 text-rose-400" />}
                  {item.status === 'uploading' && (
                    <Loader2 className="w-5 h-5 text-brand-400 animate-spin" />
                  )}
                  {item.status === 'pending' && (
                    <button
                      onClick={() => removeFile(item.id)}
                      className="p-1 text-gray-400 hover:text-rose-400"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-white/10 pt-4">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm font-medium text-gray-400 hover:text-white"
          >
            Cancel
          </button>
          <button
            onClick={startUpload}
            disabled={fileQueue.length === 0 || isProcessing}
            className="flex items-center gap-2 px-5 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 disabled:opacity-50 text-white text-sm font-semibold shadow-lg shadow-brand-600/30 transition-all"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Uploading...</span>
              </>
            ) : (
              <span>Start Upload</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
