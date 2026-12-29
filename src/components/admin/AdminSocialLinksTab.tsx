import { useState, type FormEvent } from 'react';
import { doc, serverTimestamp, writeBatch } from 'firebase/firestore';
import {
  ExternalLink,
  Globe,
  Instagram,
  Link as LinkIcon,
  MessageCircle,
  Pencil,
  Plus,
  Send,
  Share2,
  Trash2,
  X,
  Youtube,
} from 'lucide-react';
import { stageAdminPassReceipt } from '../../adminAuth';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import {
  BLUEPRINT_LIMITS,
  SAFE_HTTPS_URL_REGEX,
  SOCIAL_PLATFORMS,
  type SocialLink,
  type SocialPlatform,
} from '../../types';

interface AdminSocialLinksTabProps {
  links: SocialLink[];
  adminPasscode: string;
  onSaved: (msg: string) => void;
  onError: (msg: string) => void;
}

interface LinkFormState {
  id: string;
  label: string;
  platform: SocialPlatform;
  url: string;
  sortOrder: string;
}

export function getPlatformIcon(platform: SocialPlatform) {
  switch (platform) {
    case 'YouTube':
      return Youtube;
    case 'Instagram':
      return Instagram;
    case 'WhatsApp':
      return MessageCircle;
    case 'Telegram':
      return Send;
    case 'Facebook':
      return Share2;
    case 'Website':
      return Globe;
    case 'X':
      return ExternalLink;
    default:
      return LinkIcon;
  }
}

export function AdminSocialLinksTab({
  links,
  adminPasscode,
  onSaved,
  onError,
}: AdminSocialLinksTabProps) {
  const [editing, setEditing] = useState<LinkFormState | null>(null);
  const [isNew, setIsNew] = useState(true);
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const openNew = () => {
    setIsNew(true);
    setEditing({
      id: '',
      label: '',
      platform: 'YouTube',
      url: 'https://',
      sortOrder: String((links.length || 0) + 1),
    });
  };

  const openEdit = (item: SocialLink) => {
    setIsNew(false);
    setEditing({
      id: item.id,
      label: item.label,
      platform: item.platform,
      url: item.url,
      sortOrder: String(item.sortOrder),
    });
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;

    const label = editing.label.trim().slice(0, BLUEPRINT_LIMITS.socialLabel);
    const url = editing.url.trim().slice(0, BLUEPRINT_LIMITS.socialUrl);
    const sortOrder = Number.isFinite(Number(editing.sortOrder))
      ? Math.max(0, Math.min(BLUEPRINT_LIMITS.sortMax, Number(editing.sortOrder)))
      : 0;

    if (!label) {
      onError('Please enter a label for the link (for example, YouTube).');
      return;
    }
    if (!SAFE_HTTPS_URL_REGEX.test(url)) {
      onError('URL must start with https:// (for example, https://www.youtube.com/@yourchannel).');
      return;
    }

    const docId = isNew
      ? `${editing.platform.toLowerCase()}-${Date.now()}`
      : editing.id;

    setSaving(true);
    try {
      const batch = writeBatch(db);
      const txId = stageAdminPassReceipt(batch, adminPasscode);
      const ref = doc(db, 'socialLinks', docId);
      if (isNew) {
        batch.set(ref, {
          label,
          platform: editing.platform,
          url,
          sortOrder,
          archived: false,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          updatedBy: 'admin-panel',
          lastTxId: txId,
        });
      } else {
        batch.update(ref, {
          label,
          platform: editing.platform,
          url,
          sortOrder,
          archived: false,
          updatedAt: serverTimestamp(),
          updatedBy: 'admin-panel',
          lastTxId: txId,
        });
      }
      await batch.commit();
      onSaved(isNew ? `${label} link added.` : `${label} link updated.`);
      setEditing(null);
    } catch (err) {
      onError('Could not save social link.');
      handleFirestoreError(
        err,
        isNew ? OperationType.CREATE : OperationType.UPDATE,
        `socialLinks/${docId}`
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: SocialLink) => {
    try {
      const batch = writeBatch(db);
      const txId = stageAdminPassReceipt(batch, adminPasscode);
      batch.update(doc(db, 'socialLinks', item.id), {
        label: item.label,
        platform: item.platform,
        url: item.url,
        sortOrder: item.sortOrder,
        archived: true,
        updatedAt: serverTimestamp(),
        updatedBy: 'admin-panel',
        lastTxId: txId,
      });
      await batch.commit();
      setConfirmDeleteId(null);
      onSaved('Link removed.');
    } catch (err) {
      onError('Could not delete link.');
      handleFirestoreError(err, OperationType.DELETE, `socialLinks/${item.id}`);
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
            Social &amp; Extra Links
          </h3>
          <p className="mt-1 text-sm text-[#9FC3E6]">
            Add YouTube, Facebook, Telegram, WhatsApp Channel, or any website links to show on your storefront footer.
          </p>
        </div>

        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1684F0] hover:bg-[#2EA8FF] text-white text-xs font-semibold transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Add Link
        </button>
      </div>

      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#020814]/80 backdrop-blur-md"
          onClick={() => setEditing(null)}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel rounded-2xl max-w-lg w-full p-6 sm:p-8 space-y-5"
          >
            <div className="flex items-center justify-between gap-4 pb-3 border-b border-sky-300/15">
              <h4 className="font-display text-xl font-semibold text-[#F0F7FF]">
                {isNew ? 'Add Social Link' : `Edit ${editing.label}`}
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="social-platform" className={labelClass}>Platform</label>
                <select
                  id="social-platform"
                  value={editing.platform}
                  onChange={(e) => {
                    const nextPlatform = e.target.value as SocialPlatform;
                    setEditing({
                      ...editing,
                      platform: nextPlatform,
                      label: editing.label || nextPlatform,
                    });
                  }}
                  className={inputClass}
                >
                  {SOCIAL_PLATFORMS.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="social-sort" className={labelClass}>Display Order</label>
                <input
                  id="social-sort"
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
              <label htmlFor="social-label" className={labelClass}>Button Label</label>
              <input
                id="social-label"
                required
                maxLength={BLUEPRINT_LIMITS.socialLabel}
                value={editing.label}
                onChange={(e) => setEditing({ ...editing, label: e.target.value })}
                placeholder="e.g. YouTube Channel"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="social-url" className={labelClass}>Link URL (https://)</label>
              <input
                id="social-url"
                type="url"
                required
                maxLength={BLUEPRINT_LIMITS.socialUrl}
                value={editing.url}
                onChange={(e) => setEditing({ ...editing, url: e.target.value })}
                placeholder="https://www.youtube.com/@yourchannel"
                className={inputClass}
              />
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
                {saving ? 'Saving...' : isNew ? 'Add Link' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}

      {links.length === 0 ? (
        <div className="glass-panel rounded-2xl p-8 text-center">
          <p className="text-sm text-[#C4DDF4]">
            No extra social links added yet. Click <strong className="text-white">Add Link</strong> to include YouTube, Facebook, Telegram, or any other channel.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {links.map((item) => {
            const Icon = getPlatformIcon(item.platform);
            return (
              <div
                key={item.id}
                className="glass-panel rounded-2xl p-4 flex items-center gap-4"
              >
                <div className="w-11 h-11 rounded-xl bg-sky-400/12 border border-sky-300/20 flex items-center justify-center text-[#7FD1FF] shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-[#8BB3D9]">{item.platform}</p>
                  <h4 className="font-display text-base font-semibold text-[#F0F7FF] truncate">
                    {item.label}
                  </h4>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-[#7FD1FF] hover:underline truncate block"
                  >
                    {item.url}
                  </a>
                </div>
                <div className="flex flex-col gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    aria-label={`Edit ${item.label}`}
                    className="p-2 rounded-lg bg-sky-400/10 hover:bg-sky-400/20 text-[#C9E5FF]"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  {confirmDeleteId === item.id ? (
                    <button
                      type="button"
                      onClick={() => handleDelete(item)}
                      className="px-2 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-semibold"
                    >
                      Confirm
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(item.id)}
                      aria-label={`Delete ${item.label}`}
                      className="p-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/25 text-rose-300"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
