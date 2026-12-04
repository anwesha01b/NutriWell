import { useState } from 'react';
import { Save, KeyRound } from 'lucide-react';
import { PageHeader, Card, Field, Spinner } from '../components/ui';
import PreferenceFields, { normalizePrefs } from '../components/PreferenceFields';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { authApi } from '../api/endpoints';
import { parseError } from '../api/client';

function PasswordCard() {
  const toast = useToast();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (form.newPassword.length < 6) return setErrors({ newPassword: 'New password must be at least 6 characters' });
    setSaving(true);
    setErrors({});
    try {
      await authApi.changePassword(form);
      setForm({ currentPassword: '', newPassword: '' });
      toast.success('Password updated');
    } catch (err) {
      const { message, fields } = parseError(err);
      setErrors(Object.keys(fields).length ? fields : { currentPassword: message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card title="Change password">
      <form onSubmit={submit} noValidate className="space-y-4">
        <Field label="Current password" error={errors.currentPassword} htmlFor="cur-pw">
          <input
            id="cur-pw"
            type="password"
            autoComplete="current-password"
            className={`input ${errors.currentPassword ? 'input-error' : ''}`}
            value={form.currentPassword}
            onChange={(e) => setForm({ ...form, currentPassword: e.target.value })}
          />
        </Field>
        <Field label="New password" error={errors.newPassword} htmlFor="new-pw">
          <input
            id="new-pw"
            type="password"
            autoComplete="new-password"
            className={`input ${errors.newPassword ? 'input-error' : ''}`}
            value={form.newPassword}
            onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
          />
        </Field>
        <button className="btn-secondary" disabled={saving}>
          {saving ? <Spinner /> : <KeyRound className="size-4" />} Update password
        </button>
      </form>
    </Card>
  );
}

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const toast = useToast();
  const [name, setName] = useState(user.name);
  const [prefs, setPrefs] = useState(user.preferences);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      await updateProfile({ name: name.trim(), preferences: normalizePrefs(prefs) });
      toast.success('Profile saved');
    } catch (err) {
      const { message, fields } = parseError(err);
      setErrors(Object.fromEntries(Object.entries(fields).map(([k, v]) => [k.replace('preferences.', ''), v])));
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader title="Profile & Preferences" description="Your targets are used as defaults for new meal plans and analytics." />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] items-start">
        <Card title="Personal details & daily targets">
          <form onSubmit={submit} noValidate className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name" error={errors.name} htmlFor="p-name">
                <input
                  id="p-name"
                  className={`input ${errors.name ? 'input-error' : ''}`}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </Field>
              <Field label="Email" hint="Email can't be changed." htmlFor="p-email">
                <input id="p-email" className="input bg-sage-50 text-muted" value={user.email} disabled />
              </Field>
            </div>
            <div className="border-t border-line pt-5">
              <PreferenceFields value={prefs} onChange={setPrefs} errors={errors} idPrefix="profile" />
            </div>
            <div className="flex justify-end border-t border-line pt-5">
              <button className="btn-primary" disabled={saving}>
                {saving ? <Spinner /> : <Save className="size-4" />} Save changes
              </button>
            </div>
          </form>
        </Card>
        <div className="space-y-6">
          <PasswordCard />
          <Card title="About your targets">
            <ul className="text-[13px] text-muted space-y-2 list-disc pl-4">
              <li>A common protein guide is about 0.8–1 g per kg of body weight; more if you train.</li>
              <li>The optimiser keeps calories within about ±8% of your target.</li>
              <li>The budget covers raw ingredients only, at illustrative sample prices.</li>
            </ul>
          </Card>
        </div>
      </div>
    </>
  );
}
