import { useState, type FormEvent } from 'react';
import { doc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { Database, Pencil, Plus, Trash2, X } from 'lucide-react';
import { stageAdminPassReceipt } from '../../adminAuth';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import { DEFAULT_FISH_CATALOG, FARM_PHOTO_LIBRARY } from '../../data/defaultCatalog';
import {
  BLUEPRINT_LIMITS,
  FISH_AVAILABILITY_OPTIONS,
  FISH_CATEGORIES,
  formatInr,
  SAFE_IMAGE_URL_REGEX,
  type FishAvailability,
  type FishCategory,
  type FishProduct,
} from '../../types';
import { SafeImage } from '../SafeImage';

interface AdminFishTabProps {
  firestoreFish: FishProduct[];
  hasRemoteCatalog: boolean;
  adminPasscode: string;
  onSaved: (msg: string) => void;
  onError: (msg: string) => void;
}

interface FishFormState {
  id: string;
  name: string;
  scientificName: string;
  category: FishCategory;
  priceInr: string;
  priceUnit: string;
  description: string;
  imageUrl: string;
  sizeLabel: string;
  availability: FishAvailability;
  deliveryAvailable: boolean;
  deliveryNote: string;
  featured: boolean;
  sortOrder: string;
}

const EMPTY_FORM: FishFormState = {
  id: '',
  name: '',
  scientificName: '',
  category: 'Betta',
  priceInr: '',
  priceUnit: 'per fish',
  description: '',
  imageUrl: FARM_PHOTO_LIBRARY[1].url,
  sizeLabel: '',
  availability: 'In Stock',
  deliveryAvailable: true,
  deliveryNote: '',
  featured: false,
  sortOrder: '10',
};

function makeSlug(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  const suffix = Math.random().toString(36).slice(2, 7);
  return `${base || 'fish'}-${suffix}`;
}

export function AdminFishTab({
  firestoreFish,
  hasRemoteCatalog,
  adminPasscode,
  onSaved,
  onError,
}: AdminFishTabProps) {
  const [editing, setEditing] = useState<FishFormState | null>(null);
  const [isNew, setIsNew] = useState(true);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const openNew = () => {
    setIsNew(true);
    setEditing({ ...EMPTY_FORM, sortOrder: String((firestoreFish.length || 0) + 1) });
  };

  const openEdit = (fish: FishProduct) => {
    setIsNew(false);
    setEditing({
      id: fish.id,
      name: fish.name,
      scientificName: fish.scientificName,
      category: fish.category,
      priceInr: String(fish.priceInr),
      priceUnit: fish.priceUnit,
      description: fish.description,
      imageUrl: fish.imageUrl,
      sizeLabel: fish.sizeLabel,
      availability: fish.availability,
      deliveryAvailable: fish.deliveryAvailable,
      deliveryNote: fish.deliveryNote,
      featured: fish.featured,
      sortOrder: String(fish.sortOrder),
    });
  };

  const handleSeedStarter = async () => {
    setSeeding(true);
    try {
      const batch = writeBatch(db);
      const txId = stageAdminPassReceipt(batch, adminPasscode);
      for (const item of DEFAULT_FISH_CATALOG) {
        const ref = doc(db, 'fish', item.id);
        batch.set(ref, {
          name: item.name,
          scientificName: item.scientificName,
          category: item.category,
          priceInr: item.priceInr,
          priceUnit: item.priceUnit,
          description: item.description,
          imageUrl: item.imageUrl,
          sizeLabel: item.sizeLabel,
          availability: item.availability,
          deliveryAvailable: item.deliveryAvailable,
          deliveryNote: item.deliveryNote,
          featured: item.featured,
          sortOrder: item.sortOrder,
          archived: false,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          updatedBy: 'admin-panel',
          lastTxId: txId,
        });
      }
      await batch.commit();
      onSaved('Starter aquarium fish catalog saved to your database.');
    } catch (err) {
      onError('Could not load starter catalog.');
      handleFirestoreError(err, OperationType.WRITE, 'fish');
    } finally {
      setSeeding(false);
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;

    const name = editing.name.trim().slice(0, BLUEPRINT_LIMITS.fishName);
    const scientificName = editing.scientificName.trim().slice(0, BLUEPRINT_LIMITS.scientificName);
    const priceInr = Number(editing.priceInr);
    const priceUnit = editing.priceUnit.trim().slice(0, BLUEPRINT_LIMITS.priceUnit) || 'per fish';
    const description = editing.description.trim().slice(0, BLUEPRINT_LIMITS.fishDescription);
    const imageUrl = editing.imageUrl.trim().slice(0, BLUEPRINT_LIMITS.imageUrl);
    const sizeLabel = editing.sizeLabel.trim().slice(0, BLUEPRINT_LIMITS.sizeLabel);
    const deliveryNote = editing.deliveryNote.trim().slice(0, BLUEPRINT_LIMITS.deliveryNote);
    const sortOrder = Number.isFinite(Number(editing.sortOrder))
      ? Math.max(0, Math.min(BLUEPRINT_LIMITS.sortMax, Number(editing.sortOrder)))
      : 0;

    if (!name || !description) {
      onError('Fish name and description are required.');
      return;
    }
    if (!Number.isFinite(priceInr) || priceInr < 0 || priceInr > BLUEPRINT_LIMITS.priceMax) {
      onError(`Price must be between 0 and ${BLUEPRINT_LIMITS.priceMax}.`);
      return;
    }
    if (!SAFE_IMAGE_URL_REGEX.test(imageUrl)) {
      onError('Image URL must be a farm gallery photo or a valid https:// URL.');
      return;
    }

    const docId = isNew ? makeSlug(name) : editing.id;
    setSaving(true);
    try {
      const batch = writeBatch(db);
      const txId = stageAdminPassReceipt(batch, adminPasscode);
      const ref = doc(db, 'fish', docId);
      if (isNew) {
        batch.set(ref, {
          name,
          scientificName,
          category: editing.category,
          priceInr,
          priceUnit,
          description,
          imageUrl,
          sizeLabel,
          availability: editing.availability,
          deliveryAvailable: editing.deliveryAvailable,
          deliveryNote,
          featured: editing.featured,
          sortOrder,
          archived: false,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          updatedBy: 'admin-panel',
          lastTxId: txId,
        });
      } else {
        batch.update(ref, {
          name,
          scientificName,
          category: editing.category,
          priceInr,
          priceUnit,
          description,
          imageUrl,
          sizeLabel,
          availability: editing.availability,
          deliveryAvailable: editing.deliveryAvailable,
          deliveryNote,
          featured: editing.featured,
          sortOrder,
          archived: false,
          updatedAt: serverTimestamp(),
          updatedBy: 'admin-panel',
          lastTxId: txId,
        });
      }
      await batch.commit();
      onSaved(isNew ? `${name} added to your catalog.` : `${name} updated.`);
      setEditing(null);
    } catch (err) {
      onError('Could not save fish product.');
      handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, `fish/${docId}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (fish: FishProduct) => {
    try {
      const batch = writeBatch(db);
      const txId = stageAdminPassReceipt(batch, adminPasscode);
      batch.update(doc(db, 'fish', fish.id), {
        name: fish.name,
        scientificName: fish.scientificName || '',
        category: fish.category,
        priceInr: fish.priceInr,
        priceUnit: fish.priceUnit,
        description: fish.description,
        imageUrl: fish.imageUrl,
        sizeLabel: fish.sizeLabel || '',
        availability: fish.availability,
        deliveryAvailable: fish.deliveryAvailable,
        deliveryNote: fish.deliveryNote || '',
        featured: fish.featured,
        sortOrder: fish.sortOrder,
        archived: true,
        updatedAt: serverTimestamp(),
        updatedBy: 'admin-panel',
        lastTxId: txId,
      });
      await batch.commit();
      setConfirmDeleteId(null);
      onSaved('Fish product removed.');
    } catch (err) {
      onError('Could not delete fish product.');
      handleFirestoreError(err, OperationType.DELETE, `fish/${fish.id}`);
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
            Fish Products
          </h3>
          <p className="mt-1 text-sm text-[#9FC3E6]">
            Manage names, photographs, prices, availability, and delivery status for every fish.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!hasRemoteCatalog && (
            <button
              type="button"
              disabled={seeding}
              onClick={handleSeedStarter}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-400/12 hover:bg-sky-400/20 border border-sky-300/25 text-[#E1F1FF] text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <Database className="w-4 h-4" />
              {seeding ? 'Loading...' : 'Load Starter Catalog'}
            </button>
          )}
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1684F0] hover:bg-[#2EA8FF] text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Add Fish
          </button>
        </div>
      </div>

      {/* Add / Edit Inline Form Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#020814]/80 backdrop-blur-md overflow-y-auto"
          onClick={() => setEditing(null)}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel rounded-2xl max-w-2xl w-full p-6 sm:p-8 space-y-5 my-auto max-h-[92vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between gap-4 pb-3 border-b border-sky-300/15">
              <h4 className="font-display text-xl font-semibold text-[#F0F7FF]">
                {isNew ? 'Add New Fish' : `Edit ${editing.name}`}
              </h4>
              <button
                type="button"
                onClick={() => setEditing(null)}
                aria-label="Close form"
                className="p-2 rounded-lg text-[#9FC3E6] hover:text-white hover:bg-sky-400/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="fish-name" className={labelClass}>Fish Name</label>
                <input
                  id="fish-name"
                  required
                  maxLength={BLUEPRINT_LIMITS.fishName}
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="fish-sci" className={labelClass}>Scientific Name (optional)</label>
                <input
                  id="fish-sci"
                  maxLength={BLUEPRINT_LIMITS.scientificName}
                  value={editing.scientificName}
                  onChange={(e) => setEditing({ ...editing, scientificName: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="fish-cat" className={labelClass}>Category</label>
                <select
                  id="fish-cat"
                  value={editing.category}
                  onChange={(e) => setEditing({ ...editing, category: e.target.value as FishCategory })}
                  className={inputClass}
                >
                  {FISH_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="fish-avail" className={labelClass}>Availability</label>
                <select
                  id="fish-avail"
                  value={editing.availability}
                  onChange={(e) => setEditing({ ...editing, availability: e.target.value as FishAvailability })}
                  className={inputClass}
                >
                  {FISH_AVAILABILITY_OPTIONS.map((a) => (
                    <option key={a} value={a}>{a}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="fish-price" className={labelClass}>Price (INR)</label>
                <input
                  id="fish-price"
                  type="number"
                  min={0}
                  max={BLUEPRINT_LIMITS.priceMax}
                  step="1"
                  required
                  value={editing.priceInr}
                  onChange={(e) => setEditing({ ...editing, priceInr: e.target.value })}
                  className={`${inputClass} font-mono tabular-nums`}
                />
              </div>
              <div>
                <label htmlFor="fish-unit" className={labelClass}>Price Unit</label>
                <input
                  id="fish-unit"
                  required
                  maxLength={BLUEPRINT_LIMITS.priceUnit}
                  value={editing.priceUnit}
                  onChange={(e) => setEditing({ ...editing, priceUnit: e.target.value })}
                  placeholder="per fish, per pair"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="fish-size" className={labelClass}>Size Label (optional)</label>
                <input
                  id="fish-size"
                  maxLength={BLUEPRINT_LIMITS.sizeLabel}
                  value={editing.sizeLabel}
                  onChange={(e) => setEditing({ ...editing, sizeLabel: e.target.value })}
                  placeholder="e.g. 2.5 in"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="fish-sort" className={labelClass}>Display Order</label>
                <input
                  id="fish-sort"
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
              <label htmlFor="fish-desc" className={labelClass}>Description</label>
              <textarea
                id="fish-desc"
                rows={3}
                required
                maxLength={BLUEPRINT_LIMITS.fishDescription}
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className={inputClass}
              />
            </div>

            {/* Image URL + Quick Farm Photo Picker */}
            <div className="space-y-3">
              <label htmlFor="fish-img" className={labelClass}>Photograph URL</label>
              <input
                id="fish-img"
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
                      className={`relative aspect-[4/3] rounded-lg overflow-hidden border transition-colors ${
                        selected ? 'border-[#2EA8FF] ring-2 ring-[#2EA8FF]/50' : 'border-sky-300/15 opacity-75 hover:opacity-100'
                      }`}
                      title={photo.label}
                    >
                      <SafeImage src={photo.url} alt={photo.label} className="w-full h-full object-cover" />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Delivery Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-sky-300/12">
              <label className="flex items-center gap-3 text-sm text-[#DCEEFF] cursor-pointer py-2">
                <input
                  type="checkbox"
                  checked={editing.deliveryAvailable}
                  onChange={(e) => setEditing({ ...editing, deliveryAvailable: e.target.checked })}
                  className="w-4 h-4 accent-[#1684F0] rounded"
                />
                Delivery available across Kerala
              </label>

              <label className="flex items-center gap-3 text-sm text-[#DCEEFF] cursor-pointer py-2">
                <input
                  type="checkbox"
                  checked={editing.featured}
                  onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                  className="w-4 h-4 accent-[#1684F0] rounded"
                />
                Mark as featured variety
              </label>
            </div>

            <div>
              <label htmlFor="fish-del-note" className={labelClass}>
                Optional Delivery Note for This Fish
              </label>
              <input
                id="fish-del-note"
                maxLength={BLUEPRINT_LIMITS.deliveryNote}
                value={editing.deliveryNote}
                onChange={(e) => setEditing({ ...editing, deliveryNote: e.target.value })}
                placeholder="Leave blank for standard Kerala-wide delivery message"
                className={inputClass}
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-sky-300/12">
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
                className="px-6 py-2.5 rounded-xl bg-[#1684F0] hover:bg-[#2EA8FF] disabled:opacity-60 text-white text-xs font-semibold transition-colors"
              >
                {saving ? 'Saving...' : isNew ? 'Add Fish' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Existing Saved Fish List */}
      {!hasRemoteCatalog ? (
        <div className="glass-panel rounded-2xl p-8 text-center">
          <p className="text-sm text-[#C4DDF4]">
            The storefront is currently showing the default showcase catalog. Click{' '}
            <strong className="text-white">Load Starter Catalog</strong> above to save it to your database so you can edit or delete items, or click <strong className="text-white">Add Fish</strong> to start fresh.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {firestoreFish.map((fish) => (
            <div
              key={fish.id}
              className="glass-panel rounded-2xl p-4 flex items-center gap-4"
            >
              <div className="w-24 h-20 rounded-xl overflow-hidden bg-[#041022] shrink-0">
                <SafeImage
                  src={fish.imageUrl}
                  alt={fish.name}
                  fallbackTitle={fish.name}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-xs text-[#8BB3D9] truncate">
                  {fish.category} · {fish.availability} · {fish.deliveryAvailable ? 'Delivery' : 'Pickup only'}
                </p>
                <h4 className="font-display text-base font-semibold text-[#F0F7FF] truncate">
                  {fish.name}
                </h4>
                <p className="font-mono tabular-nums text-sm text-[#7FD1FF]">
                  {formatInr(fish.priceInr)} <span className="font-sans text-xs text-[#8BB3D9]">{fish.priceUnit}</span>
                </p>
              </div>

              <div className="flex flex-col gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => openEdit(fish)}
                  aria-label={`Edit ${fish.name}`}
                  className="p-2 rounded-lg bg-sky-400/10 hover:bg-sky-400/20 text-[#C9E5FF] transition-colors"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                {confirmDeleteId === fish.id ? (
                  <button
                    type="button"
                    onClick={() => handleDelete(fish)}
                    className="px-2 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-semibold"
                  >
                    Confirm
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(fish.id)}
                    aria-label={`Delete ${fish.name}`}
                    className="p-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/25 text-rose-300 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
