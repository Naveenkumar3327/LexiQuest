import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, Save, ShieldCheck, Sparkles } from 'lucide-react';
import { api } from '../services/api';
import { useAuthStore } from '../store/authStore';

const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(80),
  bio: z.string().max(240),
  avatar: z.string(),
  level: z.enum(['Beginner', 'Intermediate', 'Advanced']),
});

type ProfileForm = z.infer<typeof profileSchema>;

const avatars = [
  { key: 'owl', emoji: '🦉', label: 'Owl' },
  { key: 'fox', emoji: '🦊', label: 'Fox' },
  { key: 'panda', emoji: '🐼', label: 'Panda' },
  { key: 'dragon', emoji: '🐉', label: 'Dragon' },
  { key: 'astronaut', emoji: '👩‍🚀', label: 'Explorer' },
];

export function ProfilePage() {
  const { user, setUser } = useAuthStore();
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || '',
      bio: user?.bio || '',
      avatar: user?.avatar || 'owl',
      level: user?.level || 'Beginner',
    },
  });

  const selectedAvatar = watch('avatar');

  const onSubmit = async (values: ProfileForm) => {
    setStatusMessage(null);
    const res = await api.patch('/auth/profile', values);
    setUser(res.data.user);
    setStatusMessage('Profile saved to local MongoDB!');
  };

  const handleVerifyLocal = async () => {
    const res = await api.post('/auth/verify-local');
    setUser(res.data.user);
    setStatusMessage(res.data.message);
  };

  if (!user) return null;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900 dark:text-white">
          Student Profile &amp; Preferences
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Customize your companion avatar, bio, and learning preferences.
        </p>
      </div>

      <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200/80 dark:border-slate-800">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center text-3xl shadow-md">
              {avatars.find((a) => a.key === selectedAvatar)?.emoji || '🦉'}
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">{user.name}</h2>
              <p className="text-xs text-slate-500">{user.email}</p>
              <span className="inline-flex items-center gap-1 mt-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                <CheckCircle2 className="w-3 h-3" />
                {user.emailVerified ? 'Verified Local Account' : 'Unverified'}
              </span>
            </div>
          </div>

          {!user.emailVerified && (
            <button
              type="button"
              onClick={handleVerifyLocal}
              className="px-4 py-2 rounded-xl bg-indigo-50 text-indigo-700 text-xs font-bold"
            >
              Verify Local Account
            </button>
          )}
        </div>

        {statusMessage && (
          <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            {statusMessage}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Choose Avatar
            </label>
            <div className="flex flex-wrap gap-2.5">
              {avatars.map((av) => (
                <button
                  key={av.key}
                  type="button"
                  onClick={() => setValue('avatar', av.key)}
                  className={`px-3.5 py-2 rounded-xl border text-sm font-bold flex items-center gap-2 transition ${
                    selectedAvatar === av.key
                      ? 'gradient-primary text-white border-transparent shadow-sm'
                      : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <span>{av.emoji}</span>
                  <span>{av.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Display Name
              </label>
              <input
                type="text"
                {...register('name')}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
              {errors.name && <p className="text-xs text-rose-600 mt-1">{errors.name.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Preferred Level
              </label>
              <select
                {...register('level')}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Learning Bio
            </label>
            <textarea
              rows={3}
              {...register('bio')}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            <span className="text-xs text-slate-500 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-indigo-500" />
              Role: <strong className="capitalize">{user.role}</strong>
            </span>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl gradient-primary text-white text-sm font-bold shadow-md hover:opacity-95 disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              {isSubmitting ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
