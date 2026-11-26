import type { ProblemSpec } from '../../types/domain';

export const STAGE2_SYNTHESIS_PROBLEMS: ProblemSpec[] = [
  {
    id: 's2-syn-1',
    conceptId: 'stage2-synthesis',
    relatedConcepts: ['s2-l15-funciones', 's2-l19-for-acumuladores', 's2-l28-dicts-agrupacion', 's2-l26-dicts-acceso'],
    role: 'synthesis',
    difficulty: 2,
    domain: 'logistica',
    title: 'Consolidación de pedidos por cliente',
    prompt: 'Define `summarize_orders(orders, min_total=0.0)` donde `orders` es una lista de diccionarios `{"customer": str, "amount": float, "status": str}`. Ignora cualquier pedido cuyo `"status"` (limpio y en mayúsculas) no sea `"PAID"`. Suma los montos por cliente (limpios y en minúsculas) redondeando a 2 decimales, y devuelve un diccionario solo con los clientes cuyo total acumulado sea mayor o igual a `min_total`. No modifiques `orders`.',
    outputVar: 'return',
    entryPoint: 'summarize_orders',
    checkImmutability: true,
    starterCode: `def summarize_orders(orders, min_total=0.0):
    pass`,
    solutionCode: `def summarize_orders(orders, min_total=0.0):
    totals = {}
    for order in orders:
        if order["status"].strip().upper() != "PAID":
            continue
        cust = order["customer"].strip().lower()
        totals[cust] = round(totals.get(cust, 0.0) + order["amount"], 2)
    filtered = {}
    for cust, total in totals.items():
        if total >= min_total:
            filtered[cust] = total
    return filtered`,
    hints: [
      'Filtra primero solo los pedidos cuyo `order["status"].strip().upper() == "PAID"`.',
      'Agrupa sumando en `totals[cust] = round(totals.get(cust, 0.0) + order["amount"], 2)` con el cliente limpio y en minúsculas.',
      'Recorre `totals.items()` al final para conservar únicamente quienes cumplen `total >= min_total`.',
    ],
    cases: [
      {
        id: 'c1',
        label: 'Mezcla pagados y pendientes con umbral',
        visible: true,
        inputs: {
          orders: [
            { customer: ' Ana ', amount: 50.0, status: 'paid' },
            { customer: 'bob', amount: 120.0, status: 'PENDING' },
            { customer: 'ANA', amount: 75.5, status: 'PAID' },
            { customer: 'cid', amount: 30.0, status: 'paid' },
          ],
          min_total: 100.0,
        },
        expected: { ana: 125.5 },
      },
      {
        id: 'c2',
        label: 'Default min_total=0.0',
        visible: true,
        inputs: {
          orders: [{ customer: 'Leo', amount: 15.0, status: 'PAID' }],
          min_total: 0.0,
        },
        callArgs: [[{ customer: 'Leo', amount: 15.0, status: 'PAID' }]],
        expected: { leo: 15.0 },
      },
      {
        id: 'c3',
        label: 'Ninguno pagado',
        visible: false,
        inputs: { orders: [{ customer: 'ana', amount: 90.0, status: 'CANCELLED' }], min_total: 0.0 },
        expected: {},
      },
      {
        id: 'c4',
        label: 'Lista vacía',
        visible: false,
        inputs: { orders: [], min_total: 10.0 },
        expected: {},
      },
    ],
  },
  {
    id: 's2-syn-2',
    conceptId: 'stage2-synthesis',
    relatedConcepts: ['s2-l21-enumerate-zip', 's2-l23-tuplas-unpacking', 's2-l19-for-acumuladores'],
    role: 'synthesis',
    difficulty: 2,
    domain: 'sensores',
    title: 'Auditoría de lecturas fuera de rango',
    prompt: 'Define `audit_sensors(sensor_ids, readings, low, high)` que empareje ambos arreglos y devuelva una **tupla** `(valid_count, out_of_range_ids)`: `valid_count` es cuántos sensores tuvieron lectura válida (no `None` y dentro de `[low, high]` inclusive), y `out_of_range_ids` es una lista con los IDs de sensores cuya lectura no fue `None` pero quedó fuera de `[low, high]`, en orden de aparición.',
    outputVar: 'return',
    entryPoint: 'audit_sensors',
    returnType: 'tuple',
    checkImmutability: true,
    starterCode: `def audit_sensors(sensor_ids, readings, low, high):
    pass`,
    solutionCode: `def audit_sensors(sensor_ids, readings, low, high):
    valid_count = 0
    bad_ids = []
    for sid, val in zip(sensor_ids, readings):
        if val is None:
            continue
        if low <= val <= high:
            valid_count += 1
        else:
            bad_ids.append(sid)
    return (valid_count, bad_ids)`,
    hints: [
      'Recorre ambas listas en paralelo con `zip(sensor_ids, readings)`.',
      'Ignora cualquier lectura donde `val is None` (no suma a `valid_count` ni entra a `bad_ids`).',
      'Devuelve una tupla `(valid_count, bad_ids)` con el conteo y la lista de alertas.',
    ],
    cases: [
      {
        id: 'c1',
        label: 'Mezcla válidos, None y fuera de rango',
        visible: true,
        inputs: { sensor_ids: ['S1', 'S2', 'S3', 'S4'], readings: [20, null, 45, -2], low: 0, high: 35 },
        expected: [1, ['S3', 'S4']],
      },
      {
        id: 'c2',
        label: 'Cero en borde inclusivo',
        visible: true,
        inputs: { sensor_ids: ['A', 'B'], readings: [0, 35], low: 0, high: 35 },
        expected: [2, []],
        isZeroTrapCase: true,
      },
      {
        id: 'c3',
        label: 'Listas vacías',
        visible: false,
        inputs: { sensor_ids: [], readings: [], low: 0, high: 10 },
        expected: [0, []],
      },
      {
        id: 'c4',
        label: 'Todos None',
        visible: false,
        inputs: { sensor_ids: ['S1', 'S2'], readings: [null, null], low: 0, high: 10 },
        expected: [0, []],
      },
    ],
  },
  {
    id: 's2-syn-3',
    conceptId: 'stage2-synthesis',
    relatedConcepts: ['s2-l29-sets-unicidad', 's2-l30-sets-algebra', 's2-l27-dicts-iteracion', 's2-l26-dicts-acceso'],
    role: 'synthesis',
    difficulty: 3,
    domain: 'logs_api',
    title: 'Control de acceso basado en roles',
    prompt: 'Define `missing_permissions(user_roles, role_matrix, required_perms)` donde `user_roles` es una lista de roles asignados al usuario, `role_matrix` es un diccionario `{role: [perm, ...]}` y `required_perms` es una lista de permisos exigidos. Reúne todos los permisos otorgados por los roles del usuario (ignorando roles que no estén en `role_matrix`) y devuelve un **`set`** con los permisos requeridos que le faltan al usuario.',
    outputVar: 'return',
    entryPoint: 'missing_permissions',
    returnType: 'set',
    checkImmutability: true,
    starterCode: `def missing_permissions(user_roles, role_matrix, required_perms):
    pass`,
    solutionCode: `def missing_permissions(user_roles, role_matrix, required_perms):
    granted = set()
    for role in user_roles:
        for perm in role_matrix.get(role, []):
            granted.add(perm)
    return set(required_perms) - granted`,
    hints: [
      'Inicializa `granted = set()` y acumula todos los permisos de cada rol usando `role_matrix.get(role, [])`.',
      'Usa `.add(perm)` o `.update(...)` para poblar `granted`.',
      'Devuelve la diferencia de conjuntos `set(required_perms) - granted`.',
    ],
    cases: [
      {
        id: 'c1',
        label: 'Falta un permiso',
        visible: true,
        inputs: {
          user_roles: ['editor', 'unknown'],
          role_matrix: { viewer: ['read'], editor: ['read', 'write'], admin: ['read', 'write', 'delete'] },
          required_perms: ['read', 'write', 'delete'],
        },
        expected: ['delete'],
      },
      {
        id: 'c2',
        label: 'Permisos completos combinando dos roles',
        visible: true,
        inputs: {
          user_roles: ['viewer', 'auditor'],
          role_matrix: { viewer: ['read'], auditor: ['export'] },
          required_perms: ['read', 'export'],
        },
        expected: [],
      },
      {
        id: 'c3',
        label: 'Usuario sin roles',
        visible: false,
        inputs: { user_roles: [], role_matrix: { admin: ['all'] }, required_perms: ['read', 'write'] },
        expected: ['read', 'write'],
      },
      {
        id: 'c4',
        label: 'Sin permisos requeridos',
        visible: false,
        inputs: { user_roles: [], role_matrix: {}, required_perms: [] },
        expected: [],
      },
    ],
  },
  {
    id: 's2-syn-4',
    conceptId: 'stage2-synthesis',
    relatedConcepts: ['s2-l24-aliasing-copias', 's2-l25-trampas-mutabilidad', 's2-l27-dicts-iteracion'],
    role: 'synthesis',
    difficulty: 3,
    domain: 'nomina',
    title: 'Aplicar bonos a copias seguras de registros de nómina',
    prompt: 'Define `apply_bonuses(employees, bonuses, default_bonus=0.0)` donde `employees` es una lista de diccionarios `{"id": str, "base": float}` y `bonuses` es un diccionario `{id: bonus_amount}`. Devuelve una **nueva lista de diccionarios nuevos** donde cada empleado tenga una clave adicional `"total"` igual a `round(base + bonus, 2)` (usando `default_bonus` si su ID no aparece en `bonuses`), sin modificar ninguno de los diccionarios ni listas de entrada.',
    outputVar: 'return',
    entryPoint: 'apply_bonuses',
    checkImmutability: true,
    starterCode: `def apply_bonuses(employees, bonuses, default_bonus=0.0):
    pass`,
    solutionCode: `def apply_bonuses(employees, bonuses, default_bonus=0.0):
    result = []
    for emp in employees:
        clone = emp.copy()
        bonus = bonuses.get(emp["id"], default_bonus)
        clone["total"] = round(emp["base"] + bonus, 2)
        result.append(clone)
    return result`,
    hints: [
      'Recuerda: una copia superficial de la lista no basta porque cada elemento es un diccionario mutable.',
      'Copia cada empleado con `clone = emp.copy()` antes de agregar `clone["total"] = ...`.',
      'Consulta `bonuses.get(emp["id"], default_bonus)` para respetar un bono explícito de `0.0`.',
    ],
    cases: [
      {
        id: 'c1',
        label: 'Aplica bono y default',
        visible: true,
        inputs: {
          employees: [{ id: 'E1', base: 2000.0 }, { id: 'E2', base: 1800.0 }],
          bonuses: { E1: 250.5 },
          default_bonus: 50.0,
        },
        expected: [
          { id: 'E1', base: 2000.0, total: 2250.5 },
          { id: 'E2', base: 1800.0, total: 1850.0 },
        ],
      },
      {
        id: 'c2',
        label: 'Bono cero explícito sobrescribe default',
        visible: true,
        inputs: {
          employees: [{ id: 'E1', base: 1000.0 }],
          bonuses: { E1: 0.0 },
          default_bonus: 100.0,
        },
        expected: [{ id: 'E1', base: 1000.0, total: 1000.0 }],
        isZeroTrapCase: true,
      },
      {
        id: 'c3',
        label: 'Usa default_bonus=0.0 al omitirse',
        visible: false,
        inputs: { employees: [{ id: 'E3', base: 1500.0 }], bonuses: {}, default_bonus: 0.0 },
        callArgs: [[{ id: 'E3', base: 1500.0 }], {}],
        expected: [{ id: 'E3', base: 1500.0, total: 1500.0 }],
      },
      {
        id: 'c4',
        label: 'Lista vacía',
        visible: false,
        inputs: { employees: [], bonuses: { E1: 100 }, default_bonus: 10.0 },
        expected: [],
      },
    ],
  },
  {
    id: 's2-syn-5',
    conceptId: 'stage2-synthesis',
    relatedConcepts: ['s2-l20-range', 's2-l22-while-control', 's2-l28-dicts-agrupacion'],
    role: 'synthesis',
    difficulty: 3,
    domain: 'logs_api',
    title: 'Compactar eventos consecutivos repetidos (Run-Length Encoding)',
    prompt: 'Define `compress_runs(events)` que comprima elementos consecutivos idénticos en una lista de pares `[event, count]` (por ejemplo `["OK", "OK", "ERR", "OK"]` -> `[["OK", 2], ["ERR", 1], ["OK", 1]]`). Si `events` está vacía, devuelve `[]`. No modifiques `events`.',
    outputVar: 'return',
    entryPoint: 'compress_runs',
    checkImmutability: true,
    starterCode: `def compress_runs(events):
    pass`,
    solutionCode: `def compress_runs(events):
    if len(events) == 0:
        return []
    runs = []
    current = events[0]
    count = 1
    for item in events[1:]:
        if item == current:
            count += 1
        else:
            runs.append([current, count])
            current = item
            count = 1
    runs.append([current, count])
    return runs`,
    hints: [
      'Maneja primero el caso `len(events) == 0` devolviendo `[]`.',
      'Empieza con `current = events[0]` y `count = 1`, recorriendo `events[1:]`.',
      'No olvides agregar la última racha `runs.append([current, count])` después de terminar el bucle.',
    ],
    cases: [
      { id: 'c1', label: 'Rachas mixtas', visible: true, inputs: { events: ['OK', 'OK', 'ERR', 'OK'] }, expected: [['OK', 2], ['ERR', 1], ['OK', 1]] },
      { id: 'c2', label: 'Todos iguales', visible: true, inputs: { events: ['PING', 'PING', 'PING'] }, expected: [['PING', 3]] },
      { id: 'c3', label: 'Un solo evento', visible: false, inputs: { events: ['BOOT'] }, expected: [['BOOT', 1]] },
      { id: 'c4', label: 'Lista vacía', visible: false, inputs: { events: [] }, expected: [] },
    ],
  },
  {
    id: 's2-syn-6',
    conceptId: 'stage2-synthesis',
    relatedConcepts: ['s2-l22-while-control', 's2-l28-dicts-agrupacion', 's2-l29-sets-unicidad', 's2-l23-tuplas-unpacking'],
    role: 'synthesis',
    difficulty: 3,
    domain: 'logistica',
    title: 'Despacho en lotes únicos respetando capacidad',
    prompt: 'Define `plan_dispatch(items, max_weight)` donde `items` es una lista de pares `[sku, weight]`. Recorre `items` en orden ignorando cualquier `sku` que ya haya sido despachado antes (duplicados) y cargando los paquetes únicos consecutivos mientras el peso acumulado no supere `max_weight` (si un paquete único excede el espacio restante, detén la carga inmediatamente). Devuelve una **tupla** `(loaded_skus, remaining_capacity)` con la lista de SKUs cargados y la capacidad restante redondeada a 2 decimales.',
    outputVar: 'return',
    entryPoint: 'plan_dispatch',
    returnType: 'tuple',
    checkImmutability: true,
    starterCode: `def plan_dispatch(items, max_weight):
    pass`,
    solutionCode: `def plan_dispatch(items, max_weight):
    seen = set()
    loaded = []
    used = 0.0
    for sku, weight in items:
        if sku in seen:
            continue
        if used + weight > max_weight:
            break
        seen.add(sku)
        loaded.append(sku)
        used += weight
    return (loaded, round(max_weight - used, 2))`,
    hints: [
      'Usa `seen = set()` para saltar SKUs duplicados con `continue` antes de revisar capacidad.',
      'Si `used + weight > max_weight`, corta el bucle con `break`.',
      'Devuelve la tupla `(loaded, round(max_weight - used, 2))`.',
    ],
    cases: [
      { id: 'c1', label: 'Salta duplicado y corta por capacidad', visible: true, inputs: { items: [['A', 4.0], ['A', 4.0], ['B', 5.0], ['C', 3.0], ['D', 1.0]], max_weight: 10.0 }, expected: [['A', 'B'], 1.0] },
      { id: 'c2', label: 'Capacidad exacta', visible: true, inputs: { items: [['X', 3.5], ['Y', 6.5]], max_weight: 10.0 }, expected: [['X', 'Y'], 0.0] },
      { id: 'c3', label: 'Primero ya excede', visible: false, inputs: { items: [['BIG', 25.0]], max_weight: 10.0 }, expected: [[], 10.0] },
      { id: 'c4', label: 'Lista vacía', visible: false, inputs: { items: [], max_weight: 15.0 }, expected: [[], 15.0] },
    ],
  },
];
