import { useEffect } from 'react';
import { api } from '../services/api';
import { useAuthStore } from '../store/authStore';
import { useThemeStore } from '../store/themeStore';

export function useAuthInit() {
  const { initialized, setSession, clearSession } = useAuthStore();
  const initTheme = useThemeStore((s) => s.initTheme);

  useEffect(() => {
    initTheme();
  }, [initTheme]);

  useEffect(() => {
    if (initialized) return;

    let active = true;
    api
      .post('/auth/refresh')
      .then((res) => {
        if (!active) return;
        if (res.data?.user && res.data?.accessToken) {
          setSession(res.data.user, res.data.accessToken);
        } else {
          clearSession();
        }
      })
      .catch(() => {
        if (active) clearSession();
      });

    return () => {
      active = false;
    };
  }, [initialized, setSession, clearSession]);

  return initialized;
}
