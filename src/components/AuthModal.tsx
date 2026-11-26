import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  AtSign,
  CheckCircle2,
  Cloud,
  Database,
  Loader2,
  Lock,
  User as UserIcon,
  X,
} from 'lucide-react';
import type { AuthUser } from '../types/course';
import { ApiError, loginAccount, registerAccount } from '../api/client';

interface AuthModalProps {
  initialMode?: 'login' | 'register';
  backendOnline: boolean;
  hasGuestProgress: boolean;
  onClose: () => void;
  onAuthenticated: (user: AuthUser, syncGuest: boolean) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  initialMode = 'login',
  backendOnline,
  hasGuestProgress,
  onClose,
  onAuthenticated,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [syncGuest, setSyncGuest] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const user =
        mode === 'register'
          ? await registerAccount({
              username,
              displayName: displayName.trim() || undefined,
              password,
            })
          : await loginAccount({ username, password });
      onAuthenticated(user, hasGuestProgress && syncGuest);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('No se pudo conectar con el servidor de cuentas (verifica que el backend esté activo en :3001).');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/45 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl border border-slate-200 max-w-md w-full shadow-2xl overflow-hidden animate-modal-in"
      >
        {/* Top Header */}
        <div className="px-6 py-5 bg-gradient-to-br from-brand-50/90 via-white to-accent-50/50 border-b border-slate-100 flex items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-brand-600">
              <Cloud className="w-3.5 h-3.5 text-accent-600" />
              <span>CUENTA CODEMAXX</span>
            </div>
            <h2 className="text-xl font-extrabold text-slate-900 mt-1">
              {mode === 'register' ? 'Crea tu cuenta' : 'Inicia sesión'}
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Sin correo obligatorio: solo elige un usuario y contraseña para guardar tu progreso en SQLite.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-white transition-colors"
            aria-label="Cerrar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="px-6 pt-4">
          <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`py-2 rounded-lg transition-all ${
                mode === 'login'
                  ? 'bg-white text-brand-700 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Iniciar sesión
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError(null);
              }}
              className={`py-2 rounded-lg transition-all ${
                mode === 'register'
                  ? 'bg-white text-brand-700 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Crear cuenta
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {!backendOnline && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 flex items-start gap-2.5 text-xs text-amber-900">
              <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold">Servidor de cuentas no detectado</div>
                <p className="text-amber-800/90 mt-0.5 leading-relaxed">
                  Ejecuta <code className="font-mono bg-amber-100 px-1 rounded">npm run dev</code> para levantar frontend + backend Node/SQLite juntos.
                </p>
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 block">Usuario</label>
            <div className="relative">
              <AtSign className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                minLength={3}
                maxLength={30}
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="ej. usuario123"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
              />
            </div>
          </div>

          {mode === 'register' && (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 block">
                Nombre visible <span className="text-slate-400 font-normal">(opcional)</span>
              </label>
              <div className="relative">
                <UserIcon className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  maxLength={40}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Si lo dejas vacío se usará tu usuario"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
                />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 block">Contraseña</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                minLength={6}
                autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === 'register' ? 'Mínimo 6 caracteres' : '••••••••'}
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
              />
            </div>
          </div>

          {hasGuestProgress && (
            <label className="flex items-start gap-2.5 rounded-xl bg-brand-50/70 border border-brand-200/70 p-3 cursor-pointer">
              <input
                type="checkbox"
                checked={syncGuest}
                onChange={(e) => setSyncGuest(e.target.checked)}
                className="mt-0.5 rounded border-brand-300 text-brand-600 focus:ring-brand-500"
              />
              <span className="text-xs text-brand-950 leading-relaxed">
                <strong>Sincronizar mi progreso local actual</strong> hacia esta cuenta al entrar (fusiona sin sobrescribir lecciones ya dominadas).
              </span>
            </label>
          )}

          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs text-rose-800 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 px-4 rounded-xl bg-brand-600 hover:bg-brand-700 active:scale-[0.99] text-white text-sm font-bold shadow-sm transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <CheckCircle2 className="w-4 h-4" />
            )}
            <span>
              {submitting
                ? 'Conectando…'
                : mode === 'register'
                  ? 'Crear cuenta y continuar'
                  : 'Entrar a mi cuenta'}
            </span>
          </button>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
            <Database className="w-3.5 h-3.5" />
            <span>Contraseñas con scrypt + sesiones HttpOnly en Node.js & SQLite</span>
          </div>
        </form>
      </div>
    </div>
  );
};
