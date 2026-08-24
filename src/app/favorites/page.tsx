'use client';

import React, { useState, useEffect } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Navbar } from '@/components/layout/Navbar';
import { FilePreviewModal, FileItem } from '@/components/files/FilePreviewModal';
import { NoteEditorModal, NoteItem } from '@/components/notes/NoteEditorModal';
import { Star, FileCode, FileText, Eye, Download } from 'lucide-react';

export default function FavoritesPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [previewFile, setPreviewFile] = useState<FileItem | null>(null);
  const [activeNote, setActiveNote] = useState<NoteItem | null>(null);
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [favorites, setFavorites] = useState<{ files: FileItem[]; notes: NoteItem[] }>({
    files: [],
    notes: [],
  });
  const [loading, setLoading] = useState(true);

  const fetchFavorites = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/favorites');
      const data = await res.json();
      setFavorites({ files: data.files || [], notes: data.notes || [] });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFavorites();
  }, []);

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
          <div className="flex items-center gap-3 border-b border-white/10 pb-4">
            <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Star className="w-6 h-6 fill-current" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-white">Favorite Items</h1>
              <p className="text-xs text-gray-400">
                Quick access to your starred files and notes.
              </p>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-16 text-gray-400">Loading favorites...</div>
          ) : favorites.files.length === 0 && favorites.notes.length === 0 ? (
            <div className="glass-panel rounded-3xl p-12 text-center text-gray-400 space-y-3">
              <Star className="w-12 h-12 text-gray-500 mx-auto" />
              <p className="font-bold text-white text-base">No favorites starred</p>
              <p className="text-xs text-gray-400">
                Star files or notes to quickly find them in this view.
              </p>
            </div>
          ) : (
            <div className="space-y-8">
              {/* Favorited Files */}
              {favorites.files.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-sm font-bold text-gray-300">Favorited Files</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {favorites.files.map((file) => (
                      <div
                        key={file.id}
                        className="glass-panel glass-panel-hover rounded-2xl p-4 flex items-center justify-between"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <FileCode className="w-5 h-5 text-brand-400" />
                          <span className="font-medium text-white text-sm truncate">
                            {file.originalName}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => setPreviewFile(file)}
                            className="p-1 text-gray-400 hover:text-white"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() =>
                              window.open(`/api/files/${file.id}/download`, '_blank')
                            }
                            className="p-1 text-gray-400 hover:text-white"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Favorited Notes */}
              {favorites.notes.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-sm font-bold text-gray-300">Favorited Notes</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {favorites.notes.map((note) => (
                      <div
                        key={note.id}
                        onClick={() => {
                          setActiveNote(note);
                          setNoteModalOpen(true);
                        }}
                        className="glass-panel glass-panel-hover rounded-2xl p-4 cursor-pointer space-y-2"
                      >
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-purple-400" />
                          <h4 className="font-bold text-white text-sm truncate">{note.title}</h4>
                        </div>
                        <p className="text-xs text-gray-400 line-clamp-2">{note.content}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      <FilePreviewModal file={previewFile} onClose={() => setPreviewFile(null)} />
      <NoteEditorModal
        note={activeNote}
        isOpen={noteModalOpen}
        onClose={() => setNoteModalOpen(false)}
        onSaveSuccess={fetchFavorites}
      />
    </div>
  );
}
