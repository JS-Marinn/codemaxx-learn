import type { LessonSpec } from '../../types/domain';

export const LESSONS_36_TO_40: LessonSpec[] = [
  // =========================================================================
  // L36: Funciones lambda y Orden Multi-Criterio
  // =========================================================================
  {
    conceptId: 's3-l36-lambda-multicriterio',
    introMarkdown: [
      'Una función **`lambda`** es una función anónima de una sola expresión (`lambda x: x["score"]`), diseñada exactamente para pasarse en línea a `sorted(..., key=...)`, `min()` o `max()` sin tener que declarar una función `def` desechable aparte.',
      'Su mayor superpoder es el **ordenamiento multi-criterio con tuplas**: `sorted(items, key=lambda r: (-r["priority"], r["name"]))` ordena primero por prioridad de mayor a menor (negando el número) y desempata alfabéticamente por nombre ascendente.',
      '¿Y si necesitas desempate descendente sobre **strings** (que no se pueden negar con `-`)? Aprovecha la estabilidad de Timsort en dos pasos: ordena primero por el criterio secundario y luego por el criterio primario.',
    ],
    mentalModelBox: {
      title: 'Modelo mental: tuplas como claves multi-criterio',
      points: [
        'Python compara tuplas elemento por elemento de izquierda a derecha: `(-score, name)` ordena `score` DESC y `name` ASC.',
        'Puedes poner un booleano o bandera al inicio para mandar `None` al final: `(x is None, x)` (porque `False < True`).',
        'No asignes `fn = lambda x: ...` como reemplazo de `def`; usa `lambda` en línea donde una función pequeña aclare el código.',
      ],
    },
    workedExample: {
      title: 'Ordenamiento multi-criterio con tupla y valores None al final',
      caption: 'En `(-p["score"], p["name"])`, los puntajes altos van primero y los empates se resuelven alfabéticamente.',
      code: `players = [
    {"name": "Cid", "score": 90},
    {"name": "Ana", "score": 90},
    {"name": "Bob", "score": 95},
]
ranked = sorted(players, key=lambda p: (-p["score"], p["name"]))

vals = [10, None, 3, None, 7]
nulls_last = sorted(vals, key=lambda v: (v is None, 0 if v is None else v))`,
      inputs: {},
    },
    quickRecap: 'Usa `lambda` devolviendo una tupla `(criterio1, criterio2)` para ordenar con desempates exactos, `-num` para direcciones opuestas en números y `(v is None, ...)` para enviar `None` al final.',
    predictions: [
      {
        id: 's3-l36-p1',
        prompt: '¿En qué orden quedan los elementos tras esta línea?',
        code: `items = [("B", 2), ("A", 2), ("C", 1)]
out = sorted(items, key=lambda pair: (pair[1], pair[0]))`,
        options: [
          '[("A", 2), ("B", 2), ("C", 1)]',
          '[("C", 1), ("A", 2), ("B", 2)]',
          '[("C", 1), ("B", 2), ("A", 2)]',
          'TypeError',
        ],
        correctIndex: 1,
        explanation: 'Primero compara `pair[1]` (`1 < 2`), poniendo `("C", 1)` primero; entre `("B", 2)` y `("A", 2)` desempata `pair[0]`, poniendo `"A"` antes que `"B"`.',
      },
      {
        id: 's3-l36-p2',
        prompt: '¿Por qué `sorted([3, None, 1])` falla pero `(x is None, x or 0)` funciona?',
        code: `nums = [3, None, 1]
out = sorted(nums, key=lambda x: (x is None, 0 if x is None else x))`,
        options: [
          'Porque None es mayor que int',
          'Porque False < True separa los None al final y evita comparar None < int',
          'Porque lambda elimina los None',
          'También lanza TypeError',
        ],
        correctIndex: 1,
        explanation: 'Para los números el primer elemento es `False` y para `None` es `True`. Como `False < True`, Python nunca compara el segundo elemento entre un número y un `None`.',
      },
    ],
    problems: [
      {
        id: 's3-l36-q1',
        conceptId: 's3-l36-lambda-multicriterio',
        role: 'core',
        difficulty: 1,
        domain: 'nomina',
        title: 'Ranking de candidatos por puntaje descendente y nombre ascendente',
        prompt: 'Define `rank_candidates(candidates)` usando `sorted()` y `lambda` donde cada candidato es `{"name": str, "score": int}`. Ordena de mayor a menor `"score"` y, en caso de empate, alfabéticamente por `"name"` (insensible a mayúsculas). No modifiques `candidates`.',
        outputVar: 'return',
        entryPoint: 'rank_candidates',
        checkImmutability: true,
        astRules: { requireLambda: true },
        starterCode: `def rank_candidates(candidates):
    pass`,
        solutionCode: `def rank_candidates(candidates):
    return sorted(candidates, key=lambda c: (-c["score"], c["name"].lower()))`,
        hints: [
          'Devuelve una tupla en la `lambda`: `lambda c: (-c["score"], c["name"].lower())`.',
          'El signo `-` sobre `c["score"]` invierte el orden numérico mientras `c["name"].lower()` permanece ascendente.',
          'Usa `sorted(...)` para no mutar la entrada.',
        ],
        cases: [
          {
            id: 'c1',
            label: 'Empate desempatado alfabéticamente',
            visible: true,
            inputs: { candidates: [{ name: 'zoe', score: 85 }, { name: 'Ana', score: 85 }, { name: 'Bob', score: 92 }] },
            expected: [{ name: 'Bob', score: 92 }, { name: 'Ana', score: 85 }, { name: 'zoe', score: 85 }],
          },
          { id: 'c2', label: 'Lista vacía', visible: true, inputs: { candidates: [] }, expected: [] },
          { id: 'c3', label: 'Puntajes negativos', visible: false, inputs: { candidates: [{ name: 'B', score: -5 }, { name: 'A', score: -1 }] }, expected: [{ name: 'A', score: -1 }, { name: 'B', score: -5 }] },
          { id: 'c4', label: 'Todos empatados', visible: false, inputs: { candidates: [{ name: 'C', score: 50 }, { name: 'a', score: 50 }, { name: 'B', score: 50 }] }, expected: [{ name: 'a', score: 50 }, { name: 'B', score: 50 }, { name: 'C', score: 50 }] },
        ],
        antiSolutions: [
          {
            name: 'def_without_lambda',
            code: `def rank_candidates(candidates):
    def key_fn(c):
        return (-c["score"], c["name"].lower())
    return sorted(candidates, key=key_fn)`,
            expectedDiagnostic: 'AST_REQUIRED_LAMBDA',
          },
        ],
      },
      {
        id: 's3-l36-q2',
        conceptId: 's3-l36-lambda-multicriterio',
        role: 'core',
        difficulty: 1,
        domain: 'sensores',
        title: 'Ordenar lecturas mandando None al final',
        prompt: 'Define `sort_nulls_last(values)` usando `sorted()` y `lambda` que ordene los números de menor a mayor colocando todos los valores `None` al final de la lista. No modifiques `values`.',
        outputVar: 'return',
        entryPoint: 'sort_nulls_last',
        checkImmutability: true,
        astRules: { requireLambda: true },
        starterCode: `def sort_nulls_last(values):
    pass`,
        solutionCode: `def sort_nulls_last(values):
    return sorted(values, key=lambda v: (v is None, 0 if v is None else v))`,
        hints: [
          'Usa la clave tupla `lambda v: (v is None, 0 if v is None else v)`.',
          'Como `False < True`, todos los números se ordenan primero y los `None` quedan al final sin causar `TypeError`.',
          'Respeta negativos y `0`.',
        ],
        cases: [
          { id: 'c1', label: 'Negativos, cero y None', visible: true, inputs: { values: [5, null, -2, 0, null, 3] }, expected: [-2, 0, 3, 5, null, null] },
          { id: 'c2', label: 'Solo None', visible: true, inputs: { values: [null, null] }, expected: [null, null] },
          { id: 'c3', label: 'Sin None', visible: false, inputs: { values: [9, 1, 4] }, expected: [1, 4, 9] },
          { id: 'c4', label: 'Lista vacía', visible: false, inputs: { values: [] }, expected: [] },
        ],
      },
      {
        id: 's3-l36-q3',
        conceptId: 's3-l36-lambda-multicriterio',
        role: 'core',
        difficulty: 2,
        domain: 'logistica',
        title: 'Priorizar envíos urgentes antes que estándar',
        prompt: 'Define `schedule_shipments(shipments)` usando `sorted()` y `lambda` donde cada envío es `{"id": str, "urgent": bool, "weight": float}`. Los envíos con `"urgent": True` deben ir siempre antes que los `"urgent": False`; dentro de cada grupo ordena de menor a mayor `"weight"`, y si empatan, por `"id"` ascendente. No modifiques `shipments`.',
        outputVar: 'return',
        entryPoint: 'schedule_shipments',
        checkImmutability: true,
        astRules: { requireLambda: true },
        starterCode: `def schedule_shipments(shipments):
    pass`,
        solutionCode: `def schedule_shipments(shipments):
    return sorted(shipments, key=lambda s: (not s["urgent"], s["weight"], s["id"]))`,
        hints: [
          'Para poner `urgent == True` primero, usa `not s["urgent"]` como primer elemento de la tupla (`False < True`).',
          'Agrega `s["weight"]` y `s["id"]` como segundo y tercer elemento.',
          'Devuelve una lista nueva con `sorted(...)`.',
        ],
        cases: [
          {
            id: 'c1',
            label: 'Urgentes primero con desempate',
            visible: true,
            inputs: {
              shipments: [
                { id: 'S2', urgent: false, weight: 1.0 },
                { id: 'S3', urgent: true, weight: 5.0 },
                { id: 'S1', urgent: true, weight: 2.0 },
                { id: 'S0', urgent: true, weight: 2.0 },
              ],
            },
            expected: [
              { id: 'S0', urgent: true, weight: 2.0 },
              { id: 'S1', urgent: true, weight: 2.0 },
              { id: 'S3', urgent: true, weight: 5.0 },
              { id: 'S2', urgent: false, weight: 1.0 },
            ],
          },
          { id: 'c2', label: 'Lista vacía', visible: true, inputs: { shipments: [] }, expected: [] },
          { id: 'c3', label: 'Todos estándar', visible: false, inputs: { shipments: [{ id: 'B', urgent: false, weight: 3 }, { id: 'A', urgent: false, weight: 3 }] }, expected: [{ id: 'A', urgent: false, weight: 3 }, { id: 'B', urgent: false, weight: 3 }] },
          { id: 'c4', label: 'Un envío urgente', visible: false, inputs: { shipments: [{ id: 'X', urgent: true, weight: 10 }] }, expected: [{ id: 'X', urgent: true, weight: 10 }] },
        ],
      },
      {
        id: 's3-l36-q4',
        conceptId: 's3-l36-lambda-multicriterio',
        role: 'debug',
        difficulty: 2,
        domain: 'logs_api',
        title: 'Corregir orden por severidad personalizada',
        prompt: 'La función `sort_by_severity(events)` debe usar `sorted()` y `lambda` para ordenar eventos `{"level": str, "ts": int}` colocando primero `"CRITICAL"`, luego `"ERROR"`, luego `"WARN"`, luego `"INFO"` (y cualquier otro al final), desempatando por `"ts"` ascendente. Corrige el código.',
        outputVar: 'return',
        entryPoint: 'sort_by_severity',
        checkImmutability: true,
        astRules: { requireLambda: true },
        starterCode: `SEVERITY_RANK = {"CRITICAL": 0, "ERROR": 1, "WARN": 2, "INFO": 3}

def sort_by_severity(events):
    return sorted(events, key=lambda e: (e["level"], e["ts"]))`,
        solutionCode: `SEVERITY_RANK = {"CRITICAL": 0, "ERROR": 1, "WARN": 2, "INFO": 3}

def sort_by_severity(events):
    return sorted(events, key=lambda e: (SEVERITY_RANK.get(e["level"], 99), e["ts"]))`,
        hints: [
          'Ordenar por `e["level"]` ordena alfabéticamente (`CRITICAL`, `ERROR`, `INFO`, `WARN`), dejando `INFO` antes que `WARN`!',
          'Usa `SEVERITY_RANK.get(e["level"], 99)` en la tupla de clave.',
          'Mantén `e["ts"]` como segundo criterio para desempatar cronológicamente.',
        ],
        cases: [
          {
            id: 'c1',
            label: 'WARN antes que INFO',
            visible: true,
            inputs: { events: [{ level: 'INFO', ts: 1 }, { level: 'WARN', ts: 5 }, { level: 'CRITICAL', ts: 9 }, { level: 'WARN', ts: 2 }] },
            expected: [{ level: 'CRITICAL', ts: 9 }, { level: 'WARN', ts: 2 }, { level: 'WARN', ts: 5 }, { level: 'INFO', ts: 1 }],
          },
          { id: 'c2', label: 'Nivel desconocido al final', visible: true, inputs: { events: [{ level: 'DEBUG', ts: 1 }, { level: 'ERROR', ts: 10 }] }, expected: [{ level: 'ERROR', ts: 10 }, { level: 'DEBUG', ts: 1 }] },
          { id: 'c3', label: 'Vacía', visible: false, inputs: { events: [] }, expected: [] },
          { id: 'c4', label: 'Todos mismo nivel', visible: false, inputs: { events: [{ level: 'ERROR', ts: 8 }, { level: 'ERROR', ts: 3 }] }, expected: [{ level: 'ERROR', ts: 3 }, { level: 'ERROR', ts: 8 }] },
        ],
      },
      {
        id: 's3-l36-q5',
        conceptId: 's3-l36-lambda-multicriterio',
        role: 'core',
        difficulty: 2,
        domain: 'nomina',
        title: 'Ordenamiento estable en dos pasos (departamento ASC, nombre DESC)',
        prompt: 'Define `sort_dept_asc_name_desc(staff)` usando `sorted()` y `lambda` donde cada persona es `{"dept": str, "name": str}`. Ordena por `"dept"` ascendente y, dentro del mismo departamento, por `"name"` **descendente** (Z -> A). No modifiques `staff`.',
        outputVar: 'return',
        entryPoint: 'sort_dept_asc_name_desc',
        checkImmutability: true,
        astRules: { requireLambda: true },
        starterCode: `def sort_dept_asc_name_desc(staff):
    pass`,
        solutionCode: `def sort_dept_asc_name_desc(staff):
    by_name_desc = sorted(staff, key=lambda p: p["name"], reverse=True)
    return sorted(by_name_desc, key=lambda p: p["dept"])`,
        hints: [
          'No puedes negar un string (`-p["name"]`), así que aprovecha la estabilidad de Timsort en dos pasos.',
          'Paso 1 (criterio secundario): ordena por `p["name"]` con `reverse=True`.',
          'Paso 2 (criterio primario): ordena ese resultado por `p["dept"]` ascendente; Timsort preserva el orden Z->A en los empates de departamento.',
        ],
        cases: [
          {
            id: 'c1',
            label: 'Dept ASC y Name DESC',
            visible: true,
            inputs: { staff: [{ dept: 'ENG', name: 'Ana' }, { dept: 'OPS', name: 'Cid' }, { dept: 'ENG', name: 'Zoe' }, { dept: 'OPS', name: 'Bob' }] },
            expected: [{ dept: 'ENG', name: 'Zoe' }, { dept: 'ENG', name: 'Ana' }, { dept: 'OPS', name: 'Cid' }, { dept: 'OPS', name: 'Bob' }],
          },
          { id: 'c2', label: 'Un solo departamento', visible: true, inputs: { staff: [{ dept: 'HR', name: 'A' }, { dept: 'HR', name: 'C' }, { dept: 'HR', name: 'B' }] }, expected: [{ dept: 'HR', name: 'C' }, { dept: 'HR', name: 'B' }, { dept: 'HR', name: 'A' }] },
          { id: 'c3', label: 'Vacía', visible: false, inputs: { staff: [] }, expected: [] },
          { id: 'c4', label: 'Un empleado', visible: false, inputs: { staff: [{ dept: 'FIN', name: 'Leo' }] }, expected: [{ dept: 'FIN', name: 'Leo' }] },
        ],
      },
      {
        id: 's3-l36-q6',
        conceptId: 's3-l36-lambda-multicriterio',
        role: 'review',
        difficulty: 3,
        domain: 'logistica',
        title: 'Top N SKUs por valor total (precio × stock)',
        prompt: 'Define `top_inventory_skus(items, n)` usando `sorted()` y `lambda` donde cada ítem es `{"sku": str, "price": float, "stock": int}`. Devuelve una lista con los `"sku"` de los `n` ítems con mayor valor total (`price * stock`), desempatando por `"sku"` ascendente. Si `n <= 0`, devuelve `[]`. No modifiques `items`.',
        outputVar: 'return',
        entryPoint: 'top_inventory_skus',
        checkImmutability: true,
        astRules: { requireLambda: true },
        starterCode: `def top_inventory_skus(items, n):
    pass`,
        solutionCode: `def top_inventory_skus(items, n):
    if n <= 0:
        return []
    ranked = sorted(items, key=lambda it: (-(it["price"] * it["stock"]), it["sku"]))
    return [it["sku"] for it in ranked[:n]]`,
        hints: [
          'Valida primero `if n <= 0: return []`.',
          'Ordena con `key=lambda it: (-(it["price"] * it["stock"]), it["sku"])`.',
          'Extrae los primeros `n` SKUs con `[it["sku"] for it in ranked[:n]]`.',
        ],
        cases: [
          {
            id: 'c1',
            label: 'Top 2 con desempate',
            visible: true,
            inputs: {
              items: [
                { sku: 'B', price: 10.0, stock: 5 },
                { sku: 'A', price: 25.0, stock: 2 },
                { sku: 'C', price: 5.0, stock: 2 },
              ],
              n: 2,
            },
            expected: ['A', 'B'],
          },
          { id: 'c2', label: 'n igual a 0', visible: true, inputs: { items: [{ sku: 'X', price: 10, stock: 1 }], n: 0 }, expected: [] },
          { id: 'c3', label: 'n mayor al tamaño', visible: false, inputs: { items: [{ sku: 'Z', price: 3, stock: 4 }], n: 5 }, expected: ['Z'] },
          { id: 'c4', label: 'Lista vacía', visible: false, inputs: { items: [], n: 3 }, expected: [] },
        ],
      },
    ],
  },

  // =========================================================================
  // L37: Agregaciones y Predicados (any, all, min, max, sum)
  // =========================================================================
  {
    conceptId: 's3-l37-agregaciones-predicados',
    introMarkdown: [
      'Python ofrece agregadores expresivos que se combinan con **expresiones generadoras** `(expr for x in xs)` sin construir listas intermedias en memoria: `any(...)`, `all(...)`, `sum(...)`, `min(...)` y `max(...)`.',
      '`any(...)` y `all(...)` aplican **cortocircuito**: se detienen en el primer elemento que define el resultado. Recuerda el caso borde de secuencia vacía: **`any([])` es `False`**, pero **`all([])` es `True`** (verdad vacua: ningún elemento violó la regla).',
      'Por su parte, `min(items, key=..., default=None)` y `max(items, key=..., default=None)` encuentran el **registro completo** ganador según una `key=`, y pasar `default=None` evita `ValueError` cuando el iterable está vacío.',
    ],
    mentalModelBox: {
      title: 'Modelo mental: cortocircuito y seguridad en vacíos',
      points: [
        '`any(cond for x in xs)` retorna `True` al primer acierto (`False` si vacío).',
        '`all(cond for x in xs)` retorna `False` al primer fallo (`True` si vacío — valida `bool(xs)` si necesitas al menos 1 elemento!).',
        '`min(xs, key=..., default=None)` y `max(xs, key=..., default=None)` nunca lanzan `ValueError` en listas vacías.',
      ],
    },
    workedExample: {
      title: 'Validación con any/all y búsqueda de extremo con max(key, default)',
      caption: 'Nota que `max(..., default=None)` devuelve el diccionario completo del servidor con mayor latencia.',
      code: `servers = [
    {"name": "s1", "ok": True, "ms": 45},
    {"name": "s2", "ok": True, "ms": 120},
]
all_healthy = all(s["ok"] for s in servers)
has_slow = any(s["ms"] > 100 for s in servers)
slowest = max(servers, key=lambda s: s["ms"], default=None)
total_ms = sum(s["ms"] for s in servers)`,
      inputs: {},
    },
    quickRecap: 'Usa `any()`/`all()` con generadores para predicados en cortocircuito (cuidando `all([]) == True`) y pasa siempre `default=None` a `min()`/`max()` cuando la colección pueda estar vacía.',
    predictions: [
      {
        id: 's3-l37-p1',
        prompt: '¿Qué valores guardan `a` y `b`?',
        code: `a = all([])
b = any([])`,
        options: ['a = False, b = False', 'a = True, b = False', 'a = True, b = True', 'ValueError'],
        correctIndex: 1,
        explanation: 'Por lógica vacua, `all([])` es `True` (no existe ningún contraejemplo) y `any([])` es `False` (no existe ningún ejemplo).',
      },
      {
        id: 's3-l37-p2',
        prompt: '¿Qué ocurre al ejecutar `min([], key=lambda x: x["price"])` sin `default`?',
        code: `cheapest = min([], key=lambda x: x["price"])`,
        options: ['None', '{}', 'ValueError', 'IndexError'],
        correctIndex: 2,
        explanation: '`min()` y `max()` sobre un iterable vacío lanzan `ValueError` a menos que pases `default=None`.',
      },
    ],
    problems: [
      {
        id: 's3-l37-q1',
        conceptId: 's3-l37-agregaciones-predicados',
        role: 'core',
        difficulty: 1,
        domain: 'logs_api',
        title: 'Comprobar salud del clúster (cuidado con clúster vacío)',
        prompt: 'Define `cluster_is_ready(nodes)` donde cada nodo es `{"online": bool, "cpu": float}`. Devuelve `True` solo si hay **al menos un nodo**, **todos** están `"online": True` y **ninguno** tiene `"cpu" >= 90`. En cualquier otro caso (incluyendo lista vacía) devuelve `False`.',
        outputVar: 'return',
        entryPoint: 'cluster_is_ready',
        starterCode: `def cluster_is_ready(nodes):
    pass`,
        solutionCode: `def cluster_is_ready(nodes):
    if not nodes:
        return False
    return all(n["online"] and n["cpu"] < 90 for n in nodes)`,
        hints: [
          'Comprueba `if not nodes: return False` para evitar que `all([])` devuelva `True`.',
          'Usa `all(n["online"] and n["cpu"] < 90 for n in nodes)`.',
          'Un nodo con `cpu == 90` NO está listo.',
        ],
        cases: [
          { id: 'c1', label: 'Clúster sano', visible: true, inputs: { nodes: [{ online: true, cpu: 45 }, { online: true, cpu: 89.9 }] }, expected: true },
          { id: 'c2', label: 'Clúster vacío debe ser False', visible: true, inputs: { nodes: [] }, expected: false },
          { id: 'c3', label: 'CPU exactamente en 90', visible: false, inputs: { nodes: [{ online: true, cpu: 90 }] }, expected: false },
          { id: 'c4', label: 'Un nodo caído', visible: false, inputs: { nodes: [{ online: true, cpu: 20 }, { online: false, cpu: 10 }] }, expected: false },
        ],
      },
      {
        id: 's3-l37-q2',
        conceptId: 's3-l37-agregaciones-predicados',
        role: 'core',
        difficulty: 1,
        domain: 'logistica',
        title: 'Encontrar el proveedor más económico disponible',
        prompt: 'Define `cheapest_available_sku(offers)` donde cada oferta es `{"sku": str, "price": float, "in_stock": bool}`. Usa `min(..., key=..., default=None)` sobre las ofertas con `"in_stock": True` y devuelve el `"sku"` más barato (o `None` si no hay ninguna disponible).',
        outputVar: 'return',
        entryPoint: 'cheapest_available_sku',
        starterCode: `def cheapest_available_sku(offers):
    pass`,
        solutionCode: `def cheapest_available_sku(offers):
    available = [o for o in offers if o["in_stock"]]
    best = min(available, key=lambda o: o["price"], default=None)
    return None if best is None else best["sku"]`,
        hints: [
          'Filtra primero las ofertas con `o["in_stock"]`.',
          'Llama `min(available, key=lambda o: o["price"], default=None)` para no fallar cuando `available` esté vacía.',
          'Devuelve `best["sku"]` si `best is not None`, si no `None`.',
        ],
        cases: [
          {
            id: 'c1',
            label: 'Ignora agotado más barato',
            visible: true,
            inputs: {
              offers: [
                { sku: 'A', price: 5.0, in_stock: false },
                { sku: 'B', price: 12.0, in_stock: true },
                { sku: 'C', price: 9.5, in_stock: true },
              ],
            },
            expected: 'C',
          },
          { id: 'c2', label: 'Todos agotados', visible: true, inputs: { offers: [{ sku: 'A', price: 5.0, in_stock: false }] }, expected: null },
          { id: 'c3', label: 'Lista vacía', visible: false, inputs: { offers: [] }, expected: null },
          { id: 'c4', label: 'Empate conserva primero', visible: false, inputs: { offers: [{ sku: 'X', price: 10.0, in_stock: true }, { sku: 'Y', price: 10.0, in_stock: true }] }, expected: 'X' },
        ],
      },
      {
        id: 's3-l37-q3',
        conceptId: 's3-l37-agregaciones-predicados',
        role: 'core',
        difficulty: 2,
        domain: 'sensores',
        title: 'Contar y detectar anomalías con sum() y any()',
        prompt: 'Define `anomaly_report(readings, low, high)` que devuelva una **tupla** `(has_critical, out_of_range_count)` donde `has_critical` es `True` si alguna lectura no nula es `< low - 10` o `> high + 10`, y `out_of_range_count` es el número entero de lecturas no nulas fuera del intervalo cerrado `[low, high]`.',
        outputVar: 'return',
        entryPoint: 'anomaly_report',
        returnType: 'tuple',
        starterCode: `def anomaly_report(readings, low, high):
    pass`,
        solutionCode: `def anomaly_report(readings, low, high):
    valid = [v for v in readings if v is not None]
    has_critical = any(v < low - 10 or v > high + 10 for v in valid)
    out_count = sum(1 for v in valid if v < low or v > high)
    return (has_critical, out_count)`,
        hints: [
          'Filtra primero los valores no nulos `valid = [v for v in readings if v is not None]`.',
          'Usa `any(v < low - 10 or v > high + 10 for v in valid)` y `sum(1 for v in valid if v < low or v > high)`.',
          'Devuelve la tupla `(has_critical, out_count)`.',
        ],
        cases: [
          { id: 'c1', label: 'Con pico crítico y fuera de rango', visible: true, inputs: { readings: [20, 35, 52, null, 10], low: 15, high: 30 }, expected: [true, 3] },
          { id: 'c2', label: 'Fuera de rango sin ser crítico', visible: true, inputs: { readings: [10, 20, 35], low: 15, high: 30 }, expected: [false, 2] },
          { id: 'c3', label: 'Todo normal', visible: false, inputs: { readings: [15, 30], low: 15, high: 30 }, expected: [false, 0] },
          { id: 'c4', label: 'Vacía', visible: false, inputs: { readings: [], low: 0, high: 10 }, expected: [false, 0] },
        ],
      },
      {
        id: 's3-l37-q4',
        conceptId: 's3-l37-agregaciones-predicados',
        role: 'debug',
        difficulty: 2,
        domain: 'nomina',
        title: 'Corregir búsqueda de empleado con mayor bono',
        prompt: 'La función `top_bonus_name(records)` recibe `{"name": str, "bonus": float | None}` y debe devolver el `"name"` con mayor bono no nulo (o `None` si no hay ningún bono válido). Corrige los fallos con listas vacías y valores `None`.',
        outputVar: 'return',
        entryPoint: 'top_bonus_name',
        starterCode: `def top_bonus_name(records):
    winner = max(records, key=lambda r: r["bonus"])
    return winner["name"]`,
        solutionCode: `def top_bonus_name(records):
    valid = [r for r in records if r.get("bonus") is not None]
    winner = max(valid, key=lambda r: r["bonus"], default=None)
    return None if winner is None else winner["name"]`,
        hints: [
          'Filtra primero los registros cuyo `r.get("bonus") is not None` para evitar comparar `None` con números.',
          'Pasa `default=None` a `max(...)` para no lanzar `ValueError` cuando `valid` quede vacía.',
          'Retorna `None` si `winner is None`, si no `winner["name"]`.',
        ],
        cases: [
          { id: 'c1', label: 'Con None y cero', visible: true, inputs: { records: [{ name: 'Ana', bonus: null }, { name: 'Bob', bonus: 0.0 }, { name: 'Cid', bonus: 150.0 }] }, expected: 'Cid' },
          { id: 'c2', label: 'Solo None', visible: true, inputs: { records: [{ name: 'Ana', bonus: null }] }, expected: null },
          { id: 'c3', label: 'Lista vacía', visible: false, inputs: { records: [] }, expected: null },
          { id: 'c4', label: 'Único bono cero válido', visible: false, inputs: { records: [{ name: 'Leo', bonus: 0.0 }] }, expected: 'Leo', isZeroTrapCase: true },
        ],
      },
      {
        id: 's3-l37-q5',
        conceptId: 's3-l37-agregaciones-predicados',
        role: 'core',
        difficulty: 2,
        domain: 'logs_api',
        title: 'Validar política de contraseña con predicados',
        prompt: 'Define `is_strong_password(pwd)` usando `any()` que devuelva `True` si `pwd` tiene al menos 8 caracteres, contiene al menos una letra mayúscula, al menos una letra minúscula, al menos un dígito y ningún espacio en blanco.',
        outputVar: 'return',
        entryPoint: 'is_strong_password',
        starterCode: `def is_strong_password(pwd):
    pass`,
        solutionCode: `def is_strong_password(pwd):
    if len(pwd) < 8:
        return False
    has_upper = any(ch.isupper() for ch in pwd)
    has_lower = any(ch.islower() for ch in pwd)
    has_digit = any(ch.isdigit() for ch in pwd)
    has_space = any(ch.isspace() for ch in pwd)
    return has_upper and has_lower and has_digit and not has_space`,
        hints: [
          'Comprueba primero `len(pwd) < 8`.',
          'Evalúa los 4 predicados con `any(ch.isupper() for ch in pwd)`, `.islower()`, `.isdigit()` y `not any(ch.isspace() for ch in pwd)`.',
          'Combínalos con `and`.',
        ],
        cases: [
          { id: 'c1', label: 'Contraseña fuerte', visible: true, inputs: { pwd: 'CodeMaxx9' }, expected: true },
          { id: 'c2', label: 'Contiene espacio', visible: true, inputs: { pwd: 'Code Maxx9' }, expected: false },
          { id: 'c3', label: 'Sin dígito', visible: false, inputs: { pwd: 'CodeMaxxx' }, expected: false },
          { id: 'c4', label: 'Muy corta', visible: false, inputs: { pwd: 'Ab1' }, expected: false },
          { id: 'c5', label: 'Sin mayúscula', visible: false, inputs: { pwd: 'codemaxx9' }, expected: false },
        ],
      },
      {
        id: 's3-l37-q6',
        conceptId: 's3-l37-agregaciones-predicados',
        role: 'review',
        difficulty: 3,
        domain: 'logistica',
        title: 'Verificar si la secuencia es estrictamente creciente',
        prompt: 'Define `is_strictly_increasing(nums)` usando `all()` y `zip()` que devuelva `True` si cada elemento es estrictamente mayor que el anterior (`a < b`). Una lista vacía o de 1 elemento cumple la condición (`True`).',
        outputVar: 'return',
        entryPoint: 'is_strictly_increasing',
        astRules: { requireZip: true },
        starterCode: `def is_strictly_increasing(nums):
    pass`,
        solutionCode: `def is_strictly_increasing(nums):
    return all(a < b for a, b in zip(nums, nums[1:]))`,
        hints: [
          'Empareja adyacentes con `zip(nums, nums[1:])`.',
          'Comprueba `all(a < b for a, b in zip(nums, nums[1:]))`.',
          'Para listas de 0 o 1 elementos, `zip(...)` queda vacío y `all()` retorna `True` automáticamente.',
        ],
        cases: [
          { id: 'c1', label: 'Creciente estricta', visible: true, inputs: { nums: [-5, 0, 3, 12] }, expected: true },
          { id: 'c2', label: 'Con elementos iguales', visible: true, inputs: { nums: [1, 2, 2, 5] }, expected: false },
          { id: 'c3', label: 'Un elemento', visible: false, inputs: { nums: [42] }, expected: true },
          { id: 'c4', label: 'Lista vacía', visible: false, inputs: { nums: [] }, expected: true },
        ],
      },
    ],
  },

  // =========================================================================
  // L38: Funciones como Objetos y Tablas de Despacho
  // =========================================================================
  {
    conceptId: 's3-l38-funciones-objetos',
    introMarkdown: [
      'En Python, las funciones son **objetos de primera clase** igual que los enteros o strings: puedes guardarlas en variables, almacenarlas en listas o diccionarios, pasarlas como argumento a otra función y devolverlas desde una función.',
      'Esto desbloquea dos patrones de ingeniería súper limpios:\n1) **Tablas de despacho (`dict` de comandos -> funciones)**: en vez de cadenas interminables de `if/elif/elif`, buscas `handler = HANDLERS.get(op)` y lo ejecutas con `handler(x)`.\n2) **Pipelines de transformaciones**: una lista de funciones `[fn1, fn2, fn3]` aplicadas secuencialmente sobre un valor.',
      'Recuerda la regla crucial: **sin paréntesis (`fn`) pasas la función; con paréntesis (`fn()`) la ejecutas inmediatamente**.',
    ],
    mentalModelBox: {
      title: 'Modelo mental: referencia (`fn`) vs invocación (`fn()`)',
      points: [
        'En una tabla `ops = {"double": double_val}`, guardas las funciones SIN paréntesis.',
        'Al despachar: `fn = ops.get(cmd)` y luego compruebas `if fn is None:` antes de llamar `fn(value)`.',
        'Un pipeline recorre `for step in steps: value = step(value)` para componer funciones pequeñas y reutilizables.',
      ],
    },
    workedExample: {
      title: 'Tabla de despacho de operaciones en un diccionario',
      caption: 'Cada nombre de acción apunta a la función correspondiente sin cadenas `if/elif`.',
      code: `def add(a, b):
    return a + b

def mul(a, b):
    return a * b

OPS = {"add": add, "mul": mul}
chosen = OPS["mul"]
result = chosen(6, 7)`,
      inputs: {},
    },
    quickRecap: 'Las funciones son objetos: guárdalas en diccionarios o listas sin paréntesis para construir tablas de despacho y pipelines extensibles sin bloques `if/elif` gigantes.',
    predictions: [
      {
        id: 's3-l38-p1',
        prompt: '¿Qué valor guarda `out`?',
        code: `def inc(x):
    return x + 1

def dbl(x):
    return x * 2

val = 3
for fn in [inc, dbl, inc]:
    val = fn(val)
out = val`,
        options: ['7', '8', '9', 'TypeError'],
        correctIndex: 2,
        explanation: 'Empieza en `3` -> `inc(3)=4` -> `dbl(4)=8` -> `inc(8)=9`.',
      },
      {
        id: 's3-l38-p2',
        prompt: '¿Qué error produce escribir `ops = {"len": len()}`?',
        code: `ops = {"len": len()}`,
        options: [
          'Guarda la función len correctamente',
          'TypeError porque intenta llamar len() sin argumento al crear el dict',
          'SyntaxError',
          'KeyError',
        ],
        correctIndex: 1,
        explanation: 'Los paréntesis ejecutan `len()` de inmediato al construir el diccionario. Debe escribirse `{"len": len}`.',
      },
    ],
    problems: [
      {
        id: 's3-l38-q1',
        conceptId: 's3-l38-funciones-objetos',
        role: 'core',
        difficulty: 1,
        domain: 'logistica',
        title: 'Calculadora de tarifa mediante tabla de despacho',
        prompt: 'Define `calc_tier_price(amount, tier)` usando un **diccionario de despacho** que mapee `"STD"` (sin cambio), `"VIP"` (15% descuento) y `"BULK"` (25% descuento) a funciones, y devuelva el precio final redondeado a 2 decimales. Si `tier` (en mayúsculas) no existe en la tabla, devuelve `None`.',
        outputVar: 'return',
        entryPoint: 'calc_tier_price',
        starterCode: `def calc_tier_price(amount, tier):
    pass`,
        solutionCode: `def _std_price(a):
    return a

def _vip_price(a):
    return a * 0.85

def _bulk_price(a):
    return a * 0.75

TIER_HANDLERS = {
    "STD": _std_price,
    "VIP": _vip_price,
    "BULK": _bulk_price,
}

def calc_tier_price(amount, tier):
    handler = TIER_HANDLERS.get(tier.strip().upper())
    if handler is None:
        return None
    return round(handler(amount), 2)`,
        hints: [
          'Crea un diccionario cuyas claves sean `"STD"`, `"VIP"`, `"BULK"` y cuyos valores sean funciones.',
          'Busca `handler = TIER_HANDLERS.get(tier.strip().upper())`.',
          'Si `handler is None`, devuelve `None`; si no, llama `round(handler(amount), 2)`.',
        ],
        cases: [
          { id: 'c1', label: 'Tarifa VIP', visible: true, inputs: { amount: 200.0, tier: 'vip' }, expected: 170.0, approx: true },
          { id: 'c2', label: 'Tarifa desconocida', visible: true, inputs: { amount: 100.0, tier: 'GOLD' }, expected: null },
          { id: 'c3', label: 'Tarifa BULK', visible: false, inputs: { amount: 80.0, tier: ' bulk ' }, expected: 60.0, approx: true },
          { id: 'c4', label: 'Tarifa STD', visible: false, inputs: { amount: 55.5, tier: 'STD' }, expected: 55.5, approx: true },
        ],
      },
      {
        id: 's3-l38-q2',
        conceptId: 's3-l38-funciones-objetos',
        role: 'core',
        difficulty: 1,
        domain: 'logs_api',
        title: 'Pipeline dinámico de transformadores de texto',
        prompt: 'Define `run_text_pipeline(text, step_names)` usando una tabla de funciones que soporte `"strip"`, `"lower"`, `"upper"`, `"collapse"` (reemplaza múltiples espacios por un solo espacio `" ".join(s.split())`) y `"reverse"` (`s[::-1]`). Aplica los pasos de `step_names` en orden sobre `text` (ignorando nombres desconocidos) y devuelve el string resultante.',
        outputVar: 'return',
        entryPoint: 'run_text_pipeline',
        starterCode: `def run_text_pipeline(text, step_names):
    pass`,
        solutionCode: `TEXT_STEPS = {
    "strip": lambda s: s.strip(),
    "lower": lambda s: s.lower(),
    "upper": lambda s: s.upper(),
    "collapse": lambda s: " ".join(s.split()),
    "reverse": lambda s: s[::-1],
}

def run_text_pipeline(text, step_names):
    current = text
    for name in step_names:
        fn = TEXT_STEPS.get(name)
        if fn is not None:
            current = fn(current)
    return current`,
        hints: [
          'Define un diccionario `TEXT_STEPS` mapeando cada nombre de paso a una función `str -> str`.',
          'Recorre `step_names` y si `fn is not None`, actualiza `current = fn(current)`.',
          'Para `"collapse"`, `" ".join(s.split())` colapsa todos los espacios en blanco consecutivos.',
        ],
        cases: [
          { id: 'c1', label: 'Collapse y lower', visible: true, inputs: { text: '  Hello   WORLD  ', step_names: ['collapse', 'lower'] }, expected: 'hello world' },
          { id: 'c2', label: 'Upper y reverse', visible: true, inputs: { text: 'abc', step_names: ['upper', 'reverse'] }, expected: 'CBA' },
          { id: 'c3', label: 'Ignora paso desconocido', visible: false, inputs: { text: ' hi ', step_names: ['strip', 'nope', 'upper'] }, expected: 'HI' },
          { id: 'c4', label: 'Sin pasos', visible: false, inputs: { text: 'Raw', step_names: [] }, expected: 'Raw' },
        ],
      },
      {
        id: 's3-l38-q3',
        conceptId: 's3-l38-funciones-objetos',
        role: 'core',
        difficulty: 2,
        domain: 'sensores',
        title: 'Despacho de agregadores estadísticos sobre lecturas',
        prompt: 'Define `aggregate_metric(values, metric)` donde `metric` puede ser `"sum"`, `"min"`, `"max"` o `"avg"`. Usa una tabla de despacho de funciones. Si `values` está vacía o `metric` no es válido, devuelve `None`; si es válido devuelve el valor redondeado a 2 decimales.',
        outputVar: 'return',
        entryPoint: 'aggregate_metric',
        starterCode: `def aggregate_metric(values, metric):
    pass`,
        solutionCode: `def _avg(xs):
    return sum(xs) / len(xs)

METRICS = {
    "sum": sum,
    "min": min,
    "max": max,
    "avg": _avg,
}

def aggregate_metric(values, metric):
    if not values:
        return None
    fn = METRICS.get(metric)
    if fn is None:
        return None
    return round(fn(values), 2)`,
        hints: [
          'Las funciones integradas `sum`, `min`, `max` son objetos función: puedes ponerlas directamente en el diccionario `METRICS`.',
          'Valida `if not values: return None` antes de llamar `fn(values)`.',
          'Devuelve `round(fn(values), 2)`.',
        ],
        cases: [
          { id: 'c1', label: 'Promedio', visible: true, inputs: { values: [10, 20, 25], metric: 'avg' }, expected: 18.33, approx: true },
          { id: 'c2', label: 'Mínimo con negativos', visible: true, inputs: { values: [-4, 2, -9], metric: 'min' }, expected: -9, approx: true },
          { id: 'c3', label: 'Lista vacía', visible: false, inputs: { values: [], metric: 'sum' }, expected: null },
          { id: 'c4', label: 'Métrica inválida', visible: false, inputs: { values: [1, 2], metric: 'median' }, expected: null },
        ],
      },
      {
        id: 's3-l38-q4',
        conceptId: 's3-l38-funciones-objetos',
        role: 'debug',
        difficulty: 2,
        domain: 'nomina',
        title: 'Corregir registro de funciones en tabla de comandos',
        prompt: 'La función `apply_op(value, op_name)` debe aplicar `"double"`, `"half"` o `"negate"` sobre `value` usando una tabla de despacho, o devolver `value` sin cambios si `op_name` no existe. Corrige los errores de referencia/invocación.',
        outputVar: 'return',
        entryPoint: 'apply_op',
        starterCode: `def double(x):
    return x * 2

def half(x):
    return x / 2

def negate(x):
    return -x

def apply_op(value, op_name):
    table = {
        "double": double(value),
        "half": half(value),
        "negate": negate(value),
    }
    fn = table.get(op_name)
    if fn is None:
        return value
    return fn(value)`,
        solutionCode: `def double(x):
    return x * 2

def half(x):
    return x / 2

def negate(x):
    return -x

OPS_TABLE = {
    "double": double,
    "half": half,
    "negate": negate,
}

def apply_op(value, op_name):
    fn = OPS_TABLE.get(op_name)
    if fn is None:
        return value
    return fn(value)`,
        hints: [
          'En el diccionario original se guardaron los resultados numéricos (`double(value)`) en vez de las funciones (`double`), así que luego `fn(value)` lanza `TypeError: int object is not callable`.',
          'Guarda las referencias sin paréntesis (`"double": double`, etc.).',
          'Además definir la tabla a nivel de módulo evita recrearla en cada llamada.',
        ],
        cases: [
          { id: 'c1', label: 'Duplicar', visible: true, inputs: { value: 7, op_name: 'double' }, expected: 14 },
          { id: 'c2', label: 'Mitad', visible: true, inputs: { value: 9, op_name: 'half' }, expected: 4.5, approx: true },
          { id: 'c3', label: 'Negar', visible: false, inputs: { value: -4, op_name: 'negate' }, expected: 4 },
          { id: 'c4', label: 'Operación desconocida devuelve original', visible: false, inputs: { value: 12, op_name: 'noop' }, expected: 12 },
        ],
      },
      {
        id: 's3-l38-q5',
        conceptId: 's3-l38-funciones-objetos',
        role: 'core',
        difficulty: 2,
        domain: 'logs_api',
        title: 'Evaluador de reglas de validación dinámicas',
        prompt: 'Define `passes_rules(value, rule_names)` usando una tabla de predicados con `"non_empty"` (`bool(s.strip())`), `"is_digits"` (`s.isdigit()`), `"is_lower"` (`s == s.lower()`) y `"no_spaces"` (`" " not in s`). Devuelve `True` solo si `value` cumple **todas** las reglas indicadas en `rule_names` (si alguna regla no existe en la tabla, devuelve `False`).',
        outputVar: 'return',
        entryPoint: 'passes_rules',
        starterCode: `def passes_rules(value, rule_names):
    pass`,
        solutionCode: `RULES = {
    "non_empty": lambda s: len(s.strip()) > 0,
    "is_digits": lambda s: s.isdigit(),
    "is_lower": lambda s: s == s.lower(),
    "no_spaces": lambda s: " " not in s,
}

def passes_rules(value, rule_names):
    for name in rule_names:
        check = RULES.get(name)
        if check is None or not check(value):
            return False
    return True`,
        hints: [
          'Mapea cada nombre de regla a una función que devuelva `bool`.',
          'Recorre `rule_names`: si `check is None` o `not check(value)`, retorna `False` de inmediato.',
          'Si todas pasan (o `rule_names` está vacía), retorna `True`.',
        ],
        cases: [
          { id: 'c1', label: 'Cumple todas', visible: true, inputs: { value: 'user_123', rule_names: ['non_empty', 'is_lower', 'no_spaces'] }, expected: true },
          { id: 'c2', label: 'Falla is_digits', visible: true, inputs: { value: '12a', rule_names: ['non_empty', 'is_digits'] }, expected: false },
          { id: 'c3', label: 'Regla desconocida falla', visible: false, inputs: { value: 'abc', rule_names: ['unknown'] }, expected: false },
          { id: 'c4', label: 'Sin reglas', visible: false, inputs: { value: '', rule_names: [] }, expected: true },
        ],
      },
      {
        id: 's3-l38-q6',
        conceptId: 's3-l38-funciones-objetos',
        role: 'review',
        difficulty: 3,
        domain: 'logistica',
        title: 'Ejecutar secuencia de comandos sobre un saldo inicial',
        prompt: 'Define `run_ledger(initial, commands)` donde `commands` es una lista de pares `[op, amount]` con operaciones `"add"`, `"sub"`, `"mul"` y `"cap"` (limita el saldo a como máximo `amount`). Usa una tabla de despacho de funciones `(balance, amount) -> new_balance` e ignora operaciones desconocidas. Devuelve el saldo final.',
        outputVar: 'return',
        entryPoint: 'run_ledger',
        starterCode: `def run_ledger(initial, commands):
    pass`,
        solutionCode: `LEDGER_OPS = {
    "add": lambda bal, amt: bal + amt,
    "sub": lambda bal, amt: bal - amt,
    "mul": lambda bal, amt: bal * amt,
    "cap": lambda bal, amt: min(bal, amt),
}

def run_ledger(initial, commands):
    balance = initial
    for op, amount in commands:
        fn = LEDGER_OPS.get(op)
        if fn is not None:
            balance = fn(balance, amount)
    return balance`,
        hints: [
          'Define `LEDGER_OPS` con funciones de dos parámetros `(bal, amt)`.',
          'Para `"cap"`, usa `min(bal, amt)`.',
          'Recorre `for op, amount in commands:` actualizando `balance` cuando la operación exista.',
        ],
        cases: [
          { id: 'c1', label: 'Secuencia completa con cap', visible: true, inputs: { initial: 10, commands: [['add', 15], ['mul', 2], ['cap', 40], ['sub', 5]] }, expected: 35 },
          { id: 'c2', label: 'Ignora operación desconocida', visible: true, inputs: { initial: 5, commands: [['nope', 99], ['add', 3]] }, expected: 8 },
          { id: 'c3', label: 'Sin comandos', visible: false, inputs: { initial: 20, commands: [] }, expected: 20 },
          { id: 'c4', label: 'Cap sin efecto cuando saldo es menor', visible: false, inputs: { initial: 10, commands: [['cap', 50]] }, expected: 10 },
        ],
      },
    ],
  },

  // =========================================================================
  // L39: *args, **kwargs y Fusión de Diccionarios (|)
  // =========================================================================
  {
    conceptId: 's3-l39-args-kwargs-merge',
    introMarkdown: [
      'A veces una función necesita aceptar una **cantidad variable** de argumentos posicionales (`*args`, que llega como una **`tuple`**) o argumentos nombrados arbitrarios (`**kwargs`, que llega como un **`dict`**).',
      'En el orden de parámetros de una función: primero los posicionales normales, luego `*args`, luego keyword-only y finalmente `**kwargs`.',
      'Además, desde Python 3.9+ puedes fusionar diccionarios de forma **pura** (creando un nuevo `dict` sin mutar ninguno de los originales) con el operador **`merged = defaults | overrides`** (donde las claves de la derecha tienen prioridad).',
    ],
    mentalModelBox: {
      title: 'Modelo mental: empaquetado variádico y fusión pura',
      points: [
        '`*args` agrupa argumentos posicionales extra en una `tuple`; `**kwargs` agrupa argumentos nombrados extra en un `dict`.',
        '`d1 | d2` devuelve un **nuevo diccionario** sin mutar `d1` ni `d2`; si hay claves repetidas gana `d2`.',
        'Puedes reenviar argumentos limpiamente a otra función usando `other_fn(*args, **kwargs)`.',
      ],
    },
    workedExample: {
      title: '*args, **kwargs y fusión pura de diccionarios con |',
      caption: '`defaults` nunca se muta porque `defaults | overrides` crea un diccionario nuevo.',
      code: `def sum_all(*nums):
    return sum(nums)

def build_config(defaults, **overrides):
    return defaults | overrides

total = sum_all(10, 20, 30)
base = {"timeout": 30, "retries": 2}
cfg = build_config(base, retries=5, debug=True)`,
      inputs: {},
    },
    quickRecap: '`*args` captura posicionales en una `tuple`, `**kwargs` captura nombrados en un `dict`, y `d1 | d2` fusiona diccionarios sin mutar el original.',
    predictions: [
      {
        id: 's3-l39-p1',
        prompt: '¿Qué valor tiene `merged` y cuál queda en `a`?',
        code: `a = {"x": 1, "y": 2}
b = {"y": 9, "z": 3}
merged = a | b`,
        options: [
          'merged = {"x": 1, "y": 2, "z": 3}, a no cambia',
          'merged = {"x": 1, "y": 9, "z": 3}, a no cambia',
          'merged = {"x": 1, "y": 9, "z": 3}, a también cambia',
          'TypeError',
        ],
        correctIndex: 1,
        explanation: '`a | b` crea un diccionario nuevo donde las claves de `b` prevalecen (`"y": 9`), dejando `a` completamente intacto.',
      },
      {
        id: 's3-l39-p2',
        prompt: '¿De qué tipo es `nums` dentro de `def f(*nums):`?',
        code: `def f(*nums):
    return type(nums).__name__

kind = f(1, 2, 3)`,
        options: ['"list"', '"tuple"', '"dict"', '"set"'],
        correctIndex: 1,
        explanation: '`*args` siempre empaqueta los argumentos posicionales en una `tuple`.',
      },
    ],
    problems: [
      {
        id: 's3-l39-q1',
        conceptId: 's3-l39-args-kwargs-merge',
        role: 'core',
        difficulty: 1,
        domain: 'sensores',
        title: 'Promedio variádico de lecturas',
        prompt: 'Define `avg_readings(*values)` usando `*values` que ignore cualquier `None` y devuelva el promedio redondeado a 2 decimales de los números recibidos. Si no llega ningún valor válido, devuelve `None`.',
        outputVar: 'return',
        entryPoint: 'avg_readings',
        astRules: { requireStarArgs: true },
        starterCode: `def avg_readings(*values):
    pass`,
        solutionCode: `def avg_readings(*values):
    valid = [v for v in values if v is not None]
    if not valid:
        return None
    return round(sum(valid) / len(valid), 2)`,
        hints: [
          'Filtra los no nulos: `valid = [v for v in values if v is not None]`.',
          'Si `valid` queda vacía (por ejemplo `avg_readings()` sin argumentos), devuelve `None`.',
          'Calcula `round(sum(valid) / len(valid), 2)`.',
        ],
        cases: [
          { id: 'c1', label: 'Múltiples argumentos con None', visible: true, inputs: { values: [10, null, 20, 30] }, callArgs: [10, null, 20, 30], expected: 20.0, approx: true },
          { id: 'c2', label: 'Sin argumentos', visible: true, inputs: { values: [] }, callArgs: [], expected: null },
          { id: 'c3', label: 'Un cero válido', visible: false, inputs: { values: [0] }, callArgs: [0], expected: 0.0, approx: true, isZeroTrapCase: true },
          { id: 'c4', label: 'Solo None', visible: false, inputs: { values: [null, null] }, callArgs: [null, null], expected: null },
        ],
        antiSolutions: [
          {
            name: 'missing_star_args',
            code: `def avg_readings(a=None, b=None, c=None, d=None):
    valid = [v for v in (a, b, c, d) if v is not None]
    if not valid:
        return None
    return round(sum(valid) / len(valid), 2)`,
            expectedDiagnostic: 'AST_REQUIRED_STAR_ARGS',
          },
        ],
      },
      {
        id: 's3-l39-q2',
        conceptId: 's3-l39-args-kwargs-merge',
        role: 'core',
        difficulty: 1,
        domain: 'logs_api',
        title: 'Constructor de configuración con **overrides',
        prompt: 'Define `make_client_config(base_config, **overrides)` usando `**overrides` que devuelva un nuevo diccionario fusionando `base_config` con los argumentos nombrados en `overrides` (ignorando aquellos cuyo valor sea `None`), sin mutar `base_config`.',
        outputVar: 'return',
        entryPoint: 'make_client_config',
        checkImmutability: true,
        astRules: { requireStarArgs: true },
        starterCode: `def make_client_config(base_config, **overrides):
    pass`,
        solutionCode: `def make_client_config(base_config, **overrides):
    clean_overrides = {k: v for k, v in overrides.items() if v is not None}
    return base_config | clean_overrides`,
        hints: [
          'Filtra primero los `None` en `clean_overrides = {k: v for k, v in overrides.items() if v is not None}`.',
          'Fusiona de forma pura con `base_config | clean_overrides`.',
          'Valores como `0` o `False` sí deben sobrescribir `base_config`.',
        ],
        cases: [
          { id: 'c1', label: 'Sobrescribe y agrega clave', visible: true, inputs: { base_config: { timeout: 30, retries: 3 }, retries: 0, debug: true }, callArgs: [{ timeout: 30, retries: 3 }], callKwargs: { retries: 0, debug: true }, expected: { timeout: 30, retries: 0, debug: true }, isZeroTrapCase: true },
          { id: 'c2', label: 'Ignora override None', visible: true, inputs: { base_config: { host: 'api' }, host: null }, callArgs: [{ host: 'api' }], callKwargs: { host: null }, expected: { host: 'api' } },
          { id: 'c3', label: 'Sin overrides', visible: false, inputs: { base_config: { a: 1 } }, callArgs: [{ a: 1 }], expected: { a: 1 } },
          { id: 'c4', label: 'Base vacía', visible: false, inputs: { base_config: {}, port: 8080 }, callArgs: [{}], callKwargs: { port: 8080 }, expected: { port: 8080 } },
        ],
      },
      {
        id: 's3-l39-q3',
        conceptId: 's3-l39-args-kwargs-merge',
        role: 'core',
        difficulty: 2,
        domain: 'logistica',
        title: 'Fusionar múltiples diccionarios en cascada con *dicts',
        prompt: 'Define `merge_all(*dicts)` usando `*dicts` que combine cualquier cantidad de diccionarios de izquierda a derecha (las claves de los diccionarios posteriores sobrescriben a las anteriores), devolviendo un diccionario nuevo sin mutar ninguno de los de entrada.',
        outputVar: 'return',
        entryPoint: 'merge_all',
        checkImmutability: true,
        astRules: { requireStarArgs: true },
        starterCode: `def merge_all(*dicts):
    pass`,
        solutionCode: `def merge_all(*dicts):
    merged = {}
    for d in dicts:
        merged = merged | d
    return merged`,
        hints: [
          'Empieza con `merged = {}` y recorre `for d in dicts:`.',
          'Actualiza con `merged = merged | d` (o `merged.update(d)` sobre tu diccionario nuevo `merged`, nunca sobre `d`).',
          'Si no se pasa ningún diccionario, devuelve `{}`.',
        ],
        cases: [
          { id: 'c1', label: 'Tres capas en cascada', visible: true, inputs: { d1: { a: 1, b: 2 }, d2: { b: 20, c: 3 }, d3: { c: 30 } }, callArgs: [{ a: 1, b: 2 }, { b: 20, c: 3 }, { c: 30 }], expected: { a: 1, b: 20, c: 30 } },
          { id: 'c2', label: 'Sin diccionarios', visible: true, inputs: {}, callArgs: [], expected: {} },
          { id: 'c3', label: 'Un diccionario', visible: false, inputs: { d1: { x: 9 } }, callArgs: [{ x: 9 }], expected: { x: 9 } },
          { id: 'c4', label: 'Incluye diccionarios vacíos', visible: false, inputs: { d1: {}, d2: { k: 'v' }, d3: {} }, callArgs: [{}, { k: 'v' }, {}], expected: { k: 'v' } },
        ],
      },
      {
        id: 's3-l39-q4',
        conceptId: 's3-l39-args-kwargs-merge',
        role: 'debug',
        difficulty: 2,
        domain: 'logs_api',
        title: 'Corregir mutación silenciosa al combinar etiquetas',
        prompt: 'La función `tag_record(record, **tags)` debe devolver una copia del diccionario `record` con una clave `"tags"` que combine `record.get("tags", {})` con `tags`, sin mutar `record` ni su subdiccionario `"tags"`. Corrige el código.',
        outputVar: 'return',
        entryPoint: 'tag_record',
        checkImmutability: true,
        astRules: { requireStarArgs: true },
        starterCode: `def tag_record(record, **tags):
    existing = record.get("tags", {})
    existing.update(tags)
    record["tags"] = existing
    return record`,
        solutionCode: `def tag_record(record, **tags):
    merged_tags = record.get("tags", {}) | tags
    return record | {"tags": merged_tags}`,
        hints: [
          '`.update(tags)` mutaba directamente el subdiccionario `"tags"` dentro de `record`, y `record["tags"] = ...` mutaba `record`!',
          'Usa `merged_tags = record.get("tags", {}) | tags` para crear un diccionario de etiquetas nuevo.',
          'Devuelve `record | {"tags": merged_tags}` para devolver también un registro nuevo.',
        ],
        cases: [
          { id: 'c1', label: 'Agrega y sobrescribe tag sin mutar', visible: true, inputs: { record: { id: 1, tags: { env: 'dev' } }, env: 'prod', v: 2 }, callArgs: [{ id: 1, tags: { env: 'dev' } }], callKwargs: { env: 'prod', v: 2 }, expected: { id: 1, tags: { env: 'prod', v: 2 } } },
          { id: 'c2', label: 'Record sin clave tags previa', visible: true, inputs: { record: { id: 2 }, region: 'us' }, callArgs: [{ id: 2 }], callKwargs: { region: 'us' }, expected: { id: 2, tags: { region: 'us' } } },
          { id: 'c3', label: 'Sin tags nuevos', visible: false, inputs: { record: { id: 3, tags: { a: 1 } } }, callArgs: [{ id: 3, tags: { a: 1 } }], expected: { id: 3, tags: { a: 1 } } },
          { id: 'c4', label: 'Record vacío', visible: false, inputs: { record: {}, k: 'x' }, callArgs: [{}], callKwargs: { k: 'x' }, expected: { tags: { k: 'x' } } },
        ],
      },
      {
        id: 's3-l39-q5',
        conceptId: 's3-l39-args-kwargs-merge',
        role: 'core',
        difficulty: 2,
        domain: 'nomina',
        title: 'Formateador flexible con separador keyword-only',
        prompt: 'Define `join_clean(*parts, sep="-", upper=False)` que acepte cualquier cantidad de strings posicionales en `*parts` y dos opciones nombradas (`sep` y `upper`). Limpia espacios en cada parte, descarta las que queden vacías (o sean `None`), únelas con `sep` y conviértelas a mayúsculas si `upper=True`.',
        outputVar: 'return',
        entryPoint: 'join_clean',
        astRules: { requireStarArgs: true },
        starterCode: `def join_clean(*parts, sep="-", upper=False):
    pass`,
        solutionCode: `def join_clean(*parts, sep="-", upper=False):
    cleaned = [p.strip() for p in parts if p is not None and p.strip() != ""]
    joined = sep.join(cleaned)
    return joined.upper() if upper else joined`,
        hints: [
          'En Python, los parámetros después de `*parts` (`sep`, `upper`) son automáticamente keyword-only.',
          'Filtra `p is not None and p.strip() != ""` antes de unir con `sep.join(cleaned)`.',
          'Aplica `.upper()` al final si `upper` es `True`.',
        ],
        cases: [
          { id: 'c1', label: 'Defaults con partes vacías', visible: true, inputs: { parts: [' api ', '', null, 'v2'], sep: '-', upper: false }, callArgs: [' api ', '', null, 'v2'], expected: 'api-v2' },
          { id: 'c2', label: 'Separador personalizado y mayúsculas', visible: true, inputs: { parts: ['north', 'hub', '01'], sep: '/', upper: true }, callArgs: ['north', 'hub', '01'], callKwargs: { sep: '/', upper: true }, expected: 'NORTH/HUB/01' },
          { id: 'c3', label: 'Sin argumentos', visible: false, inputs: {}, callArgs: [], expected: '' },
          { id: 'c4', label: 'Una sola parte', visible: false, inputs: { parts: [' solo '] }, callArgs: [' solo '], callKwargs: { upper: true }, expected: 'SOLO' },
        ],
      },
      {
        id: 's3-l39-q6',
        conceptId: 's3-l39-args-kwargs-merge',
        role: 'review',
        difficulty: 3,
        domain: 'logs_api',
        title: 'Construir querystring ordenada desde **params',
        prompt: 'Define `build_query(base_path, **params)` usando `**params` que descarte los parámetros con valor `None`, ordene las claves restantes alfabéticamente y devuelva `"{base_path}?k1=v1&k2=v2"`. Si no queda ningún parámetro válido, devuelve solo `base_path`.',
        outputVar: 'return',
        entryPoint: 'build_query',
        astRules: { requireStarArgs: true },
        starterCode: `def build_query(base_path, **params):
    pass`,
        solutionCode: `def build_query(base_path, **params):
    pairs = [f"{k}={params[k]}" for k in sorted(params) if params[k] is not None]
    if not pairs:
        return base_path
    return f"{base_path}?{'&'.join(pairs)}"`,
        hints: [
          'Recorre `sorted(params)` para garantizar orden alfabético determinista.',
          'Omite solo `params[k] is None` (conservando `0` o `""`).',
          'Si `pairs` está vacía, devuelve `base_path` sin `?`.',
        ],
        cases: [
          { id: 'c1', label: 'Ordena claves y omite None', visible: true, inputs: { base_path: '/items', page: 2, tag: null, limit: 10 }, callArgs: ['/items'], callKwargs: { page: 2, tag: null, limit: 10 }, expected: '/items?limit=10&page=2' },
          { id: 'c2', label: 'Sin parámetros válidos', visible: true, inputs: { base_path: '/health', q: null }, callArgs: ['/health'], callKwargs: { q: null }, expected: '/health' },
          { id: 'c3', label: 'Valor cero conservado', visible: false, inputs: { base_path: '/search', offset: 0 }, callArgs: ['/search'], callKwargs: { offset: 0 }, expected: '/search?offset=0', isZeroTrapCase: true },
          { id: 'c4', label: 'Sin kwargs', visible: false, inputs: { base_path: '/v1' }, callArgs: ['/v1'], expected: '/v1' },
        ],
      },
    ],
  },

  // =========================================================================
  // L40: Excepciones I: try / except Específico
  // =========================================================================
  {
    conceptId: 's3-l40-excepciones-basico',
    introMarkdown: [
      'En Python no siempre puedes (ni conviene) comprobar todas las condiciones antes de operar; en su lugar, el bloque **`try / except`** te permite intentar una operación y manejar de forma controlada los fallos esperados (`ValueError`, `ZeroDivisionError`, `KeyError`, `TypeError`).',
      'La regla de oro del manejo de errores es **capturar únicamente excepciones específicas** (`except ValueError:` o `except (ValueError, TypeError):`).',
      'Escribir un `except:` vacío o `except Exception:` genérico es un antipatrón peligroso: atrapa silenciosamente typos (`NameError`), bugs de lógica o interrupciones y hace casi imposible depurar tu programa.',
    ],
    mentalModelBox: {
      title: 'Modelo mental: captura quirúrgica, nunca genérica',
      points: [
        'Nombra siempre la excepción exacta: `except ValueError:`, `except ZeroDivisionError:`, `except (TypeError, ValueError):`.',
        'Mantén el bloque `try` lo más corto posible (1–2 líneas) para saber exactamente qué falló.',
        'Evita `except:` y `except Exception:`: ocultan bugs reales en tu código.',
      ],
    },
    workedExample: {
      title: 'Conversión numérica y división segura con excepciones específicas',
      caption: 'Cada bloque `except` captura únicamente el tipo de fallo esperado.',
      code: `def safe_float(raw, default=0.0):
    try:
        return float(raw)
    except (ValueError, TypeError):
        return default

ok_val = safe_float("12.5")
bad_val = safe_float("N/A", default=-1.0)
none_val = safe_float(None, default=-1.0)`,
      inputs: {},
    },
    quickRecap: 'Captura siempre excepciones específicas (`ValueError`, `TypeError`, `KeyError`, `ZeroDivisionError`) en bloques `try` breves y jamás uses `except:` ni `except Exception:` genéricos.',
    predictions: [
      {
        id: 's3-l40-p1',
        prompt: '¿Qué excepción lanza `int(None)` frente a `int("abc")`?',
        code: `# A: int("abc")
# B: int(None)`,
        options: [
          'Ambos lanzan ValueError',
          'int("abc") -> ValueError; int(None) -> TypeError',
          'int("abc") -> TypeError; int(None) -> ValueError',
          'int(None) devuelve 0',
        ],
        correctIndex: 1,
        explanation: '`"abc"` es del tipo correcto (`str`) pero valor inválido (`ValueError`); `None` es un tipo incompatible (`TypeError`). Por eso se captura `except (ValueError, TypeError):`.',
      },
      {
        id: 's3-l40-p2',
        prompt: '¿Por qué es peligroso escribir `except Exception:` al parsear un número?',
        code: `def parse(raw):
    try:
        return int(raww)  # typo!
    except Exception:
        return 0`,
        options: [
          'Es más lento en CPython',
          'Oculta el NameError del typo y devuelve 0 silenciosamente siempre',
          'SyntaxError en Python 3',
          'No captura ValueError',
        ],
        correctIndex: 1,
        explanation: '`NameError` hereda de `Exception`, así que `except Exception:` oculta el typo `raww` y hace que la función siempre devuelva `0` sin avisar.',
      },
    ],
    problems: [
      {
        id: 's3-l40-q1',
        conceptId: 's3-l40-excepciones-basico',
        role: 'core',
        difficulty: 1,
        domain: 'sensores',
        title: 'Parseo seguro de enteros con try / except',
        prompt: 'Define `safe_int(raw, default=None)` usando `try / except` específico que convierta `raw` a `int` (si es string o float válido como `" 42 "` o `42`, devuelve `42`; si es `bool`, trátalo como inválido y devuelve `default`). Si falla la conversión por valor o tipo, devuelve `default`.',
        outputVar: 'return',
        entryPoint: 'safe_int',
        astRules: { requireTry: true, forbidBareExcept: true },
        starterCode: `def safe_int(raw, default=None):
    pass`,
        solutionCode: `def safe_int(raw, default=None):
    if isinstance(raw, bool):
        return default
    try:
        return int(raw)
    except (ValueError, TypeError):
        return default`,
        hints: [
          'En Python `bool` es subclase de `int` (`int(True) == 1`), así que descarta `isinstance(raw, bool)` primero.',
          'Captura específicamente `except (ValueError, TypeError):` (nunca `except Exception:`).',
          'Devuelve `default` en el `except`.',
        ],
        cases: [
          { id: 'c1', label: 'String entero con espacios', visible: true, inputs: { raw: ' -18 ', default: null }, callArgs: [' -18 '], expected: -18 },
          { id: 'c2', label: 'Texto inválido', visible: true, inputs: { raw: '12.5', default: 0 }, callArgs: ['12.5', 0], expected: 0 },
          { id: 'c3', label: 'Entrada None', visible: false, inputs: { raw: null, default: -1 }, callArgs: [null, -1], expected: -1 },
          { id: 'c4', label: 'Booleano rechazado', visible: false, inputs: { raw: true, default: null }, callArgs: [true], expected: null },
        ],
        antiSolutions: [
          {
            name: 'bare_except_antipattern',
            code: `def safe_int(raw, default=None):
    if isinstance(raw, bool):
        return default
    try:
        return int(raw)
    except:
        return default`,
            expectedDiagnostic: 'BARE_OR_BROAD_EXCEPT',
          },
          {
            name: 'broad_except_exception',
            code: `def safe_int(raw, default=None):
    if isinstance(raw, bool):
        return default
    try:
        return int(raw)
    except Exception:
        return default`,
            expectedDiagnostic: 'BARE_OR_BROAD_EXCEPT',
          },
        ],
      },
      {
        id: 's3-l40-q2',
        conceptId: 's3-l40-excepciones-basico',
        role: 'core',
        difficulty: 1,
        domain: 'nomina',
        title: 'División segura de métricas con ZeroDivisionError',
        prompt: 'Define `safe_ratio(numerator, denominator, fallback=0.0)` usando `try / except` específico que devuelva `round(numerator / denominator, 2)`. Si ocurre división por cero o tipos no numéricos (`None`, strings), devuelve `fallback`.',
        outputVar: 'return',
        entryPoint: 'safe_ratio',
        astRules: { requireTry: true, forbidBareExcept: true },
        starterCode: `def safe_ratio(numerator, denominator, fallback=0.0):
    pass`,
        solutionCode: `def safe_ratio(numerator, denominator, fallback=0.0):
    try:
        return round(numerator / denominator, 2)
    except (ZeroDivisionError, TypeError):
        return fallback`,
        hints: [
          'Protege `round(numerator / denominator, 2)` en un bloque `try`.',
          'Captura específicamente `except (ZeroDivisionError, TypeError):`.',
          'Devuelve `fallback` cuando ocurra cualquiera de esos dos errores.',
        ],
        cases: [
          { id: 'c1', label: 'División normal', visible: true, inputs: { numerator: 10, denominator: 3, fallback: 0.0 }, callArgs: [10, 3], expected: 3.33, approx: true },
          { id: 'c2', label: 'División por cero', visible: true, inputs: { numerator: 10, denominator: 0, fallback: -1.0 }, callArgs: [10, 0, -1.0], expected: -1.0, approx: true },
          { id: 'c3', label: 'Numerador None', visible: false, inputs: { numerator: null, denominator: 5, fallback: 0.0 }, callArgs: [null, 5], expected: 0.0, approx: true },
          { id: 'c4', label: 'Numerador cero válido', visible: false, inputs: { numerator: 0, denominator: 5, fallback: -1.0 }, callArgs: [0, 5, -1.0], expected: 0.0, approx: true, isZeroTrapCase: true },
        ],
      },
      {
        id: 's3-l40-q3',
        conceptId: 's3-l40-excepciones-basico',
        role: 'core',
        difficulty: 2,
        domain: 'logs_api',
        title: 'Parsear lista sucia de floats registrando válidos e inválidos',
        prompt: 'Define `parse_floats_report(raw_items)` usando `try / except` específico que intente convertir cada elemento (excepto `bool`) con `float(x)` y devuelva una **tupla** `(valid_floats, error_count)` con la lista de floats válidos y cuántos elementos fallaron.',
        outputVar: 'return',
        entryPoint: 'parse_floats_report',
        returnType: 'tuple',
        astRules: { requireTry: true, forbidBareExcept: true },
        starterCode: `def parse_floats_report(raw_items):
    pass`,
        solutionCode: `def parse_floats_report(raw_items):
    valid = []
    errors = 0
    for item in raw_items:
        if isinstance(item, bool):
            errors += 1
            continue
        try:
            valid.append(float(item))
        except (ValueError, TypeError):
            errors += 1
    return (valid, errors)`,
        hints: [
          'Recorre `raw_items` y descarta `isinstance(item, bool)` sumando `1` a `errors`.',
          'Dentro de `try:` intenta `valid.append(float(item))`, y en `except (ValueError, TypeError):` suma `1` a `errors`.',
          'Devuelve la tupla `(valid, errors)`.',
        ],
        cases: [
          { id: 'c1', label: 'Mezcla válidos y corruptos', visible: true, inputs: { raw_items: ['3.5', 'N/A', 2, null, '-1.25'] }, expected: [[3.5, 2.0, -1.25], 2] },
          { id: 'c2', label: 'Lista vacía', visible: true, inputs: { raw_items: [] }, expected: [[], 0] },
          { id: 'c3', label: 'Booleano cuenta como error', visible: false, inputs: { raw_items: [true, '0'] }, expected: [[0.0], 1] },
          { id: 'c4', label: 'Todos inválidos', visible: false, inputs: { raw_items: ['x', null] }, expected: [[], 2] },
        ],
      },
      {
        id: 's3-l40-q4',
        conceptId: 's3-l40-excepciones-basico',
        role: 'debug',
        difficulty: 2,
        domain: 'logistica',
        title: 'Corregir lectura por índice con IndexError y TypeError',
        prompt: 'La función `safe_get_index(seq, idx, default=None)` debe usar `try / except` específico para devolver `seq[idx]` y retornar `default` si el índice está fuera de rango o el índice/secuencia no es indexable. Reemplaza el `except` demasiado amplio.',
        outputVar: 'return',
        entryPoint: 'safe_get_index',
        astRules: { requireTry: true, forbidBareExcept: true },
        starterCode: `def safe_get_index(seq, idx, default=None):
    try:
        return seq[idx]
    except Exception:
        return default`,
        solutionCode: `def safe_get_index(seq, idx, default=None):
    try:
        return seq[idx]
    except (IndexError, TypeError):
        return default`,
        hints: [
          'Sustituye `except Exception:` por la tupla de excepciones exactas: `except (IndexError, TypeError):`.',
          '`IndexError` ocurre cuando `idx` está fuera de límites; `TypeError` cuando `seq` es `None` o `idx` no es entero.',
          'Devuelve `default` en ese caso.',
        ],
        cases: [
          { id: 'c1', label: 'Índice válido', visible: true, inputs: { seq: ['A', 'B'], idx: 1, default: 'X' }, expected: 'B' },
          { id: 'c2', label: 'Fuera de rango', visible: true, inputs: { seq: ['A'], idx: 5, default: 'NONE' }, expected: 'NONE' },
          { id: 'c3', label: 'Secuencia None', visible: false, inputs: { seq: null, idx: 0, default: 'ERR' }, expected: 'ERR' },
          { id: 'c4', label: 'Índice negativo válido', visible: false, inputs: { seq: [10, 20, 30], idx: -1, default: 0 }, expected: 30 },
        ],
      },
      {
        id: 's3-l40-q5',
        conceptId: 's3-l40-excepciones-basico',
        role: 'core',
        difficulty: 2,
        domain: 'logs_api',
        title: 'Extraer par clave=valor de líneas de configuración',
        prompt: 'Define `parse_kv_pairs(lines)` usando `try / except` específico que reciba strings `"key=int_value"`, divida en el primer `"="` (`line.split("=", 1)`), desempaquete `k, v` y convierta `v` a `int`. Omite silenciosamente cualquier línea que no tenga `"="` o cuyo valor no sea entero válido, y devuelve el diccionario resultante con las claves limpias.',
        outputVar: 'return',
        entryPoint: 'parse_kv_pairs',
        astRules: { requireTry: true, forbidBareExcept: true },
        starterCode: `def parse_kv_pairs(lines):
    pass`,
        solutionCode: `def parse_kv_pairs(lines):
    result = {}
    for line in lines:
        try:
            key, raw_val = line.split("=", 1)
            val = int(raw_val.strip())
        except (ValueError, AttributeError):
            continue
        clean_key = key.strip()
        if clean_key:
            result[clean_key] = val
    return result`,
        hints: [
          'Si falta `"="`, `key, raw_val = line.split("=", 1)` lanza `ValueError` — ¡el mismo `ValueError` que `int(...)`!',
          'Captura `except (ValueError, AttributeError):` para tolerar también entradas no-string.',
          'Ignora claves que queden vacías tras `.strip()`.',
        ],
        cases: [
          { id: 'c1', label: 'Líneas válidas y corruptas', visible: true, inputs: { lines: ['port=8080', 'bad_line', 'retries = 3', 'max=abc'] }, expected: { port: 8080, retries: 3 } },
          { id: 'c2', label: 'Valor cero y negativo', visible: true, inputs: { lines: ['offset=-5', 'min=0'] }, expected: { offset: -5, min: 0 } },
          { id: 'c3', label: 'Clave vacía ignorada', visible: false, inputs: { lines: ['=10', 'ok=1'] }, expected: { ok: 1 } },
          { id: 'c4', label: 'Lista vacía', visible: false, inputs: { lines: [] }, expected: {} },
        ],
      },
      {
        id: 's3-l40-q6',
        conceptId: 's3-l40-excepciones-basico',
        role: 'review',
        difficulty: 3,
        domain: 'sensores',
        title: 'Cálculo de eficiencia de lote tolerando registros rotos',
        prompt: 'Define `batch_efficiencies(records)` usando `try / except` específico donde cada elemento debería ser un dict con `"output"` y `"input"`. Por cada registro válido calcula `round(output / input, 2)` y agrégalo a la lista resultado; si falta alguna clave (`KeyError`), el divisor es `0` (`ZeroDivisionError`), o los tipos son inválidos (`TypeError`), ignora ese registro y continúa.',
        outputVar: 'return',
        entryPoint: 'batch_efficiencies',
        astRules: { requireTry: true, forbidBareExcept: true },
        starterCode: `def batch_efficiencies(records):
    pass`,
        solutionCode: `def batch_efficiencies(records):
    scores = []
    for rec in records:
        try:
            ratio = rec["output"] / rec["input"]
        except (KeyError, ZeroDivisionError, TypeError):
            continue
        scores.append(round(ratio, 2))
    return scores`,
        hints: [
          'En el `try:` deja únicamente `ratio = rec["output"] / rec["input"]`.',
          'Captura `except (KeyError, ZeroDivisionError, TypeError): continue`.',
          'Agrega `round(ratio, 2)` fuera del `try` cuando tenga éxito.',
        ],
        cases: [
          {
            id: 'c1',
            label: 'Tolera KeyError, ZeroDivisionError y TypeError',
            visible: true,
            inputs: {
              records: [
                { output: 45, input: 50 },
                { output: 10, input: 0 },
                { output: 20 },
                { output: null, input: 10 },
                { output: 30, input: 40 },
              ],
            },
            expected: [0.9, 0.75],
          },
          { id: 'c2', label: 'Todos inválidos', visible: true, inputs: { records: [{ input: 0 }, null] }, expected: [] },
          { id: 'c3', label: 'Lista vacía', visible: false, inputs: { records: [] }, expected: [] },
          { id: 'c4', label: 'Output cero válido', visible: false, inputs: { records: [{ output: 0, input: 10 }] }, expected: [0.0], isZeroTrapCase: true },
        ],
      },
    ],
  },
];
