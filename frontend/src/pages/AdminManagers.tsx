import { useEffect, useState } from 'react';
import { 
  Activity, Plus, Trash2, User, Search, AlertCircle, CheckCircle, X, Shield,
  Lock, Eye, EyeOff, KeyRound, RefreshCw, Pencil
} from 'lucide-react';
import { HOTEL_NAME } from '@/lib/utils';

interface Manager {
  id: string;
  username: string;
  displayName: string | null;
  createdAt: string;
}

export default function AdminManagersPage() {
  const [managers, setManagers] = useState<Manager[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isForbidden, setIsForbidden] = useState(false);

  // Add Manager states
  const [showAddModal, setShowAddModal] = useState(false);
  const [addUsername, setAddUsername] = useState('');
  const [addPassword, setAddPassword] = useState('');
  const [addDisplayName, setAddDisplayName] = useState('');
  const [showAddPassword, setShowAddPassword] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);
  const [addSuccess, setAddSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Reset Password states
  const [resetTarget, setResetTarget] = useState<Manager | null>(null);
  const [resetPassword, setResetPassword] = useState('');
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);
  const [resetSuccess, setResetSuccess] = useState<string | null>(null);
  const [resetting, setResetting] = useState(false);

  // Rename states
  const [renameTarget, setRenameTarget] = useState<Manager | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [renameError, setRenameError] = useState<string | null>(null);
  const [renameSuccess, setRenameSuccess] = useState<string | null>(null);
  const [renaming, setRenaming] = useState(false);

  const fetchManagers = async () => {
    try {
      const res = await fetch('/api/managers', {
        credentials: 'include'
      });
      if (res.ok) {
        const data = await res.json();
        setManagers(data);
      } else if (res.status === 403) {
        setIsForbidden(true);
      }
    } catch (err) {
      console.error('Failed to load managers:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchManagers();
  }, []);

  const handleAddManagerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddError(null);
    setAddSuccess(null);

    if (!addUsername.trim()) {
      setAddError('Username is required');
      return;
    }

    if (!addPassword || addPassword.length < 6) {
      setAddError('Password must be at least 6 characters');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/managers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: addUsername.trim(),
          password: addPassword,
          displayName: addDisplayName.trim() || undefined
        }),
        credentials: 'include'
      });

      if (res.ok) {
        const newManager = await res.json();
        setManagers(prev => [newManager, ...prev]);
        setAddSuccess(`✓ Manager "${newManager.username}" created!`);
        setAddUsername('');
        setAddPassword('');
        setAddDisplayName('');
        setTimeout(() => {
          setShowAddModal(false);
          setAddSuccess(null);
        }, 2000);
      } else {
        const errData = await res.json().catch(() => ({}));
        setAddError(errData.error || 'Failed to create manager. Make sure the username is unique.');
      }
    } catch (err) {
      console.error(err);
      setAddError('An error occurred while creating the manager account');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteManager = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to permanently delete manager profile "${name}"?\nThey will immediately lose access to the Dashboard.`)) {
      return;
    }

    try {
      const res = await fetch(`/api/managers/${id}`, {
        method: 'DELETE',
        credentials: 'include'
      });

      if (res.ok) {
        setManagers(prev => prev.filter(m => m.id !== id));
      } else {
        const errData = await res.json().catch(() => ({}));
        alert(errData.error || 'Failed to delete manager profile');
      }
    } catch (err) {
      console.error(err);
      alert('An error occurred while deleting the manager account');
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTarget) return;
    setResetError(null);
    setResetSuccess(null);

    if (!resetPassword || resetPassword.length < 6) {
      setResetError('Password must be at least 6 characters');
      return;
    }

    setResetting(true);
    try {
      const res = await fetch(`/api/managers/${resetTarget.id}/password`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newPassword: resetPassword }),
        credentials: 'include'
      });

      if (res.ok) {
        setResetSuccess(`Password for "${resetTarget.username}" has been reset successfully.`);
        setResetPassword('');
        setTimeout(() => {
          setResetTarget(null);
          setResetSuccess(null);
        }, 2000);
      } else {
        const errData = await res.json().catch(() => ({}));
        setResetError(errData.error || 'Failed to reset password');
      }
    } catch (err) {
      console.error(err);
      setResetError('An error occurred while resetting the password');
    } finally {
      setResetting(false);
    }
  };

  const handleRenameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!renameTarget) return;
    setRenameError(null);
    setRenameSuccess(null);

    if (!renameValue.trim()) {
      setRenameError('Display name cannot be empty');
      return;
    }

    setRenaming(true);
    try {
      const res = await fetch(`/api/managers/${renameTarget.id}/name`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ displayName: renameValue.trim() }),
        credentials: 'include'
      });

      if (res.ok) {
        const updated = await res.json();
        setManagers(prev => prev.map(m => m.id === updated.id ? updated : m));
        setRenameSuccess(`Display name updated to "${updated.displayName}".`);
        setTimeout(() => {
          setRenameTarget(null);
          setRenameSuccess(null);
        }, 1800);
      } else {
        const errData = await res.json().catch(() => ({}));
        setRenameError(errData.error || 'Failed to update display name');
      }
    } catch (err) {
      console.error(err);
      setRenameError('An error occurred while updating the display name');
    } finally {
      setRenaming(false);
    }
  };

  const filteredManagers = managers.filter(manager => {
    const name = (manager.displayName || manager.username).toLowerCase();
    return name.includes(searchTerm.toLowerCase()) || manager.username.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const getAvatarBgColor = (name: string) => {
    const code = name.charCodeAt(0) % 5;
    return [
      'bg-red-500 text-white',
      'bg-amber-500 text-white',
      'bg-green-600 text-white',
      'bg-blue-600 text-white',
      'bg-purple-600 text-white'
    ][code];
  };

  if (loading) {
    return (
      <div className="p-8 flex justify-center min-h-screen bg-gray-50 items-center">
        <Activity className="animate-spin text-red-600" size={32} />
      </div>
    );
  }

  if (isForbidden) {
    return (
      <div className="p-8 flex flex-col justify-center min-h-screen bg-gray-50 items-center text-center">
        <AlertCircle className="text-red-500 mb-3 animate-pulse" size={48} />
        <h3 className="text-xl font-bold text-gray-900 mb-1">Access Denied</h3>
        <p className="text-gray-500 max-w-md">
          You do not have the required permissions to view this page. Manager management is restricted to Administrators.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="p-6 md:p-8 animate-slide-up max-w-5xl mx-auto">
        {/* Header Banner */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4 border-b border-gray-200 pb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 font-serif">Manager Accounts</h1>
            <p className="text-gray-500 mt-1">
              Create, monitor, and manage Manager accounts for {HOTEL_NAME}.
              Managers can manage waiter accounts, menu options, and live orders, but cannot manage manager lists.
            </p>
          </div>
          <button
            onClick={() => {
              setAddError(null);
              setAddSuccess(null);
              setAddUsername('');
              setAddPassword('');
              setAddDisplayName('');
              setShowAddModal(true);
            }}
            className="self-start md:self-auto font-bold px-5 py-2.5 rounded-xl flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white shadow-md active:scale-95 transition shadow-red-600/10"
          >
            <Plus size={18} /> Register Manager
          </button>
        </div>

        {/* Stats & Search */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm text-gray-400 font-medium">
            <Shield size={16} className="text-red-500" />
            <span>Active Manager Profiles: <span className="font-bold text-gray-800">{managers.length}</span></span>
          </div>
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search manager name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 hover:bg-gray-100/50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 text-sm transition"
            />
          </div>
        </div>

        {/* Managers Listing */}
        {filteredManagers.length === 0 ? (
          <div className="bg-white rounded-xl border border-dashed border-gray-300 p-12 text-center">
            <div className="mx-auto w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center text-gray-400 mb-3">
              <User size={24} />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-1">No managers found</h3>
            <p className="text-gray-500 text-sm">
              {searchTerm ? 'Try adjusting your search query.' : 'Click "Register Manager" to add your first manager profile.'}
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider border-b border-gray-200 font-semibold">
                    <th className="px-6 py-4">Manager Profile</th>
                    <th className="px-6 py-4">Registration Date</th>
                    <th className="px-6 py-4 text-center">Password</th>
                    <th className="px-6 py-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm">
                  {filteredManagers.map(manager => (
                    <tr key={manager.id} className="hover:bg-gray-50/50 transition">
                      {/* Profile */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm uppercase shadow-sm border border-black/5 ${getAvatarBgColor(manager.username)}`}>
                            {(manager.displayName || manager.username).slice(0, 2)}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <h4 className="font-semibold text-gray-900 leading-none">
                                {manager.displayName || manager.username}
                              </h4>
                              <button
                                onClick={() => {
                                  setRenameTarget(manager);
                                  setRenameValue(manager.displayName || manager.username);
                                  setRenameError(null);
                                  setRenameSuccess(null);
                                }}
                                className="text-gray-400 hover:text-blue-600 transition p-0.5 rounded"
                                title="Edit display name"
                              >
                                <Pencil size={11} />
                              </button>
                            </div>
                            <span className="text-[10px] text-gray-400 font-medium tracking-wide mt-0.5 block">
                              @{manager.username}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Registration Date */}
                      <td className="px-6 py-4 text-gray-400 text-xs font-semibold">
                        {new Intl.DateTimeFormat('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                          hour12: true
                        }).format(new Date(manager.createdAt))}
                      </td>

                      {/* Password Reset */}
                      <td className="px-6 py-4 text-center">
                        <button
                          onClick={() => {
                            setResetTarget(manager);
                            setResetPassword('');
                            setResetError(null);
                            setResetSuccess(null);
                            setShowResetPassword(false);
                          }}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200 px-3 py-1.5 rounded-lg transition active:scale-95"
                        >
                          <RefreshCw size={11} /> Reset
                        </button>
                      </td>

                      {/* Delete */}
                      <td className="px-6 py-4 text-center">
                        <button
                          onClick={() => handleDeleteManager(manager.id, manager.displayName || manager.username)}
                          className="p-2 rounded-lg text-red-500 hover:bg-red-50 hover:text-red-700 transition active:scale-90"
                          title="Delete Manager Profile"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* ── Register Manager Modal ─────────────────────────────────────────── */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-start justify-center p-4 overflow-y-auto pt-12 md:pt-20">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-100 animate-slide-up mb-10">
            <div className="flex justify-between items-center mb-5 pb-3 border-b border-gray-100">
              <h3 className="font-bold text-xl text-gray-900 font-serif">Register Manager</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg hover:bg-gray-100 text-gray-500 transition"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddManagerSubmit} className="space-y-4">
              {/* Username */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Manager Username *
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                  <input
                    type="text"
                    required
                    placeholder="e.g. manager1"
                    value={addUsername}
                    onChange={(e) => setAddUsername(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 text-sm bg-gray-50/50"
                    disabled={submitting}
                  />
                </div>
              </div>

              {/* Display Name */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Display Name <span className="text-gray-400 font-normal">(Optional)</span>
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                  <input
                    type="text"
                    placeholder="e.g. John Doe"
                    value={addDisplayName}
                    onChange={(e) => setAddDisplayName(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 text-sm bg-gray-50/50"
                    disabled={submitting}
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Password * <span className="text-gray-400 font-normal normal-case">(minimum 6 characters)</span>
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                  <input
                    type={showAddPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    placeholder="Set manager password"
                    value={addPassword}
                    onChange={(e) => setAddPassword(e.target.value)}
                    className="w-full pl-10 pr-12 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 text-sm bg-gray-50/50"
                    disabled={submitting}
                  />
                  <button
                    type="button"
                    onClick={() => setShowAddPassword(!showAddPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition"
                    tabIndex={-1}
                  >
                    {showAddPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {addError && (
                <p className="text-xs font-semibold text-red-600 bg-red-50 p-2.5 rounded-lg border border-red-100 flex items-center gap-1.5">
                  <AlertCircle size={14} className="shrink-0" /> {addError}
                </p>
              )}

              {addSuccess && (
                <p className="text-xs font-semibold text-green-700 bg-green-50 p-2.5 rounded-lg border border-green-200 flex items-start gap-1.5">
                  <CheckCircle size={14} className="shrink-0 mt-0.5" /> {addSuccess}
                </p>
              )}

              {/* Action Buttons */}
              <div className="flex gap-3 pt-3 border-t border-gray-100 mt-4">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-4 py-2.5 border border-gray-300 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50 transition"
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-sm font-semibold transition flex items-center justify-center gap-1 shadow-sm"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <Activity className="animate-spin" size={16} /> Creating…
                    </>
                  ) : (
                    'Create Account'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Reset Password Modal ──────────────────────────────────────────── */}
      {resetTarget && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-start justify-center p-4 overflow-y-auto pt-12 md:pt-20">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-gray-100 animate-slide-up mb-10">
            <div className="flex justify-between items-center mb-5 pb-3 border-b border-gray-100">
              <div>
                <h3 className="font-bold text-lg text-gray-900 font-serif flex items-center gap-2">
                  <KeyRound size={18} className="text-amber-500" /> Reset Password
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">For: <strong>{resetTarget.displayName || resetTarget.username}</strong></p>
              </div>
              <button onClick={() => setResetTarget(null)} className="p-1 rounded-lg hover:bg-gray-100 text-gray-500 transition">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleResetPassword} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  New Password *
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                  <input
                    type={showResetPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    placeholder="Minimum 6 characters"
                    value={resetPassword}
                    onChange={(e) => setResetPassword(e.target.value)}
                    className="w-full pl-10 pr-12 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-sm bg-gray-50/50"
                    disabled={resetting}
                  />
                  <button
                    type="button"
                    onClick={() => setShowResetPassword(!showResetPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition"
                    tabIndex={-1}
                  >
                    {showResetPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {resetError && (
                <p className="text-xs font-semibold text-red-600 bg-red-50 p-2.5 rounded-lg border border-red-100 flex items-center gap-1.5">
                  <AlertCircle size={14} className="shrink-0" /> {resetError}
                </p>
              )}
              {resetSuccess && (
                <p className="text-xs font-semibold text-green-700 bg-green-50 p-2.5 rounded-lg border border-green-200 flex items-center gap-1.5">
                  <CheckCircle size={14} className="shrink-0" /> {resetSuccess}
                </p>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setResetTarget(null)}
                  className="flex-1 px-4 py-2.5 border border-gray-300 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50 transition"
                  disabled={resetting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-sm font-semibold transition flex items-center justify-center gap-1 shadow-sm"
                  disabled={resetting}
                >
                  {resetting ? <><Activity className="animate-spin" size={16} /> Saving…</> : 'Set Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Rename Display Name Modal ─────────────────────────────────────── */}
      {renameTarget && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-start justify-center p-4 overflow-y-auto pt-12 md:pt-20">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-gray-100 animate-slide-up mb-10">
            <div className="flex justify-between items-center mb-5 pb-3 border-b border-gray-100">
              <div>
                <h3 className="font-bold text-lg text-gray-900 font-serif flex items-center gap-2">
                  <Pencil size={18} className="text-blue-500" /> Edit Display Name
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">Login username: <strong>@{renameTarget.username}</strong></p>
              </div>
              <button onClick={() => setRenameTarget(null)} className="p-1 rounded-lg hover:bg-gray-100 text-gray-500 transition">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleRenameSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Display Name *
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                  <input
                    type="text"
                    required
                    placeholder="Enter display name"
                    value={renameValue}
                    onChange={(e) => setRenameValue(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm bg-gray-50/50"
                    disabled={renaming}
                    autoFocus
                  />
                </div>
              </div>

              {renameError && (
                <p className="text-xs font-semibold text-red-600 bg-red-50 p-2.5 rounded-lg border border-red-100 flex items-center gap-1.5">
                  <AlertCircle size={14} className="shrink-0" /> {renameError}
                </p>
              )}
              {renameSuccess && (
                <p className="text-xs font-semibold text-green-700 bg-green-50 p-2.5 rounded-lg border border-green-200 flex items-center gap-1.5">
                  <CheckCircle size={14} className="shrink-0" /> {renameSuccess}
                </p>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setRenameTarget(null)}
                  className="flex-1 px-4 py-2.5 border border-gray-300 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50 transition"
                  disabled={renaming}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold transition flex items-center justify-center gap-1 shadow-sm"
                  disabled={renaming}
                >
                  {renaming ? <><Activity className="animate-spin" size={16} /> Saving…</> : 'Save Name'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
