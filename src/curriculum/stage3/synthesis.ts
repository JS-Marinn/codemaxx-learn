import type { ProblemSpec } from '../../types/domain';

export const STAGE3_SYNTHESIS_PROBLEMS: ProblemSpec[] = [
  {
    id: 's3-syn-1',
    conceptId: 'stage3-synthesis',
    relatedConcepts: ['s3-l31-datos-anidados', 's3-l32-list-comp', 's3-l36-lambda-multicriterio'],
    role: 'synthesis',
    difficulty: 2,
    domain: 'logistica',
    title: 'Ranking de almacenes por unidades disponibles',
    prompt: 'Define `rank_warehouses(warehouses)` donde cada almacén es `{"code": str, "active": bool, "items": [{"qty": int}] | None}`. Filtra solo los almacenes con `"active": True`, calcula el total de `"qty"` de sus ítems (tratando `"items": None` como vacío) y devuelve una lista de pares `[code, total_qty]` ordenada por `total_qty` descendente y desempatada por `code` ascendente. No modifiques `warehouses`.',
    outputVar: 'return',
    entryPoint: 'rank_warehouses',
    checkImmutability: true,
    starterCode: `def rank_warehouses(warehouses):
    pass`,
    solutionCode: `def rank_warehouses(warehouses):
    totals = [
        [wh["code"], sum(it["qty"] for it in (wh.get("items") or []))]
        for wh in warehouses
        if wh.get("active")
    ]
    return sorted(totals, key=lambda pair: (-pair[1], pair[0]))`,
    hints: [
      'Calcula el par `(wh["code"], sum(it["qty"] for it in (wh.get("items") or [])))` solo para almacenes activos.',
      'Ordena con `key=lambda pair: (-pair[1], pair[0])`.',
      'Comprueba que un almacén activo con `items: None` produce `(code, 0)`.',
    ],
    cases: [
      {
        id: 'c1',
        label: 'Activos, inactivo y empate',
        visible: true,
        inputs: {
          warehouses: [
            { code: 'W2', active: true, items: [{ qty: 10 }, { qty: 5 }] },
            { code: 'W9', active: false, items: [{ qty: 999 }] },
            { code: 'W1', active: true, items: [{ qty: 15 }] },
            { code: 'W3', active: true, items: null },
          ],
        },
        expected: [['W1', 15], ['W2', 15], ['W3', 0]],
      },
      { id: 'c2', label: 'Sin almacenes', visible: true, inputs: { warehouses: [] }, expected: [] },
      { id: 'c3', label: 'Todos inactivos', visible: false, inputs: { warehouses: [{ code: 'A', active: false, items: [{ qty: 5 }] }] }, expected: [] },
      { id: 'c4', label: 'Un almacén sin clave items', visible: false, inputs: { warehouses: [{ code: 'HQ', active: true }] }, expected: [['HQ', 0]] },
    ],
  },
  {
    id: 's3-syn-2',
    conceptId: 'stage3-synthesis',
    relatedConcepts: ['s3-l43-csv-json', 's3-l40-excepciones-basico', 's3-l33-dict-set-comp', 's3-l42-archivos-with'],
    role: 'synthesis',
    difficulty: 3,
    domain: 'logs_api',
    title: 'Pipeline de ingesta CSV -> resumen por servicio',
    prompt: 'Define `service_error_rates(raw_csv)` usando `with io.StringIO(raw_csv) as f:` y `csv.DictReader(f)` sobre columnas `service,status`. Ignora filas donde `status` no sea un entero válido. Para cada servicio (en minúsculas y limpio), calcula la tasa de error (`500 <= status <= 599`) como `round(errors / total, 2)` y devuelve `{service: rate}` solo para los servicios que tuvieron al menos una petición válida.',
    outputVar: 'return',
    entryPoint: 'service_error_rates',
    astRules: { requireWith: true, requireTry: true, forbidBareExcept: true },
    starterCode: `import csv
import io

def service_error_rates(raw_csv):
    pass`,
    solutionCode: `import csv
import io

def service_error_rates(raw_csv):
    totals = {}
    errors = {}
    with io.StringIO(raw_csv) as f:
        for row in csv.DictReader(f):
            try:
                code = int(row["status"])
            except (ValueError, TypeError):
                continue
            svc = row["service"].strip().lower()
            totals[svc] = totals.get(svc, 0) + 1
            if 500 <= code <= 599:
                errors[svc] = errors.get(svc, 0) + 1
    return {svc: round(errors.get(svc, 0) / cnt, 2) for svc, cnt in totals.items()}`,
    hints: [
      'Convierte `row["status"]` con `int(...)` dentro de `try / except (ValueError, TypeError): continue`.',
      'Lleva dos conteos por servicio (`totals` y `errors`) y al final arma `{svc: round(errors.get(svc, 0) / cnt, 2) for ...}`.',
      'Recuerda normalizar `service` con `.strip().lower()`.',
    ],
    cases: [
      { id: 'c1', label: 'Dos servicios y una fila corrupta', visible: true, inputs: { raw_csv: 'service,status\nAuth,200\nauth,502\nAPI,200\napi,bad\napi,404\n' }, expected: { auth: 0.5, api: 0.0 } },
      { id: 'c2', label: 'Solo cabecera', visible: true, inputs: { raw_csv: 'service,status\n' }, expected: {} },
      { id: 'c3', label: '100% errores 5xx', visible: false, inputs: { raw_csv: 'service,status\ndb,500\ndb,503\n' }, expected: { db: 1.0 } },
      { id: 'c4', label: 'Servicio con solo filas corruptas omitido', visible: false, inputs: { raw_csv: 'service,status\nbroken,abc\nok,201\n' }, expected: { ok: 0.0 } },
    ],
  },
  {
    id: 's3-syn-3',
    conceptId: 'stage3-synthesis',
    relatedConcepts: ['s3-l38-funciones-objetos', 's3-l39-args-kwargs-merge', 's3-l41-excepciones-raise-eafp'],
    role: 'synthesis',
    difficulty: 3,
    domain: 'nomina',
    title: 'Motor extensible de cálculo de bonos con despacho y validación',
    prompt: 'Define `compute_payout(base_salary, strategy, **opts)` usando una tabla de despacho de funciones para tres estrategias: `"flat"` (suma `opts.get("bonus", 0)`), `"pct"` (suma `base_salary * opts.get("rate", 0)`) y `"capped_pct"` (igual que `"pct"`, pero el bono no puede superar `opts.get("cap", 1000)`). Lanza `ValueError` si `base_salary < 0` o si `strategy` no existe. Devuelve el pago total redondeado a 2 decimales.',
    outputVar: 'return',
    entryPoint: 'compute_payout',
    astRules: { requireStarArgs: true },
    starterCode: `def compute_payout(base_salary, strategy, **opts):
    pass`,
    solutionCode: `def _flat(base, opts):
    return base + opts.get("bonus", 0)

def _pct(base, opts):
    return base + base * opts.get("rate", 0)

def _capped_pct(base, opts):
    bonus = base * opts.get("rate", 0)
    cap = opts.get("cap", 1000)
    return base + min(bonus, cap)

STRATEGIES = {
    "flat": _flat,
    "pct": _pct,
    "capped_pct": _capped_pct,
}

def compute_payout(base_salary, strategy, **opts):
    if base_salary < 0:
        raise ValueError("base_salary cannot be negative")
    fn = STRATEGIES.get(strategy)
    if fn is None:
        raise ValueError(f"Unknown strategy: {strategy}")
    return round(fn(base_salary, opts), 2)`,
    hints: [
      'Crea funciones para `"flat"`, `"pct"` y `"capped_pct"` y guárdalas en `STRATEGIES`.',
      'Valida `base_salary < 0` y `fn is None` lanzando `ValueError`.',
      'Llama `round(fn(base_salary, opts), 2)`.',
    ],
    cases: [
      { id: 'c1', label: 'Estrategia capped_pct con tope', visible: true, inputs: { base_salary: 5000.0, strategy: 'capped_pct', rate: 0.25, cap: 800.0 }, callArgs: [5000.0, 'capped_pct'], callKwargs: { rate: 0.25, cap: 800.0 }, expected: 5800.0, approx: true },
      { id: 'c2', label: 'Estrategia desconocida lanza ValueError', visible: true, inputs: { base_salary: 2000.0, strategy: 'magic' }, callArgs: [2000.0, 'magic'], expected: null, expectedRaises: 'ValueError' },
      { id: 'c3', label: 'Estrategia flat', visible: false, inputs: { base_salary: 2000.0, strategy: 'flat', bonus: 350.0 }, callArgs: [2000.0, 'flat'], callKwargs: { bonus: 350.0 }, expected: 2350.0, approx: true },
      { id: 'c4', label: 'Salario negativo lanza ValueError', visible: false, inputs: { base_salary: -100.0, strategy: 'flat', bonus: 50 }, callArgs: [-100.0, 'flat'], callKwargs: { bonus: 50 }, expected: null, expectedRaises: 'ValueError' },
    ],
  },
  {
    id: 's3-syn-4',
    conceptId: 'stage3-synthesis',
    relatedConcepts: ['s3-l34-comp-anidadas', 's3-l33-dict-set-comp', 's3-l37-agregaciones-predicados'],
    role: 'synthesis',
    difficulty: 3,
    domain: 'sensores',
    title: 'Auditoría multi-zona de alertas con conjuntos y predicados',
    prompt: 'Define `zone_audit(zones)` donde `zones` es una lista de `{"name": str, "alerts": [str, ...]}`. Devuelve un diccionario con:\n- `"unique_alerts"`: lista ordenada alfabéticamente de todas las alertas únicas (en mayúsculas) de todas las zonas,\n- `"all_clear"`: `True` solo si hay al menos una zona y ninguna zona tiene alertas (de lo contrario `False`),\n- `"busiest_zone"`: el `"name"` de la zona con más alertas (o `None` si `zones` está vacía o ninguna tiene alertas).',
    outputVar: 'return',
    entryPoint: 'zone_audit',
    checkImmutability: true,
    starterCode: `def zone_audit(zones):
    pass`,
    solutionCode: `def zone_audit(zones):
    unique = {a.strip().upper() for z in zones for a in (z.get("alerts") or []) if a.strip()}
    all_clear = bool(zones) and all(len(z.get("alerts") or []) == 0 for z in zones)
    non_empty = [z for z in zones if len(z.get("alerts") or []) > 0]
    busiest = max(non_empty, key=lambda z: len(z["alerts"]), default=None)
    return {
        "unique_alerts": sorted(unique),
        "all_clear": all_clear,
        "busiest_zone": None if busiest is None else busiest["name"],
    }`,
    hints: [
      'Aplana y deduplica todas las alertas con una set comprehension anidada `{a.strip().upper() for z in zones for a in ...}`.',
      'Para `"all_clear"`, recuerda `bool(zones) and all(...)` para que `zones=[]` devuelva `False`.',
      'Usa `max(non_empty, key=lambda z: len(z["alerts"]), default=None)` para encontrar `"busiest_zone"`.',
    ],
    cases: [
      {
        id: 'c1',
        label: 'Dos zonas con alertas',
        visible: true,
        inputs: { zones: [{ name: 'N', alerts: ['heat', 'low_bat'] }, { name: 'S', alerts: ['HEAT'] }] },
        expected: { unique_alerts: ['HEAT', 'LOW_BAT'], all_clear: false, busiest_zone: 'N' },
      },
      {
        id: 'c2',
        label: 'Todas despejadas',
        visible: true,
        inputs: { zones: [{ name: 'E', alerts: [] }, { name: 'W', alerts: [] }] },
        expected: { unique_alerts: [], all_clear: true, busiest_zone: null },
      },
      { id: 'c3', label: 'Sin zonas', visible: false, inputs: { zones: [] }, expected: { unique_alerts: [], all_clear: false, busiest_zone: null } },
      { id: 'c4', label: 'Una zona despejada y una con alerta', visible: false, inputs: { zones: [{ name: 'A', alerts: [] }, { name: 'B', alerts: ['smoke'] }] }, expected: { unique_alerts: ['SMOKE'], all_clear: false, busiest_zone: 'B' } },
    ],
  },
  {
    id: 's3-syn-5',
    conceptId: 'stage3-synthesis',
    relatedConcepts: ['s3-l43-csv-json', 's3-l31-datos-anidados', 's3-l35-ordenamiento-key', 's3-l40-excepciones-basico'],
    role: 'synthesis',
    difficulty: 3,
    domain: 'logs_api',
    title: 'Consolidar métricas desde payload JSON con esquemas incompletos',
    prompt: 'Define `top_slow_endpoints(raw_json, limit=3)` que parsee `raw_json` (un arreglo JSON de objetos de log, devolviendo `[]` si hay `json.JSONDecodeError` o no es una lista). Por cada objeto donde `"path"` sea string no vacío y `"latency_ms"` sea numérico positivo (`int`/`float`, no `bool`), calcula el promedio de latencia por `"path"` redondeado a 2 decimales y devuelve los `limit` pares `[path, avg_ms]` más lentos ordenados por `avg_ms` descendente y `path` ascendente.',
    outputVar: 'return',
    entryPoint: 'top_slow_endpoints',
    astRules: { requireTry: true, forbidBareExcept: true },
    starterCode: `import json

def top_slow_endpoints(raw_json, limit=3):
    pass`,
    solutionCode: `import json

def top_slow_endpoints(raw_json, limit=3):
    if limit <= 0:
        return []
    try:
        rows = json.loads(raw_json)
    except (json.JSONDecodeError, TypeError):
        return []
    if not isinstance(rows, list):
        return []
    sums = {}
    counts = {}
    for row in rows:
        if not isinstance(row, dict):
            continue
        p = row.get("path")
        ms = row.get("latency_ms")
        if not isinstance(p, str) or not p.strip():
            continue
        if isinstance(ms, bool) or not isinstance(ms, (int, float)) or ms <= 0:
            continue
        key = p.strip()
        sums[key] = sums.get(key, 0.0) + ms
        counts[key] = counts.get(key, 0) + 1
    avgs = [[p, round(sums[p] / counts[p], 2)] for p in sums]
    avgs.sort(key=lambda pair: (-pair[1], pair[0]))
    return avgs[:limit]`,
    hints: [
      'Parsea `raw_json` con `try / except (json.JSONDecodeError, TypeError): return []` y verifica `isinstance(rows, list)`.',
      'Agrupa suma y conteo solo para filas con `path` string válido y `latency_ms` numérico `> 0` (excluyendo `bool`).',
      'Ordena los pares `[path, avg]` por `(-pair[1], pair[0])` y toma `[:limit]`.',
    ],
    cases: [
      {
        id: 'c1',
        label: 'Promedia y ordena más lentos',
        visible: true,
        inputs: {
          raw_json: '[{"path":"/a","latency_ms":100},{"path":"/a","latency_ms":200},{"path":"/b","latency_ms":250},{"path":"/bad","latency_ms":null}]',
          limit: 2,
        },
        expected: [['/b', 250.0], ['/a', 150.0]],
      },
      { id: 'c2', label: 'JSON corrupto devuelve []', visible: true, inputs: { raw_json: '{oops', limit: 3 }, expected: [] },
      { id: 'c3', label: 'No es lista JSON', visible: false, inputs: { raw_json: '{"path":"/x"}', limit: 3 }, expected: [] },
      { id: 'c4', label: 'Empate por latencia desempatado por path', visible: false, inputs: { raw_json: '[{"path":"/z","latency_ms":50},{"path":"/a","latency_ms":50}]', limit: 2 }, expected: [['/a', 50.0], ['/z', 50.0]] },
    ],
  },
  {
    id: 's3-syn-6',
    conceptId: 'stage3-synthesis',
    relatedConcepts: ['s3-l39-args-kwargs-merge', 's3-l44-debugging-2', 's3-l37-agregaciones-predicados', 's3-l32-list-comp'],
    role: 'synthesis',
    difficulty: 3,
    domain: 'logistica',
    title: 'Fusión de configuraciones de flota con validación final',
    prompt: 'Define `resolve_fleet_config(defaults, *layers, required_keys=())` que combine de izquierda a derecha `defaults` con todos los diccionarios en `*layers` (ignorando valores `None` en las capas para no borrar valores válidos previos) sin mutar ninguna entrada. Luego verifica que todas las claves en `required_keys` existan en el resultado final; si falta alguna, lanza `KeyError`. Devuelve el diccionario fusionado.',
    outputVar: 'return',
    entryPoint: 'resolve_fleet_config',
    checkImmutability: true,
    astRules: { requireStarArgs: true },
    starterCode: `def resolve_fleet_config(defaults, *layers, required_keys=()):
    pass`,
    solutionCode: `def resolve_fleet_config(defaults, *layers, required_keys=()):
    resolved = defaults.copy()
    for layer in layers:
        clean = {k: v for k, v in layer.items() if v is not None}
        resolved = resolved | clean
    for req in required_keys:
        if req not in resolved:
            raise KeyError(req)
    return resolved`,
    hints: [
      'Comienza con `resolved = defaults.copy()` para no mutar `defaults`.',
      'En cada `layer`, filtra `v is not None` con una dict comprehension y combina con `resolved = resolved | clean`.',
      'Finalmente comprueba cada clave en `required_keys` y lanza `raise KeyError(req)` si alguna falta.',
    ],
    cases: [
      {
        id: 'c1',
        label: 'Fusión por capas respetando 0 y omitiendo None',
        visible: true,
        inputs: { defaults: { max_kg: 100, retries: 3 }, l1: { retries: 0 }, l2: { max_kg: null, region: 'EU' }, required_keys: ['max_kg', 'region'] },
        callArgs: [{ max_kg: 100, retries: 3 }, { retries: 0 }, { max_kg: null, region: 'EU' }],
        callKwargs: { required_keys: ['max_kg', 'region'] },
        expected: { max_kg: 100, retries: 0, region: 'EU' },
        isZeroTrapCase: true,
      },
      {
        id: 'c2',
        label: 'Clave requerida ausente lanza KeyError',
        visible: true,
        inputs: { defaults: { host: 'local' }, required_keys: ['host', 'api_key'] },
        callArgs: [{ host: 'local' }],
        callKwargs: { required_keys: ['host', 'api_key'] },
        expected: null,
        expectedRaises: 'KeyError',
      },
      {
        id: 'c3',
        label: 'Sin capas extra ni required_keys',
        visible: false,
        inputs: { defaults: { a: 1 } },
        callArgs: [{ a: 1 }],
        expected: { a: 1 },
      },
      {
        id: 'c4',
        label: 'False sobrescribe True',
        visible: false,
        inputs: { defaults: { active: true }, l1: { active: false } },
        callArgs: [{ active: true }, { active: false }],
        expected: { active: false },
      },
    ],
  },
];
