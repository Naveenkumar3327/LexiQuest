import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowRight, KeyRound, Loader2, Mail } from 'lucide-react';
import { api } from '../services/api';
import { useAuthStore } from '../store/authStore';
import { AuthShell } from '../components/layout/AuthShell';

const loginSchema = z.object({
  email: z.string().trim().min(1, 'Enter your email or username'),
  password: z.string().min(1, 'Enter your password'),
});

type LoginForm = z.infer<typeof loginSchema>;

export function LoginPage() {
  const [serverError, setServerError] = useState('');
  const navigate = useNavigate();
  const setSession = useAuthStore((s) => s.setSession);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (values: LoginForm) => {
    setServerError('');
    try {
      const res = await api.post('/auth/login', values);
      setSession(res.data.user, res.data.accessToken);
      navigate(res.data.user.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Sign in failed. Check your details and try again.';
      setServerError(message);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      description="Sign in to pick up your learning journey."
      footer={<>New to LexiQuest? <Link to="/register">Create an account</Link></>}
    >
      {serverError && <div className="form-alert" role="alert">{serverError}</div>}
      <form onSubmit={handleSubmit(onSubmit)} className="auth-form" noValidate>
        <div className="field-group">
          <label htmlFor="login-identifier">Email or username</label>
          <div className="field-control">
            <Mail aria-hidden="true" size={18} />
            <input
              id="login-identifier"
              type="text"
              autoComplete="username"
              placeholder="Enter your email or username"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'login-identifier-error' : undefined}
              {...register('email')}
            />
          </div>
          {errors.email && <p id="login-identifier-error" className="field-error">{errors.email.message}</p>}
        </div>

        <div className="field-group">
          <label htmlFor="login-password">Password</label>
          <div className="field-control">
            <KeyRound aria-hidden="true" size={18} />
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? 'login-password-error' : undefined}
              {...register('password')}
            />
          </div>
          {errors.password && <p id="login-password-error" className="field-error">{errors.password.message}</p>}
        </div>

        <button type="submit" className="button-primary auth-submit" disabled={isSubmitting}>
          {isSubmitting ? <Loader2 size={18} className="animate-spin" /> : <>Sign in <ArrowRight size={18} /></>}
        </button>
      </form>
    </AuthShell>
  );
}
