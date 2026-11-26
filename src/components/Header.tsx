import React, { useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Cloud,
  Download,
  LogOut,
  Pencil,
  Upload,
  UserPlus,
} from 'lucide-react';
import type { RuntimeStatus } from '../runtime/executionAdapter';
import type { AuthUser, CourseDefinition } from '../types/course';

export type AppView = 'courses' | 'dashboard' | 'learn' | 'review' | 'curriculum';

interface HeaderProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  courses: CourseDefinition[];
  activeCourse: CourseDefinition;
  onSelectCourse: (courseId: string, targetView?: AppView) => void;
  reviewDueCount: number;
  runtimeStatus: RuntimeStatus;
  user: AuthUser | null;
  backendOnline: boolean;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onLogout: () => void;
  onUpdateDisplayName: (name: string) => Promise<void>;
  onExportBackup: () => void;
  onImportBackup: (file: File) => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeView,
  onNavigate,
  courses,
  activeCourse,
  onSelectCourse,
  reviewDueCount,
  runtimeStatus,
  user,
  backendOnline,
  onOpenAuth,
  onLogout,
  onUpdateDisplayName,
  onExportBackup,
  onImportBackup,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [courseMenuOpen, setCourseMenuOpen] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState('');

  const navItems: Array<{ id: AppView; label: string; badge?: number }> = [
    { id: 'courses', label: 'Cursos' },
    { id: 'dashboard', label: 'Panel' },
    { id: 'learn', label: 'Aprender' },
    { id: 'review', label: 'Repasar', badge: reviewDueCount > 0 ? reviewDueCount : undefined },
    { id: 'curriculum', label: 'Temario' },
  ];

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (nameInput.trim().length < 2) return;
    await onUpdateDisplayName(nameInput.trim());
    setEditingName(false);
  };

  return (
    <header className="sticky top-0 z-30 h-14 bg-white/95 backdrop-blur-sm border-b border-slate-200/90">
      <div className="h-full px-4 sm:px-6 flex items-center justify-between gap-3">
        {/* Left: CodeMaxx Indigo/Cyan Brand Mark + Course Switcher + Tabs */}
        <div className="flex items-center h-full gap-3 sm:gap-6 min-w-0">
          <button
            onClick={() => onNavigate('courses')}
            className="flex items-center gap-2 focus:outline-none group flex-shrink-0"
          >
            <svg
              viewBox="0 0 32 32"
              className="w-7 h-7 transition-transform duration-200 group-hover:scale-105"
              fill="none"
            >
              <defs>
                <linearGradient id="cm-header-grad" x1="2" y1="2" x2="30" y2="30" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#4F46E5" />
                  <stop offset="100%" stopColor="#06B6D4" />
                </linearGradient>
              </defs>
              <rect x="2" y="2" width="28" height="28" rx="8" fill="url(#cm-header-grad)" />
              <path
                d="M12.2 11.2L7.8 16L12.2 20.8"
                stroke="#FFFFFF"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M19.8 11.2L24.2 16L19.8 20.8"
                stroke="#CFFAFE"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M17.4 9.5L14.6 22.5"
                stroke="#67E8F9"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
            <span className="font-display font-bold text-[18px] tracking-tight text-slate-900">
              <span className="text-brand-600">Code</span>Maxx
            </span>
          </button>

          {/* Compact Active Course Switcher */}
          <div className="relative hidden md:block">
            <button
              onClick={() => {
                setCourseMenuOpen((o) => !o);
                setAccountMenuOpen(false);
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50/80 hover:border-brand-300 hover:bg-brand-50/40 text-xs font-semibold text-slate-700 transition-colors"
              title="Cambiar curso activo"
            >
              <span
                className="w-2 h-2 rounded-full flex-shrink-0"
                style={{ backgroundColor: activeCourse.theme.primaryHex }}
              />
              <span>{activeCourse.shortTitle}</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {courseMenuOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setCourseMenuOpen(false)} />
                <div className="absolute left-0 top-10 z-50 w-64 rounded-xl bg-white border border-slate-200 shadow-lg p-2 space-y-1 animate-modal-in">
                  <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Cursos de CodeMaxx
                  </div>
                  {courses.map((c) => {
                    const isCurrent = c.id === activeCourse.id;
                    const isActive = c.status === 'active';
                    return (
                      <button
                        key={c.id}
                        onClick={() => {
                          setCourseMenuOpen(false);
                          if (isActive) {
                            onSelectCourse(c.id, 'dashboard');
                          } else {
                            onNavigate('courses');
                          }
                        }}
                        className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs transition-colors ${
                          isCurrent
                            ? 'bg-brand-50 text-brand-800 font-bold'
                            : isActive
                              ? 'text-slate-700 hover:bg-slate-50 font-semibold'
                              : 'text-slate-400 hover:bg-slate-50'
                        }`}
                      >
                        <span className="flex items-center gap-2 truncate">
                          <span
                            className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                            style={{ backgroundColor: c.theme.primaryHex }}
                          />
                          <span className="truncate">{c.title}</span>
                        </span>
                        {isCurrent ? (
                          <Check className="w-3.5 h-3.5 text-brand-600 flex-shrink-0" />
                        ) : !isActive ? (
                          <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-slate-100 text-slate-500">
                            Pronto
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                  <div className="pt-1 border-t border-slate-100">
                    <button
                      onClick={() => {
                        setCourseMenuOpen(false);
                        onNavigate('courses');
                      }}
                      className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-semibold text-brand-600 hover:bg-brand-50/70 transition-colors"
                    >
                      Explorar catálogo completo →
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>

          <nav className="flex items-center h-full gap-0.5 sm:gap-1.5 overflow-x-auto">
            {navItems.map((item) => {
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className={`relative h-full px-2.5 sm:px-3 flex items-center gap-1.5 text-[13.5px] font-medium transition-colors flex-shrink-0 ${
                    active
                      ? 'text-brand-600 font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.badge !== undefined && (
                    <span className="px-1.5 py-0.2 min-w-[18px] text-center text-[11px] font-bold rounded-full bg-accent-400 text-brand-950 leading-tight tabular-nums">
                      {item.badge}
                    </span>
                  )}
                  {active && (
                    <span className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-gradient-to-r from-brand-600 to-accent-400 rounded-t-full" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Right: Runtime status + Account controls */}
        <div className="flex items-center gap-2.5 sm:gap-3 relative flex-shrink-0">
          <div
            className="hidden lg:flex items-center gap-1.5 text-xs text-slate-500 font-medium"
            title={`Motor ${activeCourse.runtimeLabel} ejecutándose localmente en el navegador`}
          >
            <span
              className={`w-2 h-2 rounded-full transition-colors ${
                runtimeStatus === 'ready'
                  ? 'bg-emerald-500'
                  : runtimeStatus === 'loading'
                    ? 'bg-accent-400 animate-pulse'
                    : runtimeStatus === 'error'
                      ? 'bg-rose-500'
                      : 'bg-slate-300'
              }`}
            />
            <span>
              {runtimeStatus === 'ready'
                ? `${activeCourse.shortTitle} listo`
                : runtimeStatus === 'loading'
                  ? `Cargando ${activeCourse.shortTitle}…`
                  : runtimeStatus === 'error'
                    ? `Error ${activeCourse.shortTitle}`
                    : 'Iniciando…'}
            </span>
          </div>

          {user ? (
            <button
              onClick={() => {
                setAccountMenuOpen((o) => !o);
                setCourseMenuOpen(false);
                setEditingName(false);
              }}
              className="inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full border border-slate-200 hover:border-brand-300 bg-white hover:bg-brand-50/40 transition-all"
            >
              <span
                className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold shadow-xs"
                style={{ backgroundColor: user.avatarColor }}
              >
                {user.displayName.slice(0, 1).toUpperCase()}
              </span>
              <span className="text-xs font-semibold text-slate-800 max-w-[110px] truncate hidden sm:inline">
                {user.displayName}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => onOpenAuth('login')}
                className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-brand-700 hover:bg-slate-100/80 transition-colors"
              >
                Entrar
              </button>
              <button
                onClick={() => onOpenAuth('register')}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-700 active:scale-[0.98] text-white text-xs font-semibold shadow-sm transition-all"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Crear cuenta</span>
              </button>
              <button
                onClick={() => {
                  setAccountMenuOpen((o) => !o);
                  setCourseMenuOpen(false);
                }}
                className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-brand-700 hover:border-brand-300 transition-colors"
                title="Respaldo local JSON"
                aria-label="Respaldo local JSON"
              >
                <Download className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {accountMenuOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => {
                  setAccountMenuOpen(false);
                  setEditingName(false);
                }}
              />
              <div className="absolute right-0 top-12 z-50 w-72 rounded-xl bg-white border border-slate-200 shadow-xl p-3.5 space-y-3 animate-modal-in">
                {user ? (
                  <>
                    <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-slate-100">
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-slate-900 truncate">
                          {user.displayName}
                        </div>
                        <div className="text-xs text-slate-500 font-mono truncate">@{user.username}</div>
                        <div className="inline-flex items-center gap-1 mt-1 text-[11px] font-semibold text-emerald-700">
                          <Cloud className="w-3 h-3" />
                          <span>Sincronizado en SQLite</span>
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          setNameInput(user.displayName);
                          setEditingName((v) => !v);
                        }}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-brand-700 hover:bg-brand-50 transition-colors"
                        title="Editar nombre"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {editingName && (
                      <form onSubmit={handleSaveName} className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={nameInput}
                          onChange={(e) => setNameInput(e.target.value)}
                          minLength={2}
                          maxLength={40}
                          className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-brand-500"
                          placeholder="Nuevo nombre"
                        />
                        <button
                          type="submit"
                          className="px-2.5 py-1.5 rounded-lg bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700"
                        >
                          OK
                        </button>
                      </form>
                    )}
                  </>
                ) : (
                  <div className="pb-2 border-b border-slate-100 space-y-1">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-brand-700">
                      <Check className="w-3.5 h-3.5" />
                      <span>Modo invitado local</span>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      {backendOnline
                        ? 'Crea una cuenta para guardar tu progreso en SQLite entre sesiones, o usa respaldos JSON.'
                        : 'Auto-guardado en IndexedDB activo. Exporta un respaldo JSON para mover tu progreso.'}
                    </p>
                  </div>
                )}

                <div className="space-y-1">
                  <button
                    onClick={() => {
                      setAccountMenuOpen(false);
                      onExportBackup();
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-brand-50 hover:text-brand-800 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5 text-brand-600" />
                    Exportar respaldo ({activeCourse.shortTitle} .json)
                  </button>
                  <button
                    onClick={() => {
                      setAccountMenuOpen(false);
                      fileInputRef.current?.click();
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-brand-50 hover:text-brand-800 transition-colors"
                  >
                    <Upload className="w-3.5 h-3.5 text-brand-600" />
                    Importar respaldo (.json)
                  </button>
                </div>

                {user && (
                  <div className="pt-2 border-t border-slate-100">
                    <button
                      onClick={() => {
                        setAccountMenuOpen(false);
                        onLogout();
                      }}
                      className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Cerrar sesión
                    </button>
                  </div>
                )}
              </div>
            </>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                onImportBackup(file);
                e.target.value = '';
              }
            }}
          />
        </div>
      </div>
    </header>
  );
};
