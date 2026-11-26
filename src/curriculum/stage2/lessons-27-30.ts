import type { LessonSpec } from '../../types/domain';

export const LESSONS_27_TO_30: LessonSpec[] = [
  // =========================================================================
  // L27: Diccionarios II: Iterar con .items(), .keys() y .values()
  // =========================================================================
  {
    conceptId: 's2-l27-dicts-iteracion',
    introMarkdown: [
      'Al iterar directamente sobre un diccionario (`for k in data:`), Python entrega únicamente las **claves**. Si además necesitas el valor asociado, la forma idiomática es **`for key, value in data.items():`**, que desempaqueta cada par `(clave, valor)` en un solo paso.',
      'Cuando solo te importan los valores (por ejemplo para sumarlos), usa `data.values()`. Desde Python 3.7+, todos los diccionarios preservan el **orden de inserción** de las claves.',
      'Regla de seguridad crítica: **nunca agregues ni borres claves de un diccionario mientras iteras sobre él** (dispara `RuntimeError: dictionary changed size during iteration`). Construye un diccionario nuevo con los pares que deseas conservar.',
    ],
    mentalModelBox: {
      title: 'Modelo mental: vistas dinámicas y filtrado puro',
      points: [
        '`for k, v in d.items():` evita hacer búsquedas repetidas `d[k]` y hace tu código más legible.',
        'Olvidar `.items()` en `for k, v in d:` falla con `ValueError` porque `d` solo produce claves.',
        'Para filtrar o transformar un diccionario, acumula los pares válidos en un nuevo diccionario `out = {}`.',
      ],
    },
    workedExample: {
      title: 'Recorrer pares con .items() y construir un subdiccionario',
      caption: 'Filtra sensores con batería baja en un diccionario nuevo sin alterar `batteries`.',
      code: `def low_battery(batteries, limit):
    alerts = {}
    for sensor, pct in batteries.items():
        if pct < limit:
            alerts[sensor] = pct
    return alerts

warned = low_battery({"S1": 85, "S2": 18, "S3": 12}, 20)`,
      inputs: {},
    },
    quickRecap: 'Usa `.items()` para desempaquetar `(key, value)` al iterar diccionarios, `.values()` cuando solo necesites valores, y construye un diccionario nuevo en vez de borrar claves durante el bucle.',
    predictions: [
      {
        id: 's2-l27-p1',
        prompt: '¿Qué ocurre al ejecutar este bucle?',
        code: `prices = {"box": 10, "tape": 3}
for name, cost in prices:
    pass`,
        options: [
          'Recorre ambos pares correctamente',
          'Lanza ValueError al desempaquetar la clave',
          'name recibe 10 y cost recibe 3',
          'KeyError',
        ],
        correctIndex: 1,
        explanation: 'Iterar directamente `prices` produce solo las claves (`"box"`, `"tape"`). Intentar desempaquetar un string de 3 caracteres en 2 variables (`name, cost`) lanza `ValueError`. Falta `.items()`.',
      },
      {
        id: 's2-l27-p2',
        prompt: '¿Qué excepción lanza borrar claves mientras iteras sobre `d`?',
        code: `d = {"a": 1, "b": 0}
for k in d:
    if d[k] == 0:
        del d[k]`,
        options: ['KeyError', 'RuntimeError', 'IndexError', 'Ninguna, borra "b" limpio'],
        correctIndex: 1,
        explanation: 'Cambiar el tamaño de un diccionario durante su iteración dispara `RuntimeError: dictionary changed size during iteration`.',
      },
    ],
    problems: [
      {
        id: 's2-l27-q1',
        conceptId: 's2-l27-dicts-iteracion',
        role: 'core',
        difficulty: 1,
        domain: 'logistica',
        title: 'Filtrar productos con stock bajo',
        prompt: 'Define `low_stock_items(inventory, threshold)` que devuelva un nuevo diccionario conteniendo únicamente los pares `(sku, qty)` donde `qty <= threshold`. No modifiques `inventory`.',
        outputVar: 'return',
        entryPoint: 'low_stock_items',
        checkImmutability: true,
        astRules: { requireFor: true },
        starterCode: `def low_stock_items(inventory, threshold):
    pass`,
        solutionCode: `def low_stock_items(inventory, threshold):
    low = {}
    for sku, qty in inventory.items():
        if qty <= threshold:
            low[sku] = qty
    return low`,
        hints: [
          'Crea `low = {}` y recorre `for sku, qty in inventory.items():`.',
          'Si `qty <= threshold`, asigna `low[sku] = qty`.',
          'Devuelve `low`.',
        ],
        cases: [
          { id: 'c1', label: 'Mezcla con límite inclusivo', visible: true, inputs: { inventory: { A1: 5, B2: 12, C3: 0 }, threshold: 5 }, expected: { A1: 5, C3: 0 } },
          { id: 'c2', label: 'Ninguno bajo', visible: true, inputs: { inventory: { A1: 20, B2: 30 }, threshold: 10 }, expected: {} },
          { id: 'c3', label: 'Inventario vacío', visible: false, inputs: { inventory: {}, threshold: 5 }, expected: {} },
          { id: 'c4', label: 'Todos bajos', visible: false, inputs: { inventory: { X: 1, Y: 2 }, threshold: 10 }, expected: { X: 1, Y: 2 } },
        ],
      },
      {
        id: 's2-l27-q2',
        conceptId: 's2-l27-dicts-iteracion',
        role: 'core',
        difficulty: 1,
        domain: 'nomina',
        title: 'Total de nómina y conteo desde valores',
        prompt: 'Define `payroll_total(salaries_by_emp)` que reciba un diccionario `{employee_id: salary}` y devuelva la suma total de todos los salarios mayores que `0` (ignorando `None` o negativos), redondeada a 2 decimales.',
        outputVar: 'return',
        entryPoint: 'payroll_total',
        astRules: { requireFor: true },
        starterCode: `def payroll_total(salaries_by_emp):
    pass`,
        solutionCode: `def payroll_total(salaries_by_emp):
    total = 0.0
    for salary in salaries_by_emp.values():
        if salary is not None and salary > 0:
            total += salary
    return round(total, 2)`,
        hints: [
          'Como solo necesitas los salarios, puedes iterar directamente sobre `salaries_by_emp.values()`.',
          'Comprueba `salary is not None and salary > 0` antes de sumar.',
          'Devuelve `round(total, 2)`.',
        ],
        cases: [
          { id: 'c1', label: 'Salarios mixtos', visible: true, inputs: { salaries_by_emp: { E1: 2500.5, E2: null, E3: 1800.25 } }, expected: 4300.75, approx: true },
          { id: 'c2', label: 'Diccionario vacío', visible: true, inputs: { salaries_by_emp: {} }, expected: 0.0, approx: true },
          { id: 'c3', label: 'Solo inválidos', visible: false, inputs: { salaries_by_emp: { E1: -100, E2: 0, E3: null } }, expected: 0.0, approx: true },
          { id: 'c4', label: 'Un empleado', visible: false, inputs: { salaries_by_emp: { E1: 3100 } }, expected: 3100.0, approx: true },
        ],
      },
      {
        id: 's2-l27-q3',
        conceptId: 's2-l27-dicts-iteracion',
        role: 'core',
        difficulty: 2,
        domain: 'sensores',
        title: 'Encontrar el sensor con mayor lectura',
        prompt: 'Define `hottest_sensor(readings)` que reciba un diccionario `{sensor_id: temp}` y devuelva el `sensor_id` con la temperatura más alta (ignorando valores `None`). En caso de empate, conserva el primero que apareció. Si no hay ninguna lectura válida, devuelve `None`.',
        outputVar: 'return',
        entryPoint: 'hottest_sensor',
        astRules: { requireFor: true },
        starterCode: `def hottest_sensor(readings):
    pass`,
        solutionCode: `def hottest_sensor(readings):
    best_id = None
    best_temp = None
    for sensor_id, temp in readings.items():
        if temp is None:
            continue
        if best_temp is None or temp > best_temp:
            best_temp = temp
            best_id = sensor_id
    return best_id`,
        hints: [
          'Guarda tanto `best_id = None` como `best_temp = None` (recuerda no inicializar `best_temp` en `0`).',
          'Usa `>` estricto (`temp > best_temp`) para conservar el primer sensor en caso de empate.',
          'Recorre `readings.items()` saltando los valores `None`.',
        ],
        cases: [
          { id: 'c1', label: 'Todos negativos', visible: true, inputs: { readings: { S1: -12.0, S2: -4.5, S3: -8.0 } }, expected: 'S2' },
          { id: 'c2', label: 'Empate conserva el primero', visible: true, inputs: { readings: { A: 30, B: 30, C: 25 } }, expected: 'A' },
          { id: 'c3', label: 'Solo None', visible: false, inputs: { readings: { S1: null, S2: null } }, expected: null },
          { id: 'c4', label: 'Diccionario vacío', visible: false, inputs: { readings: {} }, expected: null },
        ],
      },
      {
        id: 's2-l27-q4',
        conceptId: 's2-l27-dicts-iteracion',
        role: 'debug',
        difficulty: 2,
        domain: 'logs_api',
        title: 'Corregir eliminación de claves vacías al iterar',
        prompt: 'La función `drop_empty_values(headers)` debe devolver un nuevo diccionario conservando únicamente las claves cuyo valor no sea `None` ni un string vacío `""`, sin mutar `headers`. Corrige la iteración y la mutación.',
        outputVar: 'return',
        entryPoint: 'drop_empty_values',
        checkImmutability: true,
        starterCode: `def drop_empty_values(headers):
    for k, v in headers:
        if v is None or v == "":
            del headers[k]
    return headers`,
        solutionCode: `def drop_empty_values(headers):
    clean = {}
    for k, v in headers.items():
        if v is not None and v != "":
            clean[k] = v
    return clean`,
        hints: [
          'El código tenía dos fallos: faltaba `.items()` y además hacía `del headers[k]` durante la iteración (lanzando `RuntimeError` y mutando la entrada).',
          'Construye un diccionario nuevo `clean = {}` recorriendo `headers.items()`.',
          'Copia solo los pares donde `v is not None and v != ""` (respetando `0` y `False` si aparecen).',
        ],
        cases: [
          { id: 'c1', label: 'Elimina None y string vacío', visible: true, inputs: { headers: { Host: 'api', Auth: '', Trace: null, Retry: 0 } }, expected: { Host: 'api', Retry: 0 } },
          { id: 'c2', label: 'Todos válidos', visible: true, inputs: { headers: { A: '1', B: false } }, expected: { A: '1', B: false } },
          { id: 'c3', label: 'Todos vacíos', visible: false, inputs: { headers: { X: '', Y: null } }, expected: {} },
          { id: 'c4', label: 'Diccionario vacío', visible: false, inputs: { headers: {} }, expected: {} },
        ],
      },
      {
        id: 's2-l27-q5',
        conceptId: 's2-l27-dicts-iteracion',
        role: 'core',
        difficulty: 2,
        domain: 'logistica',
        title: 'Invertir diccionario de mapeo único',
        prompt: 'Define `invert_codes(code_to_city)` que reciba un diccionario donde todos los valores son únicos y devuelva un nuevo diccionario `{city: code}` invirtiendo claves y valores. No modifiques `code_to_city`.',
        outputVar: 'return',
        entryPoint: 'invert_codes',
        checkImmutability: true,
        astRules: { requireFor: true },
        starterCode: `def invert_codes(code_to_city):
    pass`,
        solutionCode: `def invert_codes(code_to_city):
    inverted = {}
    for code, city in code_to_city.items():
        inverted[city] = code
    return inverted`,
        hints: [
          'Crea `inverted = {}` y recorre `for code, city in code_to_city.items():`.',
          'Asigna `inverted[city] = code`.',
          'Devuelve `inverted`.',
        ],
        cases: [
          { id: 'c1', label: 'Tres ciudades', visible: true, inputs: { code_to_city: { MAD: 'Madrid', BOG: 'Bogota', LIM: 'Lima' } }, expected: { Madrid: 'MAD', Bogota: 'BOG', Lima: 'LIM' } },
          { id: 'c2', label: 'Diccionario vacío', visible: true, inputs: { code_to_city: {} }, expected: {} },
          { id: 'c3', label: 'Un solo par', visible: false, inputs: { code_to_city: { NYC: 'New York' } }, expected: { 'New York': 'NYC' } },
          { id: 'c4', label: 'Valores numéricos como claves', visible: false, inputs: { code_to_city: { A: '10', B: '20' } }, expected: { '10': 'A', '20': 'B' } },
        ],
      },
      {
        id: 's2-l27-q6',
        conceptId: 's2-l27-dicts-iteracion',
        role: 'review',
        difficulty: 3,
        domain: 'nomina',
        title: 'Combinar y sumar dos diccionarios de horas',
        prompt: 'Define `sum_hours_maps(week1, week2)` que reciba dos diccionarios `{employee: hours}` y devuelva un nuevo diccionario con la suma de horas por empleado para todos los empleados presentes en `week1`, en `week2` o en ambos. No modifiques `week1` ni `week2`.',
        outputVar: 'return',
        entryPoint: 'sum_hours_maps',
        checkImmutability: true,
        astRules: { requireFor: true },
        starterCode: `def sum_hours_maps(week1, week2):
    pass`,
        solutionCode: `def sum_hours_maps(week1, week2):
    combined = week1.copy()
    for emp, hrs in week2.items():
        combined[emp] = combined.get(emp, 0) + hrs
    return combined`,
        hints: [
          'Empieza copiando `combined = week1.copy()`.',
          'Recorre `for emp, hrs in week2.items():` y acumula con `combined[emp] = combined.get(emp, 0) + hrs`.',
          'Así incluyes automáticamente empleados que solo estaban en `week1`, solo en `week2`, o en ambos.',
        ],
        cases: [
          { id: 'c1', label: 'Solapamiento parcial', visible: true, inputs: { week1: { ana: 40, bob: 32 }, week2: { bob: 8, cid: 20 } }, expected: { ana: 40, bob: 40, cid: 20 } },
          { id: 'c2', label: 'Una semana vacía', visible: true, inputs: { week1: {}, week2: { ana: 15 } }, expected: { ana: 15 } },
          { id: 'c3', label: 'Ambas vacías', visible: false, inputs: { week1: {}, week2: {} }, expected: {} },
          { id: 'c4', label: 'Mismas claves exactas', visible: false, inputs: { week1: { a: 10 }, week2: { a: 25 } }, expected: { a: 35 } },
        ],
      },
    ],
  },

  // =========================================================================
  // L28: Patrones de Conteo, Agrupación e Indexación
  // =========================================================================
  {
    conceptId: 's2-l28-dicts-agrupacion',
    introMarkdown: [
      'El 80% del procesamiento de datos en Python sin librerías externas se reduce a **tres patrones con diccionarios**:\n1) **Conteo (frecuencias)**: `counts[key] = counts.get(key, 0) + 1`.\n2) **Agrupación (`key -> list`)**: si `key not in groups: groups[key] = []`, y luego `groups[key].append(item)`.\n3) **Indexación (`id -> record`)**: transformar una lista de registros en un diccionario por ID para hacer búsquedas en `O(1)` en lugar de recorrer toda la lista cada vez.',
      'El bug más frecuente al agrupar es sobrescribir la lista cada vez (`groups[key] = [item]`) en vez de crearla solo la primera vez y usar `.append(item)` después.',
      'Dominar estos tres patrones te permite resumir logs, agrupar pedidos por cliente, calcular totales por departamento o cruzar dos tablas en memoria en unas pocas líneas claras.',
    ],
    mentalModelBox: {
      title: 'Modelo mental: los 3 pilares de agregación',
      points: [
        '**Conteo / Suma por grupo**: `totals[k] = totals.get(k, 0) + value`.',
        '**Agrupación**: `if k not in groups: groups[k] = []` seguido siempre de `groups[k].append(item)`.',
        '**Índice por ID**: `by_id[rec["id"]] = rec` convierte búsquedas `O(n)` en consultas instantáneas `O(1)`.',
      ],
    },
    workedExample: {
      title: 'Contar y agrupar eventos por severidad',
      caption: 'En una sola pasada sobre `events` puedes construir tanto el conteo como las listas agrupadas.',
      code: `def group_by_level(events):
    grouped = {}
    for level, msg in events:
        if level not in grouped:
            grouped[level] = []
        grouped[level].append(msg)
    return grouped

res = group_by_level([("ERR", "db"), ("OK", "ping"), ("ERR", "auth")])`,
      inputs: {},
    },
    quickRecap: 'Conteo (`d.get(k, 0) + 1`), agrupación (`if k not in d: d[k] = []` + `.append()`) e indexación por clave forman el núcleo del procesamiento idiomático de datos en Python.',
    predictions: [
      {
        id: 's2-l28-p1',
        prompt: '¿Qué valor tiene `groups["EAST"]` al finalizar?',
        code: `rows = [("EAST", "P1"), ("WEST", "P2"), ("EAST", "P3")]
groups = {}
for zone, pkg in rows:
    groups[zone] = [pkg]`,
        options: ['["P1", "P3"]', '["P3"]', '["P1"]', 'KeyError'],
        correctIndex: 1,
        explanation: '`groups[zone] = [pkg]` sobrescribe la lista cada vez que reaparece `"EAST"`, perdiendo `"P1"` y dejando solo `["P3"]`.',
      },
      {
        id: 's2-l28-p2',
        prompt: '¿Qué devuelve `counts` al terminar?',
        code: `counts = {}
for x in ["a", "b", "a", "a"]:
    counts[x] = counts.get(x, 0) + 1`,
        options: ['{"a": 3, "b": 1}', '{"a": 1, "b": 1}', 'KeyError', '{"a": 2, "b": 0}'],
        correctIndex: 0,
        explanation: '`.get(x, 0)` devuelve `0` la primera vez que aparece cada clave y el conteo acumulado en las siguientes.',
      },
    ],
    problems: [
      {
        id: 's2-l28-q1',
        conceptId: 's2-l28-dicts-agrupacion',
        role: 'core',
        difficulty: 1,
        domain: 'logs_api',
        title: 'Histograma de niveles de log',
        prompt: 'Define `count_levels(logs)` que reciba una lista de strings con niveles (con posibles espacios o minúsculas) y devuelva un diccionario `{LEVEL: count}` con los niveles limpios en mayúsculas y su frecuencia. Ignora strings que queden vacíos.',
        outputVar: 'return',
        entryPoint: 'count_levels',
        astRules: { requireFor: true },
        starterCode: `def count_levels(logs):
    pass`,
        solutionCode: `def count_levels(logs):
    counts = {}
    for raw in logs:
        lvl = raw.strip().upper()
        if lvl != "":
            counts[lvl] = counts.get(lvl, 0) + 1
    return counts`,
        hints: [
          'Normaliza cada entrada con `lvl = raw.strip().upper()` y salta si `lvl == ""`.',
          'Actualiza el contador con `counts[lvl] = counts.get(lvl, 0) + 1`.',
          'Si `logs` está vacía, devuelve `{}`.',
        ],
        cases: [
          { id: 'c1', label: 'Conteo mixto', visible: true, inputs: { logs: ['info', ' ERR ', 'INFO', '  ', 'err'] }, expected: { INFO: 2, ERR: 2 } },
          { id: 'c2', label: 'Lista vacía', visible: true, inputs: { logs: [] }, expected: {} },
          { id: 'c3', label: 'Solo vacíos', visible: false, inputs: { logs: ['', '   '] }, expected: {} },
          { id: 'c4', label: 'Un solo nivel repetido', visible: false, inputs: { logs: ['warn', 'WARN', 'Warn'] }, expected: { WARN: 3 } },
        ],
      },
      {
        id: 's2-l28-q2',
        conceptId: 's2-l28-dicts-agrupacion',
        role: 'core',
        difficulty: 1,
        domain: 'logistica',
        title: 'Agrupar códigos de paquete por zona',
        prompt: 'Define `group_packages(records)` donde cada registro es un par `[zone, pkg_id]`, y devuelva un diccionario `{zone: [pkg_id, ...]}` preservando el orden de aparición de cada paquete dentro de su zona.',
        outputVar: 'return',
        entryPoint: 'group_packages',
        astRules: { requireFor: true },
        starterCode: `def group_packages(records):
    pass`,
        solutionCode: `def group_packages(records):
    groups = {}
    for zone, pkg_id in records:
        if zone not in groups:
            groups[zone] = []
        groups[zone].append(pkg_id)
    return groups`,
        hints: [
          'Desempaqueta `for zone, pkg_id in records:`.',
          'Si `zone not in groups`, inicializa `groups[zone] = []` antes de hacer `.append(pkg_id)`.',
          'No sobrescribas `groups[zone] = [pkg_id]` si la zona ya existe.',
        ],
        cases: [
          { id: 'c1', label: 'Dos zonas', visible: true, inputs: { records: [['NORTH', 'P1'], ['SOUTH', 'P2'], ['NORTH', 'P3']] }, expected: { NORTH: ['P1', 'P3'], SOUTH: ['P2'] } },
          { id: 'c2', label: 'Sin registros', visible: true, inputs: { records: [] }, expected: {} },
          { id: 'c3', label: 'Una zona con varios', visible: false, inputs: { records: [['EAST', 'A'], ['EAST', 'B']] }, expected: { EAST: ['A', 'B'] } },
          { id: 'c4', label: 'Un paquete por zona', visible: false, inputs: { records: [['Z1', '1'], ['Z2', '2']] }, expected: { Z1: ['1'], Z2: ['2'] } },
        ],
      },
      {
        id: 's2-l28-q3',
        conceptId: 's2-l28-dicts-agrupacion',
        role: 'core',
        difficulty: 2,
        domain: 'nomina',
        title: 'Suma de gastos por departamento',
        prompt: 'Define `totals_by_department(expenses)` donde cada elemento es un diccionario `{"dept": str, "amount": float}` y devuelve un diccionario `{dept: total}` con la suma de montos por departamento redondeada a 2 decimales.',
        outputVar: 'return',
        entryPoint: 'totals_by_department',
        astRules: { requireFor: true },
        starterCode: `def totals_by_department(expenses):
    pass`,
        solutionCode: `def totals_by_department(expenses):
    totals = {}
    for item in expenses:
        dept = item["dept"]
        amount = item["amount"]
        totals[dept] = round(totals.get(dept, 0.0) + amount, 2)
    return totals`,
        hints: [
          'Recorre cada diccionario `item` y extrae `item["dept"]` e `item["amount"]`.',
          'Acumula con `totals[dept] = round(totals.get(dept, 0.0) + amount, 2)`.',
          'Si `expenses` está vacía, devuelve `{}`.',
        ],
        cases: [
          { id: 'c1', label: 'Varios departamentos', visible: true, inputs: { expenses: [{ dept: 'ENG', amount: 120.5 }, { dept: 'OPS', amount: 80.0 }, { dept: 'ENG', amount: 45.25 }] }, expected: { ENG: 165.75, OPS: 80.0 } },
          { id: 'c2', label: 'Sin gastos', visible: true, inputs: { expenses: [] }, expected: {} },
          { id: 'c3', label: 'Decimales flotantes', visible: false, inputs: { expenses: [{ dept: 'HR', amount: 0.1 }, { dept: 'HR', amount: 0.2 }] }, expected: { HR: 0.3 } },
          { id: 'c4', label: 'Un solo registro', visible: false, inputs: { expenses: [{ dept: 'FIN', amount: 500.0 }] }, expected: { FIN: 500.0 } },
        ],
      },
      {
        id: 's2-l28-q4',
        conceptId: 's2-l28-dicts-agrupacion',
        role: 'debug',
        difficulty: 2,
        domain: 'sensores',
        title: 'Corregir agrupación de alertas por sensor',
        prompt: 'La función `group_alerts(events)` recibe pares `[sensor_id, code]` y debe devolver `{sensor_id: [code, ...]}` omitiendo códigos que sean `"OK"`. Corrige el error que pierde alertas previas.',
        outputVar: 'return',
        entryPoint: 'group_alerts',
        starterCode: `def group_alerts(events):
    grouped = {}
    for sensor_id, code in events:
        if code == "OK":
            continue
        grouped[sensor_id] = [code]
    return grouped`,
        solutionCode: `def group_alerts(events):
    grouped = {}
    for sensor_id, code in events:
        if code == "OK":
            continue
        if sensor_id not in grouped:
            grouped[sensor_id] = []
        grouped[sensor_id].append(code)
    return grouped`,
        hints: [
          '`grouped[sensor_id] = [code]` reemplaza la lista existente cada vez que un mismo sensor emite otra alerta.',
          'Inicializa `grouped[sensor_id] = []` solo cuando `sensor_id not in grouped`.',
          'Luego agrega con `grouped[sensor_id].append(code)`.',
        ],
        cases: [
          { id: 'c1', label: 'Múltiples alertas por sensor', visible: true, inputs: { events: [['S1', 'HEAT'], ['S1', 'OK'], ['S1', 'LOW_BAT'], ['S2', 'OK']] }, expected: { S1: ['HEAT', 'LOW_BAT'] } },
          { id: 'c2', label: 'Todo OK', visible: true, inputs: { events: [['S1', 'OK'], ['S2', 'OK']] }, expected: {} },
          { id: 'c3', label: 'Sin eventos', visible: false, inputs: { events: [] }, expected: {} },
          { id: 'c4', label: 'Dos sensores con alertas', visible: false, inputs: { events: [['S1', 'E1'], ['S2', 'E2'], ['S2', 'E3']] }, expected: { S1: ['E1'], S2: ['E2', 'E3'] } },
        ],
      },
      {
        id: 's2-l28-q5',
        conceptId: 's2-l28-dicts-agrupacion',
        role: 'core',
        difficulty: 2,
        domain: 'logistica',
        title: 'Indexar catálogo y valorizar pedido en O(1)',
        prompt: 'Define `price_order(catalog, order_lines)` donde `catalog` es una lista de diccionarios `{"sku": str, "price": float}` y `order_lines` es una lista de pares `[sku, qty]`. Indexa primero `catalog` en un diccionario `{sku: price}` y devuelve el total del pedido redondeado a 2 decimales (ignora SKUs que no estén en el catálogo).',
        outputVar: 'return',
        entryPoint: 'price_order',
        astRules: { requireFor: true },
        starterCode: `def price_order(catalog, order_lines):
    pass`,
        solutionCode: `def price_order(catalog, order_lines):
    price_index = {}
    for item in catalog:
        price_index[item["sku"]] = item["price"]
    total = 0.0
    for sku, qty in order_lines:
        if sku in price_index:
            total += price_index[sku] * qty
    return round(total, 2)`,
        hints: [
          'Construye primero un índice `price_index = {}` recorriendo `catalog`.',
          'Luego recorre `for sku, qty in order_lines:` y consulta `price_index` en `O(1)` comprobando `if sku in price_index:`.',
          'Devuelve `round(total, 2)`.',
        ],
        cases: [
          { id: 'c1', label: 'Pedido con SKU desconocido', visible: true, inputs: { catalog: [{ sku: 'A', price: 10.0 }, { sku: 'B', price: 4.5 }], order_lines: [['A', 2], ['Z', 5], ['B', 4]] }, expected: 38.0, approx: true },
          { id: 'c2', label: 'Pedido vacío', visible: true, inputs: { catalog: [{ sku: 'A', price: 10.0 }], order_lines: [] }, expected: 0.0, approx: true },
          { id: 'c3', label: 'Catálogo vacío', visible: false, inputs: { catalog: [], order_lines: [['A', 3]] }, expected: 0.0, approx: true },
          { id: 'c4', label: 'SKU repetido en líneas', visible: false, inputs: { catalog: [{ sku: 'X', price: 2.25 }], order_lines: [['X', 2], ['X', 2]] }, expected: 9.0, approx: true },
        ],
      },
      {
        id: 's2-l28-q6',
        conceptId: 's2-l28-dicts-agrupacion',
        role: 'review',
        difficulty: 3,
        domain: 'sensores',
        title: 'Promedio por sensor a partir de lecturas crudas',
        prompt: 'Define `average_by_sensor(readings)` donde cada lectura es un par `[sensor_id, value]` (con posibles `value` en `None`). Devuelve un diccionario `{sensor_id: avg}` con el promedio redondeado a 2 decimales de cada sensor que tenga al menos una lectura válida.',
        outputVar: 'return',
        entryPoint: 'average_by_sensor',
        astRules: { requireFor: true },
        starterCode: `def average_by_sensor(readings):
    pass`,
        solutionCode: `def average_by_sensor(readings):
    sums = {}
    counts = {}
    for sensor_id, val in readings:
        if val is None:
            continue
        sums[sensor_id] = sums.get(sensor_id, 0.0) + val
        counts[sensor_id] = counts.get(sensor_id, 0) + 1
    averages = {}
    for sensor_id, total in sums.items():
        averages[sensor_id] = round(total / counts[sensor_id], 2)
    return averages`,
        hints: [
          'Puedes mantener dos diccionarios (`sums` y `counts`) o agrupar las lecturas válidas en `{sensor_id: [vals]}`.',
          'Ignora cualquier par donde `val is None` para que un sensor sin datos válidos no aparezca en el resultado.',
          'Al final recorre `sums.items()` y divide cada suma por su conteo redondeando a 2 decimales.',
        ],
        cases: [
          { id: 'c1', label: 'Dos sensores y un None', visible: true, inputs: { readings: [['S1', 20], ['S2', 10], ['S1', 25], ['S2', null], ['S3', null]] }, expected: { S1: 22.5, S2: 10.0 } },
          { id: 'c2', label: 'Lectura cero válida', visible: true, inputs: { readings: [['S1', 0], ['S1', 10]] }, expected: { S1: 5.0 }, isZeroTrapCase: true },
          { id: 'c3', label: 'Sin lecturas', visible: false, inputs: { readings: [] }, expected: {} },
          { id: 'c4', label: 'Redondeo a 2 decimales', visible: false, inputs: { readings: [['A', 1], ['A', 2], ['A', 2]] }, expected: { A: 1.67 } },
        ],
      },
    ],
  },

  // =========================================================================
  // L29: Conjuntos (set): Unicidad y Membresía O(1)
  // =========================================================================
  {
    conceptId: 's2-l29-sets-unicidad',
    introMarkdown: [
      'Un **conjunto** (`set`) almacena elementos **únicos** y **hashables** (inmutables como `str`, `int`, `tuple`), permitiendo comprobar pertenencia (`x in seen`) en tiempo promedio **`O(1)`** incluso con millones de elementos.',
      'La trampa #1 de los conjuntos en Python es su sintaxis vacía: **`{}` crea un diccionario vacío (`dict`), NO un `set`!** Para crear un conjunto vacío debes escribir siempre **`set()`**. Para añadir elementos se usa `.add(x)` (no `.append()`).',
      'Como los `set` no garantizan un orden específico, cuando necesites **eliminar duplicados preservando el orden original**, combina una lista `result = []` con un conjunto auxiliar `seen = set()`.',
    ],
    mentalModelBox: {
      title: 'Modelo mental: set() vs {} y patrón seen',
      points: [
        'Conjunto vacío: siempre `set()`. `{}` es un `dict` vacío.',
        'Solo elementos inmutables (hashables) caben en un `set`: `int`, `str`, `tuple` sí; `list` y `dict` lanzan `TypeError`.',
        'Para deduplicar **conservando el orden**: usa `seen = set()` para validar en `O(1)` y `out.append(x)` para el orden.',
      ],
    },
    workedExample: {
      title: 'Deduplicación preservando orden con seen = set()',
      caption: '`seen` verifica duplicados en O(1) mientras `unique_order` preserva la secuencia original.',
      code: `def dedupe_keep_order(items):
    seen = set()
    unique_order = []
    for item in items:
        if item not in seen:
            seen.add(item)
            unique_order.append(item)
    return unique_order

clean = dedupe_keep_order(["B", "A", "B", "C", "A"])`,
      inputs: {},
    },
    quickRecap: 'Usa `set()` para conjuntos vacíos (nunca `{}`), `.add(x)` para insertar, tuplas inmutables para agrupar pares dentro de un set, y el patrón `seen = set()` para deduplicar conservando orden.',
    predictions: [
      {
        id: 's2-l29-p1',
        prompt: '¿Qué produce `type({}).__name__`?',
        code: `empty = {}
kind = type(empty).__name__`,
        options: ['"set"', '"dict"', '"tuple"', '"frozenset"'],
        correctIndex: 1,
        explanation: 'En Python `{}` siempre crea un `dict` vacío. Un conjunto vacío se crea únicamente con `set()`.',
      },
      {
        id: 's2-l29-p2',
        prompt: '¿Qué sucede al intentar ejecutar esta línea?',
        code: `coords = set()
coords.add([10, 20])`,
        options: [
          'Agrega la lista al conjunto',
          'La convierte automáticamente en tupla',
          'TypeError: unhashable type: list',
          'ValueError',
        ],
        correctIndex: 2,
        explanation: 'Las listas son mutables (no hashables) y no pueden ser elementos de un `set`. Tendrías que agregar la tupla `(10, 20)`.',
      },
    ],
    problems: [
      {
        id: 's2-l29-q1',
        conceptId: 's2-l29-sets-unicidad',
        role: 'core',
        difficulty: 1,
        domain: 'logs_api',
        title: 'Conjunto de dominios únicos normalizados',
        prompt: 'Define `unique_domains(emails)` que reciba una lista de correos electrónicos y devuelva un **`set`** con todos los dominios (la parte después de `"@"`) limpios de espacios y en minúsculas. Omite entradas sin `"@"`.',
        outputVar: 'return',
        entryPoint: 'unique_domains',
        returnType: 'set',
        astRules: { requireSet: true },
        starterCode: `def unique_domains(emails):
    pass`,
        solutionCode: `def unique_domains(emails):
    domains = set()
    for raw in emails:
        clean = raw.strip().lower()
        if "@" in clean:
            parts = clean.split("@")
            if parts[1] != "":
                domains.add(parts[1])
    return domains`,
        hints: [
          'Inicializa el conjunto vacío con `domains = set()`, nunca con `{}`.',
          'Limpia con `.strip().lower()`, comprueba `"@" in clean` y extrae el dominio con `.split("@")[1]`.',
          'Agrega cada dominio no vacío con `domains.add(...)` y retorna el `set`.',
        ],
        cases: [
          { id: 'c1', label: 'Duplicados en distinta capitalización', visible: true, inputs: { emails: ['Ana@Acme.io', 'bob@acme.io ', 'cid@Beta.org'] }, expected: ['acme.io', 'beta.org'] },
          { id: 'c2', label: 'Lista vacía devuelve set()', visible: true, inputs: { emails: [] }, expected: [] },
          { id: 'c3', label: 'Ignora entradas inválidas', visible: false, inputs: { emails: ['invalid', 'a@', 'ok@Site.com'] }, expected: ['site.com'] },
          { id: 'c4', label: 'Todos iguales', visible: false, inputs: { emails: ['x@py.org', 'y@PY.ORG'] }, expected: ['py.org'] },
        ],
        antiSolutions: [
          {
            name: 'empty_curly_dict_bug',
            code: `def unique_domains(emails):
    if not emails:
        return {}
    domains = set()
    for raw in emails:
        if "@" in raw:
            domains.add(raw.strip().lower().split("@")[1])
    return domains`,
            expectedDiagnostic: 'EMPTY_CURLY_DICT_NOT_SET',
          },
          {
            name: 'returns_list_instead_of_set',
            code: `def unique_domains(emails):
    domains = set()
    for raw in emails:
        if "@" in raw:
            domains.add(raw.strip().lower().split("@")[1])
    return list(domains)`,
            expectedDiagnostic: 'EXPECTED_SET_GOT_LIST',
          },
        ],
      },
      {
        id: 's2-l29-q2',
        conceptId: 's2-l29-sets-unicidad',
        role: 'core',
        difficulty: 1,
        domain: 'logistica',
        title: 'Deduplicar cola preservando el orden original',
        prompt: 'Define `dedupe_orders(order_ids)` que use un `set` auxiliar para devolver una **lista** sin duplicados manteniendo la **primera aparición** de cada `order_id` en su orden original. No modifiques `order_ids`.',
        outputVar: 'return',
        entryPoint: 'dedupe_orders',
        checkImmutability: true,
        astRules: { requireSet: true, requireFor: true },
        starterCode: `def dedupe_orders(order_ids):
    pass`,
        solutionCode: `def dedupe_orders(order_ids):
    seen = set()
    unique = []
    for oid in order_ids:
        if oid not in seen:
            seen.add(oid)
            unique.append(oid)
    return unique`,
        hints: [
          'Mantén `seen = set()` para comprobar duplicados en `O(1)` y `unique = []` para preservar el orden.',
          'Solo cuando `oid not in seen`, haz `seen.add(oid)` y `unique.append(oid)`.',
          'Devuelve `unique` (lista).',
        ],
        cases: [
          { id: 'c1', label: 'Mantiene primer orden', visible: true, inputs: { order_ids: ['O3', 'O1', 'O3', 'O2', 'O1'] }, expected: ['O3', 'O1', 'O2'] },
          { id: 'c2', label: 'Lista vacía', visible: true, inputs: { order_ids: [] }, expected: [] },
          { id: 'c3', label: 'Sin duplicados', visible: false, inputs: { order_ids: ['A', 'B', 'C'] }, expected: ['A', 'B', 'C'] },
          { id: 'c4', label: 'Todos repetidos', visible: false, inputs: { order_ids: ['X', 'X', 'X'] }, expected: ['X'] },
        ],
      },
      {
        id: 's2-l29-q3',
        conceptId: 's2-l29-sets-unicidad',
        role: 'core',
        difficulty: 2,
        domain: 'sensores',
        title: 'Detectar si existe algún ID duplicado',
        prompt: 'Define `has_duplicates(ids)` que use un `set` para devolver `True` si algún elemento de `ids` aparece más de una vez, o `False` si todos son únicos (o la lista está vacía).',
        outputVar: 'return',
        entryPoint: 'has_duplicates',
        astRules: { requireSet: true },
        starterCode: `def has_duplicates(ids):
    pass`,
        solutionCode: `def has_duplicates(ids):
    return len(set(ids)) < len(ids)`,
        hints: [
          'Un `set` elimina automáticamente los repetidos.',
          'Si `len(set(ids)) < len(ids)`, significa que al menos un elemento estaba duplicado.',
          'También puedes resolverlo saliendo temprano con un `seen = set()` en un `for`.',
        ],
        cases: [
          { id: 'c1', label: 'Con duplicado', visible: true, inputs: { ids: ['S1', 'S2', 'S1'] }, expected: true },
          { id: 'c2', label: 'Todos únicos', visible: true, inputs: { ids: ['S1', 'S2', 'S3'] }, expected: false },
          { id: 'c3', label: 'Lista vacía', visible: false, inputs: { ids: [] }, expected: false },
          { id: 'c4', label: 'Un elemento', visible: false, inputs: { ids: ['S9'] }, expected: false },
        ],
      },
      {
        id: 's2-l29-q4',
        conceptId: 's2-l29-sets-unicidad',
        role: 'debug',
        difficulty: 2,
        domain: 'sensores',
        title: 'Corregir conjunto de coordenadas únicas (hashability)',
        prompt: 'La función `unique_points_count(coords)` recibe una lista de pares `[x, y]` y debe devolver cuántos puntos distintos hay usando un `set`. Corrige la inicialización vacía y el error de tipo no hashable.',
        outputVar: 'return',
        entryPoint: 'unique_points_count',
        astRules: { requireSet: true },
        starterCode: `def unique_points_count(coords):
    visited = {}
    for point in coords:
        visited.add(point)
    return len(visited)`,
        solutionCode: `def unique_points_count(coords):
    visited = set()
    for x, y in coords:
        visited.add((x, y))
    return len(visited)`,
        hints: [
          '`visited = {}` crea un diccionario, no un set (no tiene `.add()`). Usa `set()`.',
          'Cada `point` de entrada es una `list` `[x, y]`, que no es hashable y lanza `TypeError`.',
          'Convierte cada punto a una tupla inmutable `(x, y)` (o `tuple(point)`) antes de agregarlo a `visited`.',
        ],
        cases: [
          { id: 'c1', label: 'Coordenadas repetidas', visible: true, inputs: { coords: [[0, 0], [1, 2], [0, 0], [2, 1]] }, expected: 3 },
          { id: 'c2', label: 'Sin coordenadas', visible: true, inputs: { coords: [] }, expected: 0 },
          { id: 'c3', label: 'Todas iguales', visible: false, inputs: { coords: [[5, 5], [5, 5]] }, expected: 1 },
          { id: 'c4', label: 'Negativos', visible: false, inputs: { coords: [[-1, 0], [1, 0], [-1, 0]] }, expected: 2 },
        ],
        antiSolutions: [
          {
            name: 'unhashable_list_in_set',
            code: `def unique_points_count(coords):
    visited = set()
    for point in coords:
        visited.add(point)
    return len(visited)`,
            expectedDiagnostic: 'UNHASHABLE_TYPE_ERROR',
          },
        ],
      },
      {
        id: 's2-l29-q5',
        conceptId: 's2-l29-sets-unicidad',
        role: 'core',
        difficulty: 2,
        domain: 'logs_api',
        title: 'Filtrar peticiones de IPs bloqueadas en O(1)',
        prompt: 'Define `allow_requests(ips, blocked_ips)` que convierta `blocked_ips` en un `set` para búsqueda rápida y devuelva una nueva lista con las IPs de `ips` que NO estén bloqueadas, preservando orden y repeticiones legítimas.',
        outputVar: 'return',
        entryPoint: 'allow_requests',
        checkImmutability: true,
        astRules: { requireSet: true, requireFor: true },
        starterCode: `def allow_requests(ips, blocked_ips):
    pass`,
        solutionCode: `def allow_requests(ips, blocked_ips):
    blocked_set = set(blocked_ips)
    allowed = []
    for ip in ips:
        if ip not in blocked_set:
            allowed.append(ip)
    return allowed`,
        hints: [
          'Convierte `blocked_set = set(blocked_ips)` una sola vez antes del bucle.',
          'Recorre `ips` y agrega `ip` a `allowed` si `ip not in blocked_set`.',
          'De esta forma conservas el orden y cualquier IP legítima repetida.',
        ],
        cases: [
          { id: 'c1', label: 'Bloquea IP repetida', visible: true, inputs: { ips: ['1.1.1.1', '9.9.9.9', '1.1.1.1', '8.8.8.8'], blocked_ips: ['9.9.9.9'] }, expected: ['1.1.1.1', '1.1.1.1', '8.8.8.8'] },
          { id: 'c2', label: 'Lista de bloqueo vacía', visible: true, inputs: { ips: ['1.1.1.1'], blocked_ips: [] }, expected: ['1.1.1.1'] },
          { id: 'c3', label: 'Todas bloqueadas', visible: false, inputs: { ips: ['2.2.2.2', '3.3.3.3'], blocked_ips: ['2.2.2.2', '3.3.3.3'] }, expected: [] },
          { id: 'c4', label: 'Sin peticiones', visible: false, inputs: { ips: [], blocked_ips: ['1.1.1.1'] }, expected: [] },
        ],
      },
      {
        id: 's2-l29-q6',
        conceptId: 's2-l29-sets-unicidad',
        role: 'review',
        difficulty: 3,
        domain: 'nomina',
        title: 'Primer elemento duplicado en aparecer por segunda vez',
        prompt: 'Define `first_repeated(items)` que use un `set` para devolver el primer elemento cuya **segunda aparición** ocurra antes al recorrer `items` de izquierda a derecha. Si no hay duplicados, devuelve `None`.',
        outputVar: 'return',
        entryPoint: 'first_repeated',
        astRules: { requireSet: true, requireFor: true },
        starterCode: `def first_repeated(items):
    pass`,
        solutionCode: `def first_repeated(items):
    seen = set()
    for item in items:
        if item in seen:
            return item
        seen.add(item)
    return None`,
        hints: [
          'Recorre `items` con `seen = set()`.',
          'En cuanto encuentres `if item in seen:`, retorna `item` inmediatamente.',
          'Si el bucle completa sin repeticiones, devuelve `None`.',
        ],
        cases: [
          { id: 'c1', label: 'B se repite antes que A', visible: true, inputs: { items: ['A', 'B', 'C', 'B', 'A'] }, expected: 'B' },
          { id: 'c2', label: 'Sin duplicados', visible: true, inputs: { items: [1, 2, 3, 4] }, expected: null },
          { id: 'c3', label: 'Duplicado inmediato', visible: false, inputs: { items: [0, 0, 1] }, expected: 0, isZeroTrapCase: true },
          { id: 'c4', label: 'Lista vacía', visible: false, inputs: { items: [] }, expected: null },
        ],
      },
    ],
  },

  // =========================================================================
  // L30: Álgebra de Conjuntos en Datos Reales
  // =========================================================================
  {
    conceptId: 's2-l30-sets-algebra',
    introMarkdown: [
      'El verdadero poder de `set` brilla en auditorías, conciliaciones y permisos usando operadores de **álgebra de conjuntos**:\n- **Unión (`a | b`)**: elementos en `a`, en `b` o en ambos.\n- **Intersección (`a & b`)**: elementos presentes en **ambos**.\n- **Diferencia (`a - b`)**: elementos que están en `a` pero **no** en `b` (el orden importa!).\n- **Diferencia simétrica (`a ^ b`)**: elementos presentes en exactamente uno de los dos (lo que difiere en cualquier sentido).',
      'Además puedes comprobar relaciones completas sin escribir bucles: **`required <= granted`** verifica si todos los permisos requeridos están incluidos (subconjunto), y **`a.isdisjoint(b)`** comprueba si no comparten ningún elemento.',
      'Con estos operadores, problemas que antes requerían bucles anidados `O(n²)` se resuelven en una expresión declarativa `O(n)` imposible de malinterpretar.',
    ],
    mentalModelBox: {
      title: 'Modelo mental: operadores de conjuntos',
      points: [
        '`a & b` (comunes) · `a | b` (todos) · `a - b` (solo en `a`) · `a ^ b` (exclusivos de uno u otro).',
        'La diferencia NO es conmutativa: `expected - actual` son los **faltantes**; `actual - expected` son los **sobrantes**.',
        'Subconjunto: `req <= user_perms` es `True` si el usuario tiene **todos** los permisos exigidos.',
      ],
    },
    workedExample: {
      title: 'Conciliación de paquetes esperados vs escaneados',
      caption: 'Compara los dos conjuntos en una línea para detectar faltantes, sobrantes y coincidencias.',
      code: `def reconcile(expected_ids, scanned_ids):
    exp_set = set(expected_ids)
    scan_set = set(scanned_ids)
    missing = exp_set - scan_set
    extra = scan_set - exp_set
    matched = exp_set & scan_set
    return (len(matched), len(missing), len(extra))

summary = reconcile(["P1", "P2", "P3"], ["P2", "P3", "P4"])`,
      inputs: {},
    },
    quickRecap: 'Usa `|` (unión), `&` (intersección), `-` (diferencia orientada), `^` (diferencia simétrica) y `<=` (subconjunto) para resolver auditorías y validaciones de permisos en una línea.',
    predictions: [
      {
        id: 's2-l30-p1',
        prompt: '¿Qué conjunto resulta de `{1, 2, 3} ^ {3, 4}`?',
        code: `diff = {1, 2, 3} ^ {3, 4}`,
        options: ['{3}', '{1, 2}', '{1, 2, 4}', '{1, 2, 3, 4}'],
        correctIndex: 2,
        explanation: 'La diferencia simétrica `^` conserva los elementos que están en uno u otro conjunto, pero NO en ambos: `{1, 2, 4}`.',
      },
      {
        id: 's2-l30-p2',
        prompt: 'Si `required = {"read", "write"}` y `granted = {"read", "write", "admin"}`, ¿qué evalúa `required <= granted`?',
        code: `required = {"read", "write"}
granted = {"read", "write", "admin"}
ok = required <= granted`,
        options: ['True', 'False', 'TypeError', '{"read", "write"}'],
        correctIndex: 0,
        explanation: '`<=` verifica si `required` es subconjunto de `granted`. Como todos los permisos requeridos existen en `granted`, evalúa a `True`.',
      },
    ],
    problems: [
      {
        id: 's2-l30-q1',
        conceptId: 's2-l30-sets-algebra',
        role: 'core',
        difficulty: 1,
        domain: 'logistica',
        title: 'Paquetes faltantes en el escaneo de bodega',
        prompt: 'Define `missing_packages(manifest, scanned)` que devuelva un **`set`** con los códigos presentes en `manifest` que todavía no aparecen en `scanned`.',
        outputVar: 'return',
        entryPoint: 'missing_packages',
        returnType: 'set',
        astRules: { requireSet: true },
        starterCode: `def missing_packages(manifest, scanned):
    pass`,
        solutionCode: `def missing_packages(manifest, scanned):
    return set(manifest) - set(scanned)`,
        hints: [
          'Convierte ambas listas a `set` y aplica la diferencia `-`.',
          'Fíjate en el orden: quieres los que están en `manifest` pero NO en `scanned` (`set(manifest) - set(scanned)`).',
          'Si todos fueron escaneados, la expresión ya devuelve `set()`.',
        ],
        cases: [
          { id: 'c1', label: 'Dos faltantes y un sobrante', visible: true, inputs: { manifest: ['P1', 'P2', 'P3'], scanned: ['P2', 'P9'] }, expected: ['P1', 'P3'] },
          { id: 'c2', label: 'Todo escaneado', visible: true, inputs: { manifest: ['P1', 'P2'], scanned: ['P2', 'P1'] }, expected: [] },
          { id: 'c3', label: 'Nada escaneado', visible: false, inputs: { manifest: ['A', 'B'], scanned: [] }, expected: ['A', 'B'] },
          { id: 'c4', label: 'Manifiesto vacío', visible: false, inputs: { manifest: [], scanned: ['X'] }, expected: [] },
        ],
        antiSolutions: [
          {
            name: 'no_set_used',
            code: `def missing_packages(manifest, scanned):
    out = []
    for p in manifest:
        if p not in scanned and p not in out:
            out.append(p)
    return out`,
            expectedDiagnostic: 'EXPECTED_SET_GOT_LIST',
          },
        ],
      },
      {
        id: 's2-l30-q2',
        conceptId: 's2-l30-sets-algebra',
        role: 'core',
        difficulty: 1,
        domain: 'logs_api',
        title: 'Verificar autorización completa de permisos',
        prompt: 'Define `has_all_permissions(user_perms, required_perms)` que devuelva `True` si `user_perms` contiene **todos** los permisos de `required_perms`, o `False` en caso contrario. Si `required_perms` está vacío, devuelve `True`.',
        outputVar: 'return',
        entryPoint: 'has_all_permissions',
        astRules: { requireSet: true },
        starterCode: `def has_all_permissions(user_perms, required_perms):
    pass`,
        solutionCode: `def has_all_permissions(user_perms, required_perms):
    return set(required_perms) <= set(user_perms)`,
        hints: [
          'Convierte ambas listas a conjuntos y comprueba si `set(required_perms) <= set(user_perms)`.',
          'El conjunto vacío siempre es subconjunto de cualquier conjunto, así que `required_perms=[]` devuelve `True` naturalmente.',
          'Recuerda el sentido del operador: `required <= user` (NO al revés).',
        ],
        cases: [
          { id: 'c1', label: 'Tiene permisos suficientes', visible: true, inputs: { user_perms: ['read', 'write', 'delete'], required_perms: ['read', 'write'] }, expected: true },
          { id: 'c2', label: 'Falta un permiso', visible: true, inputs: { user_perms: ['read'], required_perms: ['read', 'admin'] }, expected: false },
          { id: 'c3', label: 'Sin requisitos', visible: false, inputs: { user_perms: [], required_perms: [] }, expected: true },
          { id: 'c4', label: 'Exactamente los mismos', visible: false, inputs: { user_perms: ['deploy'], required_perms: ['deploy'] }, expected: true },
        ],
      },
      {
        id: 's2-l30-q3',
        conceptId: 's2-l30-sets-algebra',
        role: 'core',
        difficulty: 2,
        domain: 'sensores',
        title: 'Sensores activos en todos los turnos (intersección múltiple)',
        prompt: 'Define `always_active(shifts)` donde `shifts` es una lista de listas de IDs de sensores activos en cada turno. Devuelve un **`set`** con los sensores que estuvieron activos en **todos** los turnos. Si `shifts` está vacía, devuelve `set()`.',
        outputVar: 'return',
        entryPoint: 'always_active',
        returnType: 'set',
        astRules: { requireSet: true },
        starterCode: `def always_active(shifts):
    pass`,
        solutionCode: `def always_active(shifts):
    if len(shifts) == 0:
        return set()
    common = set(shifts[0])
    for shift in shifts[1:]:
        common = common & set(shift)
    return common`,
        hints: [
          'Si `len(shifts) == 0`, devuelve `set()`.',
          'Parte de `common = set(shifts[0])` y en cada turno siguiente intersecta `common = common & set(shift)`.',
          'Asegúrate de devolver un `set`.',
        ],
        cases: [
          { id: 'c1', label: 'Tres turnos', visible: true, inputs: { shifts: [['S1', 'S2', 'S3'], ['S2', 'S3', 'S4'], ['S1', 'S3']] }, expected: ['S3'] },
          { id: 'c2', label: 'Sin intersección', visible: true, inputs: { shifts: [['S1'], ['S2']] }, expected: [] },
          { id: 'c3', label: 'Lista de turnos vacía', visible: false, inputs: { shifts: [] }, expected: [] },
          { id: 'c4', label: 'Un solo turno', visible: false, inputs: { shifts: [['A', 'B', 'A']] }, expected: ['A', 'B'] },
        ],
      },
      {
        id: 's2-l30-q4',
        conceptId: 's2-l30-sets-algebra',
        role: 'debug',
        difficulty: 2,
        domain: 'nomina',
        title: 'Corregir auditoría de discrepancias entre planillas',
        prompt: 'La función `plan_discrepancies(hr_ids, payroll_ids)` debe devolver un **`set`** con los IDs que aparecen en exactamente UNA de las dos listas (faltantes en nómina o fantasma en nómina, excluyendo a los que están en ambas). Corrige el operador de conjunto.',
        outputVar: 'return',
        entryPoint: 'plan_discrepancies',
        returnType: 'set',
        astRules: { requireSet: true },
        starterCode: `def plan_discrepancies(hr_ids, payroll_ids):
    return set(hr_ids) | set(payroll_ids)`,
        solutionCode: `def plan_discrepancies(hr_ids, payroll_ids):
    return set(hr_ids) ^ set(payroll_ids)`,
        hints: [
          'La unión `|` incluye también los IDs presentes en ambas listas.',
          'La operación que selecciona lo exclusivo de una lista u otra es la **diferencia simétrica** (`^`).',
          'Cambia `|` por `^`.',
        ],
        cases: [
          { id: 'c1', label: 'Un faltante y un sobrante', visible: true, inputs: { hr_ids: ['E1', 'E2', 'E3'], payroll_ids: ['E2', 'E3', 'E4'] }, expected: ['E1', 'E4'] },
          { id: 'c2', label: 'Planillas idénticas', visible: true, inputs: { hr_ids: ['E1', 'E2'], payroll_ids: ['E2', 'E1'] }, expected: [] },
          { id: 'c3', label: 'Sin solapamiento', visible: false, inputs: { hr_ids: ['A'], payroll_ids: ['B'] }, expected: ['A', 'B'] },
          { id: 'c4', label: 'Ambas vacías', visible: false, inputs: { hr_ids: [], payroll_ids: [] }, expected: [] },
        ],
      },
      {
        id: 's2-l30-q5',
        conceptId: 's2-l30-sets-algebra',
        role: 'core',
        difficulty: 2,
        domain: 'logs_api',
        title: 'Similitud de Jaccard entre etiquetas de incidentes',
        prompt: 'Define `jaccard_similarity(tags_a, tags_b)` que calcule la similitud de Jaccard entre los dos conjuntos de etiquetas: `len(A & B) / len(A | B)`, redondeada a 2 decimales. Si ambos conjuntos están vacíos, devuelve `1.0`.',
        outputVar: 'return',
        entryPoint: 'jaccard_similarity',
        astRules: { requireSet: true },
        starterCode: `def jaccard_similarity(tags_a, tags_b):
    pass`,
        solutionCode: `def jaccard_similarity(tags_a, tags_b):
    set_a = set(tags_a)
    set_b = set(tags_b)
    union_set = set_a | set_b
    if len(union_set) == 0:
        return 1.0
    inter_set = set_a & set_b
    return round(len(inter_set) / len(union_set), 2)`,
        hints: [
          'Convierte ambas listas a conjuntos `set_a` y `set_b`.',
          'Calcula `union_set = set_a | set_b`; si está vacía devuelve `1.0` para evitar dividir por cero.',
          'Divide `len(set_a & set_b) / len(union_set)` y redondea a 2 decimales.',
        ],
        cases: [
          { id: 'c1', label: 'Solapamiento parcial', visible: true, inputs: { tags_a: ['db', 'timeout', 'api'], tags_b: ['api', 'timeout', 'cache'] }, expected: 0.5, approx: true },
          { id: 'c2', label: 'Sin etiquetas en común', visible: true, inputs: { tags_a: ['a'], tags_b: ['b'] }, expected: 0.0, approx: true },
          { id: 'c3', label: 'Ambos vacíos', visible: false, inputs: { tags_a: [], tags_b: [] }, expected: 1.0, approx: true },
          { id: 'c4', label: 'Idénticos con duplicados', visible: false, inputs: { tags_a: ['x', 'x', 'y'], tags_b: ['y', 'x'] }, expected: 1.0, approx: true },
        ],
      },
      {
        id: 's2-l30-q6',
        conceptId: 's2-l30-sets-algebra',
        role: 'review',
        difficulty: 3,
        domain: 'logistica',
        title: 'Reporte de conciliación de inventario',
        prompt: 'Define `audit_inventory(expected_skus, counted_skus)` que devuelva un diccionario con tres claves:\n- `"matched"`: cantidad entera de SKUs presentes en ambas listas,\n- `"missing"`: lista ordenada alfabéticamente de SKUs esperados que faltaron,\n- `"unexpected"`: lista ordenada alfabéticamente de SKUs contados que no se esperaban.',
        outputVar: 'return',
        entryPoint: 'audit_inventory',
        astRules: { requireSet: true },
        starterCode: `def audit_inventory(expected_skus, counted_skus):
    pass`,
        solutionCode: `def audit_inventory(expected_skus, counted_skus):
    exp_set = set(expected_skus)
    cnt_set = set(counted_skus)
    return {
        "matched": len(exp_set & cnt_set),
        "missing": sorted(exp_set - cnt_set),
        "unexpected": sorted(cnt_set - exp_set),
    }`,
        hints: [
          'Convierte `expected_skus` y `counted_skus` en conjuntos `exp_set` y `cnt_set`.',
          'Usa `&` para `"matched"`, `exp_set - cnt_set` para `"missing"` y `cnt_set - exp_set` para `"unexpected"`.',
          'Aplica `sorted(...)` a las diferencias para obtener listas ordenadas alfabéticamente.',
        ],
        cases: [
          { id: 'c1', label: 'Faltantes y sobrantes', visible: true, inputs: { expected_skus: ['B', 'A', 'C'], counted_skus: ['C', 'D', 'A'] }, expected: { matched: 2, missing: ['B'], unexpected: ['D'] } },
          { id: 'c2', label: 'Conciliación perfecta', visible: true, inputs: { expected_skus: ['X', 'Y'], counted_skus: ['Y', 'X', 'X'] }, expected: { matched: 2, missing: [], unexpected: [] } },
          { id: 'c3', label: 'Todo vacío', visible: false, inputs: { expected_skus: [], counted_skus: [] }, expected: { matched: 0, missing: [], unexpected: [] } },
          { id: 'c4', label: 'Orden alfabético en listas', visible: false, inputs: { expected_skus: ['Z', 'M', 'A'], counted_skus: ['Q', 'B'] }, expected: { matched: 0, missing: ['A', 'M', 'Z'], unexpected: ['B', 'Q'] } },
        ],
      },
    ],
  },
];
