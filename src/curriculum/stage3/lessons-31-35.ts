import type { LessonSpec } from '../../types/domain';

export const LESSONS_31_TO_35: LessonSpec[] = [
  // =========================================================================
  // L31: Estructuras Anidadas (Listas de Dicts / JSON Real)
  // =========================================================================
  {
    conceptId: 's3-l31-datos-anidados',
    introMarkdown: [
      'En producción casi ningún dato llega plano: las respuestas de APIs, eventos de telemetría y catálogos llegan como **listas de diccionarios anidados** donde cualquier nivel intermedio puede faltar o valer `None`.',
      'El patrón defensivo clásico para navegar un árbol como `record["meta"]["owner"]` es avanzar nivel por nivel: `meta = record.get("meta") or {}` (o comprobar `isinstance(meta, dict)`), evitando tanto `KeyError` (clave ausente) como `AttributeError` (cuando `"meta": null` en JSON).',
      'Recuerda también que al construir vistas o resúmenes desde estructuras anidadas debes **no mutar los diccionarios internos** del llamador.',
    ],
    mentalModelBox: {
      title: 'Modelo mental: navegación segura por capas',
      points: [
        'Nunca encadenes `d["a"]["b"]["c"]` sobre datos externos sin garantizar que cada nivel existe y es un `dict`.',
        '`d.get("meta", {})` NO protege si `"meta"` existe con valor `None`! Usa `meta = d.get("meta")` y valida `if isinstance(meta, dict):`.',
        'Para recorrer rutas variables, un bucle pequeño de descenso sobre claves (`for key in path:`) resuelve cualquier profundidad sin repetir `if`.',
      ],
    },
    workedExample: {
      title: 'Extracción defensiva desde payloads JSON heterogéneos',
      caption: 'Observa cómo se toleran claves ausentes y objetos `"meta": None` sin lanzar excepciones.',
      code: `def extract_owners(records):
    owners = []
    for rec in records:
        meta = rec.get("meta")
        if isinstance(meta, dict) and meta.get("owner"):
            owners.append(meta["owner"])
    return owners

payload = [
    {"id": 1, "meta": {"owner": "ops"}},
    {"id": 2, "meta": None},
    {"id": 3},
]
result = extract_owners(payload)`,
      inputs: {},
    },
    quickRecap: 'Sobre datos anidados tipo JSON, valida que cada nivel intermedio no sea `None` (ni ausente) antes de descender; `d.get("k", {})` devuelve `None` si la clave existe con valor `None`.',
    predictions: [
      {
        id: 's3-l31-p1',
        prompt: '¿Qué ocurre al ejecutar este código?',
        code: `rec = {"meta": None}
owner = rec.get("meta", {}).get("owner", "anon")`,
        options: ['"anon"', 'None', 'AttributeError', 'KeyError'],
        correctIndex: 2,
        explanation: 'Como la clave `"meta"` SÍ existe (con valor `None`), `rec.get("meta", {})` devuelve `None`, y llamar `None.get(...)` lanza `AttributeError`.',
      },
      {
        id: 's3-l31-p2',
        prompt: '¿Qué valor guarda `total`?',
        code: `orders = [
    {"items": [{"qty": 2}, {"qty": 3}]},
    {"items": []},
]
total = 0
for o in orders:
    for it in o.get("items", []):
        total += it["qty"]`,
        options: ['2', '5', '0', 'KeyError'],
        correctIndex: 1,
        explanation: 'Recorre los dos ítems del primer pedido (`2 + 3 = 5`) y la lista vacía del segundo sin fallar.',
      },
    ],
    problems: [
      {
        id: 's3-l31-q1',
        conceptId: 's3-l31-datos-anidados',
        role: 'core',
        difficulty: 1,
        domain: 'logs_api',
        title: 'Navegador seguro por ruta de claves',
        prompt: 'Define `get_nested(data, path, default=None)` que descienda por el diccionario anidado `data` siguiendo la lista de claves `path` y devuelva el valor encontrado (incluso si es `0`, `False` o `""`). Si en cualquier paso falta una clave o el nodo actual no es un `dict`, devuelve `default`.',
        outputVar: 'return',
        entryPoint: 'get_nested',
        checkImmutability: true,
        starterCode: `def get_nested(data, path, default=None):
    pass`,
        solutionCode: `def get_nested(data, path, default=None):
    current = data
    for key in path:
        if not isinstance(current, dict) or key not in current:
            return default
        current = current[key]
    return current`,
        hints: [
          'Comienza en `current = data` y recorre `for key in path:`.',
          'En cada paso comprueba `isinstance(current, dict) and key in current` antes de bajar a `current[key]`.',
          'Si `path` está vacía, el bucle no corre y devuelve `data`.',
        ],
        cases: [
          { id: 'c1', label: 'Ruta profunda válida', visible: true, inputs: { data: { service: { http: { retries: 0 } } }, path: ['service', 'http', 'retries'], default: 3 }, expected: 0, isZeroTrapCase: true },
          { id: 'c2', label: 'Nivel intermedio None', visible: true, inputs: { data: { service: null }, path: ['service', 'http'], default: 'N/A' }, expected: 'N/A' },
          { id: 'c3', label: 'Clave ausente', visible: false, inputs: { data: { a: { b: 1 } }, path: ['a', 'x'], default: -1 }, expected: -1 },
          { id: 'c4', label: 'Valor False válido', visible: false, inputs: { data: { flags: { beta: false } }, path: ['flags', 'beta'], default: true }, expected: false },
        ],
      },
      {
        id: 's3-l31-q2',
        conceptId: 's3-l31-datos-anidados',
        role: 'core',
        difficulty: 1,
        domain: 'logistica',
        title: 'Total facturado en pedidos con líneas anidadas',
        prompt: 'Define `total_revenue(orders)` donde cada pedido es un diccionario que puede tener `"items"` (lista de diccionarios `{"price": float, "qty": int}`) y `"cancelled"` (booleano opcional, por defecto `False`). Suma `price * qty` de todos los pedidos NO cancelados y devuelve el total redondeado a 2 decimales.',
        outputVar: 'return',
        entryPoint: 'total_revenue',
        checkImmutability: true,
        starterCode: `def total_revenue(orders):
    pass`,
        solutionCode: `def total_revenue(orders):
    total = 0.0
    for order in orders:
        if order.get("cancelled", False):
            continue
        items = order.get("items") or []
        for item in items:
            total += item["price"] * item["qty"]
    return round(total, 2)`,
        hints: [
          'Usa `order.get("cancelled", False)` para saltar pedidos cancelados.',
          'Extrae `items = order.get("items") or []` para tolerar tanto ausencia de `"items"` como `"items": None`.',
          'Suma `item["price"] * item["qty"]` y redondea a 2 decimales.',
        ],
        cases: [
          {
            id: 'c1',
            label: 'Activo y cancelado',
            visible: true,
            inputs: {
              orders: [
                { id: 1, items: [{ price: 10.5, qty: 2 }, { price: 3.0, qty: 1 }] },
                { id: 2, cancelled: true, items: [{ price: 100.0, qty: 5 }] },
              ],
            },
            expected: 24.0,
            approx: true,
          },
          { id: 'c2', label: 'Pedido sin items', visible: true, inputs: { orders: [{ id: 1, items: null }, { id: 2 }] }, expected: 0.0, approx: true },
          { id: 'c3', label: 'Lista vacía', visible: false, inputs: { orders: [] }, expected: 0.0, approx: true },
          { id: 'c4', label: 'Múltiples pedidos activos', visible: false, inputs: { orders: [{ cancelled: false, items: [{ price: 1.25, qty: 4 }] }, { items: [{ price: 2.5, qty: 2 }] }] }, expected: 10.0, approx: true },
        ],
      },
      {
        id: 's3-l31-q3',
        conceptId: 's3-l31-datos-anidados',
        role: 'core',
        difficulty: 2,
        domain: 'sensores',
        title: 'Índice de estado por región y sensor',
        prompt: 'Define `region_active_counts(nodes)` donde cada nodo tiene `"region"` (string) y `"sensors"` (lista opcional de diccionarios `{"active": bool}`). Devuelve un diccionario `{region: active_sensor_count}` sumando cuántos sensores con `"active": True` pertenecen a cada región (incluye la región con `0` aunque no tenga sensores activos).',
        outputVar: 'return',
        entryPoint: 'region_active_counts',
        checkImmutability: true,
        starterCode: `def region_active_counts(nodes):
    pass`,
        solutionCode: `def region_active_counts(nodes):
    counts = {}
    for node in nodes:
        region = node["region"]
        if region not in counts:
            counts[region] = 0
        sensors = node.get("sensors") or []
        for s in sensors:
            if s.get("active") is True:
                counts[region] += 1
    return counts`,
        hints: [
          'Inicializa `counts[region] = 0` la primera vez que ves cada región para que aparezca incluso con 0 activos.',
          'Tolera `"sensors"` ausente o `None` usando `node.get("sensors") or []`.',
          'Incrementa solo cuando `s.get("active") is True`.',
        ],
        cases: [
          {
            id: 'c1',
            label: 'Dos regiones',
            visible: true,
            inputs: {
              nodes: [
                { region: 'US', sensors: [{ active: true }, { active: false }] },
                { region: 'EU', sensors: [{ active: false }] },
                { region: 'US', sensors: [{ active: true }] },
              ],
            },
            expected: { US: 2, EU: 0 },
          },
          { id: 'c2', label: 'Región sin sensores', visible: true, inputs: { nodes: [{ region: 'APAC', sensors: null }] }, expected: { APAC: 0 } },
          { id: 'c3', label: 'Lista vacía', visible: false, inputs: { nodes: [] }, expected: {} },
          { id: 'c4', label: 'Clave active faltante', visible: false, inputs: { nodes: [{ region: 'LATAM', sensors: [{}, { active: true }] }] }, expected: { LATAM: 1 } },
        ],
      },
      {
        id: 's3-l31-q4',
        conceptId: 's3-l31-datos-anidados',
        role: 'debug',
        difficulty: 2,
        domain: 'logs_api',
        title: 'Corregir lectura de latencia en eventos con meta nulo',
        prompt: 'La función `collect_latencies(events)` debe devolver una lista con el valor numérico de `event["metrics"]["latency_ms"]` de todos los eventos donde `"metrics"` sea un diccionario y `"latency_ms"` no sea `None` (respetando `0`). Corrige el código.',
        outputVar: 'return',
        entryPoint: 'collect_latencies',
        starterCode: `def collect_latencies(events):
    out = []
    for ev in events:
        metrics = ev.get("metrics", {})
        ms = metrics.get("latency_ms")
        if ms:
            out.append(ms)
    return out`,
        solutionCode: `def collect_latencies(events):
    out = []
    for ev in events:
        metrics = ev.get("metrics")
        if not isinstance(metrics, dict):
            continue
        ms = metrics.get("latency_ms")
        if ms is not None:
            out.append(ms)
    return out`,
        hints: [
          'Si un evento trae `{"metrics": None}`, `ev.get("metrics", {})` devuelve `None` y `.get("latency_ms")` lanza `AttributeError`.',
          'Además `if ms:` descarta una latencia válida de `0`.',
          'Valida `isinstance(metrics, dict)` y `ms is not None`.',
        ],
        cases: [
          { id: 'c1', label: 'Incluye meta None y latencia 0', visible: true, inputs: { events: [{ metrics: { latency_ms: 0 } }, { metrics: null }, { metrics: { latency_ms: 42 } }] }, expected: [0, 42], isZeroTrapCase: true },
          { id: 'c2', label: 'Sin clave metrics', visible: true, inputs: { events: [{ id: 1 }, { metrics: {} }] }, expected: [] },
          { id: 'c3', label: 'Lista vacía', visible: false, inputs: { events: [] }, expected: [] },
          { id: 'c4', label: 'Latencia None ignorada', visible: false, inputs: { events: [{ metrics: { latency_ms: null } }, { metrics: { latency_ms: 15 } }] }, expected: [15] },
        ],
      },
      {
        id: 's3-l31-q5',
        conceptId: 's3-l31-datos-anidados',
        role: 'core',
        difficulty: 2,
        domain: 'nomina',
        title: 'Contar empleados por habilidad en equipos anidados',
        prompt: 'Define `skill_headcount(teams)` donde cada equipo es `{"name": str, "members": [{"id": str, "skills": [str, ...]}]}`. Devuelve un diccionario `{skill: count}` contando cuántos miembros únicos (por `"id"`) poseen cada habilidad en toda la empresa (si un empleado aparece en dos equipos, no lo cuentes dos veces para la misma habilidad).',
        outputVar: 'return',
        entryPoint: 'skill_headcount',
        checkImmutability: true,
        starterCode: `def skill_headcount(teams):
    pass`,
        solutionCode: `def skill_headcount(teams):
    by_skill = {}
    for team in teams:
        for member in team.get("members") or []:
            emp_id = member["id"]
            for skill in member.get("skills") or []:
                if skill not in by_skill:
                    by_skill[skill] = set()
                by_skill[skill].add(emp_id)
    counts = {}
    for skill, emp_ids in by_skill.items():
        counts[skill] = len(emp_ids)
    return counts`,
        hints: [
          'Agrupa primero `by_skill[skill] = set()` guardando los `emp_id` para deduplicar automáticamente miembros repetidos entre equipos.',
          'Al final transforma cada conjunto en su tamaño `len(emp_ids)`.',
          'Tolera `"members"` o `"skills"` ausentes o `None`.',
        ],
        cases: [
          {
            id: 'c1',
            label: 'Miembro en dos equipos',
            visible: true,
            inputs: {
              teams: [
                { name: 'Core', members: [{ id: 'E1', skills: ['py', 'sql'] }, { id: 'E2', skills: ['py'] }] },
                { name: 'Data', members: [{ id: 'E1', skills: ['py', 'sql'] }] },
              ],
            },
            expected: { py: 2, sql: 1 },
          },
          { id: 'c2', label: 'Equipo sin miembros', visible: true, inputs: { teams: [{ name: 'New', members: [] }] }, expected: {} },
          { id: 'c3', label: 'Sin equipos', visible: false, inputs: { teams: [] }, expected: {} },
          { id: 'c4', label: 'Skills duplicadas en un mismo miembro', visible: false, inputs: { teams: [{ name: 'Ops', members: [{ id: 'E3', skills: ['git', 'git'] }] }] }, expected: { git: 1 } },
        ],
      },
      {
        id: 's3-l31-q6',
        conceptId: 's3-l31-datos-anidados',
        role: 'review',
        difficulty: 3,
        domain: 'logistica',
        title: 'Enriquecer envíos con información de almacén sin mutar',
        prompt: 'Define `attach_warehouse_city(shipments, warehouses)` donde `shipments` es una lista de `{"id": str, "warehouse_id": str}` y `warehouses` es una lista de `{"id": str, "location": {"city": str}}`. Devuelve una **nueva lista** de diccionarios copiados agregando `"city"` con la ciudad del almacén correspondiente (o `"UNKNOWN"` si el almacén o `"city"` no existen). No modifiques las entradas.',
        outputVar: 'return',
        entryPoint: 'attach_warehouse_city',
        checkImmutability: true,
        starterCode: `def attach_warehouse_city(shipments, warehouses):
    pass`,
        solutionCode: `def attach_warehouse_city(shipments, warehouses):
    city_by_wh = {}
    for wh in warehouses:
        loc = wh.get("location")
        if isinstance(loc, dict) and loc.get("city"):
            city_by_wh[wh["id"]] = loc["city"]
    enriched = []
    for sh in shipments:
        copy_sh = sh.copy()
        copy_sh["city"] = city_by_wh.get(sh.get("warehouse_id"), "UNKNOWN")
        enriched.append(copy_sh)
    return enriched`,
        hints: [
          'Indexa primero `warehouses` en `city_by_wh[wh["id"]] = city` validando `isinstance(loc, dict)`.',
          'Por cada envío crea `copy_sh = sh.copy()` para no mutar el diccionario original.',
          'Usa `.get(..., "UNKNOWN")` para almacenes faltantes o incompletos.',
        ],
        cases: [
          {
            id: 'c1',
            label: 'Con almacén encontrado y desconocido',
            visible: true,
            inputs: {
              shipments: [{ id: 'S1', warehouse_id: 'W1' }, { id: 'S2', warehouse_id: 'W9' }],
              warehouses: [{ id: 'W1', location: { city: 'Madrid' } }],
            },
            expected: [{ id: 'S1', warehouse_id: 'W1', city: 'Madrid' }, { id: 'S2', warehouse_id: 'W9', city: 'UNKNOWN' }],
          },
          {
            id: 'c2',
            label: 'Almacén con location None',
            visible: true,
            inputs: {
              shipments: [{ id: 'S1', warehouse_id: 'W2' }],
              warehouses: [{ id: 'W2', location: null }],
            },
            expected: [{ id: 'S1', warehouse_id: 'W2', city: 'UNKNOWN' }],
          },
          { id: 'c3', label: 'Sin envíos', visible: false, inputs: { shipments: [], warehouses: [] }, expected: [] },
          { id: 'c4', label: 'Dos almacenes válidos', visible: false, inputs: { shipments: [{ id: 'A', warehouse_id: 'W1' }, { id: 'B', warehouse_id: 'W2' }], warehouses: [{ id: 'W1', location: { city: 'Lima' } }, { id: 'W2', location: { city: 'Bogota' } }] }, expected: [{ id: 'A', warehouse_id: 'W1', city: 'Lima' }, { id: 'B', warehouse_id: 'W2', city: 'Bogota' }] },
        ],
      },
    ],
  },

  // =========================================================================
  // L32: List Comprehensions: Transformar y Filtrar
  // =========================================================================
  {
    conceptId: 's3-l32-list-comp',
    introMarkdown: [
      'Una **list comprehension** expresa en una línea declarativa lo que antes tomaba cuatro líneas de `out = []` + `for` + `if` + `.append()`: `[transform(x) for x in items if condition(x)]`.',
      'Fíjate bien en las **dos posiciones distintas de `if`**:\n- **Al final (`if cond` sin `else`)**: actúa como **filtro** (descarta elementos).\n- **Al inicio (`a if cond else b`)**: es una **expresión ternaria** que transforma **todos** los elementos (nunca cambia la longitud de la lista).',
      'Puedes incluso combinar ambos: `[a if c1 else b for x in xs if c2]`. Úsalas cuando la transformación se lea de un vistazo; si requiere múltiples pasos con estado, un bucle `for` explícito sigue siendo más claro.',
    ],
    mentalModelBox: {
      title: 'Modelo mental: filtro al final vs ternario al inicio',
      points: [
        '**Filtrar**: `[x * 2 for x in nums if x > 0]` — el `if` va después del `for` y NO lleva `else`.',
        '**Transformar condicional**: `[x if x >= 0 else 0 for x in nums]` — el `if/else` va ANTES del `for`.',
        'Toda list comprehension siempre crea una **lista nueva** sin mutar la entrada.',
      ],
    },
    workedExample: {
      title: 'Transformación, filtrado y recorte en una línea',
      caption: 'Compara cómo el `if` al final filtra elementos y el `if/else` al inicio normaliza cada valor.',
      code: `raw = ["  ok ", "", " ERR", "warn "]
cleaned = [s.strip().upper() for s in raw if s.strip()]

readings = [-5, 12, 0, -2, 18]
non_negative = [v if v >= 0 else 0 for v in readings]`,
      inputs: {},
    },
    quickRecap: 'Usa `[expr for x in xs if cond]` para filtrar y `[a if cond else b for x in xs]` para transformar cada elemento condicionalmente. Nunca pongas `else` después del `for`.',
    predictions: [
      {
        id: 's3-l32-p1',
        prompt: '¿Qué produce esta list comprehension?',
        code: `nums = [1, 2, 3, 4]
out = [n * 10 if n % 2 == 0 else n for n in nums]`,
        options: ['[20, 40]', '[1, 20, 3, 40]', 'SyntaxError', '[10, 2, 30, 4]'],
        correctIndex: 1,
        explanation: 'Al estar antes del `for`, `n * 10 if n % 2 == 0 else n` transforma los pares (`20`, `40`) y deja intactos los impares (`1`, `3`).',
      },
      {
        id: 's3-l32-p2',
        prompt: '¿Cuál de estas expresiones produce `SyntaxError`?',
        code: `# A: [x for x in xs if x > 0]
# B: [x if x > 0 else 0 for x in xs]
# C: [x for x in xs if x > 0 else 0]`,
        options: ['Solo A', 'Solo B', 'Solo C', 'B y C'],
        correctIndex: 2,
        explanation: 'La cláusula de filtro al final de una comprehension solo admite `if cond`, jamás `else`. Un `if/else` siempre pertenece a la expresión de salida antes del `for`.',
      },
    ],
    problems: [
      {
        id: 's3-l32-q1',
        conceptId: 's3-l32-list-comp',
        role: 'core',
        difficulty: 1,
        domain: 'logs_api',
        title: 'Normalizar y filtrar endpoints válidos',
        prompt: 'Define `clean_endpoints(paths)` usando una **list comprehension** que limpie espacios en cada string, conserve solo los que empiezan con `"/"` tras limpiar, y los devuelva en minúsculas.',
        outputVar: 'return',
        entryPoint: 'clean_endpoints',
        checkImmutability: true,
        astRules: { requireListComp: true },
        starterCode: `def clean_endpoints(paths):
    pass`,
        solutionCode: `def clean_endpoints(paths):
    return [p.strip().lower() for p in paths if p.strip().startswith("/")]`,
        hints: [
          'Usa `[p.strip().lower() for p in paths if p.strip().startswith("/")]`.',
          'Recuerda limpiar con `.strip()` también dentro del filtro `if`.',
          'Si `paths` está vacía o ninguno empieza con `"/"`, devuelve `[]`.',
        ],
        cases: [
          { id: 'c1', label: 'Mezcla válidos e inválidos', visible: true, inputs: { paths: [' /API/Users ', 'health', ' /Metrics'] }, expected: ['/api/users', '/metrics'] },
          { id: 'c2', label: 'Ninguno empieza con barra', visible: true, inputs: { paths: ['orders', '  '] }, expected: [] },
          { id: 'c3', label: 'Lista vacía', visible: false, inputs: { paths: [] }, expected: [] },
          { id: 'c4', label: 'Solo barra raíz', visible: false, inputs: { paths: [' / '] }, expected: ['/'] },
        ],
        antiSolutions: [
          {
            name: 'for_loop_without_list_comp',
            code: `def clean_endpoints(paths):
    out = []
    for p in paths:
        clean = p.strip().lower()
        if clean.startswith("/"):
            out.append(clean)
    return out`,
            expectedDiagnostic: 'AST_REQUIRED_LIST_COMP',
          },
        ],
      },
      {
        id: 's3-l32-q2',
        conceptId: 's3-l32-list-comp',
        role: 'core',
        difficulty: 1,
        domain: 'sensores',
        title: 'Reemplazar lecturas negativas o nulas por 0',
        prompt: 'Define `sanitize_readings(values)` usando una **list comprehension** con expresión condicional que conserve el mismo largo que `values`, sustituyendo cualquier elemento que sea `None` o `< 0` por `0`.',
        outputVar: 'return',
        entryPoint: 'sanitize_readings',
        checkImmutability: true,
        astRules: { requireListComp: true },
        starterCode: `def sanitize_readings(values):
    pass`,
        solutionCode: `def sanitize_readings(values):
    return [0 if (v is None or v < 0) else v for v in values]`,
        hints: [
          'Como debes mantener la misma cantidad de elementos, el `if/else` va **antes** del `for`.',
          'Comprueba `v is None` antes de `v < 0` para evitar `TypeError` con `None`.',
          'Ejemplo de forma: `[0 if (v is None or v < 0) else v for v in values]`.',
        ],
        cases: [
          { id: 'c1', label: 'Negativos y None', visible: true, inputs: { values: [10, -3, null, 0, 5] }, expected: [10, 0, 0, 0, 5] },
          { id: 'c2', label: 'Todos válidos', visible: true, inputs: { values: [1, 2, 3] }, expected: [1, 2, 3] },
          { id: 'c3', label: 'Lista vacía', visible: false, inputs: { values: [] }, expected: [] },
          { id: 'c4', label: 'Decimales negativos', visible: false, inputs: { values: [-0.5, 2.5] }, expected: [0, 2.5] },
        ],
      },
      {
        id: 's3-l32-q3',
        conceptId: 's3-l32-list-comp',
        role: 'core',
        difficulty: 2,
        domain: 'logistica',
        title: 'Extraer SKUs de productos en stock bajo',
        prompt: 'Define `restock_skus(products, limit)` usando una **list comprehension** que reciba una lista de diccionarios `{"sku": str, "stock": int, "active": bool}` y devuelva los `"sku"` de los productos con `"active": True` y `"stock" <= limit`.',
        outputVar: 'return',
        entryPoint: 'restock_skus',
        checkImmutability: true,
        astRules: { requireListComp: true },
        starterCode: `def restock_skus(products, limit):
    pass`,
        solutionCode: `def restock_skus(products, limit):
    return [p["sku"] for p in products if p["active"] and p["stock"] <= limit]`,
        hints: [
          'Extrae `p["sku"]` en la parte izquierda de la comprehension.',
          'Combina ambas condiciones en el filtro `if p["active"] and p["stock"] <= limit`.',
          'Recuerda que `<=` incluye los productos exactamente en el límite.',
        ],
        cases: [
          {
            id: 'c1',
            label: 'Filtra activos y stock bajo',
            visible: true,
            inputs: {
              products: [
                { sku: 'A1', stock: 3, active: true },
                { sku: 'B2', stock: 0, active: false },
                { sku: 'C3', stock: 5, active: true },
                { sku: 'D4', stock: 12, active: true },
              ],
              limit: 5,
            },
            expected: ['A1', 'C3'],
          },
          { id: 'c2', label: 'Ninguno cumple', visible: true, inputs: { products: [{ sku: 'X', stock: 20, active: true }], limit: 5 }, expected: [] },
          { id: 'c3', label: 'Lista vacía', visible: false, inputs: { products: [], limit: 10 }, expected: [] },
          { id: 'c4', label: 'Stock cero activo', visible: false, inputs: { products: [{ sku: 'Z', stock: 0, active: true }], limit: 0 }, expected: ['Z'], isZeroTrapCase: true },
        ],
      },
      {
        id: 's3-l32-q4',
        conceptId: 's3-l32-list-comp',
        role: 'debug',
        difficulty: 2,
        domain: 'nomina',
        title: 'Corregir clasificación de salarios en comprehension',
        prompt: 'La función `tag_salaries(salaries, cutoff)` debe usar una **list comprehension** para ignorar valores `None` y devolver `"HIGH"` por cada salario `>= cutoff` y `"STD"` por cada salario `< cutoff`. Corrige la sintaxis y lógica.',
        outputVar: 'return',
        entryPoint: 'tag_salaries',
        astRules: { requireListComp: true },
        starterCode: `def tag_salaries(salaries, cutoff):
    return ["HIGH" if s > cutoff else "STD" for s in salaries if s]`,
        solutionCode: `def tag_salaries(salaries, cutoff):
    return ["HIGH" if s >= cutoff else "STD" for s in salaries if s is not None]`,
        hints: [
          'Hay dos errores: `cutoff` es inclusivo (`>=`), y el filtro `if s` descarta un salario de `0`!',
          'Cambia `s > cutoff` a `s >= cutoff`.',
          'Cambia `if s` a `if s is not None`.',
        ],
        cases: [
          { id: 'c1', label: 'Incluye límite y cero', visible: true, inputs: { salaries: [0, 3000, null, 2500], cutoff: 3000 }, expected: ['STD', 'HIGH', 'STD'], isZeroTrapCase: true },
          { id: 'c2', label: 'Solo None', visible: true, inputs: { salaries: [null, null], cutoff: 1000 }, expected: [] },
          { id: 'c3', label: 'Lista vacía', visible: false, inputs: { salaries: [], cutoff: 1000 }, expected: [] },
          { id: 'c4', label: 'Todos altos', visible: false, inputs: { salaries: [5000, 3000], cutoff: 3000 }, expected: ['HIGH', 'HIGH'] },
        ],
      },
      {
        id: 's3-l32-q5',
        conceptId: 's3-l32-list-comp',
        role: 'core',
        difficulty: 2,
        domain: 'logs_api',
        title: 'Combinar list comprehension con zip y formato',
        prompt: 'Define `format_deltas(labels, before, after)` usando una **list comprehension** con `zip()` que devuelva strings `"{label}: +{diff}"` cuando `diff >= 0` o `"{label}: {diff}"` cuando `diff < 0`, donde `diff = after - before`.',
        outputVar: 'return',
        entryPoint: 'format_deltas',
        astRules: { requireListComp: true, requireZip: true },
        starterCode: `def format_deltas(labels, before, after):
    pass`,
        solutionCode: `def format_deltas(labels, before, after):
    return [f"{lbl}: {a - b:+d}" for lbl, b, a in zip(labels, before, after)]`,
        hints: [
          'Puedes iterar las tres listas juntas con `zip(labels, before, after)`.',
          'El especificador `:+d` (o un ternario `"+" if a - b >= 0 else ""`) añade `+` automáticamente a los números `>= 0`.',
          'Recuerda devolver una lista de strings formateados.',
        ],
        cases: [
          { id: 'c1', label: 'Positivo, negativo y cero', visible: true, inputs: { labels: ['CPU', 'RAM', 'IO'], before: [40, 80, 10], after: [55, 70, 10] }, expected: ['CPU: +15', 'RAM: -10', 'IO: +0'] },
          { id: 'c2', label: 'Listas vacías', visible: true, inputs: { labels: [], before: [], after: [] }, expected: [] },
          { id: 'c3', label: 'Un solo indicador negativo', visible: false, inputs: { labels: ['ERR'], before: [5], after: [2] }, expected: ['ERR: -3'] },
          { id: 'c4', label: 'Diferencia positiva grande', visible: false, inputs: { labels: ['REQ'], before: [100], after: [250] }, expected: ['REQ: +150'] },
        ],
      },
      {
        id: 's3-l32-q6',
        conceptId: 's3-l32-list-comp',
        role: 'review',
        difficulty: 3,
        domain: 'sensores',
        title: 'Aplicar descuento solo a precios elegibles con enumerate',
        prompt: 'Define `numbered_alerts(readings, threshold)` usando una **list comprehension** con `enumerate(..., start=1)` que devuelva strings `"#{idx}: {val}"` únicamente para las lecturas no nulas que superen estrictamente `threshold` (conservando su posición original base 1).',
        outputVar: 'return',
        entryPoint: 'numbered_alerts',
        astRules: { requireListComp: true, requireEnumerate: true },
        starterCode: `def numbered_alerts(readings, threshold):
    pass`,
        solutionCode: `def numbered_alerts(readings, threshold):
    return [f"#{i}: {v}" for i, v in enumerate(readings, start=1) if v is not None and v > threshold]`,
        hints: [
          'Itera con `enumerate(readings, start=1)` dentro de la comprehension.',
          'En el filtro comprueba `v is not None and v > threshold` (estrictamente mayor).',
          'Formatea cada coincidencia con `f"#{i}: {v}"`.',
        ],
        cases: [
          { id: 'c1', label: 'Conserva índice original', visible: true, inputs: { readings: [10, 35, null, 40, 30], threshold: 30 }, expected: ['#2: 35', '#4: 40'] },
          { id: 'c2', label: 'Sin alertas', visible: true, inputs: { readings: [10, 20], threshold: 30 }, expected: [] },
          { id: 'c3', label: 'Lista vacía', visible: false, inputs: { readings: [], threshold: 0 }, expected: [] },
          { id: 'c4', label: 'Umbral negativo', visible: false, inputs: { readings: [-10, -2, -5], threshold: -5 }, expected: ['#2: -2'] },
        ],
      },
    ],
  },

  // =========================================================================
  // L33: Dict y Set Comprehensions
  // =========================================================================
  {
    conceptId: 's3-l33-dict-set-comp',
    introMarkdown: [
      'La misma sintaxis declarativa sirve para crear **diccionarios** (`{k: v for ...}`) y **conjuntos** (`{expr for ...}`). Los dos llevan llaves `{}`, pero los dos puntos `:` entre clave y valor distinguen una dict comprehension de una set comprehension.',
      'Las **dict comprehensions** son ideales para filtrar diccionarios sin mutarlos (`{k: v for k, v in d.items() if v > 0}`), indexar una lista de registros (`{u["id"]: u["name"] for u in users}`) o normalizar claves.',
      'Ten cuidado con una trampa sutil: si al construir un diccionario dos elementos producen la misma clave, **el último valor sobrescribe silenciosamente al anterior**.',
    ],
    mentalModelBox: {
      title: 'Modelo mental: llaves con `:` (dict) vs sin `:` (set)',
      points: [
        '**Dict comprehension**: `{k: v for k, v in d.items() if cond}` — siempre crea un diccionario nuevo.',
        '**Set comprehension**: `{expr for x in xs if cond}` — deduplica automáticamente en `O(n)`.',
        'Si dos ítems colisionan en la misma clave en una dict comprehension, gana el último procesado.',
      ],
    },
    workedExample: {
      title: 'Filtrar mapa e indexar conjuntos únicos en una expresión',
      caption: 'Compara `{k: v for ...}` (dict) frente a `{expr for ...}` (set).',
      code: `stock = {"A1": 0, "B2": 12, "C3": 5}
available = {sku: qty for sku, qty in stock.items() if qty > 0}

tags = [" API ", "db", "api", "Cache "]
unique_tags = {t.strip().lower() for t in tags if t.strip()}`,
      inputs: {},
    },
    quickRecap: 'Usa `{k: v for ...}` para filtrar, transformar o indexar diccionarios sin mutarlos, y `{expr for ...}` para obtener conjuntos únicos limpios en una sola expresión.',
    predictions: [
      {
        id: 's3-l33-p1',
        prompt: '¿Qué tipo y valor tiene `res`?',
        code: `res = {x % 3 for x in [1, 4, 7, 2]}`,
        options: ['[1, 1, 1, 2]', '{1, 2}', '{1: 1, 2: 2}', 'SyntaxError'],
        correctIndex: 1,
        explanation: 'Sin `:` dentro de `{}`, es una set comprehension. `1 % 3`, `4 % 3` y `7 % 3` dan `1`, y `2 % 3` da `2` -> `{1, 2}`.',
      },
      {
        id: 's3-l33-p2',
        prompt: '¿Qué devuelve `{k: v for k, v in [("a", 1), ("b", 2), ("a", 9)]}`?',
        code: `d = {k: v for k, v in [("a", 1), ("b", 2), ("a", 9)]}`,
        options: ['{"a": 1, "b": 2}', '{"a": 9, "b": 2}', '{"a": [1, 9], "b": 2}', 'ValueError'],
        correctIndex: 1,
        explanation: 'Al repetirse la clave `"a"`, la última asignación `("a", 9)` sobrescribe el valor previo `1`.',
      },
    ],
    problems: [
      {
        id: 's3-l33-q1',
        conceptId: 's3-l33-dict-set-comp',
        role: 'core',
        difficulty: 1,
        domain: 'logistica',
        title: 'Filtrar y aplicar impuesto con dict comprehension',
        prompt: 'Define `taxed_catalog(prices, tax_rate)` usando una **dict comprehension** que conserve solo los productos con precio estrictamente mayor que `0` y multiplique cada precio por `1 + tax_rate` redondeado a 2 decimales. No modifiques `prices`.',
        outputVar: 'return',
        entryPoint: 'taxed_catalog',
        checkImmutability: true,
        astRules: { requireDictComp: true },
        starterCode: `def taxed_catalog(prices, tax_rate):
    pass`,
        solutionCode: `def taxed_catalog(prices, tax_rate):
    return {sku: round(p * (1 + tax_rate), 2) for sku, p in prices.items() if p > 0}`,
        hints: [
          'Itera sobre `prices.items()` dentro de `{sku: ... for sku, p in prices.items() if p > 0}`.',
          'Redondea el precio nuevo con `round(p * (1 + tax_rate), 2)`.',
          'Asegúrate de descartar precios `<= 0`.',
        ],
        cases: [
          { id: 'c1', label: 'Aplica 10% y descarta 0', visible: true, inputs: { prices: { A: 10.0, B: 0.0, C: 25.0 }, tax_rate: 0.1 }, expected: { A: 11.0, C: 27.5 } },
          { id: 'c2', label: 'Catálogo vacío', visible: true, inputs: { prices: {}, tax_rate: 0.16 }, expected: {} },
          { id: 'c3', label: 'Negativos ignorados', visible: false, inputs: { prices: { X: -5.0, Y: 4.0 }, tax_rate: 0.25 }, expected: { Y: 5.0 } },
          { id: 'c4', label: 'Impuesto 0%', visible: false, inputs: { prices: { P1: 19.99 }, tax_rate: 0.0 }, expected: { P1: 19.99 } },
        ],
        antiSolutions: [
          {
            name: 'loop_without_dict_comp',
            code: `def taxed_catalog(prices, tax_rate):
    out = {}
    for sku, p in prices.items():
        if p > 0:
            out[sku] = round(p * (1 + tax_rate), 2)
    return out`,
            expectedDiagnostic: 'AST_REQUIRED_DICT_COMP',
          },
        ],
      },
      {
        id: 's3-l33-q2',
        conceptId: 's3-l33-dict-set-comp',
        role: 'core',
        difficulty: 1,
        domain: 'logs_api',
        title: 'Conjunto de prefijos de error con set comprehension',
        prompt: 'Define `error_prefixes(codes)` usando una **set comprehension** que reciba una lista de códigos como `"DB-404"` o `"AUTH-401"`, limpie espacios y devuelva un **`set`** con los prefijos antes de `"-"` en mayúsculas (omite strings que no contengan `"-"` o cuyo prefijo quede vacío).',
        outputVar: 'return',
        entryPoint: 'error_prefixes',
        returnType: 'set',
        astRules: { requireSetComp: true },
        starterCode: `def error_prefixes(codes):
    pass`,
        solutionCode: `def error_prefixes(codes):
    return {c.strip().split("-")[0].upper() for c in codes if "-" in c and c.strip().split("-")[0] != ""}`,
        hints: [
          'Usa `{... for c in codes if ...}` (sin `:`) para producir un `set`.',
          'Verifica `"-" in c` y que el texto antes de `"-"` tras `.strip()` no sea vacío.',
          'Convierte el prefijo a mayúsculas con `.upper()`.',
        ],
        cases: [
          { id: 'c1', label: 'Deduplica prefijos', visible: true, inputs: { codes: ['db-500', ' AUTH-401 ', 'DB-404'] }, expected: ['DB', 'AUTH'] },
          { id: 'c2', label: 'Lista vacía', visible: true, inputs: { codes: [] }, expected: [] },
          { id: 'c3', label: 'Ignora inválidos', visible: false, inputs: { codes: ['NOHYPHEN', '-123', 'net-503'] }, expected: ['NET'] },
          { id: 'c4', label: 'Un solo código', visible: false, inputs: { codes: ['cache-1'] }, expected: ['CACHE'] },
        ],
        antiSolutions: [
          {
            name: 'for_loop_without_set_comp',
            code: `def error_prefixes(codes):
    out = set()
    for c in codes:
        if "-" in c:
            p = c.strip().split("-")[0].upper()
            if p:
                out.add(p)
    return out`,
            expectedDiagnostic: 'AST_REQUIRED_SET_COMP',
          },
        ],
      },
      {
        id: 's3-l33-q3',
        conceptId: 's3-l33-dict-set-comp',
        role: 'core',
        difficulty: 2,
        domain: 'nomina',
        title: 'Indexar empleados activos por ID',
        prompt: 'Define `index_active_names(employees)` usando una **dict comprehension** que reciba una lista de diccionarios `{"id": str, "name": str, "active": bool}` y devuelva `{id: clean_name}` solo para los empleados con `"active": True`, limpiando espacios en `"name"`.',
        outputVar: 'return',
        entryPoint: 'index_active_names',
        checkImmutability: true,
        astRules: { requireDictComp: true },
        starterCode: `def index_active_names(employees):
    pass`,
        solutionCode: `def index_active_names(employees):
    return {e["id"]: e["name"].strip() for e in employees if e["active"]}`,
        hints: [
          'Construye `{e["id"]: e["name"].strip() for e in employees if e["active"]}`.',
          'Recuerda usar `.strip()` sobre `e["name"]`.',
          'Si nadie está activo, devuelve `{}`.',
        ],
        cases: [
          { id: 'c1', label: 'Filtra inactivos', visible: true, inputs: { employees: [{ id: 'E1', name: ' Ana ', active: true }, { id: 'E2', name: 'Bob', active: false }] }, expected: { E1: 'Ana' } },
          { id: 'c2', label: 'Lista vacía', visible: true, inputs: { employees: [] }, expected: {} },
          { id: 'c3', label: 'Todos activos', visible: false, inputs: { employees: [{ id: 'A', name: 'Li', active: true }, { id: 'B', name: 'Noa', active: true }] }, expected: { A: 'Li', B: 'Noa' } },
          { id: 'c4', label: 'Todos inactivos', visible: false, inputs: { employees: [{ id: 'A', name: 'Li', active: false }] }, expected: {} },
        ],
      },
      {
        id: 's3-l33-q4',
        conceptId: 's3-l33-dict-set-comp',
        role: 'debug',
        difficulty: 2,
        domain: 'sensores',
        title: 'Corregir normalización de claves y filtro en dict comprehension',
        prompt: 'La función `normalize_thresholds(raw_map)` debe usar una **dict comprehension** para devolver un diccionario con todas las claves limpias en mayúsculas, descartando entradas cuyo valor sea `None` (pero conservando `0` y negativos). Corrige el código.',
        outputVar: 'return',
        entryPoint: 'normalize_thresholds',
        checkImmutability: true,
        astRules: { requireDictComp: true },
        starterCode: `def normalize_thresholds(raw_map):
    return {k.strip().lower(): v for k, v in raw_map.items() if v}`,
        solutionCode: `def normalize_thresholds(raw_map):
    return {k.strip().upper(): v for k, v in raw_map.items() if v is not None}`,
        hints: [
          'Las claves deben quedar en mayúsculas (`.upper()`), no en minúsculas.',
          'El filtro `if v` descarta `0` y `0.0`! Cámbialo por `if v is not None`.',
          'Mantén intacto el diccionario original.',
        ],
        cases: [
          { id: 'c1', label: 'Conserva 0 y negativos', visible: true, inputs: { raw_map: { ' temp ': 0, hum: null, pressure: -5 } }, expected: { TEMP: 0, PRESSURE: -5 }, isZeroTrapCase: true },
          { id: 'c2', label: 'Todos None', visible: true, inputs: { raw_map: { a: null } }, expected: {} },
          { id: 'c3', label: 'Vacío', visible: false, inputs: { raw_map: {} }, expected: {} },
          { id: 'c4', label: 'Claves mixtas', visible: false, inputs: { raw_map: { Cpu: 85, ram: 70 } }, expected: { CPU: 85, RAM: 70 } },
        ],
      },
      {
        id: 's3-l33-q5',
        conceptId: 's3-l33-dict-set-comp',
        role: 'core',
        difficulty: 2,
        domain: 'logistica',
        title: 'Diccionario desde listas paralelas filtradas',
        prompt: 'Define `build_weight_map(skus, weights)` usando una **dict comprehension** con `zip()` que empareje cada SKU (en mayúsculas) con su peso, omitiendo pares donde el peso sea `None` o `<= 0`.',
        outputVar: 'return',
        entryPoint: 'build_weight_map',
        astRules: { requireDictComp: true, requireZip: true },
        starterCode: `def build_weight_map(skus, weights):
    pass`,
        solutionCode: `def build_weight_map(skus, weights):
    return {sku.upper(): w for sku, w in zip(skus, weights) if w is not None and w > 0}`,
        hints: [
          'Combina `zip(skus, weights)` dentro de `{sku.upper(): w for sku, w in zip(skus, weights) if ...}`.',
          'Valida `w is not None and w > 0`.',
          'Recuerda que `zip()` maneja automáticamente longitudes distintas o listas vacías.',
        ],
        cases: [
          { id: 'c1', label: 'Filtra cero y None', visible: true, inputs: { skus: ['a1', 'b2', 'c3'], weights: [2.5, 0, null] }, expected: { A1: 2.5 } },
          { id: 'c2', label: 'Todos válidos', visible: true, inputs: { skus: ['x', 'y'], weights: [1, 4] }, expected: { X: 1, Y: 4 } },
          { id: 'c3', label: 'Vacías', visible: false, inputs: { skus: [], weights: [] }, expected: {} },
          { id: 'c4', label: 'Peso negativo descartado', visible: false, inputs: { skus: ['p1', 'p2'], weights: [-3, 1.5] }, expected: { P2: 1.5 } },
        ],
      },
      {
        id: 's3-l33-q6',
        conceptId: 's3-l33-dict-set-comp',
        role: 'review',
        difficulty: 3,
        domain: 'logs_api',
        title: 'Conjunto de usuarios con alertas críticas',
        prompt: 'Define `critical_users(events)` usando una **set comprehension** que reciba una lista de eventos `{"user": str | None, "level": str}` y devuelva un **`set`** con los nombres de usuario (en minúsculas) que tuvieron al menos un evento con `"level"` igual a `"CRITICAL"` (sin importar mayúsculas). Ignora eventos donde `"user"` sea `None` o vacío tras limpiar.',
        outputVar: 'return',
        entryPoint: 'critical_users',
        returnType: 'set',
        astRules: { requireSetComp: true },
        starterCode: `def critical_users(events):
    pass`,
        solutionCode: `def critical_users(events):
    return {
        ev["user"].strip().lower()
        for ev in events
        if ev.get("level", "").strip().upper() == "CRITICAL"
        and ev.get("user") is not None
        and ev["user"].strip() != ""
    }`,
        hints: [
          'Filtra primero por nivel (`ev.get("level", "").strip().upper() == "CRITICAL"`).',
          'Valida `ev.get("user") is not None and ev["user"].strip() != ""` antes de normalizar.',
          'Devuelve una set comprehension `{...}`.',
        ],
        cases: [
          {
            id: 'c1',
            label: 'Filtra nivel y deduplica',
            visible: true,
            inputs: {
              events: [
                { user: ' Ana ', level: 'critical' },
                { user: 'bob', level: 'INFO' },
                { user: 'ANA', level: 'CRITICAL' },
                { user: null, level: 'CRITICAL' },
              ],
            },
            expected: ['ana'],
          },
          { id: 'c2', label: 'Ningún crítico', visible: true, inputs: { events: [{ user: 'cid', level: 'WARN' }] }, expected: [] },
          { id: 'c3', label: 'Usuario vacío ignorado', visible: false, inputs: { events: [{ user: '   ', level: 'CRITICAL' }, { user: 'Leo', level: 'CRITICAL' }] }, expected: ['leo'] },
          { id: 'c4', label: 'Sin eventos', visible: false, inputs: { events: [] }, expected: [] },
        ],
      },
    ],
  },

  // =========================================================================
  // L34: Comprehensions Anidadas y Aplanamiento
  // =========================================================================
  {
    conceptId: 's3-l34-comp-anidadas',
    introMarkdown: [
      'Cuando necesitas aplanar una matriz (`[[1, 2], [3, 4]]` -> `[1, 2, 3, 4]`) o extraer todos los ítems de una lista de pedidos, una **comprehension con dos `for`** lo hace en una expresión limpia.',
      'La regla de oro para no equivocarte nunca con el orden: **los `for` dentro de una comprehension se escriben exactamente en el mismo orden de izquierda a derecha que escribirías los bucles anidados normales**:\n```python\n# for row in matrix:\n#     for val in row:\nflat = [val for row in matrix for val in row]\n```',
      'También puedes crear matrices nuevas sin aliasing usando una comprehension exterior con una lista interior (`[[0 for _ in range(cols)] for _ in range(rows)]`), evitando para siempre la trampa `[[0]*cols]*rows`.',
    ],
    mentalModelBox: {
      title: 'Modelo mental: lee los `for` de izquierda a derecha',
      points: [
        '**Aplanar**: `[item for group in groups for item in group]` — primero el contenedor externo, luego el elemento interno.',
        '**Filtrar en cada nivel**: puedes poner `if` tras el primer `for`, tras el segundo `for`, o en ambos.',
        '**Construir matriz sin aliasing**: `[[fn(r, c) for c in range(cols)] for r in range(rows)]` crea cada fila nueva.',
      ],
    },
    workedExample: {
      title: 'Aplanar lotes y generar pares combinados',
      caption: 'Nota que `for batch in batches` siempre precede a `for item in batch`.',
      code: `batches = [["A1", "A2"], [], ["B1"]]
flat_ids = [code for batch in batches for code in batch]

matrix = [[r * 10 + c for c in range(3)] for r in range(2)]`,
      inputs: {},
    },
    quickRecap: 'En una comprehension con múltiples `for`, el bucle externo SIEMPRE va primero (izquierda) y el interno después (derecha), exactamente igual que al anidar `for` tradicionales.',
    predictions: [
      {
        id: 's3-l34-p1',
        prompt: '¿Qué produce `[x for row in [[1, 2], [3]] for x in row]`?',
        code: `res = [x for row in [[1, 2], [3]] for x in row]`,
        options: ['[[1, 2], [3]]', '[1, 2, 3]', '[3, 2, 1]', 'NameError'],
        correctIndex: 1,
        explanation: 'El `for` externo recorre cada `row` y el interno cada `x` dentro de `row`, aplanando en orden a `[1, 2, 3]`.',
      },
      {
        id: 's3-l34-p2',
        prompt: '¿Qué ocurre con `[x for x in row for row in matrix]` cuando `row` no existe afuera?',
        code: `matrix = [[1, 2], [3, 4]]
res = [x for x in row for row in matrix]`,
        options: ['[1, 2, 3, 4]', '[[1, 3], [2, 4]]', 'NameError: row is not defined', '[]'],
        correctIndex: 2,
        explanation: 'Python evalúa primero el `for` de la izquierda (`for x in row`), pero `row` todavía no se ha definido -> `NameError`.',
      },
    ],
    problems: [
      {
        id: 's3-l34-q1',
        conceptId: 's3-l34-comp-anidadas',
        role: 'core',
        difficulty: 1,
        domain: 'logistica',
        title: 'Aplanar lotes de paquetes positivos',
        prompt: 'Define `flatten_positive(batches)` usando una **list comprehension** anidada que aplane una lista de sublistas numéricas conservando solo los números estrictamente mayores que `0` en su orden de aparición.',
        outputVar: 'return',
        entryPoint: 'flatten_positive',
        checkImmutability: true,
        astRules: { requireListComp: true },
        starterCode: `def flatten_positive(batches):
    pass`,
        solutionCode: `def flatten_positive(batches):
    return [val for batch in batches for val in batch if val > 0]`,
        hints: [
          'Orden de los bucles: `for batch in batches for val in batch`.',
          'Agrega el filtro `if val > 0` al final.',
          'Las sublistas vacías simplemente no aportan elementos.',
        ],
        cases: [
          { id: 'c1', label: 'Mezcla positivos, ceros y negativos', visible: true, inputs: { batches: [[1, -2, 3], [], [0, 4]] }, expected: [1, 3, 4] },
          { id: 'c2', label: 'Sin lotes', visible: true, inputs: { batches: [] }, expected: [] },
          { id: 'c3', label: 'Todos negativos o cero', visible: false, inputs: { batches: [[0, -1], [-5]] }, expected: [] },
          { id: 'c4', label: 'Un solo lote', visible: false, inputs: { batches: [[7, 8]] }, expected: [7, 8] },
        ],
      },
      {
        id: 's3-l34-q2',
        conceptId: 's3-l34-comp-anidadas',
        role: 'core',
        difficulty: 1,
        domain: 'logs_api',
        title: 'Extraer todas las etiquetas de documentos publicados',
        prompt: 'Define `published_tags(docs)` usando una **list comprehension** que reciba diccionarios `{"published": bool, "tags": [str, ...]}` y devuelva en una lista plana todas las etiquetas (en minúsculas) pertenecientes a los documentos con `"published": True`.',
        outputVar: 'return',
        entryPoint: 'published_tags',
        checkImmutability: true,
        astRules: { requireListComp: true },
        starterCode: `def published_tags(docs):
    pass`,
        solutionCode: `def published_tags(docs):
    return [tag.lower() for doc in docs if doc.get("published") for tag in doc.get("tags") or []]`,
        hints: [
          'Filtra los documentos publicados justo después del primer `for`: `for doc in docs if doc.get("published")`.',
          'Luego recorre `for tag in doc.get("tags") or []` y aplica `tag.lower()`.',
          'Devuelve la lista plana resultante.',
        ],
        cases: [
          {
            id: 'c1',
            label: 'Filtra borrador',
            visible: true,
            inputs: {
              docs: [
                { published: true, tags: ['Py', 'API'] },
                { published: false, tags: ['Secret'] },
                { published: true, tags: ['SQL'] },
              ],
            },
            expected: ['py', 'api', 'sql'],
          },
          { id: 'c2', label: 'Tags en None', visible: true, inputs: { docs: [{ published: true, tags: null }] }, expected: [] },
          { id: 'c3', label: 'Sin documentos', visible: false, inputs: { docs: [] }, expected: [] },
          { id: 'c4', label: 'Ninguno publicado', visible: false, inputs: { docs: [{ published: false, tags: ['a'] }] }, expected: [] },
        ],
      },
      {
        id: 's3-l34-q3',
        conceptId: 's3-l34-comp-anidadas',
        role: 'core',
        difficulty: 2,
        domain: 'sensores',
        title: 'Crear matriz identidad sin filas aliased',
        prompt: 'Define `identity_matrix(size)` usando comprehensions anidadas que devuelva una matriz identidad de `size × size` (con `1` en la diagonal principal donde `row == col` y `0` en el resto). Si `size <= 0`, devuelve `[]`.',
        outputVar: 'return',
        entryPoint: 'identity_matrix',
        astRules: { requireListComp: true },
        starterCode: `def identity_matrix(size):
    pass`,
        solutionCode: `def identity_matrix(size):
    if size <= 0:
        return []
    return [[1 if r == c else 0 for c in range(size)] for r in range(size)]`,
        hints: [
          'La comprehension externa genera cada fila `for r in range(size)`.',
          'La comprehension interna genera los elementos de esa fila `[1 if r == c else 0 for c in range(size)]`.',
          'Si `size <= 0`, devuelve `[]`.',
        ],
        cases: [
          { id: 'c1', label: 'Identidad 3x3', visible: true, inputs: { size: 3 }, expected: [[1, 0, 0], [0, 1, 0], [0, 0, 1]] },
          { id: 'c2', label: 'Identidad 1x1', visible: true, inputs: { size: 1 }, expected: [[1]] },
          { id: 'c3', label: 'Tamaño 0', visible: false, inputs: { size: 0 }, expected: [] },
          { id: 'c4', label: 'Identidad 2x2', visible: false, inputs: { size: 2 }, expected: [[1, 0], [0, 1]] },
        ],
      },
      {
        id: 's3-l34-q4',
        conceptId: 's3-l34-comp-anidadas',
        role: 'debug',
        difficulty: 2,
        domain: 'logistica',
        title: 'Corregir orden de bucles al generar combinaciones ruta-vehículo',
        prompt: 'La función `pair_routes(zones, trucks)` debe usar una **list comprehension** para generar todas las cadenas `"{zone}-{truck}"` recorriendo cada zona en orden y para cada zona todos los camiones en orden (omitiendo zonas vacías). Corrige los errores.',
        outputVar: 'return',
        entryPoint: 'pair_routes',
        astRules: { requireListComp: true },
        starterCode: `def pair_routes(zones, trucks):
    return [f"{z}-{t}" for t in trucks for z in zones if z]`,
        solutionCode: `def pair_routes(zones, trucks):
    return [f"{z}-{t}" for z in zones if z for t in trucks]`,
        hints: [
          'El orden actual agrupa por camión en lugar de por zona (`N-T1, S-T1` en vez de `N-T1, N-T2`).',
          'Pon `for z in zones if z` primero y `for t in trucks` después.',
          'Verifica el orden en el ejemplo visible.',
        ],
        cases: [
          { id: 'c1', label: '2 zonas x 2 camiones', visible: true, inputs: { zones: ['N', 'S'], trucks: ['T1', 'T2'] }, expected: ['N-T1', 'N-T2', 'S-T1', 'S-T2'] },
          { id: 'c2', label: 'Omite zona vacía', visible: true, inputs: { zones: ['', 'E'], trucks: ['T1'] }, expected: ['E-T1'] },
          { id: 'c3', label: 'Sin camiones', visible: false, inputs: { zones: ['N'], trucks: [] }, expected: [] },
          { id: 'c4', label: 'Sin zonas', visible: false, inputs: { zones: [], trucks: ['T1'] }, expected: [] },
        ],
      },
      {
        id: 's3-l34-q5',
        conceptId: 's3-l34-comp-anidadas',
        role: 'core',
        difficulty: 2,
        domain: 'nomina',
        title: 'Escalar cada fila de matriz de horas sin mutar',
        prompt: 'Define `scale_matrix(matrix, factor)` usando comprehensions anidadas que devuelva una nueva matriz multiplicando cada número por `factor` (redondeado a 2 decimales), sin modificar `matrix`.',
        outputVar: 'return',
        entryPoint: 'scale_matrix',
        checkImmutability: true,
        astRules: { requireListComp: true },
        starterCode: `def scale_matrix(matrix, factor):
    pass`,
        solutionCode: `def scale_matrix(matrix, factor):
    return [[round(val * factor, 2) for val in row] for row in matrix]`,
        hints: [
          'Envuelve la comprehension interna `[round(val * factor, 2) for val in row]` dentro de `[... for row in matrix]`.',
          'Así conservas la estructura bidimensional sin mutar ninguna sublista original.',
          'Si `matrix` está vacía, devuelve `[]`.',
        ],
        cases: [
          { id: 'c1', label: 'Matriz 2x2 x 1.5', visible: true, inputs: { matrix: [[2, 4], [1, 3]], factor: 1.5 }, expected: [[3.0, 6.0], [1.5, 4.5]] },
          { id: 'c2', label: 'Matriz vacía', visible: true, inputs: { matrix: [], factor: 2 }, expected: [] },
          { id: 'c3', label: 'Factor cero', visible: false, inputs: { matrix: [[5, 8]], factor: 0 }, expected: [[0, 0]] },
          { id: 'c4', label: 'Incluye fila vacía', visible: false, inputs: { matrix: [[], [2]], factor: 3 }, expected: [[], [6]] },
        ],
      },
      {
        id: 's3-l34-q6',
        conceptId: 's3-l34-comp-anidadas',
        role: 'review',
        difficulty: 3,
        domain: 'sensores',
        title: 'Coordenadas de celdas que superan umbral',
        prompt: 'Define `hotspot_coords(grid, threshold)` usando una **list comprehension** con `enumerate()` que devuelva una lista de pares `[row_idx, col_idx]` para todas las celdas cuyo valor sea estrictamente mayor que `threshold`, recorridas fila por fila y de izquierda a derecha.',
        outputVar: 'return',
        entryPoint: 'hotspot_coords',
        astRules: { requireListComp: true, requireEnumerate: true },
        starterCode: `def hotspot_coords(grid, threshold):
    pass`,
        solutionCode: `def hotspot_coords(grid, threshold):
    return [
        [r, c]
        for r, row in enumerate(grid)
        for c, val in enumerate(row)
        if val > threshold
    ]`,
        hints: [
          'Anida `for r, row in enumerate(grid)` seguido de `for c, val in enumerate(row)`.',
          'Filtra con `if val > threshold` y produce `[r, c]`.',
          'El orden fila por fila de izquierda a derecha se cumple automáticamente.',
        ],
        cases: [
          { id: 'c1', label: 'Dos focos de calor', visible: true, inputs: { grid: [[10, 45], [30, 50]], threshold: 40 }, expected: [[0, 1], [1, 1]] },
          { id: 'c2', label: 'Ningún foco', visible: true, inputs: { grid: [[10, 20]], threshold: 20 }, expected: [] },
          { id: 'c3', label: 'Matriz vacía', visible: false, inputs: { grid: [], threshold: 0 }, expected: [] },
          { id: 'c4', label: 'Todos superan', visible: false, inputs: { grid: [[5, 6], [7, 8]], threshold: 0 }, expected: [[0, 0], [0, 1], [1, 0], [1, 1]] },
        ],
      },
    ],
  },

  // =========================================================================
  // L35: Ordenamiento: sorted() vs .sort() y key=
  // =========================================================================
  {
    conceptId: 's3-l35-ordenamiento-key',
    introMarkdown: [
      'En Python, `sorted(iterable, key=..., reverse=False)` siempre devuelve una **nueva lista ordenada** (funciona sobre listas, tuplas, sets o strings) y jamás modifica la entrada. En cambio `xs.sort()` solo existe en listas, muta en sitio y devuelve `None`.',
      'El parámetro **`key=`** recibe una **función sin llamarla** (por ejemplo `key=len`, `key=str.lower`, `key=abs`, o una función propia `key=get_score`). Python calcula `key(item)` una sola vez por elemento y ordena según esas claves manteniendo intactos los elementos originales.',
      'Además, el algoritmo de Python (**Timsort**) es **estable**: si dos elementos tienen exactamente la misma clave, **conservan su orden relativo original**.',
    ],
    mentalModelBox: {
      title: 'Modelo mental: clave de proyección + estabilidad Timsort',
      points: [
        'Pasa la función por referencia: `sorted(words, key=len)` (NUNCA `key=len()`).',
        '`key=str.lower` ordena strings alfabéticamente sin importar mayúsculas, pero devuelve los strings originales intactos.',
        'La estabilidad de Timsort garantiza que los empates mantienen el orden en que venían.',
      ],
    },
    workedExample: {
      title: 'Ordenamiento insensible a mayúsculas y por longitud',
      caption: 'Timsort conserva el orden original entre elementos empatados (como `"cat"` antes que `"dog"`).',
      code: `words = ["banana", "Apple", "cat", "dog"]
by_alpha = sorted(words, key=str.lower)
by_len = sorted(words, key=len)`,
      inputs: {},
    },
    quickRecap: 'Usa `sorted(xs, key=fn)` pasando la función sin paréntesis para obtener una lista ordenada nueva sin mutar la entrada; en empates, Timsort preserva siempre el orden original.',
    predictions: [
      {
        id: 's3-l35-p1',
        prompt: '¿Qué devuelve `sorted(["b", "A", "c"])` frente a `sorted(["b", "A", "c"], key=str.lower)`?',
        code: `x = sorted(["b", "A", "c"])
y = sorted(["b", "A", "c"], key=str.lower)`,
        options: [
          'Ambos devuelven ["A", "b", "c"]',
          'x = ["A", "b", "c"], y = ["a", "b", "c"]',
          'x = ["A", "b", "c"], y = ["A", "b", "c"]',
          'x = ["b", "c", "A"], y = ["A", "b", "c"]',
        ],
        correctIndex: 2,
        explanation: 'En ASCII `"A"` (65) va antes que `"b"` (98), y `key=str.lower` NO transforma los elementos devueltos: ambos producen `["A", "b", "c"]`! (Con `["b", "Z", "a"]`, sin `key`, `"Z"` iría primero, mientras con `key=str.lower` iría último).',
      },
      {
        id: 's3-l35-p2',
        prompt: '¿Qué devuelve `sorted(["cat", "ox", "dog", "hi"], key=len)`?',
        code: `out = sorted(["cat", "ox", "dog", "hi"], key=len)`,
        options: [
          '["hi", "ox", "cat", "dog"]',
          '["ox", "hi", "cat", "dog"]',
          '[2, 2, 3, 3]',
          'TypeError',
        ],
        correctIndex: 1,
        explanation: 'Timsort es estable: `"ox"` venía antes que `"hi"` (ambos largo 2) y `"cat"` antes que `"dog"` (ambos largo 3).',
      },
    ],
    problems: [
      {
        id: 's3-l35-q1',
        conceptId: 's3-l35-ordenamiento-key',
        role: 'core',
        difficulty: 1,
        domain: 'logs_api',
        title: 'Ordenar nombres ignorando mayúsculas sin alterarlos',
        prompt: 'Define `sort_case_insensitive(names)` que devuelva una **nueva lista** ordenada alfabéticamente sin distinguir mayúsculas de minúsculas, conservando la capitalización original de cada string y sin mutar `names`.',
        outputVar: 'return',
        entryPoint: 'sort_case_insensitive',
        checkImmutability: true,
        starterCode: `def sort_case_insensitive(names):
    pass`,
        solutionCode: `def sort_case_insensitive(names):
    return sorted(names, key=str.lower)`,
        hints: [
          'Usa `sorted(names, key=str.lower)`.',
          'No conviertas los elementos con `.lower()`: el parámetro `key=` solo calcula el criterio de ordenamiento.',
          'No uses `names.sort()` porque mutaría la entrada.',
        ],
        cases: [
          { id: 'c1', label: 'Mayúscula al final del alfabeto', visible: true, inputs: { names: ['beta', 'Zeta', 'alpha'] }, expected: ['alpha', 'beta', 'Zeta'] },
          { id: 'c2', label: 'Empate por capitalización conserva orden', visible: true, inputs: { names: ['api', 'API', 'Auth'] }, expected: ['api', 'API', 'Auth'] },
          { id: 'c3', label: 'Lista vacía', visible: false, inputs: { names: [] }, expected: [] },
          { id: 'c4', label: 'Un elemento', visible: false, inputs: { names: ['Core'] }, expected: ['Core'] },
        ],
        antiSolutions: [
          {
            name: 'mutates_with_sort_return_none',
            code: `def sort_case_insensitive(names):
    return names.sort(key=str.lower)`,
            expectedDiagnostic: 'LIST_METHOD_RETURNS_NONE',
          },
        ],
      },
      {
        id: 's3-l35-q2',
        conceptId: 's3-l35-ordenamiento-key',
        role: 'core',
        difficulty: 1,
        domain: 'sensores',
        title: 'Ordenar desviaciones por magnitud absoluta',
        prompt: 'Define `sort_by_magnitude(deltas, largest_first=False)` que devuelva una nueva lista ordenada por valor absoluto `abs()` (de menor a mayor magnitud por defecto, o de mayor a menor si `largest_first=True`), sin mutar `deltas`.',
        outputVar: 'return',
        entryPoint: 'sort_by_magnitude',
        checkImmutability: true,
        starterCode: `def sort_by_magnitude(deltas, largest_first=False):
    pass`,
        solutionCode: `def sort_by_magnitude(deltas, largest_first=False):
    return sorted(deltas, key=abs, reverse=largest_first)`,
        hints: [
          'Pasa la función integrada `abs` directamente como `key=abs`.',
          'Pasa `reverse=largest_first` a `sorted(...)`.',
          'En empates como `-5` y `5`, Timsort mantiene su orden original.',
        ],
        cases: [
          { id: 'c1', label: 'Menor a mayor magnitud', visible: true, inputs: { deltas: [-10, 2, -5, 0], largest_first: false }, callArgs: [[-10, 2, -5, 0]], expected: [0, 2, -5, -10] },
          { id: 'c2', label: 'Mayor a menor magnitud', visible: true, inputs: { deltas: [-10, 2, -5], largest_first: true }, callArgs: [[-10, 2, -5], true], expected: [-10, -5, 2] },
          { id: 'c3', label: 'Empate conserva orden original', visible: false, inputs: { deltas: [-3, 3, -1], largest_first: false }, expected: [-1, -3, 3] },
          { id: 'c4', label: 'Lista vacía', visible: false, inputs: { deltas: [], largest_first: true }, expected: [] },
        ],
      },
      {
        id: 's3-l35-q3',
        conceptId: 's3-l35-ordenamiento-key',
        role: 'core',
        difficulty: 2,
        domain: 'logistica',
        title: 'Ordenar códigos por parte numérica',
        prompt: 'Define `sort_parcel_codes(codes)` que reciba códigos con formato `"PREFIX-NUM"` (por ejemplo `"BOX-10"`, `"BOX-2"`, `"BOX-100"`) y los ordene numéricamente por `NUM` de menor a mayor (no alfabéticamente, donde `"10"` iría antes que `"2"`). No modifiques `codes`.',
        outputVar: 'return',
        entryPoint: 'sort_parcel_codes',
        checkImmutability: true,
        starterCode: `def sort_parcel_codes(codes):
    pass`,
        solutionCode: `def sort_parcel_codes(codes):
    def code_number(code):
        return int(code.split("-")[1])

    return sorted(codes, key=code_number)`,
        hints: [
          'Define una función auxiliar `code_number(code)` que devuelva `int(code.split("-")[1])`.',
          'Pásala como `key=code_number` a `sorted(codes, key=code_number)`.',
          'Al convertir a `int`, `2` se ordena antes que `10` y `100`.',
        ],
        cases: [
          { id: 'c1', label: 'Orden numérico real', visible: true, inputs: { codes: ['BOX-10', 'BOX-2', 'BOX-100', 'BOX-1'] }, expected: ['BOX-1', 'BOX-2', 'BOX-10', 'BOX-100'] },
          { id: 'c2', label: 'Prefijos distintos empatados', visible: true, inputs: { codes: ['A-5', 'B-5', 'C-1'] }, expected: ['C-1', 'A-5', 'B-5'] },
          { id: 'c3', label: 'Lista vacía', visible: false, inputs: { codes: [] }, expected: [] },
          { id: 'c4', label: 'Un elemento', visible: false, inputs: { codes: ['PKG-42'] }, expected: ['PKG-42'] },
        ],
      },
      {
        id: 's3-l35-q4',
        conceptId: 's3-l35-ordenamiento-key',
        role: 'debug',
        difficulty: 2,
        domain: 'nomina',
        title: 'Corregir ordenamiento de empleados por salario',
        prompt: 'La función `rank_by_salary(employees)` recibe diccionarios `{"name": str, "salary": float}` y debe devolver una nueva lista ordenada de **mayor a menor salario** sin modificar `employees`. Corrige el código.',
        outputVar: 'return',
        entryPoint: 'rank_by_salary',
        checkImmutability: true,
        starterCode: `def get_salary(emp):
    return emp["salary"]

def rank_by_salary(employees):
    return employees.sort(key=get_salary())`,
        solutionCode: `def get_salary(emp):
    return emp["salary"]

def rank_by_salary(employees):
    return sorted(employees, key=get_salary, reverse=True)`,
        hints: [
          'Hay tres errores: `employees.sort(...)` muta y retorna `None`; `key=get_salary()` invoca la función sin argumento en vez de pasar la referencia `get_salary`; y falta `reverse=True`.',
          'Usa `sorted(employees, key=get_salary, reverse=True)`.',
          'No modifiques `employees`.',
        ],
        cases: [
          {
            id: 'c1',
            label: 'Mayor a menor salario',
            visible: true,
            inputs: { employees: [{ name: 'Ana', salary: 2500 }, { name: 'Bob', salary: 4000 }, { name: 'Cid', salary: 3200 }] },
            expected: [{ name: 'Bob', salary: 4000 }, { name: 'Cid', salary: 3200 }, { name: 'Ana', salary: 2500 }],
          },
          { id: 'c2', label: 'Empate conserva orden', visible: true, inputs: { employees: [{ name: 'A', salary: 2000 }, { name: 'B', salary: 2000 }] }, expected: [{ name: 'A', salary: 2000 }, { name: 'B', salary: 2000 }] },
          { id: 'c3', label: 'Vacía', visible: false, inputs: { employees: [] }, expected: [] },
          { id: 'c4', label: 'Un empleado', visible: false, inputs: { employees: [{ name: 'Leo', salary: 1500 }] }, expected: [{ name: 'Leo', salary: 1500 }] },
        ],
      },
      {
        id: 's3-l35-q5',
        conceptId: 's3-l35-ordenamiento-key',
        role: 'core',
        difficulty: 2,
        domain: 'logs_api',
        title: 'Ordenar claves de diccionario por su frecuencia',
        prompt: 'Define `top_keys_by_count(counts)` que reciba un diccionario `{key: count}` y devuelva una lista con las claves ordenadas de mayor a menor según su valor `count` (en empate conserva el orden original del diccionario).',
        outputVar: 'return',
        entryPoint: 'top_keys_by_count',
        checkImmutability: true,
        starterCode: `def top_keys_by_count(counts):
    pass`,
        solutionCode: `def top_keys_by_count(counts):
    def count_of(k):
        return counts[k]

    return sorted(counts.keys(), key=count_of, reverse=True)`,
        hints: [
          'Puedes pasar `counts.keys()` (o `counts`) a `sorted(..., key=counts.get, reverse=True)` o definir una función auxiliar `count_of(k)`.',
          'Gracias a la estabilidad de Timsort, dos claves con igual conteo mantienen su orden de inserción.',
          'Devuelve la lista de claves.',
        ],
        cases: [
          { id: 'c1', label: 'Frecuencias descendentes', visible: true, inputs: { counts: { INFO: 12, ERR: 50, WARN: 30 } }, expected: ['ERR', 'WARN', 'INFO'] },
          { id: 'c2', label: 'Empate conserva inserción', visible: true, inputs: { counts: { A: 5, B: 10, C: 5 } }, expected: ['B', 'A', 'C'] },
          { id: 'c3', label: 'Diccionario vacío', visible: false, inputs: { counts: {} }, expected: [] },
          { id: 'c4', label: 'Un solo elemento', visible: false, inputs: { counts: { OK: 1 } }, expected: ['OK'] },
        ],
      },
      {
        id: 's3-l35-q6',
        conceptId: 's3-l35-ordenamiento-key',
        role: 'review',
        difficulty: 3,
        domain: 'logistica',
        title: 'Ordenar rutas por longitud de nombre y luego filtrar vacías',
        prompt: 'Define `sort_by_length_desc(labels)` que limpie espacios en cada string, descarte los vacíos y devuelva la nueva lista ordenada de mayor a menor longitud (conservando el orden relativo en empates). No modifiques `labels`.',
        outputVar: 'return',
        entryPoint: 'sort_by_length_desc',
        checkImmutability: true,
        starterCode: `def sort_by_length_desc(labels):
    pass`,
        solutionCode: `def sort_by_length_desc(labels):
    cleaned = [s.strip() for s in labels if s.strip()]
    return sorted(cleaned, key=len, reverse=True)`,
        hints: [
          'Limpia primero con una list comprehension `[s.strip() for s in labels if s.strip()]`.',
          'Ordena con `sorted(cleaned, key=len, reverse=True)`.',
          'Los empates de longitud mantienen su orden relativo original.',
        ],
        cases: [
          { id: 'c1', label: 'Más largos primero con empates', visible: true, inputs: { labels: [' cat ', '  ', 'elephant', 'dog', 'bear'] }, expected: ['elephant', 'bear', 'cat', 'dog'] },
          { id: 'c2', label: 'Todos vacíos', visible: true, inputs: { labels: ['', '   '] }, expected: [] },
          { id: 'c3', label: 'Lista vacía', visible: false, inputs: { labels: [] }, expected: [] },
          { id: 'c4', label: 'Mismo largo', visible: false, inputs: { labels: ['one', 'two', 'six'] }, expected: ['one', 'two', 'six'] },
        ],
      },
    ],
  },
];
