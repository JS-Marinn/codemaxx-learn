# Arquitectura Técnica de CodeMaxx

Este documento explica cómo están organizadas todas las piezas de **CodeMaxx** para que cualquier desarrollador pueda entender, depurar o extender la plataforma rápidamente.

---

## 1. Visión general del sistema

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                         Navegador (React + Vite)                        │
│                                                                         │
│  CoursesView ─► DashboardView ─► LearnWorkspace ─► ReviewSessionView    │
│       │               │                 │                  │            │
│       └───────────────┴────────┬────────┴──────────────────┘            │
│                                ▼                                        │
│                  Motor Cognitivo (BKT + FSRS + FIRe)                    │
│                      src/engine/learningEngine.ts                       │
│                       │                          │                      │
│          Ejecución de código              Persistencia dual             │
│                       ▼                          ▼                      │
│     ┌───────────────────────────┐   ┌───────────────────────────────┐   │
│     │ Web Worker (Pyodide WASM) │   │ src/engine/storage.ts         │   │
│     │ python/harness.py         │   │  • Invitado: IndexedDB (Dexie)│   │
│     │ SharedArrayBuffer timeout │   │  • Con cuenta: /api/* REST    │   │
│     └───────────────────────────┘   └───────────────┬───────────────┘   │
└─────────────────────────────────────────────────────┼───────────────────┘
                                                      │ HTTP (Cookie HttpOnly)
                                                      ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                   Backend Node.js + Express (:3001)                     │
│                                                                         │
│  server/app.mjs  ──►  server/auth.mjs (scrypt + SHA-256 sessions)       │
│        │                                                                │
│        ▼                                                                │
│  server/db.mjs   ──►  SQLite 3 via sql.js (server/data/codemaxx.sqlite) │
└─────────────────────────────────────────────────────────────────────────┘
```

### Decisiones clave de diseño

1. **Ejecución de código 100% en cliente (WASM / Web Workers)**: El servidor Node.js **nunca ejecuta código del estudiante**, eliminando riesgos de seguridad de RCE/sandboxing y manteniendo el costo operativo mínimo.
2. **Persistencia dual sin muro de registro**: Un visitante nuevo puede abrir un ejercicio y escribir código al instante en modo invitado (`IndexedDB`). Cuando crea una cuenta, `syncGuestProgressToAccount()` fusiona su avance local con su cuenta en SQLite sin perder ninguna lección dominada.
3. **SQLite sin compilación nativa (`sql.js`)**: Se utiliza SQLite 3 compilado a WebAssembly con escritura atómica a disco (`.tmp` → `rename`), evitando fallos de `node-gyp` / Visual Studio C++ Build Tools al clonar en Windows, macOS o Linux.

---

## 2. Registro Multi-Curso (`src/courses/registry.ts`)

Cada curso se declara como un `CourseDefinition` ([`src/types/course.ts`](../src/types/course.ts)):

- `id`: clave única (`'python'`, `'sql'`, `'javascript'`, `'git'`) usada como namespace en IndexedDB y como columna `course_id` en todas las tablas SQLite.
- `status`: `'active'` o `'coming_soon'`.
- `theme`: colores propios del curso (badge, acentos) independientes de la paleta global Índigo/Cian de CodeMaxx.
- `nodes`, `lessons`, `synthesisProblems`, `placementQuestions`: el grafo de conocimiento y contenido didáctico del curso.

`App.tsx` deriva dinámicamente mapas de nodos, lecciones y problemas desde el curso activo (`activeCourse`), por lo que cambiar de curso recarga el estado aislado del usuario para ese `courseId`.

---

## 3. Motor de Ejecución y Evaluación Python

### Web Worker con pool de respaldo (`src/runtime/executionAdapter.ts`)

- Mantiene un worker activo de Pyodide y pre-calienta un worker `standby` en segundo plano.
- Cuando COOP/COEP están presentes (`vite.config.ts` y `server/index.mjs` en producción), utiliza un `SharedArrayBuffer` para enviar `SIGINT` ante bucles infinitos (`timeoutMs = 2500ms`). Si el worker no cede, se termina de golpe y se promueve el worker `standby` sin bloquear la UI.
- **Un solo evaluador para navegador y CI**: [`python/harness.py`](../python/harness.py) se importa en bruto dentro del Web Worker (Pyodide) y también directamente desde [`scripts/validate-curriculum.py`](../scripts/validate-curriculum.py) en CPython local.

### Las 4 capas de evaluación (`python/harness.py`)

1. **Capa 1 — Sintaxis y AST bloqueante**:
   - Diagnóstico humano de `SyntaxError` / `IndentationError` (dos puntos faltantes, `=` en condición).
   - Detección estática de nombres integrados sombreados (`BUILTIN_SHADOWED`), sobrescritura de entradas (`HARDCODED_INPUT_OVERWRITE`), argumentos mutables por defecto (`MUTABLE_DEFAULT_ARG`), asignación del retorno `None` de métodos de lista (`LIST_METHOD_RETURNS_NONE`), métodos de string sin asignar (`STRING_METHOD_NOT_ASSIGNED`) y trampas de `or` literal (`OR_LITERAL_ALWAYS_TRUTHY`).
2. **Capa 2 — Ejecución aislada por caso**:
   - **Modo script (Etapa 1)**: inyecta `inputs` en un namespace limpio y verifica `outputVar`.
   - **Modo función (Etapa 2+)**: compila `def entry_point(...)`, realiza `copy.deepcopy` de argumentos para detectar mutación inesperada (`UNEXPECTED_INPUT_MUTATION`) cuando `checkImmutability: true`, y compara estrictamente `tuple` o `set` cuando `returnType` lo exige.
3. **Capa 3 — Reglas AST pedagógicas post-aprobación**:
   - Verifica el constructo objetivo solo después de que los tests funcionales pasan (`requireFString`, `requireSlice`, `requireTernary`, `requireIsNone`, `requireFor`, `requireWhile`, `requireRange`, `requireEnumerate`, `requireZip`, `requireSet`), evitando ocultar errores reales de runtime.
4. **Capa 4 — Diagnóstico post-fallo y trazador `sys.settrace`**:
   - Detecta `PRINT_INSTEAD_OF_RETURN`, `EMPTY_CURLY_DICT_NOT_SET`, `EXPECTED_TUPLE_GOT_LIST`, `EXPECTED_SET_GOT_LIST`, `FALSY_ZERO_TRAP`, `FLOAT_DIVISION_INSTEAD_OF_FLOOR`, `MISSING_FSTRING_PREFIX`, diferencias de espacios/mayúsculas y fallos exclusivos en casos borde ocultos.
   - `trace_execution()` registra hasta 250 pasos con `line`, `variables` (`valueRepr`, `typeName`, `objectId` `0x...`, `changed`) y el valor `return`.

---

## 4. Motor Cognitivo (`src/engine/learningEngine.ts`)

| Mecanismo | Función en CodeMaxx | Parámetros clave |
| :--- | :--- | :--- |
| **Grafo DAG** | Desbloquea un concepto cuando todos sus `prerequisites` están `mastered`. | Validado acíclico en CI (`validateConceptGraph`). |
| **BKT** | Estima probabilidad de dominio $P(L) \in [0, 1]$ en cada intento. | Dominio al alcanzar $P(L) \ge 0.90$ y $\ge 2$ ejercicios distintos sin pistas/lockout. |
| **FSRS** | Modela retención de memoria $R(t)$ en función de estabilidad `stabilityDays`. | Agenda repaso cuando $R(t) < 0.85$. |
| **FIRe** | Propaga crédito implícito desde conceptos avanzados y síntesis hacia prerrequisitos. | Aristas `encompasses` con peso `0.3–0.65`; comprime la cola seleccionando nodos que cubren varios vencidos. |
| **Lockout** | Si el estudiante abre la pestaña `Solución`, el próximo acierto no suma crédito ni penaliza errores. | Implementado en `LearnWorkspace.tsx` + `App.tsx`. |

---

## 5. Backend Node.js + SQLite (`server/`)

### Esquema relacional (`server/db.mjs`)

- `users (id, username UNIQUE, display_name, password_hash, avatar_color, created_at)` — sin requerir correo electrónico.
- `sessions (token_hash PK, user_id FK, created_at, expires_at)` — expiran a los 30 días.
- `user_course_meta (user_id, course_id PK, streak_days, last_active_day, updated_at)`
- `concept_states (user_id, course_id, concept_id PK, status, mastery_prob, stability_days, ...)`
- `attempts (id AUTOINCREMENT, user_id, course_id, timestamp, problem_id, concept_id, passed, diagnostic_code, ...)`
- `drafts (user_id, course_id, problem_id PK, code, updated_at)`

### Endpoints REST (`server/app.mjs`)

| Método | Ruta | Auth | Descripción |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | No | Estado del servidor y motor SQLite. |
| `POST` | `/api/auth/register` | No | Crea cuenta (`scrypt`), abre sesión `HttpOnly`. |
| `POST` | `/api/auth/login` | No | Valida credenciales (`timingSafeEqual`), abre sesión. |
| `POST` | `/api/auth/logout` | Opcional | Elimina sesión en SQLite y limpia cookie. |
| `GET` | `/api/auth/me` | Opcional | Devuelve `{ user }` o `{ user: null }`. |
| `PATCH` | `/api/auth/me` | Sí | Actualiza `displayName`. |
| `GET` | `/api/courses/summary` | Sí | Resumen de lecciones dominadas y racha por curso. |
| `GET` | `/api/courses/:courseId/progress` | Sí | Descarga estados, últimos 200 intentos, borradores y racha. |
| `PUT` | `/api/courses/:courseId/concepts` | Sí | Upsert masivo de `UserConceptState[]`. |
| `POST` | `/api/courses/:courseId/attempts` | Sí | Inserta intento y recalcula racha diaria atómicamente. |
| `PUT` | `/api/courses/:courseId/drafts/:problemId` | Sí | Guarda borrador de código del ejercicio. |
| `POST` | `/api/courses/:courseId/sync` | Sí | Fusiona (`merge: true`) o reemplaza (`merge: false`) un respaldo completo. |
| `DELETE` | `/api/courses/:courseId/progress` | Sí | Reinicia el progreso del usuario únicamente en ese curso. |
