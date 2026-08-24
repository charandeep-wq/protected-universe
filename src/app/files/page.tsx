'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Sidebar } from '@/components/layout/Sidebar';
import { Navbar } from '@/components/layout/Navbar';
import { FileUploadModal } from '@/components/files/FileUploadModal';
import { FilePreviewModal, FileItem } from '@/components/files/FilePreviewModal';
import { NoteEditorModal } from '@/components/notes/NoteEditorModal';
import {
  Cloud,
  LayoutGrid,
  List,
  UploadCloud,
  Eye,
  Download,
  Star,
  Trash2,
  FileCode,
  ImageIcon,
} from 'lucide-react';

function FilesContent() {
  const searchParams = useSearchParams();
  const typeFilter = searchParams.get('type'); // 'images', 'documents', etc.

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [previewFile, setPreviewFile] = useState<FileItem | null>(null);
  const [files, setFiles] = useState<FileItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const fetchFiles = async () => {
    setLoading(true);
    try {
      const url = typeFilter ? `/api/files?type=${typeFilter}` : '/api/files';
      const res = await fetch(url);
      const data = await res.json();
      setFiles(data.files || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFiles();
  }, [typeFilter]);

  const handleToggleFavorite = async (id: string, current: boolean) => {
    await fetch(`/api/files/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isFavorite: !current }),
    });
    fetchFiles();
  };

  const handleDeleteFile = async (id: string) => {
    if (!confirm('Move file to trash?')) return;
    await fetch(`/api/files/${id}`, { method: 'DELETE' });
    fetchFiles();
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen">
        <Navbar
          onOpenSidebar={() => setSidebarOpen(true)}
          onOpenUpload={() => setUploadOpen(true)}
          onOpenNewNote={() => setNoteModalOpen(true)}
        />

        <main className="flex-1 p-4 lg:p-8 space-y-6 max-w-7xl mx-auto w-full">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
            <div>
              <h1 className="text-2xl font-black text-white capitalize">
                {typeFilter ? `${typeFilter} Vault` : 'All Files'}
              </h1>
              <p className="text-xs text-gray-400">
                Browse and manage all stored binary documents and media.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-900 border border-white/10">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-1.5 rounded-lg transition-all ${
                    viewMode === 'grid' ? 'bg-brand-600 text-white' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-1.5 rounded-lg transition-all ${
                    viewMode === 'list' ? 'bg-brand-600 text-white' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>

              <button
                onClick={() => setUploadOpen(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-semibold shadow-lg shadow-brand-600/30 transition-all"
              >
                <UploadCloud className="w-4 h-4" />
                <span>Upload</span>
              </button>
            </div>
          </div>

          {/* Grid / List Content */}
          {loading ? (
            <div className="text-center py-16 text-gray-400">Loading files...</div>
          ) : files.length === 0 ? (
            <div className="glass-panel rounded-3xl p-12 text-center text-gray-400 space-y-3">
              <Cloud className="w-12 h-12 text-gray-500 mx-auto" />
              <p className="font-bold text-white text-base">No files found</p>
              <p className="text-xs text-gray-400">
                There are no files matching this category. Upload files to get started.
              </p>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {files.map((file) => (
                <div
                  key={file.id}
                  className="glass-panel glass-panel-hover rounded-2xl p-4 flex flex-col justify-between space-y-3 group"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="p-2.5 rounded-xl bg-brand-500/10 text-brand-400 border border-brand-500/20 flex-shrink-0">
                        {file.mimeType.startsWith('image/') ? (
                          <ImageIcon className="w-5 h-5" />
                        ) : (
                          <FileCode className="w-5 h-5" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-white text-sm truncate">{file.originalName}</p>
                        <p className="text-xs text-gray-400">{formatSize(file.sizeBytes)}</p>
                      </div>
                    </div>

                    <button
                      onClick={() => handleToggleFavorite(file.id, (file as any).isFavorite)}
                      className={`p-1 text-gray-400 hover:text-amber-400 ${
                        (file as any).isFavorite ? 'text-amber-400' : ''
                      }`}
                    >
                      <Star className="w-4 h-4 fill-current" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-white/5 text-xs">
                    <span className="text-gray-400 font-mono">
                      {new Date(file.createdAt).toLocaleDateString()}
                    </span>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setPreviewFile(file)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10"
                        title="Preview"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => window.open(`/api/files/${file.id}/download`, '_blank')}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10"
                        title="Download"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteFile(file.id)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-rose-400 hover:bg-rose-500/10"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="glass-panel rounded-3xl overflow-hidden border border-white/10">
              <table className="w-full text-left text-sm text-gray-300">
                <thead className="bg-slate-900/60 text-xs font-semibold text-gray-400 border-b border-white/10">
                  <tr>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Size</th>
                    <th className="px-4 py-3">MIME Type</th>
                    <th className="px-4 py-3">Created</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {files.map((file) => (
                    <tr key={file.id} className="hover:bg-white/5 transition-all">
                      <td className="px-4 py-3 font-medium text-white max-w-xs truncate">
                        {file.originalName}
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-400 font-mono">
                        {formatSize(file.sizeBytes)}
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-400 truncate">{file.mimeType}</td>
                      <td className="px-4 py-3 text-xs text-gray-400">
                        {new Date(file.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => setPreviewFile(file)}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-white"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => window.open(`/api/files/${file.id}/download`, '_blank')}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-white"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteFile(file.id)}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-rose-400"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>

      <FileUploadModal
        isOpen={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onUploadSuccess={fetchFiles}
      />
      <FilePreviewModal file={previewFile} onClose={() => setPreviewFile(null)} />
      <NoteEditorModal
        note={null}
        isOpen={noteModalOpen}
        onClose={() => setNoteModalOpen(false)}
        onSaveSuccess={fetchFiles}
      />
    </div>
  );
}

export default function FilesPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-gray-400">Loading Files...</div>}>
      <FilesContent />
    </Suspense>
  );
}
