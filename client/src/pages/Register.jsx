import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft } from 'lucide-react';
import AuthShell from '../components/layout/AuthShell';
import { Field, Spinner } from '../components/ui';
import PreferenceFields, { DEFAULT_PREFS, normalizePrefs } from '../components/PreferenceFields';
import { useAuth } from '../context/AuthContext';
import { parseError } from '../api/client';

export default function Register() {
  const { register } = useAuth();
  const [step, setStep] = useState(1);
  const [account, setAccount] = useState({ name: '', email: '', password: '' });
  const [prefs, setPrefs] = useState(DEFAULT_PREFS);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  const validateAccount = () => {
    const e = {};
    if (account.name.trim().length < 2) e.name = 'Name must be at least 2 characters';
    if (!/^\S+@\S+\.\S+$/.test(account.email)) e.email = 'Enter a valid email address';
    if (account.password.length < 6) e.password = 'Password must be at least 6 characters';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const next = (e) => {
    e.preventDefault();
    if (validateAccount()) setStep(2);
  };

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setFormError('');
    try {
      await register({ ...account, preferences: normalizePrefs(prefs) });
    } catch (err) {
      const { message, fields } = parseError(err);
      // Field errors come back as "preferences.dailyBudget" etc.
      const flat = Object.fromEntries(Object.entries(fields).map(([k, v]) => [k.replace('preferences.', ''), v]));
      setErrors(flat);
      setFormError(message);
      if (flat.email || flat.name || flat.password) setStep(1);
    } finally {
      setLoading(false);
    }
  };

  const errorBox = formError && (
    <div className="flex items-start gap-2 rounded-md bg-clay-50 border border-clay-600/20 px-3 py-2.5 text-sm text-clay-600 mb-4">
      <AlertCircle className="size-4 mt-0.5 shrink-0" /> {formError}
    </div>
  );

  return (
    <AuthShell
      wide={step === 2}
      title={step === 1 ? 'Create your account' : 'Set your daily targets'}
      subtitle={
        step === 1
          ? 'Step 1 of 2 · Your login details.'
          : 'Step 2 of 2 · Used to build your meal plans. You can change these any time.'
      }
    >
      {errorBox}
      {step === 1 ? (
        <form onSubmit={next} className="space-y-4" noValidate>
          <Field label="Full name" error={errors.name} htmlFor="name">
            <input
              id="name"
              autoComplete="name"
              className={`input ${errors.name ? 'input-error' : ''}`}
              value={account.name}
              onChange={(e) => setAccount({ ...account, name: e.target.value })}
            />
          </Field>
          <Field label="Email" error={errors.email} htmlFor="email">
            <input
              id="email"
              type="email"
              autoComplete="email"
              className={`input ${errors.email ? 'input-error' : ''}`}
              value={account.email}
              onChange={(e) => setAccount({ ...account, email: e.target.value })}
            />
          </Field>
          <Field label="Password" error={errors.password} hint="At least 6 characters." htmlFor="password">
            <input
              id="password"
              type="password"
              autoComplete="new-password"
              className={`input ${errors.password ? 'input-error' : ''}`}
              value={account.password}
              onChange={(e) => setAccount({ ...account, password: e.target.value })}
            />
          </Field>
          <button className="btn-primary w-full h-10">Continue</button>
          <p className="text-sm text-muted pt-2">
            Already have an account?{' '}
            <Link to="/login" className="text-forest-700 font-medium hover:underline">
              Log in
            </Link>
          </p>
        </form>
      ) : (
        <form onSubmit={submit} noValidate>
          <PreferenceFields value={prefs} onChange={setPrefs} errors={errors} idPrefix="reg" />
          <div className="flex gap-2 mt-7">
            <button type="button" className="btn-secondary h-10" onClick={() => setStep(1)}>
              <ArrowLeft className="size-4" /> Back
            </button>
            <button className="btn-primary h-10 flex-1" disabled={loading}>
              {loading && <Spinner />} Create account
            </button>
          </div>
        </form>
      )}
    </AuthShell>
  );
}
