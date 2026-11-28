import React, { useEffect, useMemo, useState, useCallback } from 'react';
import {
  Plus,
  Search,
  SlidersHorizontal,
  Clock,
  Calendar,
  Target,
  BookHeart,
  X,
} from 'lucide-react';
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
import HobbyCard from '../components/hobbies/HobbyCard';
import { EmptyHobbyIllustration } from '../components/ui/Illustrations';
import {
  HOBBY_CATEGORIES,
  CATEGORY_MAP,
  formatDate,
  formatDuration,
  toDateInputValue,
} from '../utils/constants';

const initialForm = {
  name: '',
  category: HOBBY_CATEGORIES[0].name,
  description: '',
  coverImage: '',
  startDate: toDateInputValue(),
  status: 'Active',
};

const HobbiesPage = () => {
  const [hobbies, setHobbies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');

  const [formOpen, setFormOpen] = useState(false);
  const [editingHobby, setEditingHobby] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [detailHobby, setDetailHobby] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const toast = useToast();

  const fetchHobbies = useCallback(async () => {
    try {
      const { data } = await api.get('/hobbies');
      setHobbies(data.hobbies || []);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load hobbies'));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchHobbies();
  }, [fetchHobbies]);

  const filteredHobbies = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = hobbies.filter((h) => {
      const matchesCat = categoryFilter === 'All' || h.category === categoryFilter;
      const matchesSearch =
        !q ||
        h.name.toLowerCase().includes(q) ||
        (h.description || '').toLowerCase().includes(q) ||
        h.category.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });

    list.sort((a, b) => {
      if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
      if (sortBy === 'name-desc') return b.name.localeCompare(a.name);
      if (sortBy === 'oldest') return new Date(a.startDate) - new Date(b.startDate);
      return new Date(b.startDate) - new Date(a.startDate);
    });
    return list;
  }, [hobbies, search, categoryFilter, sortBy]);

  const openCreateModal = () => {
    setEditingHobby(null);
    setForm(initialForm);
    setFormErrors({});
    setFormOpen(true);
  };

  const openEditModal = (hobby) => {
    setEditingHobby(hobby);
    setForm({
      name: hobby.name,
      category: hobby.category,
      description: hobby.description || '',
      coverImage: hobby.coverImage || '',
      startDate: toDateInputValue(hobby.startDate),
      status: hobby.status || 'Active',
    });
    setFormErrors({});
    setFormOpen(true);
  };

  const openDetails = async (hobby) => {
    setDetailHobby({ hobby, activities: [], goals: [], journals: [] });
    setDetailLoading(true);
    try {
      const { data } = await api.get(`/hobbies/${hobby._id}`);
      setDetailHobby(data);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load hobby details'));
    } finally {
      setDetailLoading(false);
    }
  };

  const validateForm = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Hobby name is required';
    if (!form.category) errs.category = 'Category is required';
    if (!form.startDate) errs.startDate = 'Start date is required';
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSaving(true);
    try {
      if (editingHobby) {
        await api.put(`/hobbies/${editingHobby._id}`, form);
        toast.success('Hobby updated successfully');
      } else {
        await api.post('/hobbies', form);
        toast.success('New hobby added!');
      }
      setFormOpen(false);
      await fetchHobbies();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not save hobby'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/hobbies/${deleteTarget._id}`);
      toast.success('Hobby deleted');
      setDeleteTarget(null);
      await fetchHobbies();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not delete hobby'));
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading your hobbies..." />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">My Hobbies</h1>
          <p className="text-sm text-slate-500 mt-1">
            Organize your creative interests, track status, and explore details.
          </p>
        </div>
        <Button icon={Plus} onClick={openCreateModal}>
          Add Hobby
        </Button>
      </div>

      {/* Filters & Search */}
      <Card padding="p-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search hobbies by name or description..."
              className={`${inputBaseClass} pl-10`}
            />
          </div>
          <div className="md:col-span-4 relative">
            <SlidersHorizontal className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className={`${inputBaseClass} pl-10`}
            >
              <option value="All">All Categories</option>
              {HOBBY_CATEGORIES.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-3">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className={inputBaseClass}
              aria-label="Sort hobbies"
            >
              <option value="newest">Newest Start Date</option>
              <option value="oldest">Oldest Start Date</option>
              <option value="name-asc">Name (A–Z)</option>
              <option value="name-desc">Name (Z–A)</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Hobby Grid */}
      {hobbies.length === 0 ? (
        <EmptyState
          illustration={<EmptyHobbyIllustration />}
          title="No hobbies yet"
          description="Add your first hobby to start logging sessions, setting goals, and building your personal journal."
          actionLabel="Add Your First Hobby"
          onAction={openCreateModal}
        />
      ) : filteredHobbies.length === 0 ? (
        <EmptyState
          title="No matching hobbies"
          description="Try clearing your search or selecting a different category filter."
          actionLabel="Reset Filters"
          onAction={() => {
            setSearch('');
            setCategoryFilter('All');
          }}
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredHobbies.map((hobby) => (
            <HobbyCard
              key={hobby._id}
              hobby={hobby}
              onView={openDetails}
              onEdit={openEditModal}
              onDelete={setDeleteTarget}
            />
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingHobby ? 'Edit Hobby' : 'Add New Hobby'}
        subtitle="Keep your hobby details fresh and organized."
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <FormField label="Hobby Name" error={formErrors.name} required>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g., Watercolor Painting"
                className={inputBaseClass}
              />
            </FormField>

            <FormField label="Category" error={formErrors.category} required>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className={inputBaseClass}
              >
                {HOBBY_CATEGORIES.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </FormField>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <FormField label="Start Date" error={formErrors.startDate} required>
              <input
                type="date"
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                className={inputBaseClass}
              />
            </FormField>

            <FormField label="Status">
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className={inputBaseClass}
              >
                <option value="Active">Active</option>
                <option value="Paused">Paused</option>
              </select>
            </FormField>
          </div>

          <FormField label="Description">
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="What do you love about this hobby? What are you exploring?"
              className={inputBaseClass}
            />
          </FormField>

          <ImageUploadField
            label="Cover Image"
            value={form.coverImage}
            onChange={(url) => setForm({ ...form, coverImage: url })}
          />

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <Button variant="outline" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {editingHobby ? 'Save Changes' : 'Create Hobby'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Hobby Detail Modal */}
      <Modal
        isOpen={Boolean(detailHobby)}
        onClose={() => setDetailHobby(null)}
        title={detailHobby?.hobby?.name || 'Hobby Details'}
        subtitle={detailHobby?.hobby?.category}
        size="lg"
      >
        {detailLoading ? (
          <LoadingSpinner label="Loading hobby overview..." />
        ) : detailHobby?.hobby ? (
          <div className="space-y-5">
            {detailHobby.hobby.coverImage ? (
              <img
                src={detailHobby.hobby.coverImage}
                alt={detailHobby.hobby.name}
                className="w-full h-52 object-cover rounded-2xl"
              />
            ) : (
              (() => {
                const cat =
                  CATEGORY_MAP[detailHobby.hobby.category] || CATEGORY_MAP['Other Interests'];
                const CatIcon = cat.icon;
                return (
                  <div
                    className={`w-full h-36 rounded-2xl bg-gradient-to-br ${cat.gradient} flex items-center justify-center`}
                  >
                    <CatIcon className={`w-12 h-12 ${cat.text}`} />
                  </div>
                );
              })()
            )}

            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={detailHobby.hobby.status === 'Active' ? 'green' : 'amber'}>
                {detailHobby.hobby.status}
              </Badge>
              <Badge tone="slate" icon={Calendar}>
                Started {formatDate(detailHobby.hobby.startDate)}
              </Badge>
              <Badge tone="sky" icon={Clock}>
                Total: {formatDuration(detailHobby.hobby.totalMinutes || 0)}
              </Badge>
            </div>

            {detailHobby.hobby.description && (
              <p className="text-sm text-slate-600 leading-relaxed bg-cream-50 p-4 rounded-2xl border border-slate-100">
                {detailHobby.hobby.description}
              </p>
            )}

            <div className="grid sm:grid-cols-3 gap-3 text-center">
              <div className="p-3.5 rounded-2xl bg-sage-50 border border-sage-100">
                <Clock className="w-4 h-4 text-sage-600 mx-auto mb-1" />
                <p className="text-lg font-bold text-slate-900">
                  {detailHobby.activities?.length || 0}
                </p>
                <p className="text-xs text-slate-500">Logged Sessions</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-pastel-butter/60 border border-amber-100">
                <Target className="w-4 h-4 text-amber-700 mx-auto mb-1" />
                <p className="text-lg font-bold text-slate-900">
                  {detailHobby.goals?.length || 0}
                </p>
                <p className="text-xs text-slate-500">Goals</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-pastel-blush/60 border border-rose-100">
                <BookHeart className="w-4 h-4 text-rose-600 mx-auto mb-1" />
                <p className="text-lg font-bold text-slate-900">
                  {detailHobby.journals?.length || 0}
                </p>
                <p className="text-xs text-slate-500">Journal Entries</p>
              </div>
            </div>

            {detailHobby.activities?.length > 0 && (
              <div>
                <h4 className="text-sm font-bold text-slate-800 mb-2">Recent Sessions</h4>
                <div className="space-y-2 max-h-44 overflow-y-auto scrollbar-thin">
                  {detailHobby.activities.slice(0, 5).map((a) => (
                    <div
                      key={a._id}
                      className="flex items-center justify-between text-xs p-3 rounded-xl bg-cream-50 border border-slate-100"
                    >
                      <div className="min-w-0 pr-3">
                        <p className="font-semibold text-slate-700">{formatDate(a.date)}</p>
                        {a.notes && <p className="text-slate-500 truncate">{a.notes}</p>}
                      </div>
                      <Badge tone="green">{formatDuration(a.durationMinutes)}</Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : null}
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Hobby"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? Associated activities, goals, and journal references for this hobby will also be removed.`}
      />
    </div>
  );
};

export default HobbiesPage;
