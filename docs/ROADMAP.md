# Hoja de Ruta y Pendientes (Roadmap)

Este documento registra con claridad **qué ya está terminado** y **qué falta por hacer** en **CodeMaxx**, ordenado por prioridad.

---

## Ya implementado (v0.3.0)

- [x] **Identidad multi-curso CodeMaxx** (paleta Índigo `#4F46E5` + Cian `#06B6D4`, tipografía `Space Grotesk` / `Inter` / `JetBrains Mono`, favicon y catálogo de cursos).
- [x] **Registro multi-curso (`src/courses/registry.ts`)** con Python activo y rutas planificadas para SQL, JavaScript/TypeScript y Git.
- [x] **Curso Python — Etapa 1 (L01–L14), Etapa 2 (L15–L30) y Etapa 3 (L31–L44)**: 44 lecciones, 88 micro-predicciones, 282 ejercicios (264 de lección + 18 de síntesis) y 8 puntos de control en el test de nivel.
- [x] **Evaluador CPython en 4 capas (`python/harness.py`)**: modo script y modo función, chequeo de inmutabilidad, tipado estricto (`tuple`/`set`), verificación de excepciones lanzadas (`expectedRaises`), detección de `except:`/`except Exception:` genéricos, trazador `Paso a paso` con `objectId`, y gate CI automatizado en `npm test`.
- [x] **Motor cognitivo completo**: BKT, FSRS, FIRe, compresión de repasos, Lockout de solución y diagnósticos en español.
- [x] **Cuentas de usuario + Backend Node.js & SQLite (`server/`)**: registro/login con usuario y contraseña (sin correo, con cuenta demo `usuario123`/`usuario123`), hashing `scrypt`, sesiones `HttpOnly`, aislamiento por usuario y por `courseId`, sincronización automática desde modo invitado y suite de pruebas de integración (`server/server.test.ts`).

---

## Lo que falta por hacer

### Prioridad 1 (P0) — Completar el curso de Python (Etapas 4 y 5)

Actualmente Python cubre **44 de 70 lecciones** planificadas. Faltan **26 lecciones (L45–L70)** + **12 retos de síntesis**:

- [ ] **Etapa 4 — Librería Estándar, Iteradores, Tipado y POO Moderna (L45–L58, 14 lecciones + 6 síntesis)**
  - `collections` (`Counter`, `defaultdict`, `deque`), `datetime`/`timedelta`, expresiones regulares (`re`).
  - Iteradores y generadores (`yield`), `itertools`, closures y decoradores (`functools.wraps`, `@cache`).
  - Clases, `__init__`, `@property`, `@dataclass`, dunder methods, composición/`Protocol`, type hints y context managers personalizados.
- [ ] **Etapa 5 — Python Avanzado, Testing y Debugging de Producción (L59–L70, 12 lecciones + 6 síntesis)**
  - Precisión decimal (`Decimal`), recursión y memoización, complejidad práctica de operaciones built-in.
  - Jerarquías de excepciones de dominio, separación de lógica pura y efectos secundarios, testing unitario y refactorización.
  - Integración ETL resiliente, agregador de logs/sesiones, máquina de estados (`Enum`) y capstone de producción.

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
