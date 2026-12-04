import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import AuthShell from '../components/layout/AuthShell';
import { Field, Spinner } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { parseError } from '../api/client';

export default function Login() {
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const local = {};
    if (!form.email.trim()) local.email = 'Email is required';
    if (!form.password) local.password = 'Password is required';
    setErrors(local);
    if (Object.keys(local).length) return;

    setLoading(true);
    setFormError('');
    try {
      await login(form);
    } catch (err) {
      const { message, fields } = parseError(err);
      setErrors(fields);
      setFormError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Welcome back" subtitle="Log in to see today's plan and progress.">
      <form onSubmit={submit} className="space-y-4" noValidate>
        {formError && (
          <div className="flex items-start gap-2 rounded-md bg-clay-50 border border-clay-600/20 px-3 py-2.5 text-sm text-clay-600">
            <AlertCircle className="size-4 mt-0.5 shrink-0" /> {formError}
          </div>
        )}
        <Field label="Email" error={errors.email} htmlFor="email">
          <input
            id="email"
            type="email"
            autoComplete="email"
            className={`input ${errors.email ? 'input-error' : ''}`}
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </Field>
        <Field label="Password" error={errors.password} htmlFor="password">
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            className={`input ${errors.password ? 'input-error' : ''}`}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        </Field>
        <button className="btn-primary w-full h-10" disabled={loading}>
          {loading && <Spinner />} Log in
        </button>
      </form>
      <p className="text-sm text-muted mt-6">
        New to NutriWell?{' '}
        <Link to="/register" className="text-forest-700 font-medium hover:underline">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}
