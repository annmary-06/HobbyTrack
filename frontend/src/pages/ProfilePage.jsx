import React, { useState, useEffect } from 'react';
import { Save, Mail, User as UserIcon, Calendar, Sparkles } from 'lucide-react';
import api, { extractErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import FormField, { inputBaseClass } from '../components/ui/FormField';
import ImageUploadField from '../components/ui/ImageUploadField';
import { formatDate, formatDuration } from '../utils/constants';

const ProfilePage = () => {
  const { user, updateUser } = useAuth();
  const toast = useToast();

  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    bio: user?.bio || '',
    avatar: user?.avatar || '',
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        email: user.email || '',
        bio: user.bio || '',
        avatar: user.avatar || '',
      });
    }
  }, [user]);

  useEffect(() => {
    api
      .get('/dashboard')
      .then((res) => setSummary(res.data?.stats))
      .catch(() => {});
  }, []);

  const validate = () => {
    const errs = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      errs.name = 'Name must be at least 2 characters';
    }
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errs.email = 'Valid email address is required';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    try {
      const { data } = await api.put('/profile', {
        name: form.name.trim(),
        email: form.email.trim(),
        bio: form.bio.trim(),
        avatar: form.avatar,
      });
      updateUser(data.user);
      toast.success('Profile updated successfully');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to update profile'));
    } finally {
      setSaving(false);
    }
  };

  const initial = (form.name || 'U').charAt(0).toUpperCase();

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Profile</h1>
        <p className="text-sm text-slate-500 mt-1">
          Manage your personal details and profile photo.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Profile Summary Card */}
        <Card className="lg:col-span-1 flex flex-col items-center text-center space-y-4">
          {form.avatar ? (
            <img
              src={form.avatar}
              alt={form.name}
              className="w-24 h-24 rounded-full object-cover border-4 border-sage-100 shadow-sm"
            />
          ) : (
            <div className="w-24 h-24 rounded-full bg-sage-100 text-sage-700 font-extrabold text-3xl flex items-center justify-center border-4 border-sage-50">
              {initial}
            </div>
          )}

          <div>
            <h2 className="text-lg font-bold text-slate-900">{user?.name}</h2>
            <p className="text-xs text-slate-500 flex items-center justify-center gap-1 mt-0.5">
              <Mail className="w-3.5 h-3.5" />
              {user?.email}
            </p>
            <p className="text-xs text-slate-400 flex items-center justify-center gap-1 mt-1">
              <Calendar className="w-3.5 h-3.5" />
              Member since {formatDate(user?.createdAt)}
            </p>
          </div>

          {user?.bio && (
            <p className="text-xs text-slate-600 italic bg-cream-50 p-3 rounded-xl border border-slate-100 w-full">
              &ldquo;{user.bio}&rdquo;
            </p>
          )}

          {summary && (
            <div className="grid grid-cols-2 gap-2 w-full pt-2 border-t border-slate-100">
              <div className="p-2.5 rounded-xl bg-sage-50">
                <p className="text-base font-bold text-sage-800">{summary.totalHobbies}</p>
                <p className="text-[11px] text-slate-500">Hobbies</p>
              </div>
              <div className="p-2.5 rounded-xl bg-pastel-sky/60">
                <p className="text-base font-bold text-sky-800">
                  {formatDuration(summary.totalMinutes)}
                </p>
                <p className="text-[11px] text-slate-500">Time Logged</p>
              </div>
            </div>
          )}
        </Card>

        {/* Edit Profile Form */}
        <Card className="lg:col-span-2">
          <div className="flex items-center gap-2 mb-5">
            <Sparkles className="w-5 h-5 text-sage-600" />
            <h2 className="text-lg font-bold text-slate-900">Edit Profile Information</h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <FormField label="Full Name" error={errors.name} required>
              <div className="relative">
                <UserIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className={`${inputBaseClass} pl-10`}
                />
              </div>
            </FormField>

            <FormField label="Email Address" error={errors.email} required>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className={`${inputBaseClass} pl-10`}
                />
              </div>
            </FormField>

            <FormField label="Personal Bio / Creative Motto">
              <textarea
                rows={3}
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                placeholder="Share a short bio or what inspires your hobbies..."
                className={inputBaseClass}
              />
            </FormField>

            <ImageUploadField
              label="Profile Picture"
              value={form.avatar}
              onChange={(url) => setForm({ ...form, avatar: url })}
              hint="Upload a square portrait image (PNG, JPG, WEBP)"
            />

            <div className="pt-2 flex justify-end">
              <Button type="submit" loading={saving} icon={Save}>
                Save Profile
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default ProfilePage;
