'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Sidebar } from '@/components/layout/Sidebar';
import { Navbar } from '@/components/layout/Navbar';
import { FileUploadModal } from '@/components/files/FileUploadModal';
import { FilePreviewModal, FileItem } from '@/components/files/FilePreviewModal';
import { NoteEditorModal, NoteItem } from '@/components/notes/NoteEditorModal';
import { CreateFolderModal } from '@/components/folders/CreateFolderModal';
import {
  Folder,
  FolderPlus,
  ChevronRight,
  UploadCloud,
  FileCode,
  FileText,
  Eye,
  Download,
} from 'lucide-react';

interface FolderData {
  folder: { id: string; name: string; parentId: string | null };
  breadcrumbs: Array<{ id: string; name: string }>;
  subfolders: Array<{ id: string; name: string; createdAt: string }>;
  files: FileItem[];
  notes: NoteItem[];
}

export default function FolderDetailPage() {
  const params = useParams();
  const folderId = params.id as string;

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [folderModalOpen, setFolderModalOpen] = useState(false);
  const [previewFile, setPreviewFile] = useState<FileItem | null>(null);
  const [activeNote, setActiveNote] = useState<NoteItem | null>(null);
  const [data, setData] = useState<FolderData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchFolderContent = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/folders/${folderId}`);
      if (!res.ok) throw new Error('Folder not found');
      const json = await res.json();
      setData(json);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (folderId) fetchFolderContent();
  }, [folderId]);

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
          {/* Breadcrumb Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
            <div>
              <div className="flex items-center gap-2 text-xs text-gray-400 mb-1 flex-wrap">
                <Link href="/folders" className="hover:text-white">
                  Root
                </Link>
                {data?.breadcrumbs.map((b) => (
                  <React.Fragment key={b.id}>
                    <ChevronRight className="w-3.5 h-3.5 text-gray-600" />
                    <Link href={`/folders/${b.id}`} className="hover:text-white truncate max-w-[120px]">
                      {b.name}
                    </Link>
                  </React.Fragment>
                ))}
              </div>
              <h1 className="text-2xl font-black text-white">{data?.folder.name || 'Folder'}</h1>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setFolderModalOpen(true)}
                className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold border border-white/10"
              >
                <FolderPlus className="w-4 h-4 text-brand-400" />
                <span>New Subfolder</span>
              </button>
              <button
                onClick={() => setUploadOpen(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-semibold shadow-lg shadow-brand-600/30"
              >
                <UploadCloud className="w-4 h-4" />
                <span>Upload File Here</span>
              </button>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-16 text-gray-400">Loading folder contents...</div>
          ) : (
            <div className="space-y-8">
              {/* Subfolders */}
              {data?.subfolders && data.subfolders.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-sm font-bold text-gray-300">Subfolders</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {data.subfolders.map((sf) => (
                      <Link
                        key={sf.id}
                        href={`/folders/${sf.id}`}
                        className="glass-panel glass-panel-hover rounded-2xl p-4 flex items-center gap-3"
                      >
                        <div className="p-2.5 rounded-xl bg-brand-500/10 text-brand-400">
                          <Folder className="w-5 h-5" />
                        </div>
                        <span className="font-bold text-white text-sm truncate">{sf.name}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Files in Folder */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-gray-300">Files</h3>
                {data?.files.length === 0 ? (
                  <p className="text-xs text-gray-500 italic">No files in this folder.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {data?.files.map((file) => (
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
                )}
              </div>

              {/* Notes in Folder */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-gray-300">Notes</h3>
                {data?.notes.length === 0 ? (
                  <p className="text-xs text-gray-500 italic">No notes in this folder.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {data?.notes.map((note) => (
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
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      <FileUploadModal
        isOpen={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onUploadSuccess={fetchFolderContent}
        currentFolderId={folderId}
      />
      <CreateFolderModal
        isOpen={folderModalOpen}
        onClose={() => setFolderModalOpen(false)}
        onSuccess={fetchFolderContent}
        parentId={folderId}
      />
      <FilePreviewModal file={previewFile} onClose={() => setPreviewFile(null)} />
      <NoteEditorModal
        note={activeNote}
        isOpen={noteModalOpen}
        onClose={() => setNoteModalOpen(false)}
        onSaveSuccess={fetchFolderContent}
      />
    </div>
  );
}
