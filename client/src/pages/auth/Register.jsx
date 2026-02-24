import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRegister, useCounties } from '../../hooks/useApi';
import { useAuthStore } from '../../stores/authStore';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Button from '../../components/ui/Button';
import { Eye, EyeOff, UserPlus } from 'lucide-react';

const schema = z.object({
  full_name: z.string().min(2, 'Full name required').max(150, 'Name too long'),
  email: z.string().email('Valid email required'),
  phone: z.string().optional().or(z.literal('')),
  county_id: z.string().optional(),
  password: z.string()
    .min(8, 'Minimum 8 characters')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Must include uppercase, lowercase, and a number'),
  confirmPassword: z.string(),
}).refine(d => d.password === d.confirmPassword, {
  message: 'Passwords do not match', path: ['confirmPassword'],
});

export default function Register() {
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();
  const registerMutation = useRegister();
  const { data: countiesRes } = useCounties();
  const [showPassword, setShowPassword] = useState(false);

  const counties = countiesRes?.data?.map(c => ({ value: String(c.id), label: c.name })) || [];

  const { register: reg, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data) => {
    try {
      const { confirmPassword, phone, ...payload } = data;
      if (phone) payload.phone = phone;
      if (payload.county_id) payload.county_id = parseInt(payload.county_id);
      const result = await registerMutation.mutateAsync(payload);
      const { user, accessToken, refreshToken } = result.data;
      setAuth(user, accessToken, refreshToken);
      navigate('/dashboard');
    } catch { /* handled by onError */ }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white font-bold text-xl">
              CI
            </div>
          </Link>
          <h1 className="text-2xl font-bold text-white">Create Account</h1>
          <p className="text-gray-400 mt-1">Join CivicIntel Kenya today</p>
        </div>

        <div className="glass-card p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input label="Full Name" placeholder="John Kamau" error={errors.full_name?.message} {...reg('full_name')} />
            <Input label="Email Address" type="email" placeholder="you@example.com" error={errors.email?.message} {...reg('email')} />
            <Input label="Phone Number" placeholder="+254712345678" error={errors.phone?.message} {...reg('phone')} />
            <Select label="County (Optional)" placeholder="Select your county" options={counties} error={errors.county_id?.message} {...reg('county_id')} />

            <div className="relative">
              <Input label="Password" type={showPassword ? 'text' : 'password'} placeholder="Min 8 characters" error={errors.password?.message} {...reg('password')} />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-9 text-gray-500 hover:text-gray-300">
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <Input label="Confirm Password" type="password" placeholder="Repeat password" error={errors.confirmPassword?.message} {...reg('confirmPassword')} />

            <Button type="submit" className="w-full" loading={registerMutation.isPending}>
              <UserPlus size={18} /> Create Account
            </Button>
          </form>

          <p className="text-center text-sm text-gray-400 mt-6">
            Already registered?{' '}
            <Link to="/login" className="text-primary-400 hover:text-primary-300 font-medium">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
