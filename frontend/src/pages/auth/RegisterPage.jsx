/**
 * RegisterPage - New user registration
 *
 * FIX: Field component moved outside RegisterPage to prevent
 * unmount/remount on every keystroke (focus loss bug).
 */
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import Logo from '../../components/common/Logo';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { Mail, Lock, User, Building2, Eye, EyeOff } from 'lucide-react';

/**
 * Field – reusable form field component.
 * MUST be defined outside RegisterPage to maintain stable React identity
 * across re-renders, preventing input focus loss on each keystroke.
 */
const Field = ({ icon: Icon, label, name, type = 'text', placeholder, error, value, onChange, showPassword, onTogglePassword }) => (
  <div>
    <label htmlFor={name} className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
    <div className="relative">
      <Icon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
      <input
        id={name}
        type={type === 'password' && showPassword ? 'text' : type}
        name={name}
        value={value}
        onChange={onChange}
        className={`input-field pl-11 ${error ? 'border-red-400 focus:ring-red-500' : ''}`}
        placeholder={placeholder}
        required={name !== 'companyName'}
        autoComplete={
          name === 'email' ? 'email' :
          name === 'password' ? 'new-password' :
          name === 'confirmPassword' ? 'new-password' :
          name === 'fullName' ? 'name' :
          name === 'companyName' ? 'organization' : undefined
        }
      />
      {type === 'password' && name === 'password' && (
        <button
          type="button"
          onClick={onTogglePassword}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          aria-label={showPassword ? 'Hide password' : 'Show password'}
        >
          {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
        </button>
      )}
    </div>
    {error && <p className="mt-1 text-sm text-red-500" role="alert">{error}</p>}
  </div>
);

export default function RegisterPage() {
  const [form, setForm] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    fullName: '',
    companyName: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const { register, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  if (isAuthenticated) {
    navigate('/', { replace: true });
    return null;
  }

  const validate = () => {
    const errs = {};
    if (!form.fullName.trim()) errs.fullName = 'Name ist erforderlich';
    if (!form.email.trim()) errs.email = 'E-Mail ist erforderlich';
    if (form.password.length < 8) errs.password = 'Mindestens 8 Zeichen';
    if (form.password !== form.confirmPassword) errs.confirmPassword = 'Passwörter stimmen nicht überein';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: '' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      await register(form.email, form.password, {
        full_name: form.fullName,
        company_name: form.companyName,
      });
      navigate('/login');
    } catch {
      // Error handled in AuthContext
    } finally {
      setSubmitting(false);
    }
  };

  const handleTogglePassword = () => setShowPassword(!showPassword);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <Logo size="md" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900">Konto erstellen</h2>
          <p className="text-gray-500 mt-1">Starten Sie mit Fulfra</p>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Field icon={User} label="Vollständiger Name" name="fullName" placeholder="Max Mustermann" error={errors.fullName} value={form.fullName} onChange={handleChange} />
            <Field icon={Building2} label="Firma (optional)" name="companyName" placeholder="Ihre Firma GmbH" value={form.companyName} onChange={handleChange} />
            <Field icon={Mail} label="E-Mail" name="email" type="email" placeholder="ihre@email.de" error={errors.email} value={form.email} onChange={handleChange} />
            <Field icon={Lock} label="Passwort" name="password" type="password" placeholder="Min. 8 Zeichen" error={errors.password} value={form.password} onChange={handleChange} showPassword={showPassword} onTogglePassword={handleTogglePassword} />
            <Field icon={Lock} label="Passwort bestätigen" name="confirmPassword" type="password" placeholder="Passwort wiederholen" error={errors.confirmPassword} value={form.confirmPassword} onChange={handleChange} showPassword={showPassword} />

            <button type="submit" disabled={submitting} className="btn-primary w-full flex items-center justify-center gap-2 mt-2">
              {submitting ? <LoadingSpinner size="sm" /> : 'Registrieren'}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-sm text-gray-500">
          Bereits ein Konto?{' '}
          <Link to="/login" className="text-primary-600 hover:text-primary-700 font-semibold">
            Anmelden
          </Link>
        </p>
      </div>
    </div>
  );
}
