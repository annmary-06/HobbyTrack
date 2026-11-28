import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { Plus, BookHeart, Calendar, Pencil, Trash2, Search, Image as ImageIcon } from 'lucide-react';
import api, { extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import EmptyState from '../components/ui/EmptyState';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import FormField, { inputBaseClass } from '../components/ui/FormField';
import ImageUploadField from '../components/ui/ImageUploadField';
import { formatDate, toDateInputValue } from '../utils/constants';

const initialForm = {
  title: '',
  hobby: '',
  description: '',
  entryDate: toDateInputValue(),
  photos: [],
};

const JournalPage = () => {
  const [entries, setEntries] = useState([]);
  const [hobbies, setHobbies] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [hobbyFilter, setHobbyFilter] = useState('All');

  const [formOpen, setFormOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [lightboxUrl, setLightboxUrl] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const toast = useToast();

  const fetchData = useCallback(async () => {
    try {
      const [jRes, hRes] = await Promise.all([api.get('/journals'), api.get('/hobbies')]);
      setEntries(jRes.data.journals || []);
      setHobbies(hRes.data.hobbies || []);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load journal entries'));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filteredEntries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return entries.filter((entry) => {
      const hId = entry.hobby?._id || entry.hobby;
      const matchesHobby = hobbyFilter === 'All' || hId === hobbyFilter;
      const matchesSearch =
        !q ||
        entry.title.toLowerCase().includes(q) ||
        (entry.description || '').toLowerCase().includes(q) ||
        (entry.hobby?.name || '').toLowerCase().includes(q);
      return matchesHobby && matchesSearch;
    });
  }, [entries, hobbyFilter, search]);

  const openCreate = () => {
    setEditingEntry(null);
    setForm({
      ...initialForm,
      hobby: hobbies[0]?._id || '',
    });
    setFormErrors({});
    setFormOpen(true);
  };

  const openEdit = (entry) => {
    setEditingEntry(entry);
    setForm({
      title: entry.title,
      hobby: entry.hobby?._id || entry.hobby || '',
      description: entry.description || '',
      entryDate: toDateInputValue(entry.entryDate),
      photos: entry.photos || [],
    });
    setFormErrors({});
    setFormOpen(true);
  };

  const validate = () => {
    const errs = {};
    if (!form.title.trim()) errs.title = 'Entry title is required';
    if (!form.hobby) errs.hobby = 'Please select a related hobby';
    if (!form.description.trim()) errs.description = 'Write your journal reflection';
    if (!form.entryDate) errs.entryDate = 'Entry date is required';
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    const payload = {
      title: form.title.trim(),
      hobby: form.hobby,
      description: form.description.trim(),
      entryDate: form.entryDate,
      photos: form.photos,
    };

    try {
      if (editingEntry) {
        await api.put(`/journals/${editingEntry._id}`, payload);
        toast.success('Journal entry updated');
      } else {
        await api.post('/journals', payload);
        toast.success('Journal entry saved!');
      }
      setFormOpen(false);
      await fetchData();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to save journal entry'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/journals/${deleteTarget._id}`);
      toast.success('Journal entry deleted');
      setDeleteTarget(null);
      await fetchData();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete entry'));
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <LoadingSpinner label="Opening your hobby journal..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Hobby Journal</h1>
          <p className="text-sm text-slate-500 mt-1">
            Document breakthroughs, memories, and photos from your creative journey.
          </p>
        </div>
        <Button icon={Plus} onClick={openCreate} disabled={hobbies.length === 0}>
          New Journal Entry
        </Button>
      </div>

      {/* Filters */}
      <Card padding="p-4">
        <div className="grid sm:grid-cols-2 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search journal entries..."
              className={`${inputBaseClass} pl-10`}
            />
          </div>
          <select
            value={hobbyFilter}
            onChange={(e) => setHobbyFilter(e.target.value)}
            className={inputBaseClass}
          >
            <option value="All">All Hobbies</option>
            {hobbies.map((h) => (
              <option key={h._id} value={h._id}>
                {h.name}
              </option>
            ))}
          </select>
        </div>
      </Card>

      {/* Journal Cards */}
      {entries.length === 0 ? (
        <EmptyState
          icon={BookHeart}
          title="Your hobby journal is empty"
          description="Capture your thoughts, lessons learned, and photos of your progress."
          actionLabel={hobbies.length > 0 ? 'Write First Entry' : undefined}
          onAction={hobbies.length > 0 ? openCreate : undefined}
        />
      ) : filteredEntries.length === 0 ? (
        <EmptyState
          icon={BookHeart}
          title="No matching entries"
          description="Try clearing your search or choosing another hobby."
        />
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {filteredEntries.map((entry) => (
            <Card key={entry._id} hover className="flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="green">{entry.hobby?.name || 'Hobby'}</Badge>
                      <span className="text-xs text-slate-400 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {formatDate(entry.entryDate)}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 pt-1">{entry.title}</h3>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => openEdit(entry)}
                      className="p-2 rounded-xl text-slate-500 hover:text-sage-700 hover:bg-sage-50"
                      aria-label="Edit entry"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(entry)}
                      className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50"
                      aria-label="Delete entry"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                  {entry.description}
                </p>

                {entry.photos && entry.photos.length > 0 && (
                  <div
                    className={`grid gap-2 pt-1 ${
                      entry.photos.length === 1
                        ? 'grid-cols-1'
                        : entry.photos.length === 2
                        ? 'grid-cols-2'
                        : 'grid-cols-3'
                    }`}
                  >
                    {entry.photos.map((photoUrl, idx) => (
                      <button
                        key={`${photoUrl}-${idx}`}
                        type="button"
                        onClick={() => setLightboxUrl(photoUrl)}
                        className="relative group overflow-hidden rounded-2xl border border-slate-100 aspect-video bg-cream-100"
                      >
                        <img
                          src={photoUrl}
                          alt={`${entry.title} photo ${idx + 1}`}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <span className="absolute bottom-2 right-2 p-1.5 rounded-lg bg-slate-900/60 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                          <ImageIcon className="w-3.5 h-3.5" />
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingEntry ? 'Edit Journal Entry' : 'New Journal Entry'}
        subtitle="Reflect on your creative moment and attach photos."
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField label="Entry Title" error={formErrors.title} required>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g., Finished my first autumn landscape"
              className={inputBaseClass}
            />
          </FormField>

          <div className="grid sm:grid-cols-2 gap-4">
            <FormField label="Related Hobby" error={formErrors.hobby} required>
              <select
                value={form.hobby}
                onChange={(e) => setForm({ ...form, hobby: e.target.value })}
                className={inputBaseClass}
              >
                <option value="">Select hobby</option>
                {hobbies.map((h) => (
                  <option key={h._id} value={h._id}>
                    {h.name}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Entry Date" error={formErrors.entryDate} required>
              <input
                type="date"
                value={form.entryDate}
                onChange={(e) => setForm({ ...form, entryDate: e.target.value })}
                className={inputBaseClass}
              />
            </FormField>
          </div>

          <FormField label="Journal Story / Notes" error={formErrors.description} required>
            <textarea
              rows={5}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Write about how the session went, techniques you tried, or how you felt..."
              className={inputBaseClass}
            />
          </FormField>

          <ImageUploadField
            label="Photographs"
            multiple
            values={form.photos}
            onChangeMultiple={(urls) => setForm({ ...form, photos: urls })}
            hint="Upload one or more photos (PNG, JPG, WEBP up to 5MB)"
          />

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <Button variant="outline" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {editingEntry ? 'Save Changes' : 'Publish Entry'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Photo Lightbox */}
      <Modal
        isOpen={Boolean(lightboxUrl)}
        onClose={() => setLightboxUrl('')}
        title="Journal Photograph"
        size="xl"
      >
        {lightboxUrl && (
          <img
            src={lightboxUrl}
            alt="Full preview"
            className="w-full max-h-[70vh] object-contain rounded-2xl mx-auto"
          />
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Journal Entry"
        message={`Are you sure you want to delete "${deleteTarget?.title}"?`}
      />
    </div>
  );
};

export default JournalPage;
