import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { KeyRound, Eye, EyeOff, LogOut, Trash2, ShieldAlert, Sliders } from 'lucide-react';
import api, { extractErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import FormField, { inputBaseClass } from '../components/ui/FormField';

const SettingsPage = () => {
  const { user, updateUser, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  // Preferences state
  const [weeklyGoalHours, setWeeklyGoalHours] = useState(
    user?.preferences?.weeklyGoalHours ?? 5
  );
  const [savingPrefs, setSavingPrefs] = useState(false);

  // Change Password state
  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [pwErrors, setPwErrors] = useState({});
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [savingPw, setSavingPw] = useState(false);

  // Delete account modal
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleting, setDeleting] = useState(false);

  const handleSavePreferences = async (e) => {
    e.preventDefault();
    setSavingPrefs(true);
    try {
      const { data } = await api.put('/profile/preferences', {
        weeklyGoalHours: Number(weeklyGoalHours) || 5,
      });
      updateUser(data.user);
      toast.success('Account preferences saved');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to save preferences'));
    } finally {
      setSavingPrefs(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!pwForm.currentPassword) errs.currentPassword = 'Current password is required';
    if (!pwForm.newPassword || pwForm.newPassword.length < 6) {
      errs.newPassword = 'New password must be at least 6 characters';
    }
    if (pwForm.confirmPassword !== pwForm.newPassword) {
      errs.confirmPassword = 'Passwords do not match';
    }
    setPwErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSavingPw(true);
    try {
      await api.put('/profile/password', {
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      toast.success('Password updated successfully');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to update password'));
    } finally {
      setSavingPw(false);
    }
  };

  const handleLogout = () => {
    logout();
    toast.info('Logged out successfully');
    navigate('/login');
  };

  const handleDeleteAccount = async (e) => {
    e.preventDefault();
    if (!deletePassword) {
      toast.error('Please enter your password to confirm account deletion');
      return;
    }
    setDeleting(true);
    try {
      await api.delete('/profile', { data: { password: deletePassword } });
      logout();
      toast.info('Your account and all records have been deleted.');
      navigate('/');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete account'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Settings</h1>
        <p className="text-sm text-slate-500 mt-1">
          Manage your account preferences, security, and session.
        </p>
      </div>

      {/* Account Preferences */}
      <Card>
        <div className="flex items-center gap-2 mb-4">
          <Sliders className="w-5 h-5 text-sage-600" />
          <h2 className="text-lg font-bold text-slate-900">Account Preferences</h2>
        </div>
        <form onSubmit={handleSavePreferences} className="space-y-4">
          <FormField
            label="Weekly Hobby Time Target (hours)"
            hint="Used as a personal benchmark for your weekly hobby routine."
          >
            <input
              type="number"
              min="1"
              max="100"
              value={weeklyGoalHours}
              onChange={(e) => setWeeklyGoalHours(e.target.value)}
              className={`${inputBaseClass} max-w-xs`}
            />
          </FormField>
          <Button type="submit" loading={savingPrefs}>
            Save Preferences
          </Button>
        </form>
      </Card>

      {/* Change Password */}
      <Card>
        <div className="flex items-center gap-2 mb-4">
          <KeyRound className="w-5 h-5 text-sage-600" />
          <h2 className="text-lg font-bold text-slate-900">Change Password</h2>
        </div>

        <form onSubmit={handlePasswordChange} className="space-y-4">
          <FormField label="Current Password" error={pwErrors.currentPassword} required>
            <div className="relative">
              <input
                type={showCurrent ? 'text' : 'password'}
                value={pwForm.currentPassword}
                onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                className={`${inputBaseClass} pr-10`}
                placeholder="Enter current password"
              />
              <button
                type="button"
                onClick={() => setShowCurrent((p) => !p)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </FormField>

          <FormField
            label="New Password"
            error={pwErrors.newPassword}
            hint="Minimum 6 characters"
            required
          >
            <div className="relative">
              <input
                type={showNew ? 'text' : 'password'}
                value={pwForm.newPassword}
                onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                className={`${inputBaseClass} pr-10`}
                placeholder="Enter new password"
              />
              <button
                type="button"
                onClick={() => setShowNew((p) => !p)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </FormField>

          <FormField label="Confirm New Password" error={pwErrors.confirmPassword} required>
            <input
              type="password"
              value={pwForm.confirmPassword}
              onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
              className={inputBaseClass}
              placeholder="Confirm new password"
            />
          </FormField>

          <Button type="submit" loading={savingPw}>
            Update Password
          </Button>
        </form>
      </Card>

      {/* Session & Danger Zone */}
      <Card className="border-rose-100">
        <div className="flex items-center gap-2 mb-4">
          <ShieldAlert className="w-5 h-5 text-rose-600" />
          <h2 className="text-lg font-bold text-slate-900">Session &amp; Danger Zone</h2>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-5 border-b border-slate-100">
          <div>
            <p className="text-sm font-bold text-slate-800">Sign out of HobbyTrack</p>
            <p className="text-xs text-slate-500">End your current session on this device.</p>
          </div>
          <Button variant="outline" icon={LogOut} onClick={handleLogout}>
            Logout
          </Button>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-rose-700">Delete Account</p>
            <p className="text-xs text-slate-500">
              Permanently remove your account, hobbies, activities, goals, and journal entries.
            </p>
          </div>
          <Button variant="danger" icon={Trash2} onClick={() => setDeleteOpen(true)}>
            Delete Account
          </Button>
        </div>
      </Card>

      {/* Confirm Account Deletion Modal */}
      <Modal
        isOpen={deleteOpen}
        onClose={() => {
          setDeleteOpen(false);
          setDeletePassword('');
        }}
        title="Delete Your Account"
        subtitle="This permanently deletes all of your HobbyTrack data."
        size="sm"
      >
        <form onSubmit={handleDeleteAccount} className="space-y-4">
          <p className="text-sm text-slate-600">
            Enter your current password to permanently delete your account. This action cannot be
            undone.
          </p>
          <FormField label="Password" required>
            <input
              type="password"
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
              placeholder="Enter your password"
              className={inputBaseClass}
            />
          </FormField>
          <div className="flex items-center justify-end gap-3 pt-2">
            <Button
              variant="outline"
              onClick={() => {
                setDeleteOpen(false);
                setDeletePassword('');
              }}
            >
              Cancel
            </Button>
            <Button type="submit" variant="danger" loading={deleting}>
              Permanently Delete
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default SettingsPage;
