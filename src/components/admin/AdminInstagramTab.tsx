import { useState, type FormEvent } from 'react';
import { doc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { Database, Pencil, Plus, Trash2, X } from 'lucide-react';
import { stageAdminPassReceipt } from '../../adminAuth';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import { DEFAULT_INSTAGRAM_GALLERY, FARM_PHOTO_LIBRARY } from '../../data/defaultCatalog';
import {
  BLUEPRINT_LIMITS,
  SAFE_IMAGE_URL_REGEX,
  SAFE_INSTAGRAM_URL_REGEX,
  type InstagramPost,
} from '../../types';
import { SafeImage } from '../SafeImage';

interface AdminInstagramTabProps {
  firestorePosts: InstagramPost[];
  hasRemoteGallery: boolean;
  defaultInstagramUrl: string;
  adminPasscode: string;
  onSaved: (msg: string) => void;
  onError: (msg: string) => void;
}

interface PostFormState {
  id: string;
  caption: string;
  imageUrl: string;
  postUrl: string;
  tag: string;
  sortOrder: string;
}

export function AdminInstagramTab({
  firestorePosts,
  hasRemoteGallery,
  defaultInstagramUrl,
  adminPasscode,
  onSaved,
  onError,
}: AdminInstagramTabProps) {
  const [editing, setEditing] = useState<PostFormState | null>(null);
  const [isNew, setIsNew] = useState(true);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const openNew = () => {
    setIsNew(true);
    setEditing({
      id: '',
      caption: '',
      imageUrl: FARM_PHOTO_LIBRARY[1].url,
      postUrl: defaultInstagramUrl,
      tag: '',
      sortOrder: String((firestorePosts.length || 0) + 1),
    });
  };

  const openEdit = (post: InstagramPost) => {
    setIsNew(false);
    setEditing({
      id: post.id,
      caption: post.caption,
      imageUrl: post.imageUrl,
      postUrl: post.postUrl,
      tag: post.tag,
      sortOrder: String(post.sortOrder),
    });
  };

  const handleSeedGallery = async () => {
    setSeeding(true);
    try {
      const batch = writeBatch(db);
      const txId = stageAdminPassReceipt(batch, adminPasscode);
      for (const item of DEFAULT_INSTAGRAM_GALLERY) {
        const ref = doc(db, 'instagram', item.id);
        batch.set(ref, {
          caption: item.caption,
          imageUrl: item.imageUrl,
          postUrl: item.postUrl,
          tag: item.tag,
          sortOrder: item.sortOrder,
          archived: false,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          updatedBy: 'admin-panel',
          lastTxId: txId,
        });
      }
      await batch.commit();
      onSaved('Starter Instagram gallery saved to your database.');
    } catch (err) {
      onError('Could not load starter gallery.');
      handleFirestoreError(err, OperationType.WRITE, 'instagram');
    } finally {
      setSeeding(false);
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;

    const caption = editing.caption.trim().slice(0, BLUEPRINT_LIMITS.igCaption);
    const imageUrl = editing.imageUrl.trim().slice(0, BLUEPRINT_LIMITS.imageUrl);
    const postUrl = editing.postUrl.trim().slice(0, BLUEPRINT_LIMITS.igPostUrl);
    const tag = editing.tag.trim().slice(0, BLUEPRINT_LIMITS.igTag);
    const sortOrder = Number.isFinite(Number(editing.sortOrder))
      ? Math.max(0, Math.min(BLUEPRINT_LIMITS.sortMax, Number(editing.sortOrder)))
      : 0;

    if (!caption) {
      onError('Caption is required.');
      return;
    }
    if (!SAFE_IMAGE_URL_REGEX.test(imageUrl)) {
      onError('Image URL must be a farm photo or a valid https:// URL.');
      return;
    }
    if (!SAFE_INSTAGRAM_URL_REGEX.test(postUrl)) {
      onError('Post URL must start with https://www.instagram.com/ or https://instagram.com/.');
      return;
    }

    const docId = isNew ? `ig-${Date.now()}` : editing.id;
    setSaving(true);
    try {
      const batch = writeBatch(db);
      const txId = stageAdminPassReceipt(batch, adminPasscode);
      const ref = doc(db, 'instagram', docId);
      if (isNew) {
        batch.set(ref, {
          caption,
          imageUrl,
          postUrl,
          tag,
          sortOrder,
          archived: false,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          updatedBy: 'admin-panel',
          lastTxId: txId,
        });
      } else {
        batch.update(ref, {
          caption,
          imageUrl,
          postUrl,
          tag,
          sortOrder,
          archived: false,
          updatedAt: serverTimestamp(),
          updatedBy: 'admin-panel',
          lastTxId: txId,
        });
      }
      await batch.commit();
      onSaved(isNew ? 'Instagram gallery item added.' : 'Instagram gallery item updated.');
      setEditing(null);
    } catch (err) {
      onError('Could not save gallery item.');
      handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, `instagram/${docId}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (post: InstagramPost) => {
    try {
      const batch = writeBatch(db);
      const txId = stageAdminPassReceipt(batch, adminPasscode);
      batch.update(doc(db, 'instagram', post.id), {
        caption: post.caption,
        imageUrl: post.imageUrl,
        postUrl: post.postUrl,
        tag: post.tag || '',
        sortOrder: post.sortOrder,
        archived: true,
        updatedAt: serverTimestamp(),
        updatedBy: 'admin-panel',
        lastTxId: txId,
      });
      await batch.commit();
      setConfirmDeleteId(null);
      onSaved('Gallery item removed.');
    } catch (err) {
      onError('Could not delete gallery item.');
      handleFirestoreError(err, OperationType.DELETE, `instagram/${post.id}`);
    }
  };

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-xl bg-[#041226]/90 border border-sky-300/18 text-sm text-[#F0F7FF] placeholder:text-[#6D98C2] focus:outline-none focus:border-[#2EA8FF] focus:ring-1 focus:ring-[#2EA8FF]';
  const labelClass = 'block text-xs font-semibold text-[#A9CBEB] mb-1.5';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-xl font-semibold text-[#F0F7FF]">
            Instagram Gallery
          </h3>
          <p className="mt-1 text-sm text-[#9FC3E6]">
            Curate the aquarium moments displayed in the @azure_fins gallery section.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!hasRemoteGallery && (
            <button
              type="button"
              disabled={seeding}
              onClick={handleSeedGallery}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-400/12 hover:bg-sky-400/20 border border-sky-300/25 text-[#E1F1FF] text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <Database className="w-4 h-4" />
              {seeding ? 'Loading...' : 'Load Starter Gallery'}
            </button>
          )}
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1684F0] hover:bg-[#2EA8FF] text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Add Post
          </button>
        </div>
      </div>

      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#020814]/80 backdrop-blur-md"
          onClick={() => setEditing(null)}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel rounded-2xl max-w-xl w-full p-6 sm:p-8 space-y-5 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between gap-4 pb-3 border-b border-sky-300/15">
              <h4 className="font-display text-xl font-semibold text-[#F0F7FF]">
                {isNew ? 'Add Instagram Post' : 'Edit Instagram Post'}
              </h4>
              <button
                type="button"
                onClick={() => setEditing(null)}
                aria-label="Close form"
                className="p-2 rounded-lg text-[#9FC3E6] hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label htmlFor="ig-caption" className={labelClass}>Caption</label>
              <textarea
                id="ig-caption"
                rows={2}
                required
                maxLength={BLUEPRINT_LIMITS.igCaption}
                value={editing.caption}
                onChange={(e) => setEditing({ ...editing, caption: e.target.value })}
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="ig-tag" className={labelClass}>Short Label</label>
                <input
                  id="ig-tag"
                  maxLength={BLUEPRINT_LIMITS.igTag}
                  value={editing.tag}
                  onChange={(e) => setEditing({ ...editing, tag: e.target.value })}
                  placeholder="e.g. Halfmoon Betta"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="ig-sort" className={labelClass}>Display Order</label>
                <input
                  id="ig-sort"
                  type="number"
                  min={0}
                  max={BLUEPRINT_LIMITS.sortMax}
                  value={editing.sortOrder}
                  onChange={(e) => setEditing({ ...editing, sortOrder: e.target.value })}
                  className={`${inputClass} font-mono tabular-nums`}
                />
              </div>
            </div>

            <div>
              <label htmlFor="ig-url" className={labelClass}>Instagram Post / Profile URL</label>
              <input
                id="ig-url"
                type="url"
                required
                maxLength={BLUEPRINT_LIMITS.igPostUrl}
                value={editing.postUrl}
                onChange={(e) => setEditing({ ...editing, postUrl: e.target.value })}
                className={inputClass}
              />
            </div>

            <div className="space-y-3">
              <label htmlFor="ig-img" className={labelClass}>Image URL</label>
              <input
                id="ig-img"
                required
                maxLength={BLUEPRINT_LIMITS.imageUrl}
                value={editing.imageUrl}
                onChange={(e) => setEditing({ ...editing, imageUrl: e.target.value })}
                className={inputClass}
              />
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {FARM_PHOTO_LIBRARY.map((photo) => {
                  const selected = editing.imageUrl === photo.url;
                  return (
                    <button
                      key={photo.url}
                      type="button"
                      onClick={() => setEditing({ ...editing, imageUrl: photo.url })}
                      className={`relative aspect-square rounded-lg overflow-hidden border transition-colors ${
                        selected ? 'border-[#2EA8FF] ring-2 ring-[#2EA8FF]/50' : 'border-sky-300/15 opacity-75 hover:opacity-100'
                      }`}
                    >
                      <SafeImage src={photo.url} alt={photo.label} className="w-full h-full object-cover" />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-sky-300/12">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2.5 rounded-xl border border-sky-300/20 text-xs font-semibold text-[#A9CBEB] hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 rounded-xl bg-[#1684F0] hover:bg-[#2EA8FF] disabled:opacity-60 text-white text-xs font-semibold"
              >
                {saving ? 'Saving...' : isNew ? 'Add Post' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}

      {!hasRemoteGallery ? (
        <div className="glass-panel rounded-2xl p-8 text-center">
          <p className="text-sm text-[#C4DDF4]">
            The gallery is showing default farm photos. Click <strong className="text-white">Load Starter Gallery</strong> above to manage them in your database, or click <strong className="text-white">Add Post</strong>.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {firestorePosts.map((post) => (
            <div key={post.id} className="glass-panel rounded-2xl overflow-hidden flex flex-col">
              <div className="aspect-[4/3] bg-[#041022]">
                <SafeImage src={post.imageUrl} alt={post.caption} className="w-full h-full object-cover" />
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <p className="text-xs text-[#7FD1FF]">{post.tag || 'Gallery Post'}</p>
                  <p className="mt-1 text-xs text-[#DCEEFF] line-clamp-2">{post.caption}</p>
                </div>
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(post)}
                    className="p-2 rounded-lg bg-sky-400/10 hover:bg-sky-400/20 text-[#C9E5FF]"
                    aria-label="Edit gallery post"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  {confirmDeleteId === post.id ? (
                    <button
                      type="button"
                      onClick={() => handleDelete(post)}
                      className="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold"
                    >
                      Confirm
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(post.id)}
                      className="p-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/25 text-rose-300"
                      aria-label="Delete gallery post"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
