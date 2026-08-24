'use client';

import React, { useState, useEffect } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Navbar } from '@/components/layout/Navbar';
import { FileUploadModal } from '@/components/files/FileUploadModal';
import { NoteEditorModal, NoteItem } from '@/components/notes/NoteEditorModal';
import { FileText, Plus, Star, Trash2, Edit3 } from 'lucide-react';

export default function NotesPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [activeNote, setActiveNote] = useState<NoteItem | null>(null);
  const [notes, setNotes] = useState<NoteItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchNotes = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/notes');
      const data = await res.json();
      setNotes(data.notes || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  const handleToggleFavorite = async (id: string, current: boolean) => {
    await fetch(`/api/notes/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isFavorite: !current }),
    });
    fetchNotes();
  };

  const handleDeleteNote = async (id: string) => {
    if (!confirm('Move note to trash?')) return;
    await fetch(`/api/notes/${id}`, { method: 'DELETE' });
    fetchNotes();
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen">
        <Navbar
          onOpenSidebar={() => setSidebarOpen(true)}
          onOpenUpload={() => setUploadOpen(true)}
          onOpenNewNote={() => {
            setActiveNote(null);
            setNoteModalOpen(true);
          }}
        />

        <main className="flex-1 p-4 lg:p-8 space-y-6 max-w-7xl mx-auto w-full">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div>
              <h1 className="text-2xl font-black text-white">Text & Notes</h1>
              <p className="text-xs text-gray-400">
                Create, edit, and organize text documents with real-time autosave.
              </p>
            </div>

            <button
              onClick={() => {
                setActiveNote(null);
                setNoteModalOpen(true);
              }}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-semibold shadow-lg shadow-brand-600/30 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Create Note</span>
            </button>
          </div>

          {loading ? (
            <div className="text-center py-16 text-gray-400">Loading notes...</div>
          ) : notes.length === 0 ? (
            <div className="glass-panel rounded-3xl p-12 text-center text-gray-400 space-y-3">
              <FileText className="w-12 h-12 text-gray-500 mx-auto" />
              <p className="font-bold text-white text-base">No notes created yet</p>
              <p className="text-xs text-gray-400">
                Click &apos;Create Note&apos; to start writing text notes with automatic debounced saving.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {notes.map((note) => (
                <div
                  key={note.id}
                  className="glass-panel glass-panel-hover rounded-2xl p-5 flex flex-col justify-between space-y-4 group"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-bold text-white text-base truncate">{note.title}</h3>
                      <button
                        onClick={() => handleToggleFavorite(note.id, note.isFavorite)}
                        className={`p-1 text-gray-400 hover:text-amber-400 ${
                          note.isFavorite ? 'text-amber-400' : ''
                        }`}
                      >
                        <Star className="w-4 h-4 fill-current" />
                      </button>
                    </div>
                    <p className="text-xs text-gray-300 line-clamp-3 leading-relaxed whitespace-pre-wrap">
                      {note.content || '(Empty note)'}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-white/5 text-xs">
                    <span className="text-gray-400 font-mono">
                      {new Date(note.updatedAt).toLocaleDateString()}
                    </span>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => {
                          setActiveNote(note);
                          setNoteModalOpen(true);
                        }}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10"
                        title="Edit"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteNote(note.id)}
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
          )}
        </main>
      </div>

      <FileUploadModal
        isOpen={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onUploadSuccess={fetchNotes}
      />
      <NoteEditorModal
        note={activeNote}
        isOpen={noteModalOpen}
        onClose={() => setNoteModalOpen(false)}
        onSaveSuccess={fetchNotes}
      />
    </div>
  );
}
