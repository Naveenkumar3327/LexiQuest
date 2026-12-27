import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowRight, KeyRound, Loader2, Mail, UserRound } from 'lucide-react';
import { api } from '../services/api';
import { useAuthStore } from '../store/authStore';
import { AuthShell } from '../components/layout/AuthShell';

const registerSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters').max(80),
    email: z.string().email('Enter a valid email address'),
    password: z.string().min(6, 'Use at least 6 characters').max(100),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type RegisterForm = z.infer<typeof registerSchema>;

export function RegisterPage() {
  const [serverError, setServerError] = useState('');
  const navigate = useNavigate();
  const setSession = useAuthStore((s) => s.setSession);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>({ resolver: zodResolver(registerSchema) });

  const onSubmit = async (values: RegisterForm) => {
    setServerError('');
    try {
      const res = await api.post('/auth/register', {
        name: values.name,
        email: values.email,
        password: values.password,
      });
      setSession(res.data.user, res.data.accessToken);
      navigate('/dashboard');
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Registration failed. Please try again.';
      setServerError(message);
    }
  };

  return (
    <AuthShell
      title="Start your quest"
      description="Create your learner account and explore English one lesson at a time."
      footer={<>Already have an account? <Link to="/login">Sign in</Link></>}
    >
      {serverError && <div className="form-alert" role="alert">{serverError}</div>}
      <form onSubmit={handleSubmit(onSubmit)} className="auth-form" noValidate>
        <div className="field-group">
          <label htmlFor="register-name">Your name</label>
          <div className="field-control">
            <UserRound aria-hidden="true" size={18} />
            <input id="register-name" autoComplete="name" placeholder="Your display name" aria-invalid={Boolean(errors.name)} {...register('name')} />
          </div>
          {errors.name && <p className="field-error">{errors.name.message}</p>}
        </div>

        <div className="field-group">
          <label htmlFor="register-email">Email address</label>
          <div className="field-control">
            <Mail aria-hidden="true" size={18} />
            <input id="register-email" type="email" autoComplete="email" placeholder="you@example.com" aria-invalid={Boolean(errors.email)} {...register('email')} />
          </div>
          {errors.email && <p className="field-error">{errors.email.message}</p>}
        </div>

        <div className="auth-form-row">
          <div className="field-group">
            <label htmlFor="register-password">Password</label>
            <div className="field-control">
              <KeyRound aria-hidden="true" size={18} />
              <input id="register-password" type="password" autoComplete="new-password" placeholder="At least 6 characters" aria-invalid={Boolean(errors.password)} {...register('password')} />
            </div>
            {errors.password && <p className="field-error">{errors.password.message}</p>}
          </div>
          <div className="field-group">
            <label htmlFor="register-confirm">Confirm password</label>
            <div className="field-control">
              <KeyRound aria-hidden="true" size={18} />
              <input id="register-confirm" type="password" autoComplete="new-password" placeholder="Repeat password" aria-invalid={Boolean(errors.confirmPassword)} {...register('confirmPassword')} />
            </div>
            {errors.confirmPassword && <p className="field-error">{errors.confirmPassword.message}</p>}
          </div>
        </div>

        <button type="submit" className="button-primary auth-submit" disabled={isSubmitting}>
          {isSubmitting ? <Loader2 size={18} className="animate-spin" /> : <>Create account <ArrowRight size={18} /></>}
        </button>
      </form>
    </AuthShell>
  );
}
