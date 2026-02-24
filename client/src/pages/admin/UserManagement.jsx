import { useState } from 'react';
import { useUsers, useCounties } from '../../hooks/useApi';
import api from '../../lib/api';
import { Card, CardHeader, CardTitle } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Pagination from '../../components/ui/Pagination';
import EmptyState from '../../components/ui/EmptyState';
import { USER_ROLES } from '../../lib/constants';
import { formatDate, formatRelativeTime } from '../../lib/utils';
import { Users, Search, UserPlus, Shield, ToggleLeft, ToggleRight, Key, Mail, Phone } from 'lucide-react';
import toast from 'react-hot-toast';

export default function UserManagement() {
  const [page, setPage] = useState(1);
  const [role, setRole] = useState('');
  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);

  const { data: res, isLoading, refetch } = useUsers({ page, limit: 15, role, search });
  const { data: countiesRes } = useCounties();
  const users = res?.data || [];
  const pagination = res?.pagination || {};
  const counties = countiesRes?.data || [];

  // Create user form state
  const [newUser, setNewUser] = useState({ full_name: '', email: '', phone: '', password: '', role: 'citizen', county_id: '' });

  const handleCreate = async () => {
    try {
      await api.post('/users', newUser);
      toast.success('User created');
      setShowCreate(false);
      setNewUser({ full_name: '', email: '', phone: '', password: '', role: 'citizen', county_id: '' });
      refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create user');
    }
  };

  const toggleActive = async (userId, isActive) => {
    try {
      await api.put(`/users/${userId}/toggle-active`, { is_active: !isActive });
      toast.success(`User ${!isActive ? 'activated' : 'deactivated'}`);
      refetch();
    } catch (err) {
      toast.error('Failed to update user status');
    }
  };

  const resetPassword = async (userId) => {
    try {
      const res = await api.put(`/users/${userId}/reset-password`);
      toast.success(`Temp password: ${res.data?.data?.temporaryPassword || 'Check logs'}`);
    } catch (err) {
      toast.error('Failed to reset password');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Users size={28} className="text-primary-400" /> User Management
          </h1>
          <p className="text-gray-400 text-sm mt-1">{pagination.total || 0} registered users</p>
        </div>
        <Button onClick={() => setShowCreate(!showCreate)}>
          <UserPlus size={18} /> Add User
        </Button>
      </div>

      {/* Create form */}
      {showCreate && (
        <Card className="p-6 space-y-4 border border-primary-500/30">
          <h3 className="text-white font-semibold">Create New User</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <Input label="Full Name" value={newUser.full_name} onChange={e => setNewUser(p => ({ ...p, full_name: e.target.value }))} />
            <Input label="Email" type="email" value={newUser.email} onChange={e => setNewUser(p => ({ ...p, email: e.target.value }))} />
            <Input label="Phone" placeholder="+254..." value={newUser.phone} onChange={e => setNewUser(p => ({ ...p, phone: e.target.value }))} />
            <Input label="Password" type="password" value={newUser.password} onChange={e => setNewUser(p => ({ ...p, password: e.target.value }))} />
            <Select label="Role" value={newUser.role} onChange={e => setNewUser(p => ({ ...p, role: e.target.value }))}
              options={USER_ROLES.map(r => ({ value: r.value, label: r.label }))} />
            <Select label="County" value={newUser.county_id} onChange={e => setNewUser(p => ({ ...p, county_id: e.target.value }))}
              options={counties.map(c => ({ value: String(c.id), label: c.name }))} placeholder="Select county" />
          </div>
          <div className="flex gap-3 justify-end">
            <Button variant="ghost" onClick={() => setShowCreate(false)}>Cancel</Button>
            <Button onClick={handleCreate}>Create User</Button>
          </div>
        </Card>
      )}

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input type="text" placeholder="Search users..." value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
              className="input w-full pl-9 text-sm" />
          </div>
          <Select value={role} onChange={e => { setRole(e.target.value); setPage(1); }}
            options={[{ value: '', label: 'All Roles' }, ...USER_ROLES.map(r => ({ value: r.value, label: r.label }))]} />
        </div>
      </Card>

      {/* Users table */}
      {isLoading ? (
        <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="glass-card rounded-xl h-16 animate-pulse" />)}</div>
      ) : users.length === 0 ? (
        <EmptyState icon={Users} title="No users found" description="Try different filters." />
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 border-b border-dark-600">
                  <th className="px-4 py-3 font-medium">User</th>
                  <th className="px-4 py-3 font-medium">Role</th>
                  <th className="px-4 py-3 font-medium">County</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Last Login</th>
                  <th className="px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id} className="border-b border-dark-700/50 hover:bg-dark-700/30">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary-500/20 flex items-center justify-center text-primary-400 text-xs font-bold">
                          {u.full_name?.split(' ').map(n => n[0]).join('').slice(0, 2)}
                        </div>
                        <div>
                          <p className="text-white font-medium">{u.full_name}</p>
                          <p className="text-xs text-gray-500">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-1 text-gray-400 capitalize">
                        <Shield size={12} /> {u.role?.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-400">{u.county_name || '—'}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${u.is_active ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                        {u.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-500 text-xs">{u.last_login ? formatRelativeTime(u.last_login) : 'Never'}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button onClick={() => toggleActive(u.id, u.is_active)}
                          className="p-1.5 rounded-lg hover:bg-dark-600 transition-colors" title={u.is_active ? 'Deactivate' : 'Activate'}>
                          {u.is_active ? <ToggleRight size={16} className="text-green-400" /> : <ToggleLeft size={16} className="text-gray-500" />}
                        </button>
                        <button onClick={() => resetPassword(u.id)}
                          className="p-1.5 rounded-lg hover:bg-dark-600 transition-colors" title="Reset Password">
                          <Key size={16} className="text-gray-400" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {pagination.totalPages > 1 && (
        <Pagination currentPage={page} totalPages={pagination.totalPages} onPageChange={setPage} />
      )}
    </div>
  );
}
