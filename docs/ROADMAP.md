# Hoja de Ruta y Pendientes (Roadmap)

Este documento registra con claridad **qué ya está terminado** y **qué falta por hacer** en **CodeMaxx**, ordenado por prioridad.

---

## Ya implementado (v0.2.0)

- [x] **Identidad multi-curso CodeMaxx** (paleta Índigo `#4F46E5` + Cian `#06B6D4`, tipografía `Space Grotesk` / `Inter` / `JetBrains Mono`, favicon y catálogo de cursos).
- [x] **Registro multi-curso (`src/courses/registry.ts`)** con Python activo y rutas planificadas para SQL, JavaScript/TypeScript y Git.
- [x] **Curso Python — Etapa 1 (L01–L14)** y **Etapa 2 (L15–L30)**: 30 lecciones, 60 micro-predicciones, 192 ejercicios (180 de lección + 12 de síntesis) y 6 puntos de control en el test de nivel.
- [x] **Evaluador CPython en 4 capas (`python/harness.py`)**: modo script y modo función, chequeo de inmutabilidad, tipado estricto (`tuple`/`set`), trazador `Paso a paso` con `objectId`, y gate CI automatizado en `npm test`.
- [x] **Motor cognitivo completo**: BKT, FSRS, FIRe, compresión de repasos, Lockout de solución y diagnósticos en español.
- [x] **Cuentas de usuario + Backend Node.js & SQLite (`server/`)**: registro, login (`scrypt`), sesiones `HttpOnly`, aislamiento por usuario y por `courseId`, sincronización automática desde modo invitado y suite de pruebas de integración (`server/server.test.ts`).

---

## Lo que falta por hacer

### Prioridad 1 (P0) — Completar el curso de Python (Etapas 3, 4 y 5)

Actualmente Python cubre **30 de 70 lecciones** planificadas. Faltan **40 lecciones (L31–L70)** + **18 retos de síntesis**:

- [ ] **Etapa 3 — Python Idiomático y Manejo de Errores (L31–L44, 14 lecciones + 6 síntesis)**
  - Comprehensions (`list`, `dict`, `set`) y expresiones generadoras.
  - Ordenamiento personalizado con `key=` y `lambda`.
  - Excepciones (`try`/`except`/`else`/`finally`, `raise` y excepciones personalizadas).
  - Empaquetado variádico (`*args`, `**kwargs`) y módulos estándar (`collections`, `itertools`, `datetime`).
  - Actualizar `FORBIDDEN_STAGE3_NODES` en `scripts/validate-curriculum.py` y desbloquear `ListComp`/`Try`/`Lambda` a partir de Etapa 3.
- [ ] **Etapa 4 — Diseño, POO, Archivos y Testing (L45–L58, 14 lecciones + 6 síntesis)**
  - Clases, métodos, `__init__`, `__repr__`, encapsulamiento y `@dataclass`.
  - Composición vs herencia y protocolos/interfaces.
  - Lectura/escritura de archivos virtuales en memoria (`io.StringIO` / FS virtual Pyodide), JSON y CSV.
  - Type hints modernos y pruebas unitarias básicas.
- [ ] **Etapa 5 — Python Avanzado y Arquitectura (L59–L70, 12 lecciones + 6 síntesis)**
  - Iteradores y generadores con `yield`.
  - Closures y decoradores (`functools.wraps`).
  - Context managers (`with`, `__enter__`/`__exit__`, `contextlib`).
  - Complejidad algorítmica práctica, memoización (`lru_cache`) y refactorización de pipelines reales.

### Prioridad 2 (P1) — Activar los siguientes cursos multi-lenguaje

La UI, la base de datos SQLite y el motor cognitivo ya soportan múltiples `courseId`, pero faltan los runtimes y currículos específicos:

- [ ] **Registro de runtimes por lenguaje (`src/runtime/runtimeRegistry.ts`)** y selección dinámica de sintaxis en `CodeEditor.tsx` (`@codemirror/lang-sql`, `@codemirror/lang-javascript`).
- [ ] **Curso de SQL (`sql`)**:
  - Integrar Web Worker con `sql.js` (SQLite 3 WASM) para ejecutar consultas en el navegador sobre esquemas de negocio.
  - Evaluador de resultados relacionales (comparación con/sin orden, detección de fan-out, trampas de `NULL` y `LEFT JOIN` vs `WHERE`).
  - Etapas 1–3 (42 lecciones).
- [ ] **Curso de JavaScript & TypeScript (`javascript`)**:
  - Web Worker sandbox con soporte de promesas/`async`/`await` y validación de tipos TypeScript.
  - Etapas 1–3 (44 lecciones).
- [ ] **Curso de Git (`git`)**:
  - Motor simulador de DAG Git en TypeScript con visualización gráfica de ramas, `HEAD`, `merge` y `rebase`.
  - Etapas 1–3 (26 lecciones).

### Prioridad 3 (P2) — Endurecimiento de Cuentas, Seguridad y Despliegue a Producción

El backend Node.js + SQLite funciona de forma robusta en local y en pruebas, pero antes de exponerlo públicamente a internet conviene completar:

- [ ] **Rate limiting y cabeceras de seguridad**: agregar `express-rate-limit` (especialmente en `/api/auth/login` y `/api/auth/register`) y `helmet`.
- [ ] **Protección CSRF y configuración de CORS explícita** si frontend y backend se despliegan en dominios distintos.
- [ ] **Recuperación de contraseña y verificación de correo**: flujo de reset token con expiración vía proveedor SMTP / Resend.
- [ ] **Inicio de sesión social (OAuth 2.0)**: botón "Continuar con GitHub / Google".
- [ ] **Migración opcional a PostgreSQL** (o SQLite nativo con WAL en volumen persistente) para alta concurrencia en producción, ya que `sql.js` reescribe el archivo completo en cada commit.
- [ ] **Contenedorización y CI/CD**:
  - `Dockerfile` multi-stage (build Vite + runtime Node en producción) y `docker-compose.yml`.
  - GitHub Actions workflow (`.github/workflows/ci.yml`) que ejecute `npm test` (Vitest + CPython CI) y `npm run build` en cada push/PR.

### Prioridad 4 (P3) — Mejoras de Experiencia de Usuario y Analítica

- [ ] **Code-splitting en Vite (`vite.config.ts`)**: separar chunks de CodeMirror y currículos por etapa/curso (`manualChunks` / `React.lazy`) para reducir el bundle inicial (actualmente > 500 kB minificado).
- [ ] **Panel de Patrones de Error**: aprovechar los `diagnosticCode` ya guardados en la tabla `attempts` para mostrar al usuario sus 3 trampas más frecuentes (ej. `FALSY_ZERO_TRAP`, `UNEXPECTED_INPUT_MUTATION`) con práctica dirigida.
- [ ] **Navegación por URL real (Router / Hash o History API)**: soportar enlaces directos como `/courses/python/learn/s2-l15-funciones` y botón Atrás del navegador.
- [ ] **Modo oscuro opcional** respetando el contraste del editor CodeMirror.
- [ ] **Soporte PWA offline completo**: Service Worker (`vite-plugin-pwa`) que cachee `public/pyodide/` para practicar sin conexión a internet.
- [ ] **Mejoras en móvil/tablet**: barra de símbolos rápidos (`:`, `()`, `[]`, `{}`, `Tab`) encima del teclado táctil en pantallas pequeñas.
