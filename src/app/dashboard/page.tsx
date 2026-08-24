'use client';

import React, { useState, useEffect } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Navbar } from '@/components/layout/Navbar';
import { FileUploadModal } from '@/components/files/FileUploadModal';
import { FilePreviewModal, FileItem } from '@/components/files/FilePreviewModal';
import { NoteEditorModal, NoteItem } from '@/components/notes/NoteEditorModal';
import {
  HardDrive,
  Image as ImageIcon,
  FileCode,
  FileText,
  Star,
  Clock,
  LayoutGrid,
  List,
  UploadCloud,
  Plus,
  Eye,
  Download,
  Trash2,
} from 'lucide-react';

interface DashboardSummary {
  storage: {
    totalBytes: number;
    breakdown: {
      images: { bytes: number; count: number };
      pdfs: { bytes: number; count: number };
      documents: { bytes: number; count: number };
      other: { bytes: number; count: number };
    };
  };
  counts: {
    totalFiles: number;
    totalNotes: number;
    totalFolders: number;
    totalFavorites: number;
  };
  recentFiles: FileItem[];
  recentNotes: NoteItem[];
}

export default function DashboardPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [activeNote, setActiveNote] = useState<NoteItem | null>(null);
  const [previewFile, setPreviewFile] = useState<FileItem | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchSummary = async () => {
    try {
      const res = await fetch('/api/dashboard/summary');
      if (!res.ok) throw new Error('Failed to load dashboard summary');
      const data = await res.json();
      setSummary(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary();
  }, []);

  const handleDeleteFile = async (id: string) => {
    if (!confirm('Move file to trash?')) return;
    await fetch(`/api/files/${id}`, { method: 'DELETE' });
    fetchSummary();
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
      {/* Sidebar */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main Container */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen">
        <Navbar
          onOpenSidebar={() => setSidebarOpen(true)}
          onOpenUpload={() => setUploadOpen(true)}
          onOpenNewNote={() => {
            setActiveNote(null);
            setNoteModalOpen(true);
          }}
        />

        <main className="flex-1 p-4 lg:p-8 space-y-8 max-w-7xl mx-auto w-full">
          {/* Welcome Banner & Storage Metric */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 glass-panel rounded-3xl p-6 border border-white/10 relative overflow-hidden flex flex-col justify-between">
              <div className="space-y-2 z-10">
                <h1 className="text-2xl lg:text-3xl font-black text-white">Storage Dashboard</h1>
                <p className="text-xs lg:text-sm text-gray-400 max-w-lg">
                  Your private cloud storage vault. Store, organize, preview, and retrieve all your data securely across all devices.
                </p>
              </div>

              <div className="flex items-center gap-3 mt-6 z-10">
                <button
                  onClick={() => setUploadOpen(true)}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold shadow-lg shadow-brand-600/30 transition-all"
                >
                  <UploadCloud className="w-4 h-4" />
                  <span>Upload File</span>
                </button>
                <button
                  onClick={() => {
                    setActiveNote(null);
                    setNoteModalOpen(true);
                  }}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold border border-white/10 transition-all"
                >
                  <Plus className="w-4 h-4 text-brand-400" />
                  <span>New Note</span>
                </button>
              </div>
            </div>

            {/* Storage Usage Widget */}
            <div className="glass-panel rounded-3xl p-6 border border-white/10 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-white font-bold text-sm">
                  <HardDrive className="w-4 h-4 text-brand-400" />
                  <span>Storage Used</span>
                </div>
                <span className="text-xs font-mono text-brand-300">
                  {summary ? formatSize(summary.storage.totalBytes) : '0 MB'}
                </span>
              </div>

              <div className="w-full bg-slate-900 rounded-full h-3 overflow-hidden flex">
                <div
                  style={{
                    width: summary
                      ? `${Math.min(100, (summary.storage.breakdown.images.bytes / (summary.storage.totalBytes || 1)) * 100)}%`
                      : '0%',
                  }}
                  className="bg-emerald-400 h-full"
                  title="Images"
                />
                <div
                  style={{
                    width: summary
                      ? `${Math.min(100, (summary.storage.breakdown.pdfs.bytes / (summary.storage.totalBytes || 1)) * 100)}%`
                      : '0%',
                  }}
                  className="bg-brand-400 h-full"
                  title="PDFs"
                />
                <div
                  style={{
                    width: summary
                      ? `${Math.min(100, (summary.storage.breakdown.documents.bytes / (summary.storage.totalBytes || 1)) * 100)}%`
                      : '0%',
                  }}
                  className="bg-amber-400 h-full"
                  title="Documents"
                />
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 text-xs text-gray-400 border-t border-white/5">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  <span>Images: {summary?.storage.breakdown.images.count || 0}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-brand-400" />
                  <span>PDFs: {summary?.storage.breakdown.pdfs.count || 0}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-400" />
                  <span>Docs: {summary?.storage.breakdown.documents.count || 0}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-purple-400" />
                  <span>Notes: {summary?.counts.totalNotes || 0}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Category Summary Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="glass-panel glass-panel-hover rounded-2xl p-4 flex items-center gap-3">
              <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <ImageIcon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-gray-400">Images</p>
                <p className="text-lg font-bold text-white">
                  {summary?.storage.breakdown.images.count || 0}
                </p>
              </div>
            </div>

            <div className="glass-panel glass-panel-hover rounded-2xl p-4 flex items-center gap-3">
              <div className="p-3 rounded-xl bg-brand-500/10 text-brand-400 border border-brand-500/20">
                <FileCode className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-gray-400">PDFs</p>
                <p className="text-lg font-bold text-white">
                  {summary?.storage.breakdown.pdfs.count || 0}
                </p>
              </div>
            </div>

            <div className="glass-panel glass-panel-hover rounded-2xl p-4 flex items-center gap-3">
              <div className="p-3 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-gray-400">Notes</p>
                <p className="text-lg font-bold text-white">{summary?.counts.totalNotes || 0}</p>
              </div>
            </div>

            <div className="glass-panel glass-panel-hover rounded-2xl p-4 flex items-center gap-3">
              <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
                <Star className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-gray-400">Favorites</p>
                <p className="text-lg font-bold text-white">
                  {summary?.counts.totalFavorites || 0}
                </p>
              </div>
            </div>
          </div>

          {/* Recent Files Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-white font-bold text-lg">
                <Clock className="w-5 h-5 text-brand-400" />
                <h2>Recent Uploaded Files</h2>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-1.5 rounded-lg transition-all ${
                    viewMode === 'grid'
                      ? 'bg-brand-500/20 text-brand-400 border border-brand-500/30'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-1.5 rounded-lg transition-all ${
                    viewMode === 'list'
                      ? 'bg-brand-500/20 text-brand-400 border border-brand-500/30'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>

            {loading ? (
              <div className="text-center py-12 text-gray-400 text-sm">Loading files...</div>
            ) : !summary?.recentFiles || summary.recentFiles.length === 0 ? (
              <div className="glass-panel rounded-2xl p-12 text-center text-gray-400 space-y-3">
                <UploadCloud className="w-12 h-12 text-gray-500 mx-auto" />
                <p className="font-semibold text-white">No uploaded files yet</p>
                <p className="text-xs text-gray-400 max-w-sm mx-auto">
                  Drag and drop files onto the dashboard or click upload to store images, PDFs, and documents.
                </p>
              </div>
            ) : viewMode === 'grid' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {summary.recentFiles.map((file) => (
                  <div
                    key={file.id}
                    className="glass-panel glass-panel-hover rounded-2xl p-4 flex flex-col justify-between group space-y-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="p-2.5 rounded-xl bg-brand-500/10 text-brand-400 border border-brand-500/20 flex-shrink-0">
                          <FileCode className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-white text-sm truncate">
                            {file.originalName}
                          </p>
                          <p className="text-xs text-gray-400">{formatSize(file.sizeBytes)}</p>
                        </div>
                      </div>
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
              <div className="glass-panel rounded-2xl overflow-hidden border border-white/10">
                <table className="w-full text-left text-sm text-gray-300">
                  <thead className="bg-slate-900/60 text-xs font-semibold text-gray-400 border-b border-white/10">
                    <tr>
                      <th className="px-4 py-3">Name</th>
                      <th className="px-4 py-3">Size</th>
                      <th className="px-4 py-3">Type</th>
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {summary.recentFiles.map((file) => (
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
                              onClick={() =>
                                window.open(`/api/files/${file.id}/download`, '_blank')
                              }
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
          </div>
        </main>
      </div>

      {/* Modals */}
      <FileUploadModal
        isOpen={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onUploadSuccess={() => {
          fetchSummary();
        }}
      />

      <FilePreviewModal file={previewFile} onClose={() => setPreviewFile(null)} />

      <NoteEditorModal
        note={activeNote}
        isOpen={noteModalOpen}
        onClose={() => setNoteModalOpen(false)}
        onSaveSuccess={() => {
          fetchSummary();
        }}
      />
    </div>
  );
}
