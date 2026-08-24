'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Sidebar } from '@/components/layout/Sidebar';
import { Navbar } from '@/components/layout/Navbar';
import { FilePreviewModal, FileItem } from '@/components/files/FilePreviewModal';
import { NoteEditorModal, NoteItem } from '@/components/notes/NoteEditorModal';
import { Search as SearchIcon, FileCode, FileText, Folder, Eye, Download } from 'lucide-react';

function SearchContent() {
  const searchParams = useSearchParams();
  const query = searchParams.get('q') || '';
  const filterParam = searchParams.get('filter') || 'all';

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [filter, setFilter] = useState(filterParam);
  const [previewFile, setPreviewFile] = useState<FileItem | null>(null);
  const [activeNote, setActiveNote] = useState<NoteItem | null>(null);
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [results, setResults] = useState<{
    files: FileItem[];
    notes: NoteItem[];
    folders: Array<{ id: string; name: string }>;
  }>({ files: [], notes: [], folders: [] });
  const [loading, setLoading] = useState(false);

  const fetchSearchResults = async () => {
    if (!query) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(query)}&filter=${filter}`);
      const data = await res.json();
      setResults({
        files: data.files || [],
        notes: data.notes || [],
        folders: data.folders || [],
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSearchResults();
  }, [query, filter]);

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
              <div className="p-2.5 rounded-xl bg-brand-500/10 text-brand-400 border border-brand-500/20">
                <SearchIcon className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-black text-white">Global Search</h1>
                <p className="text-xs text-gray-400">
                  Search results for &quot;{query}&quot;
                </p>
              </div>
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-900 border border-white/10 text-xs font-semibold overflow-x-auto">
              {['all', 'files', 'notes', 'folders', 'images', 'pdfs'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setFilter(tab)}
                  className={`px-3 py-1.5 rounded-lg capitalize transition-all ${
                    filter === tab
                      ? 'bg-brand-600 text-white'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="text-center py-16 text-gray-400">Executing search...</div>
          ) : !query ? (
            <div className="text-center py-16 text-gray-400">Enter a search query in the search bar above.</div>
          ) : (
            <div className="space-y-8">
              {/* Files */}
              {results.files.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-sm font-bold text-gray-300">Matching Files</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {results.files.map((file) => (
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

              {/* Notes */}
              {results.notes.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-sm font-bold text-gray-300">Matching Notes</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {results.notes.map((note) => (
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

              {/* Folders */}
              {results.folders.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-sm font-bold text-gray-300">Matching Folders</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {results.folders.map((folder) => (
                      <div
                        key={folder.id}
                        className="glass-panel glass-panel-hover rounded-2xl p-4 flex items-center gap-3"
                      >
                        <Folder className="w-5 h-5 text-brand-400" />
                        <span className="font-bold text-white text-sm truncate">{folder.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {results.files.length === 0 &&
                results.notes.length === 0 &&
                results.folders.length === 0 && (
                  <div className="text-center py-16 text-gray-400">
                    No items matched your search query.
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
        onSaveSuccess={fetchSearchResults}
      />
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-gray-400">Loading Search...</div>}>
      <SearchContent />
    </Suspense>
  );
}
