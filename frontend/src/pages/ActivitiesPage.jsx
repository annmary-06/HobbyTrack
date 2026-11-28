import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { Plus, Clock, Calendar, Pencil, Trash2, Search } from 'lucide-react';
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
import { formatDate, formatDuration, toDateInputValue } from '../utils/constants';

const initialForm = {
  hobby: '',
  date: toDateInputValue(),
  hours: 1,
  minutes: 0,
  notes: '',
};

const ActivitiesPage = () => {
  const [activities, setActivities] = useState([]);
  const [hobbies, setHobbies] = useState([]);
  const [loading, setLoading] = useState(true);

  const [hobbyFilter, setHobbyFilter] = useState('All');
  const [search, setSearch] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const toast = useToast();

  const fetchData = useCallback(async () => {
    try {
      const [actRes, hobRes] = await Promise.all([api.get('/activities'), api.get('/hobbies')]);
      setActivities(actRes.data.activities || []);
      setHobbies(hobRes.data.hobbies || []);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load activity records'));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Calculate total time spent per hobby dynamically from activities
  const hobbyTotals = useMemo(() => {
    const map = {};
    activities.forEach((act) => {
      const id = act.hobby?._id || act.hobby;
      const name = act.hobby?.name || 'Unknown Hobby';
      if (!id) return;
      if (!map[id]) map[id] = { id, name, totalMinutes: 0, sessions: 0 };
      map[id].totalMinutes += act.durationMinutes || 0;
      map[id].sessions += 1;
    });
    return Object.values(map).sort((a, b) => b.totalMinutes - a.totalMinutes);
  }, [activities]);

  const filteredActivities = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activities.filter((act) => {
      const hId = act.hobby?._id || act.hobby;
      const matchesHobby = hobbyFilter === 'All' || hId === hobbyFilter;
      const matchesSearch =
        !q ||
        (act.notes || '').toLowerCase().includes(q) ||
        (act.hobby?.name || '').toLowerCase().includes(q);
      return matchesHobby && matchesSearch;
    });
  }, [activities, hobbyFilter, search]);

  const openCreateModal = () => {
    setEditingActivity(null);
    setForm({
      ...initialForm,
      hobby: hobbies[0]?._id || '',
    });
    setFormErrors({});
    setFormOpen(true);
  };

  const openEditModal = (act) => {
    const total = act.durationMinutes || 0;
    setEditingActivity(act);
    setForm({
      hobby: act.hobby?._id || act.hobby || '',
      date: toDateInputValue(act.date),
      hours: Math.floor(total / 60),
      minutes: total % 60,
      notes: act.notes || '',
    });
    setFormErrors({});
    setFormOpen(true);
  };

  const validate = () => {
    const errs = {};
    if (!form.hobby) errs.hobby = 'Please select a hobby';
    if (!form.date) errs.date = 'Activity date is required';
    const hrs = Number(form.hours) || 0;
    const mins = Number(form.minutes) || 0;
    if (hrs < 0 || mins < 0 || mins > 59) {
      errs.duration = 'Enter valid hours (0+) and minutes (0–59)';
    } else if (hrs * 60 + mins <= 0) {
      errs.duration = 'Duration must be at least 1 minute';
    }
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    const payload = {
      hobby: form.hobby,
      date: form.date,
      hours: Number(form.hours) || 0,
      minutes: Number(form.minutes) || 0,
      durationMinutes: (Number(form.hours) || 0) * 60 + (Number(form.minutes) || 0),
      notes: form.notes.trim(),
    };

    try {
      if (editingActivity) {
        await api.put(`/activities/${editingActivity._id}`, payload);
        toast.success('Activity updated');
      } else {
        await api.post('/activities', payload);
        toast.success('Activity logged!');
      }
      setFormOpen(false);
      await fetchData();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to save activity'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/activities/${deleteTarget._id}`);
      toast.success('Activity deleted');
      setDeleteTarget(null);
      await fetchData();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete activity'));
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading activity log..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Activity Tracker</h1>
          <p className="text-sm text-slate-500 mt-1">
            Record every practice session and automatically track total time per hobby.
          </p>
        </div>
        <Button icon={Plus} onClick={openCreateModal} disabled={hobbies.length === 0}>
          Log Activity
        </Button>
      </div>

      {hobbies.length === 0 && (
        <Card className="bg-amber-50/70 border-amber-200">
          <p className="text-sm text-amber-800 font-medium">
            Create at least one hobby in <strong>My Hobbies</strong> before logging activities.
          </p>
        </Card>
      )}

      {/* Time Spent Summary per Hobby */}
      {hobbyTotals.length > 0 && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {hobbyTotals.slice(0, 4).map((item) => (
            <Card key={item.id} padding="p-4" hover>
              <p className="text-xs font-semibold text-slate-500 truncate">{item.name}</p>
              <p className="text-xl font-extrabold text-sage-700 mt-1">
                {formatDuration(item.totalMinutes)}
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                {item.sessions} session{item.sessions === 1 ? '' : 's'}
              </p>
            </Card>
          ))}
        </div>
      )}

      {/* Filters */}
      <Card padding="p-4">
        <div className="grid sm:grid-cols-2 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search notes or hobby..."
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

      {/* Activity History */}
      {activities.length === 0 ? (
        <EmptyState
          icon={Clock}
          title="No activities logged yet"
          description="Record your first hobby session with duration and notes to start tracking your progress."
          actionLabel={hobbies.length > 0 ? 'Log First Activity' : undefined}
          onAction={hobbies.length > 0 ? openCreateModal : undefined}
        />
      ) : filteredActivities.length === 0 ? (
        <EmptyState
          icon={Clock}
          title="No matching activity records"
          description="Try adjusting your search query or hobby filter."
        />
      ) : (
        <Card padding="p-0" className="overflow-hidden">
          <div className="divide-y divide-slate-100">
            {filteredActivities.map((act) => (
              <div
                key={act._id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-cream-50/70 transition-colors"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-slate-900">
                      {act.hobby?.name || 'Deleted Hobby'}
                    </h3>
                    {act.hobby?.category && <Badge tone="slate">{act.hobby.category}</Badge>}
                    <Badge tone="green" icon={Clock}>
                      {formatDuration(act.durationMinutes)}
                    </Badge>
                  </div>
                  {act.notes && <p className="text-sm text-slate-600">{act.notes}</p>}
                  <p className="text-xs text-slate-400 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    {formatDate(act.date)}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <Button
                    variant="ghost"
                    size="sm"
                    icon={Pencil}
                    onClick={() => openEditModal(act)}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    icon={Trash2}
                    onClick={() => setDeleteTarget(act)}
                    className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                  >
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Create / Edit Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingActivity ? 'Edit Activity Record' : 'Log New Activity'}
        subtitle="Record how much time you spent on your hobby."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField label="Hobby" error={formErrors.hobby} required>
            <select
              value={form.hobby}
              onChange={(e) => setForm({ ...form, hobby: e.target.value })}
              className={inputBaseClass}
            >
              <option value="">Select a hobby</option>
              {hobbies.map((h) => (
                <option key={h._id} value={h._id}>
                  {h.name} ({h.category})
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Activity Date" error={formErrors.date} required>
            <input
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className={inputBaseClass}
            />
          </FormField>

          <FormField label="Duration" error={formErrors.duration} required>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-500 mb-1">Hours</label>
                <input
                  type="number"
                  min="0"
                  max="24"
                  value={form.hours}
                  onChange={(e) => setForm({ ...form, hours: e.target.value })}
                  className={inputBaseClass}
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">Minutes</label>
                <input
                  type="number"
                  min="0"
                  max="59"
                  value={form.minutes}
                  onChange={(e) => setForm({ ...form, minutes: e.target.value })}
                  className={inputBaseClass}
                />
              </div>
            </div>
          </FormField>

          <FormField label="Activity Notes">
            <textarea
              rows={3}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="What did you practice, build, or learn during this session?"
              className={inputBaseClass}
            />
          </FormField>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <Button variant="outline" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {editingActivity ? 'Save Changes' : 'Save Activity'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Activity Record"
        message="Are you sure you want to delete this activity session? Your hobby total time will update automatically."
      />
    </div>
  );
};

export default ActivitiesPage;
