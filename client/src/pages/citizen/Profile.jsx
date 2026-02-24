import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuthStore } from '../../stores/authStore';
import { useCounties } from '../../hooks/useApi';
import api from '../../lib/api';
import { Card, CardHeader, CardTitle } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import { User, Mail, Phone, MapPin, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import { useState } from 'react';

const profileSchema = z.object({
  full_name: z.string().min(2, 'Name is required'),
  email: z.string().email(),
  phone: z.string().optional(),
  county_id: z.string().optional(),
});

const passwordSchema = z.object({
  current_password: z.string().min(1, 'Current password is required'),
  new_password: z.string().min(8, 'Password must be at least 8 characters'),
  confirm_password: z.string(),
}).refine(d => d.new_password === d.confirm_password, { message: 'Passwords must match', path: ['confirm_password'] });

export default function Profile() {
  const { user, setAuth } = useAuthStore();
  const { data: countiesRes } = useCounties();
  const [saving, setSaving] = useState(false);
  const [changingPw, setChangingPw] = useState(false);
  const counties = countiesRes?.data || [];

  const profileForm = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      full_name: user?.full_name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      county_id: String(user?.county_id || ''),
    },
  });

  const pwForm = useForm({ resolver: zodResolver(passwordSchema) });

  const onProfileSubmit = async (data) => {
    setSaving(true);
    try {
      const res = await api.put('/auth/profile', data);
      setAuth(res.data.data, null);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update');
    } finally {
      setSaving(false);
    }
  };

  const onPasswordSubmit = async (data) => {
    setChangingPw(true);
    try {
      await api.put('/auth/change-password', { currentPassword: data.current_password, newPassword: data.new_password });
      toast.success('Password changed');
      pwForm.reset();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally {
      setChangingPw(false);
    }
  };

  const initials = user?.full_name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-white">Profile Settings</h1>

      {/* Avatar and basic info */}
      <Card className="p-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-primary-500/20 flex items-center justify-center text-primary-400 font-bold text-xl">
            {initials}
          </div>
          <div>
            <h2 className="text-lg font-semibold text-white">{user?.full_name}</h2>
            <p className="text-sm text-gray-400 capitalize">{user?.role?.replace('_', ' ')}</p>
            <p className="text-xs text-gray-500">{user?.email}</p>
          </div>
        </div>
      </Card>

      {/* Profile form */}
      <Card>
        <CardHeader><CardTitle>Personal Information</CardTitle></CardHeader>
        <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="p-6 pt-0 space-y-4">
          <Input label="Full Name" icon={User} {...profileForm.register('full_name')} error={profileForm.formState.errors.full_name?.message} />
          <Input label="Email Address" icon={Mail} type="email" {...profileForm.register('email')} error={profileForm.formState.errors.email?.message} />
          <Input label="Phone Number" icon={Phone} placeholder="+254..." {...profileForm.register('phone')} error={profileForm.formState.errors.phone?.message} />
          <Select label="County" {...profileForm.register('county_id')}
            options={counties.map(c => ({ value: String(c.id), label: c.name }))} placeholder="Select county" />
          <div className="flex justify-end">
            <Button type="submit" loading={saving}><Save size={16} /> Save Changes</Button>
          </div>
        </form>
      </Card>

      {/* Password change */}
      <Card>
        <CardHeader><CardTitle>Change Password</CardTitle></CardHeader>
        <form onSubmit={pwForm.handleSubmit(onPasswordSubmit)} className="p-6 pt-0 space-y-4">
          <Input label="Current Password" type="password" {...pwForm.register('current_password')} error={pwForm.formState.errors.current_password?.message} />
          <Input label="New Password" type="password" {...pwForm.register('new_password')} error={pwForm.formState.errors.new_password?.message} />
          <Input label="Confirm New Password" type="password" {...pwForm.register('confirm_password')} error={pwForm.formState.errors.confirm_password?.message} />
          <div className="flex justify-end">
            <Button type="submit" loading={changingPw}><Save size={16} /> Change Password</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
