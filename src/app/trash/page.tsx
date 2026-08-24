'use client';

import React, { useState, useEffect } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Navbar } from '@/components/layout/Navbar';
import { FileItem } from '@/components/files/FilePreviewModal';
import { NoteItem } from '@/components/notes/NoteEditorModal';
import { Trash2, RefreshCw, AlertTriangle, FileCode, FileText } from 'lucide-react';

export default function TrashPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [trashData, setTrashData] = useState<{
    files: FileItem[];
    notes: NoteItem[];
    folders: Array<{ id: string; name: string }>;
  }>({ files: [], notes: [], folders: [] });
  const [loading, setLoading] = useState(true);

  const fetchTrash = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/trash');
      const data = await res.json();
      setTrashData({ files: data.files || [], notes: data.notes || [], folders: data.folders || [] });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrash();
  }, []);

  const handleRestoreFile = async (id: string) => {
    await fetch(`/api/files/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isDeleted: false }),
    });
    fetchTrash();
  };

  const handlePermanentDeleteFile = async (id: string) => {
    if (!confirm('Permanently delete file? This will erase binary data from object storage!')) return;
    await fetch(`/api/files/${id}?permanent=true`, { method: 'DELETE' });
    fetchTrash();
  };

  const handleRestoreNote = async (id: string) => {
    await fetch(`/api/notes/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isDeleted: false }),
    });
    fetchTrash();
  };

  const handlePermanentDeleteNote = async (id: string) => {
    if (!confirm('Permanently delete note?')) return;
    await fetch(`/api/notes/${id}?permanent=true`, { method: 'DELETE' });
    fetchTrash();
  };

  const handleEmptyTrash = async () => {
    if (!confirm('Permanently delete ALL items in trash? This cannot be undone.')) return;
    await fetch('/api/trash', { method: 'DELETE' });
    fetchTrash();
  };

  const totalTrashed = trashData.files.length + trashData.notes.length + trashData.folders.length;

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen">
        <Navbar
          onOpenSidebar={() => setSidebarOpen(true)}
          onOpenUpload={() => {}}
          onOpenNewNote={() => {}}
        />

        <main className="flex-1 p-4 lg:p-8 space-y-6 max-w-7xl mx-auto w-full">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20">
                <Trash2 className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-black text-white">Trash Vault</h1>
                <p className="text-xs text-gray-400">
                  Restore accidentally deleted items or permanently purge them.
                </p>
              </div>
            </div>

            {totalTrashed > 0 && (
              <button
                onClick={handleEmptyTrash}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold shadow-lg shadow-rose-600/30 transition-all"
              >
                <AlertTriangle className="w-4 h-4" />
                <span>Empty Trash</span>
              </button>
            )}
          </div>

          {loading ? (
            <div className="text-center py-16 text-gray-400">Loading trash...</div>
          ) : totalTrashed === 0 ? (
            <div className="glass-panel rounded-3xl p-12 text-center text-gray-400 space-y-3">
              <Trash2 className="w-12 h-12 text-gray-500 mx-auto" />
              <p className="font-bold text-white text-base">Trash is empty</p>
              <p className="text-xs text-gray-400">Soft-deleted files and notes will appear here.</p>
            </div>
          ) : (
            <div className="space-y-8">
              {/* Trashed Files */}
              {trashData.files.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-sm font-bold text-gray-300">Files in Trash</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {trashData.files.map((file) => (
                      <div
                        key={file.id}
                        className="glass-panel rounded-2xl p-4 flex items-center justify-between"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <FileCode className="w-5 h-5 text-gray-400" />
                          <span className="font-medium text-white text-sm truncate">
                            {file.originalName}
                          </span>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleRestoreFile(file.id)}
                            className="p-1.5 rounded-lg text-emerald-400 hover:bg-emerald-500/10"
                            title="Restore"
                          >
                            <RefreshCw className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handlePermanentDeleteFile(file.id)}
                            className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/10"
                            title="Permanently Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Trashed Notes */}
              {trashData.notes.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-sm font-bold text-gray-300">Notes in Trash</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {trashData.notes.map((note) => (
                      <div
                        key={note.id}
                        className="glass-panel rounded-2xl p-4 flex items-center justify-between"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <FileText className="w-5 h-5 text-gray-400" />
                          <span className="font-medium text-white text-sm truncate">{note.title}</span>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleRestoreNote(note.id)}
                            className="p-1.5 rounded-lg text-emerald-400 hover:bg-emerald-500/10"
                            title="Restore"
                          >
                            <RefreshCw className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handlePermanentDeleteNote(note.id)}
                            className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/10"
                            title="Permanently Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
