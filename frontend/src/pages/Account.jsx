import React, { useState } from 'react';
import { KeyRound, CircleCheck, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/useAuth';

const Account = () => {
  const { user, changePassword } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState(null);
  const [saving, setSaving] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setMessage(null);
    if (newPassword !== confirmPassword) {
      setMessage({ type: 'error', text: 'New passwords do not match.' });
      return;
    }
    if (newPassword.length < 12 || new TextEncoder().encode(newPassword).length > 72) {
      setMessage({ type: 'error', text: 'Use a password from 12 to 72 UTF-8 bytes.' });
      return;
    }

    setSaving(true);
    try {
      const result = await changePassword({ currentPassword, newPassword });
      if (result?.success) {
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setMessage({ type: 'success', text: 'Password changed. Other active sessions have been signed out.' });
      } else {
        setMessage({ type: 'error', text: result?.error || 'Unable to change password.' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: error?.response?.data?.error || 'Unable to change password.' });
    } finally {
      setSaving(false);
    }
  };

  const fieldClass = 'w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20';

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#f8f9fa] px-4 py-12">
      <section className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-saas-lg sm:p-8">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-blue-50 p-3 text-primary"><KeyRound size={20} /></div>
          <div>
            <h1 className="text-xl font-extrabold text-[#151e2e]">Account security</h1>
            <p className="text-sm text-slate-500">Signed in as {user?.email}</p>
          </div>
        </div>

        {message && (
          <div role="status" className={`mb-5 flex items-start gap-2 rounded-xl border p-3 text-sm ${message.type === 'success' ? 'border-green-200 bg-green-50 text-green-800' : 'border-red-200 bg-red-50 text-red-700'}`}>
            {message.type === 'success' ? <CircleCheck size={17} className="mt-0.5 shrink-0" /> : <AlertCircle size={17} className="mt-0.5 shrink-0" />}
            <span>{message.text}</span>
          </div>
        )}

        <form onSubmit={submit} className="space-y-4">
          <label className="block text-sm font-semibold text-slate-700">
            Current password
            <input className={`${fieldClass} mt-1.5`} type="password" autoComplete="current-password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} required />
          </label>
          <label className="block text-sm font-semibold text-slate-700">
            New password
            <input className={`${fieldClass} mt-1.5`} type="password" autoComplete="new-password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} minLength={12} required />
          </label>
          <label className="block text-sm font-semibold text-slate-700">
            Confirm new password
            <input className={`${fieldClass} mt-1.5`} type="password" autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} minLength={12} required />
          </label>
          <p className="text-xs text-slate-500">Use 12 to 72 UTF-8 bytes. Changing your password signs out other active sessions.</p>
          <button type="submit" disabled={saving} className="w-full rounded-xl bg-primary px-4 py-3 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-60">
            {saving ? 'Updating password…' : 'Change password'}
          </button>
        </form>
      </section>
    </div>
  );
};

export default Account;
