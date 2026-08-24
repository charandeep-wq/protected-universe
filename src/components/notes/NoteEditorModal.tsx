'use client';

import React, { useState, useEffect, useRef } from 'react';
import { X, Save, Star, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

export interface NoteItem {
  id: string;
  title: string;
  content: string;
  folderId?: string | null;
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
}

interface NoteEditorModalProps {
  note: NoteItem | null;
  isOpen: boolean;
  onClose: () => void;
  onSaveSuccess: () => void;
  folders?: Array<{ id: string; name: string }>;
}

export function NoteEditorModal({
  note,
  isOpen,
  onClose,
  onSaveSuccess,
  folders = [],
}: NoteEditorModalProps) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [folderId, setFolderId] = useState<string | null>(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isInitialMount = useRef(true);
  const autosaveTimer = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (note) {
      setTitle(note.title);
      setContent(note.content);
      setFolderId(note.folderId || null);
      setIsFavorite(note.isFavorite);
    } else {
      setTitle('');
      setContent('');
      setFolderId(null);
      setIsFavorite(false);
    }
    setSaveStatus('idle');
    setErrorMessage(null);
    isInitialMount.current = true;
  }, [note, isOpen]);

  // Debounced autosave logic
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    if (!title.trim() && !content.trim()) return;

    if (autosaveTimer.current) clearTimeout(autosaveTimer.current);

    setSaveStatus('saving');

    autosaveTimer.current = setTimeout(async () => {
      try {
        if (note?.id) {
          // Update existing note
          const res = await fetch(`/api/notes/${note.id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title, content, folderId, isFavorite }),
          });
          if (!res.ok) throw new Error('Autosave failed');
        } else if (title.trim()) {
          // Create new note once title exists
          const res = await fetch('/api/notes', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title, content, folderId }),
          });
          if (!res.ok) throw new Error('Create note failed');
        }
        setSaveStatus('saved');
        onSaveSuccess();
      } catch (err) {
        setSaveStatus('error');
        setErrorMessage((err as Error).message || 'Save failed');
      }
    }, 1200);

    return () => {
      if (autosaveTimer.current) clearTimeout(autosaveTimer.current);
    };
  }, [title, content, folderId, isFavorite]);

  if (!isOpen) return null;

  const handleManualSave = async () => {
    if (!title.trim()) {
      setErrorMessage('Title is required');
      return;
    }
    setSaveStatus('saving');
    try {
      if (note?.id) {
        const res = await fetch(`/api/notes/${note.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title, content, folderId, isFavorite }),
        });
        if (!res.ok) throw new Error('Save failed');
      } else {
        const res = await fetch('/api/notes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title, content, folderId }),
        });
        if (!res.ok) throw new Error('Create failed');
      }
      setSaveStatus('saved');
      onSaveSuccess();
      onClose();
    } catch (err) {
      setSaveStatus('error');
      setErrorMessage((err as Error).message || 'Failed to save note');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-3xl glass-panel rounded-3xl overflow-hidden border border-white/10 shadow-2xl flex flex-col h-[80vh]">
        {/* Header toolbar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-slate-900/60">
          <div className="flex items-center gap-3 flex-1 mr-4">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Note Title..."
              className="w-full bg-transparent font-bold text-white text-lg focus:outline-none placeholder-gray-500"
            />
          </div>

          <div className="flex items-center gap-3">
            {/* Status indicator */}
            <div className="text-xs flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-800 border border-white/5">
              {saveStatus === 'saving' && (
                <span className="text-amber-400 flex items-center gap-1">
                  <Loader2 className="w-3 h-3 animate-spin" /> Saving...
                </span>
              )}
              {saveStatus === 'saved' && (
                <span className="text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Saved
                </span>
              )}
              {saveStatus === 'error' && (
                <span className="text-rose-400 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> Save failed
                </span>
              )}
              {saveStatus === 'idle' && <span className="text-gray-400">Ready</span>}
            </div>

            <button
              onClick={() => setIsFavorite(!isFavorite)}
              className={`p-2 rounded-xl transition-all ${
                isFavorite
                  ? 'text-amber-400 bg-amber-400/10 border border-amber-400/30'
                  : 'text-gray-400 hover:text-white hover:bg-white/10'
              }`}
              title="Toggle Favorite"
            >
              <Star className="w-4 h-4 fill-current" />
            </button>

            <button
              onClick={handleManualSave}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-semibold shadow-md shadow-brand-600/30 transition-all"
            >
              <Save className="w-4 h-4" />
              <span>Save</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Folder bar */}
        <div className="px-6 py-2 border-b border-white/5 bg-slate-950/40 flex items-center gap-3 text-xs text-gray-400">
          <span>Folder:</span>
          <select
            value={folderId || ''}
            onChange={(e) => setFolderId(e.target.value || null)}
            className="bg-slate-900 border border-white/10 rounded-lg px-2.5 py-1 text-white focus:outline-none"
          >
            <option value="">(Root / No folder)</option>
            {folders.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>
          {errorMessage && <span className="text-rose-400 ml-auto font-medium">{errorMessage}</span>}
        </div>

        {/* Text Area */}
        <div className="flex-1 p-6 bg-slate-950/60 overflow-auto">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Type your notes here... (Supports Markdown / Plain Text)"
            className="w-full h-full bg-transparent resize-none focus:outline-none text-sm text-gray-200 leading-relaxed font-sans"
          />
        </div>
      </div>
    </div>
  );
}
