import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import api from '../../lib/api';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import toast from 'react-hot-toast';
import { Mail, ArrowLeft } from 'lucide-react';

const schema = z.object({
  email: z.string().email('Valid email required'),
});

export default function ForgotPassword() {
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', data);
      setSent(true);
      toast.success('Reset link sent if email exists');
    } catch {
      toast.error('Something went wrong');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-primary-500/10 flex items-center justify-center mx-auto mb-4">
            <Mail size={32} className="text-primary-400" />
          </div>
          <h1 className="text-2xl font-bold text-white">{sent ? 'Check Your Email' : 'Forgot Password?'}</h1>
          <p className="text-gray-400 mt-1">
            {sent ? 'We sent a reset link to your email' : 'Enter your email to reset your password'}
          </p>
        </div>

        {!sent ? (
          <div className="glass-card p-8">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <Input label="Email Address" type="email" placeholder="you@example.com"
                error={errors.email?.message} {...register('email')} />
              <Button type="submit" className="w-full" loading={loading}>Send Reset Link</Button>
            </form>
          </div>
        ) : (
          <div className="glass-card p-8 text-center">
            <p className="text-gray-400 text-sm">
              If an account exists with that email, you'll receive password reset instructions.
            </p>
          </div>
        )}

        <div className="text-center mt-6">
          <Link to="/login" className="inline-flex items-center gap-2 text-sm text-primary-400 hover:text-primary-300">
            <ArrowLeft size={16} /> Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
