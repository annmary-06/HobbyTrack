import React, { useEffect, useMemo, useState, useCallback } from 'react';
import {
  Plus,
  Target,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Pencil,
  Trash2,
  PlusCircle,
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
import { GOAL_TARGET_TYPES, formatDate, toDateInputValue } from '../utils/constants';

const initialForm = {
  title: '',
  hobby: '',
  description: '',
  targetValue: 10,
  currentProgress: 0,
  targetType: 'hours',
  deadline: toDateInputValue(new Date(Date.now() + 14 * 86400000)),
};

const GoalsPage = () => {
  const [goals, setGoals] = useState([]);
  const [hobbies, setHobbies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');

  const [formOpen, setFormOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const toast = useToast();

  const fetchData = useCallback(async () => {
    try {
      const [gRes, hRes] = await Promise.all([api.get('/goals'), api.get('/hobbies')]);
      setGoals(gRes.data.goals || []);
      setHobbies(hRes.data.hobbies || []);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load goals'));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const counts = useMemo(() => {
    const completed = goals.filter((g) => g.status === 'Completed').length;
    const pending = goals.filter((g) => g.status === 'Pending').length;
    const overdue = goals.filter((g) => g.status === 'Overdue').length;
    const rate = goals.length > 0 ? Math.round((completed / goals.length) * 100) : 0;
    return { completed, pending, overdue, total: goals.length, rate };
  }, [goals]);

  const filteredGoals = useMemo(() => {
    if (statusFilter === 'All') return goals;
    return goals.filter((g) => g.status === statusFilter);
  }, [goals, statusFilter]);

  const openCreate = () => {
    setEditingGoal(null);
    setForm({
      ...initialForm,
      hobby: hobbies[0]?._id || '',
    });
    setFormErrors({});
    setFormOpen(true);
  };

  const openEdit = (goal) => {
    setEditingGoal(goal);
    setForm({
      title: goal.title,
      hobby: goal.hobby?._id || goal.hobby || '',
      description: goal.description || '',
      targetValue: goal.targetValue,
      currentProgress: goal.currentProgress,
      targetType: goal.targetType || 'hours',
      deadline: toDateInputValue(goal.deadline),
    });
    setFormErrors({});
    setFormOpen(true);
  };

  const validate = () => {
    const errs = {};
    if (!form.title.trim()) errs.title = 'Goal title is required';
    if (!form.hobby) errs.hobby = 'Related hobby is required';
    if (!form.targetValue || Number(form.targetValue) <= 0) {
      errs.targetValue = 'Target value must be greater than 0';
    }
    if (Number(form.currentProgress) < 0) {
      errs.currentProgress = 'Progress cannot be negative';
    }
    if (!form.deadline) errs.deadline = 'Deadline is required';
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    const payload = {
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
      targetValue: Number(form.targetValue),
      currentProgress: Number(form.currentProgress) || 0,
    };

    try {
      if (editingGoal) {
        await api.put(`/goals/${editingGoal._id}`, payload);
        toast.success('Goal updated');
      } else {
        await api.post('/goals', payload);
        toast.success('Goal created!');
      }
      setFormOpen(false);
      await fetchData();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to save goal'));
    } finally {
      setSaving(false);
    }
  };

  const handleQuickIncrement = async (goal, delta = 1) => {
    const nextProgress = Math.max(0, (goal.currentProgress || 0) + delta);
    try {
      await api.put(`/goals/${goal._id}`, { currentProgress: nextProgress });
      toast.success(
        nextProgress >= goal.targetValue ? 'Goal completed! 🎉' : 'Progress updated'
      );
      await fetchData();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not update progress'));
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/goals/${deleteTarget._id}`);
      toast.success('Goal deleted');
      setDeleteTarget(null);
      await fetchData();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete goal'));
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading your goals..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Goals Management</h1>
          <p className="text-sm text-slate-500 mt-1">
            Set meaningful milestones and watch your completion rate grow.
          </p>
        </div>
        <Button icon={Plus} onClick={openCreate} disabled={hobbies.length === 0}>
          Create Goal
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card padding="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Completed Goals</span>
            <CheckCircle2 className="w-4 h-4 text-sage-600" />
          </div>
          <p className="text-2xl font-extrabold text-slate-900 mt-2">{counts.completed}</p>
        </Card>
        <Card padding="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Pending Goals</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-extrabold text-slate-900 mt-2">{counts.pending}</p>
        </Card>
        <Card padding="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Overdue Goals</span>
            <AlertTriangle className="w-4 h-4 text-rose-500" />
          </div>
          <p className="text-2xl font-extrabold text-slate-900 mt-2">{counts.overdue}</p>
        </Card>
        <Card padding="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Completion Rate</span>
            <Target className="w-4 h-4 text-sage-600" />
          </div>
          <p className="text-2xl font-extrabold text-sage-700 mt-2">{counts.rate}%</p>
        </Card>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {['All', 'Pending', 'Completed', 'Overdue'].map((tab) => (
          <button
            key={tab}
            onClick={() => setStatusFilter(tab)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
              statusFilter === tab
                ? 'bg-sage-600 text-white shadow-sm'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-sage-50'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Goals Grid */}
      {goals.length === 0 ? (
        <EmptyState
          icon={Target}
          title="No goals created yet"
          description="Set your first hobby goal — like practicing 20 hours of guitar or reading 12 books this year."
          actionLabel={hobbies.length > 0 ? 'Create Your First Goal' : undefined}
          onAction={hobbies.length > 0 ? openCreate : undefined}
        />
      ) : filteredGoals.length === 0 ? (
        <EmptyState
          icon={Target}
          title={`No ${statusFilter.toLowerCase()} goals`}
          description="Switch filter tabs or create a new goal."
        />
      ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {filteredGoals.map((goal) => {
            const pct = Math.min(
              100,
              Math.round(((goal.currentProgress || 0) / (goal.targetValue || 1)) * 100)
            );
            const tone =
              goal.status === 'Completed'
                ? 'green'
                : goal.status === 'Overdue'
                ? 'rose'
                : 'amber';

            return (
              <Card key={goal._id} hover className="flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-xs font-semibold text-sage-700">
                        {goal.hobby?.name || 'Hobby'}
                      </span>
                      <h3 className="text-lg font-bold text-slate-900 mt-0.5">{goal.title}</h3>
                    </div>
                    <Badge tone={tone}>{goal.status}</Badge>
                  </div>

                  {goal.description && (
                    <p className="text-sm text-slate-500">{goal.description}</p>
                  )}

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-slate-600">
                        {goal.currentProgress} / {goal.targetValue} {goal.targetType}
                      </span>
                      <span className="text-sage-700">{pct}%</span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          goal.status === 'Completed'
                            ? 'bg-sage-600'
                            : goal.status === 'Overdue'
                            ? 'bg-rose-500'
                            : 'bg-sage-500'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
                  <span className="text-xs text-slate-400">
                    Deadline: {formatDate(goal.deadline)}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {goal.status !== 'Completed' && (
                      <Button
                        variant="secondary"
                        size="sm"
                        icon={PlusCircle}
                        onClick={() => handleQuickIncrement(goal, 1)}
                      >
                        +1 {goal.targetType}
                      </Button>
                    )}
                    <button
                      onClick={() => openEdit(goal)}
                      className="p-2 rounded-xl text-slate-500 hover:text-sage-700 hover:bg-sage-50"
                      aria-label="Edit goal"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(goal)}
                      className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50"
                      aria-label="Delete goal"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingGoal ? 'Edit Goal' : 'Create New Goal'}
        subtitle="Define a clear target and deadline for your hobby."
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <FormField label="Goal Title" error={formErrors.title} required>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g., Complete 10 watercolor landscapes"
                className={inputBaseClass}
              />
            </FormField>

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
          </div>

          <FormField label="Goal Description">
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe what achieving this milestone looks like..."
              className={inputBaseClass}
            />
          </FormField>

          <div className="grid sm:grid-cols-3 gap-4">
            <FormField label="Target Value" error={formErrors.targetValue} required>
              <input
                type="number"
                min="1"
                step="any"
                value={form.targetValue}
                onChange={(e) => setForm({ ...form, targetValue: e.target.value })}
                className={inputBaseClass}
              />
            </FormField>

            <FormField label="Current Progress" error={formErrors.currentProgress}>
              <input
                type="number"
                min="0"
                step="any"
                value={form.currentProgress}
                onChange={(e) => setForm({ ...form, currentProgress: e.target.value })}
                className={inputBaseClass}
              />
            </FormField>

            <FormField label="Target Type" required>
              <select
                value={form.targetType}
                onChange={(e) => setForm({ ...form, targetType: e.target.value })}
                className={inputBaseClass}
              >
                {GOAL_TARGET_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </FormField>
          </div>

          <FormField label="Deadline" error={formErrors.deadline} required>
            <input
              type="date"
              value={form.deadline}
              onChange={(e) => setForm({ ...form, deadline: e.target.value })}
              className={inputBaseClass}
            />
          </FormField>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <Button variant="outline" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {editingGoal ? 'Save Changes' : 'Create Goal'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Goal"
        message={`Are you sure you want to delete the goal "${deleteTarget?.title}"?`}
      />
    </div>
  );
};

export default GoalsPage;
