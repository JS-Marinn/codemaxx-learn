# Guía para Agregar un Nuevo Curso en CodeMaxx

CodeMaxx fue diseñado para que incorporar un nuevo lenguaje o disciplina (por ejemplo **SQL**, **JavaScript/TypeScript** o **Git**) no requiera reescribir el motor de aprendizaje ni el backend de cuentas.

---

## 1. Qué ya funciona automáticamente por curso

Solo con definir un `courseId` nuevo (ej. `'sql'`), CodeMaxx ya provee:
- Almacenamiento aislado por usuario y por curso en **SQLite** (`concept_states`, `attempts`, `drafts`, `user_course_meta`) y en **IndexedDB** para invitados.
- Motor cognitivo **BKT + FSRS + FIRe**, cola de repasos y test de nivel adaptativo.
- Interfaz completa: catálogo (`CoursesView`), tablero 2×2 (`DashboardView`), espacio dividido (`LearnWorkspace`), repasos (`ReviewSessionView`) y grafo interactivo (`CurriculumView`).

---

## 2. Pasos para implementar un curso activo

### Paso 1 — Diseñar el grafo de conocimiento (DAG)
Crea una carpeta dedicada bajo `src/curriculum/<courseId>/`:
1. `graph.ts`: lista de `ConceptNode[]` con `stage`, `order`, `prerequisites` y aristas `encompasses` (pesos `0.3–0.65` para FIRe).
2. Regla de oro: el grafo debe ser **estrictamente acíclico** y cada lección debe cubrir **una idea atómica** (5–8 minutos).

### Paso 2 — Redactar lecciones y problemas con rigor pedagógico
Por cada `ConceptNode`, crea un `LessonSpec`:
- `introMarkdown`: 3 párrafos directos al modelo mental.
- `mentalModelBox`: 3 reglas claras para recordar.
- `workedExample`: código ejecutable interactivo desde la pestaña `Lección`.
- `predictions`: exactamente **2 micro-predicciones** de opción múltiple antes de programar.
- `problems`: **6 ejercicios** mezclando roles `core` (dificultades 1, 2, 3), `debug` y `review`, con al menos 2 casos visibles y 2 casos borde ocultos.
- `antiSolutions`: soluciones deliberadamente incorrectas para validar que el evaluador emite el diagnóstico pedagógico exacto.

**Convenciones obligatorias de calidad:**
- Todo el **código fuente, identificadores, nombres de tablas/funciones y valores de dominio** van en **inglés idiomático**.
- Toda la **interfaz, consignas, pistas y diagnósticos** van en **español natural**.
- **Cero spoilers** en `starterCode` (sin comentarios `# BUG:`, `# Fix:`, ni fórmulas escritas).
- **Cero fugas hacia adelante**: ninguna solución de una etapa temprana puede usar sintaxis que todavía no se enseña en esa etapa.

### Paso 3 — Implementar el `RuntimeAdapter` del lenguaje
El motor de ejecución sigue la interfaz `ExecutionAdapter` ([`src/runtime/executionAdapter.ts`](../src/runtime/executionAdapter.ts)):

```ts
export interface ExecutionAdapter {
  warmup(): Promise<void>;
  getStatus(): RuntimeStatus;
  onStatusChange(listener: (status: RuntimeStatus, error?: string) => void): () => void;
  execute(req: GradeRequest): Promise<GradeResult>;
  trace(req: TraceRequest): Promise<TraceResult>;
}
```

Ejemplos de runtimes recomendados por curso:
- **SQL (`sql`)**: ejecutar `sql.js` (SQLite 3 WASM) dentro de un Web Worker, sembrando tablas por caso de prueba, comparando conjuntos de filas/orden y diagnosticando errores de `GROUP BY`, `NULL` o cardinalidad de `JOIN`.
- **JavaScript / TypeScript (`javascript`)**: transpilar TS ligero (o ejecutar JS) dentro de un Web Worker aislado con `timeout` de terminación y captura de consola/retornos.
- **Git (`git`)**: motor determinista en TypeScript puro que modela un grafo de commits, `HEAD`, ramas y working tree en memoria.

Además, actualiza `CodeEditor.tsx` para cargar el paquete de resaltado de CodeMirror 6 según `course.language` (`@codemirror/lang-sql`, `@codemirror/lang-javascript`, etc.) y selecciona el adaptador por `activeCourse.language` en un registro `src/runtime/runtimeRegistry.ts`.

### Paso 4 — Activar el curso en `src/courses/registry.ts`
1. Cambia `status: 'coming_soon'` por `status: 'active'`.
2. Conecta `nodes`, `lessons`, `synthesisProblems` y `placementQuestions`.
3. Marca las etapas listas como `status: 'active'` dentro de `stages`.

### Paso 5 — Agregar pruebas CI obligatorias
Crea un test en `src/curriculum/<courseId>.test.ts` que valide:
1. Aciclicidad del DAG con `validateConceptGraph(nodes)`.
2. 100% de `solutionCode` pasan todos los casos visibles y ocultos en el runtime real del curso.
3. 100% de `antiSolutions` fallan con el `expectedDiagnostic` exacto.
4. Cero spoilers en `starterCode` y cero fugas de constructos futuros.
