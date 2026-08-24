'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Sidebar } from '@/components/layout/Sidebar';
import { Navbar } from '@/components/layout/Navbar';
import { CreateFolderModal } from '@/components/folders/CreateFolderModal';
import { Folder, FolderPlus, Trash2, Edit3 } from 'lucide-react';

interface FolderItem {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export default function FoldersPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [folderModalOpen, setFolderModalOpen] = useState(false);
  const [folderToEdit, setFolderToEdit] = useState<{ id: string; name: string } | null>(null);
  const [folders, setFolders] = useState<FolderItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchFolders = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/folders?parentId=null');
      const data = await res.json();
      setFolders(data.folders || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFolders();
  }, []);

  const handleDeleteFolder = async (id: string) => {
    if (!confirm('Move folder to trash?')) return;
    await fetch(`/api/folders/${id}`, { method: 'DELETE' });
    fetchFolders();
  };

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
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div>
              <h1 className="text-2xl font-black text-white">Folder System</h1>
              <p className="text-xs text-gray-400">
                Organize your files and notes into nested directories.
              </p>
            </div>

            <button
              onClick={() => {
                setFolderToEdit(null);
                setFolderModalOpen(true);
              }}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-semibold shadow-lg shadow-brand-600/30 transition-all"
            >
              <FolderPlus className="w-4 h-4" />
              <span>New Folder</span>
            </button>
          </div>

          {loading ? (
            <div className="text-center py-16 text-gray-400">Loading folders...</div>
          ) : folders.length === 0 ? (
            <div className="glass-panel rounded-3xl p-12 text-center text-gray-400 space-y-3">
              <Folder className="w-12 h-12 text-gray-500 mx-auto" />
              <p className="font-bold text-white text-base">No root folders</p>
              <p className="text-xs text-gray-400">
                Click &apos;New Folder&apos; to create a folder to organize your stored documents and notes.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {folders.map((folder) => (
                <div
                  key={folder.id}
                  className="glass-panel glass-panel-hover rounded-2xl p-5 flex items-center justify-between group"
                >
                  <Link
                    href={`/folders/${folder.id}`}
                    className="flex items-center gap-3 min-w-0 flex-1"
                  >
                    <div className="p-3 rounded-xl bg-brand-500/10 text-brand-400 border border-brand-500/20 group-hover:scale-105 transition-transform">
                      <Folder className="w-6 h-6" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-white text-sm truncate">{folder.name}</p>
                      <p className="text-xs text-gray-400">
                        Created {new Date(folder.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </Link>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => {
                        setFolderToEdit(folder);
                        setFolderModalOpen(true);
                      }}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-white"
                      title="Rename"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteFolder(folder.id)}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-rose-400"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>

      <CreateFolderModal
        isOpen={folderModalOpen}
        onClose={() => setFolderModalOpen(false)}
        onSuccess={fetchFolders}
        folderToEdit={folderToEdit}
      />
    </div>
  );
}
