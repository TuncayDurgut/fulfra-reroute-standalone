/**
 * ProfilePage - User profile management
 */
import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { User, Mail, Building2, Phone, MapPin, Save } from 'lucide-react';

export default function ProfilePage() {
  const { user, profile, updateProfile } = useAuth();
  const [form, setForm] = useState({
    full_name: '',
    company_name: '',
    phone: '',
    address_street: '',
    address_city: '',
    address_zip: '',
    address_country: '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setForm({
        full_name: profile.full_name || '',
        company_name: profile.company_name || '',
        phone: profile.phone || '',
        address_street: profile.address_street || '',
        address_city: profile.address_city || '',
        address_zip: profile.address_zip || '',
        address_country: profile.address_country || '',
      });
    }
  }, [profile]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile(form);
    } catch {
      // Error handled in AuthContext
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Profil</h1>
        <p className="text-gray-500 mt-1">Verwalten Sie Ihre pers\u00f6nlichen Daten</p>
      </div>

      {/* Account info */}
      <div className="card mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Konto</h2>
        <div className="flex items-center gap-3 text-sm">
          <Mail className="h-4 w-4 text-gray-400" />
          <span className="text-gray-600">{user?.email}</span>
          <span className="ml-auto text-xs font-medium px-2 py-0.5 rounded-full bg-primary-50 text-primary-700">
            {profile?.role === 'admin' ? 'Admin' : 'Benutzer'}
          </span>
        </div>
      </div>

      {/* Profile form */}
      <form onSubmit={handleSubmit}>
        <div className="card space-y-5">
          <h2 className="text-lg font-semibold text-gray-900">Pers\u00f6nliche Daten</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
              <input name="full_name" value={form.full_name} onChange={handleChange} className="input-field" placeholder="Max Mustermann" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Firma</label>
              <input name="company_name" value={form.company_name} onChange={handleChange} className="input-field" placeholder="Firma GmbH" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Telefon</label>
              <input name="phone" value={form.phone} onChange={handleChange} className="input-field" placeholder="+49 123 456789" />
            </div>
          </div>

          <h3 className="text-md font-semibold text-gray-800 pt-2">Adresse</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Stra\u00dfe</label>
              <input name="address_street" value={form.address_street} onChange={handleChange} className="input-field" placeholder="Musterstra\u00dfe 1" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">PLZ</label>
              <input name="address_zip" value={form.address_zip} onChange={handleChange} className="input-field" placeholder="12345" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Stadt</label>
              <input name="address_city" value={form.address_city} onChange={handleChange} className="input-field" placeholder="Berlin" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Land</label>
              <input name="address_country" value={form.address_country} onChange={handleChange} className="input-field" placeholder="Deutschland" />
            </div>
          </div>

          <div className="pt-2">
            <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
              {saving ? <LoadingSpinner size="sm" /> : <><Save className="h-4 w-4" /> Speichern</>}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
