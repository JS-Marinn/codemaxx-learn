# CodeMaxx

Plataforma web interactiva **multi-curso** para aprender programación con rigor de ingeniería: ejecución real de código en el navegador, diagnóstico inteligente de errores en 4 capas, trazador de memoria paso a paso, motor cognitivo adaptativo (**BKT + FSRS + FIRe**) y cuentas de usuario con persistencia real en **Node.js + SQLite**.

> Inspirada en la experiencia enfocada y sin fricción de plataformas de maestría como SQLMaxx, con identidad visual propia (**Índigo eléctrico + Cian**) y arquitectura modular diseñada desde el núcleo para albergar múltiples lenguajes y cursos.

---

## Estado actual de los cursos

| Curso | Estado | Runtime | Contenido implementado | Plan total |
| :--- | :--- | :--- | :--- | :--- |
| **Python Profesional** (`python`) | **Activo** | CPython 3.12 WebAssembly (Pyodide) | **3 etapas · 44 lecciones · 88 predicciones · 282 ejercicios** (264 de lección + 18 de síntesis) | 5 etapas · 70 lecciones |
| **SQL Analítico & Modelado** (`sql`) | Planificado | SQLite 3 WASM | Registrado en catálogo y BD multi-curso | 3 etapas · 42 lecciones |
| **JavaScript & TypeScript** (`javascript`) | Planificado | Web Worker JS/TS Sandbox | Registrado en catálogo y BD multi-curso | 3 etapas · 44 lecciones |
| **Git & Flujos de Ingeniería** (`git`) | Planificado | Simulador DAG Git | Registrado en catálogo y BD multi-curso | 3 etapas · 26 lecciones |

---

## Características principales

- **Catálogo multi-curso (`Cursos`)**: Arquitectura basada en registro (`src/courses/registry.ts`) donde el progreso, los intentos, las rachas, el temario y los borradores se aíslan por `courseId`.
- **Cuentas de usuario + modo invitado sin fricción**:
  - **Con cuenta** (Node.js + Express + SQLite vía `sql.js`): registro/login con **usuario y contraseña** (sin requerir correo), contraseñas hasheadas con `crypto.scryptSync` + salt aleatorio, sesiones `HttpOnly` persistentes y sincronización automática del progreso local cuando un invitado crea una cuenta. Al arrancar el servidor se crea automáticamente una cuenta de prueba (`usuario123` / `usuario123`).
  - **Sin cuenta (modo invitado)**: funciona de inmediato en el navegador mediante IndexedDB (`Dexie`), con exportación e importación de respaldos `.json`.
- **Ejecución real en el navegador (cero costo de cómputo en servidor)**:
  - El curso de Python ejecuta CPython real dentro de un Web Worker con interrupción por `SharedArrayBuffer` ante bucles infinitos.
  - **Evaluador de 4 capas** ([`python/harness.py`](./python/harness.py)): análisis de sintaxis con diagnósticos en español, reglas AST bloqueantes y pedagógicas (detecta `def f(x=[])`, `xs = xs.append(...)`, `print()` en vez de `return`, mutación accidental de entradas, `{}` vs `set()`, tupla vs lista, etc.), ejecución sobre casos visibles y ocultos, y heurísticas post-fallo.
  - **Trazador `Paso a paso`**: usa `sys.settrace` para mostrar línea por línea los cambios en variables, `objectId` en memoria (ideal para visualizar aliasing y copias) y valores `return`.
- **Motor cognitivo de maestría** ([`src/engine/learningEngine.ts`](./src/engine/learningEngine.ts)):
  - **BKT (Bayesian Knowledge Tracing)**: actualiza la confianza de dominio tras cada intento; exige ≥ 90% y al menos 2 soluciones limpias distintas para consolidar una lección.
  - **FSRS (Repetición Espaciada)**: calcula la curva de retención $R(t)$ por lección y agenda repasos antes de caer bajo 85%.
  - **FIRe (Repaso Implícito Fraccional)**: aprobar ejercicios avanzados o retos de síntesis acredita repaso implícito hacia sus prerrequisitos para evitar avalanchas de repasos.
  - **Bloqueo al consultar solución (Lockout)** y **Test de Nivel Adaptativo** (8 puntos de control para saltar bloques ya dominados hasta la Etapa 3).
- **Reglas estrictas de calidad curricular (CI)**:
  - Código, identificadores y tokens de dominio en **inglés idiomático**; interfaz, explicaciones y diagnósticos en **español natural**.
  - **Cero spoilers** en `starterCode` y **cero fugas de constructos futuros** (verificado automáticamente por AST en CPython).

---

## Inicio rápido

### Requisitos previos

- **Node.js** `>= 20` y `npm >= 10`
- **Python 3.10+** (solo requerido para ejecutar la suite de validación CI del currículo en `npm test`)

### Instalación y ejecución local

```bash
# 1. Instalar dependencias (el script postinstall copia automáticamente los binarios WASM de Pyodide a public/pyodide/)
npm install

# 2. (Opcional) Copiar variables de entorno si deseas personalizar puerto o ruta SQLite
cp .env.example .env

# 3. Levantar Frontend (Vite :5173) + Backend API (Node.js + SQLite :3001) en un solo comando
npm run dev
```

Abre **`http://localhost:5173`** en tu navegador.

### Comandos disponibles

| Comando | Descripción |
| :--- | :--- |
| `npm run dev` | Inicia simultáneamente el servidor API (`:3001`) y el frontend Vite (`:5173` con proxy `/api`). |
| `npm run dev:web` | Inicia solo el frontend Vite (`:5173`) en modo invitado local. |
| `npm run dev:server` | Inicia solo el servidor backend Express + SQLite (`:3001`). |
| `npm test` | Ejecuta toda la suite Vitest: motor cognitivo, API backend SQLite y los **282 ejercicios + 44 ejemplos + anti-soluciones** en CPython. |
| `npm run build` | Compila TypeScript (`tsc -b`) y empaqueta la aplicación de producción (`dist/`). |
| `npm start` | Sirve la API y (si `NODE_ENV=production` y existe `dist/`) la app completa desde un único proceso Node. |
| `npm run setup:pyodide` | Copia los archivos núcleo de Pyodide desde `node_modules/pyodide` a `public/pyodide/`. |

---

## Estructura del proyecto

```text
codemaxx-learn/
├── docs/
│   ├── ARCHITECTURE.md      # Arquitectura técnica completa (motor, harness, backend SQLite)
│   ├── ADDING_A_COURSE.md   # Guía paso a paso para agregar nuevos cursos (SQL, JS/TS, Git...)
│   └── ROADMAP.md           # Qué está completo y todo lo que falta por hacer
├── python/
│   └── harness.py           # Evaluador de 4 capas y trazador sys.settrace (Pyodide y CPython CI)
├── scripts/
│   ├── copy-pyodide.mjs     # Copia binarios WASM locales desde node_modules/pyodide
│   ├── dev.mjs              # Arranca API (:3001) + Vite (:5173) juntos
│   └── validate-curriculum.py # Gate de calidad CI en CPython (soluciones, anti-soluciones, AST, spoilers)
├── server/
│   ├── db.mjs               # Capa SQLite (sql.js sin compilación nativa) y esquema relacional
│   ├── auth.mjs             # Hashing scrypt, tokens SHA-256 y cookies HttpOnly
│   ├── app.mjs              # Rutas REST Express (/api/auth/*, /api/courses/*)
│   ├── index.mjs            # Punto de entrada del servidor HTTP (+ estáticos en producción)
│   └── server.test.ts       # Pruebas de integración del backend sobre SQLite en memoria
├── src/
│   ├── api/client.ts        # Cliente HTTP tipado hacia /api/*
│   ├── components/          # Header, CoursesView, DashboardView, LearnWorkspace, CurriculumView, AuthModal, etc.
│   ├── courses/registry.ts  # Registro multi-curso (Python activo + SQL, JS/TS y Git en roadmap)
│   ├── curriculum/          # Contenido de Python: Etapa 1 (L01–L14), Etapa 2 (L15–L30) y síntesis
│   ├── engine/              # Motor cognitivo (learningEngine.ts) y repositorio dual SQLite/IndexedDB (storage.ts)
│   ├── runtime/             # Web Worker de Pyodide + adaptador con timeout y recovery
│   └── types/               # Tipos de dominio (domain.ts) y multi-curso/auth (course.ts)
├── public/                  # Favicon SVG, manifest PWA y public/pyodide/ (ignorado en Git)
├── .env.example             # Variables de entorno del backend
└── README.md
```

---

## Documentación detallada

- **[Arquitectura del sistema (`docs/ARCHITECTURE.md`)](./docs/ARCHITECTURE.md)** — Diseño del grafo multi-curso, motor cognitivo BKT/FSRS/FIRe, evaluador Python en 4 capas y esquema SQLite + API REST.
- **[Cómo agregar un nuevo curso (`docs/ADDING_A_COURSE.md`)](./docs/ADDING_A_COURSE.md)** — Convenciones, registro de cursos, diseño de un `RuntimeAdapter` y pruebas de calidad obligatorias.
- **[Hoja de ruta y pendientes (`docs/ROADMAP.md`)](./docs/ROADMAP.md)** — Lista priorizada y detallada de **todo lo que falta por implementar** (Etapas 3–5 de Python, nuevos cursos SQL/JS/Git, endurecimiento de producción y mejoras de UX).
