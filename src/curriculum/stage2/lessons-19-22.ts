import type { LessonSpec } from '../../types/domain';

export const LESSONS_19_TO_22: LessonSpec[] = [
  // =========================================================================
  // L19: Bucle for y Patrones de Acumulación
  // =========================================================================
  {
    conceptId: 's2-l19-for-acumuladores',
    introMarkdown: [
      'El bucle `for item in sequence:` recorre directamente los **elementos** de una lista o string sin necesidad de manejar índices manuales. Es la pieza central para cuatro patrones universales: **acumular** (sumar/contar), **filtrar** (quedarse solo con los que cumplen una condición), **transformar** (mapear cada elemento a uno nuevo) y **buscar extremos** (máximo o mínimo).',
      'El error más clásico al buscar un máximo o mínimo con `for` es inicializar `best = 0`: si todos los números son negativos (por ejemplo temperaturas `[-8, -3, -12]`), devolverías `0` que ni siquiera estaba en los datos.',
      'La forma segura es comprobar primero si la secuencia está vacía (retornar `None`), o inicializar `best = items[0]` (o `best = None` y actualizar cuando `best is None or x > best`).',
    ],
    mentalModelBox: {
      title: 'Modelo mental: 4 patrones del acumulador',
      points: [
        '**Suma / Conteo**: inicializa `total = 0` antes del bucle y actualiza dentro con `+=`.',
        '**Filtrado / Transformación**: inicializa `out = []` antes del bucle y usa `out.append(...)` dentro.',
        '**Extremos (máx / mín)**: nunca inicialices en `0`; usa el primer elemento o `None` tras validar lista vacía.',
      ],
    },
    workedExample: {
      title: 'Filtrar y acumular lecturas válidas',
      caption: 'Ignora valores `None` mientras cuentas cuántas lecturas válidas superan el umbral.',
      code: `def count_alerts(readings, threshold):
    alerts = 0
    for val in readings:
        if val is not None and val >= threshold:
            alerts += 1
    return alerts

hits = count_alerts([18, None, 32, 29, 41], 30)`,
      inputs: {},
    },
    quickRecap: 'Todo acumulador se inicializa antes del `for` y se actualiza en cada iteración. Para extremos (máx/mín), nunca asumas que `0` es una cota válida: valida lista vacía y parte del primer dato válido.',
    predictions: [
      {
        id: 's2-l19-p1',
        prompt: '¿Qué devuelve `find_max([-10, -4, -7])` con este código?',
        code: `def find_max(nums):
    best = 0
    for n in nums:
        if n > best:
            best = n
    return best`,
        options: ['-4', '-10', '0', 'None'],
        correctIndex: 2,
        explanation: 'Como `best` empezó en `0` y ningún número negativo es mayor que `0`, nunca se actualiza y devuelve `0` erróneamente.',
      },
      {
        id: 's2-l19-p2',
        prompt: '¿Qué valor tiene `out` al terminar el bucle?',
        code: `out = []
for code in ["ok", "ERR", "warn", "err"]:
    if code.lower() == "err":
        out.append(code.upper())`,
        options: ['["ERR", "ERR"]', '["ERR", "err"]', '["ERR"]', '[]'],
        correctIndex: 0,
        explanation: 'Tanto `"ERR"` como `"err"` cumplen `code.lower() == "err"`, y ambos se añaden convertidos a mayúsculas: `["ERR", "ERR"]`.',
      },
    ],
    problems: [
      {
        id: 's2-l19-q1',
        conceptId: 's2-l19-for-acumuladores',
        role: 'core',
        difficulty: 1,
        domain: 'logistica',
        title: 'Peso total de paquetes válidos',
        prompt: 'Define `total_valid_weight(weights)` que recorra la lista `weights` con un bucle `for` y sume únicamente los valores que no sean `None` y sean mayores que `0`. Devuelve el total como `float` redondeado a 2 decimales (o `0.0` si no hay ninguno válido).',
        outputVar: 'return',
        entryPoint: 'total_valid_weight',
        astRules: { requireFor: true },
        starterCode: `def total_valid_weight(weights):
    pass`,
        solutionCode: `def total_valid_weight(weights):
    total = 0.0
    for w in weights:
        if w is not None and w > 0:
            total += w
    return round(total, 2)`,
        hints: [
          'Inicializa `total = 0.0` antes del bucle `for`.',
          'Comprueba `w is not None and w > 0` antes de sumar para evitar `TypeError` con `None`.',
          'Al salir del bucle, devuelve `round(total, 2)`.',
        ],
        cases: [
          { id: 'c1', label: 'Mezcla con None y negativos', visible: true, inputs: { weights: [2.5, null, -1.0, 3.25, 0] }, expected: 5.75, approx: true },
          { id: 'c2', label: 'Lista vacía', visible: true, inputs: { weights: [] }, expected: 0.0, approx: true },
          { id: 'c3', label: 'Todos inválidos', visible: false, inputs: { weights: [null, 0, -4.5] }, expected: 0.0, approx: true },
          { id: 'c4', label: 'Decimales largos', visible: false, inputs: { weights: [0.1, 0.2, 0.3] }, expected: 0.6, approx: true },
        ],
        antiSolutions: [
          {
            name: 'sum_fails_on_none',
            code: `def total_valid_weight(weights):
    return 0.0 if not weights else round(float(sum(weights)), 2)`,
            expectedDiagnostic: 'TYPE_ERROR_NONE_OP',
          },
          {
            name: 'missing_for_on_clean_case',
            code: `def total_valid_weight(weights):
    total = 0.0
    i = 0
    while i < len(weights):
        w = weights[i]
        if w is not None and w > 0:
            total += w
        i += 1
    return round(total, 2)`,
            expectedDiagnostic: 'AST_REQUIRED_FOR',
          },
        ],
      },
      {
        id: 's2-l19-q2',
        conceptId: 's2-l19-for-acumuladores',
        role: 'core',
        difficulty: 1,
        domain: 'logs_api',
        title: 'Normalizar y filtrar etiquetas no vacías',
        prompt: 'Define `clean_tags(raw_tags)` que reciba una lista de strings, limpie espacios en los extremos y convierta cada etiqueta a minúsculas. Omite cualquier etiqueta que quede vacía tras limpiar. No modifiques la lista original.',
        outputVar: 'return',
        entryPoint: 'clean_tags',
        checkImmutability: true,
        astRules: { requireFor: true },
        starterCode: `def clean_tags(raw_tags):
    pass`,
        solutionCode: `def clean_tags(raw_tags):
    cleaned = []
    for tag in raw_tags:
        normalized = tag.strip().lower()
        if normalized != "":
            cleaned.append(normalized)
    return cleaned`,
        hints: [
          'Crea una nueva lista vacía `cleaned = []` antes del bucle.',
          'Dentro del `for`, aplica `.strip().lower()` a cada string.',
          'Solo agrega con `.append()` cuando el resultado no sea `""`.',
        ],
        cases: [
          { id: 'c1', label: 'Etiquetas sucias', visible: true, inputs: { raw_tags: [' Auth ', '  ', 'API', '\tCache\n'] }, expected: ['auth', 'api', 'cache'] },
          { id: 'c2', label: 'Todas vacías', visible: true, inputs: { raw_tags: ['', '   '] }, expected: [] },
          { id: 'c3', label: 'Lista vacía', visible: false, inputs: { raw_tags: [] }, expected: [] },
          { id: 'c4', label: 'Preserva duplicados', visible: false, inputs: { raw_tags: ['Db', 'db'] }, expected: ['db', 'db'] },
        ],
      },
      {
        id: 's2-l19-q3',
        conceptId: 's2-l19-for-acumuladores',
        role: 'core',
        difficulty: 2,
        domain: 'sensores',
        title: 'Temperatura máxima real (con negativos y None)',
        prompt: 'Define `max_valid_temp(readings)` que recorra `readings` con un bucle `for` y devuelva la temperatura más alta entre los elementos que no sean `None`. Si no existe ninguna lectura válida, devuelve `None`.',
        outputVar: 'return',
        entryPoint: 'max_valid_temp',
        astRules: { requireFor: true },
        starterCode: `def max_valid_temp(readings):
    pass`,
        solutionCode: `def max_valid_temp(readings):
    best = None
    for val in readings:
        if val is None:
            continue
        if best is None or val > best:
            best = val
    return best`,
        hints: [
          'Inicializa `best = None` (nunca `0`, porque las temperaturas pueden ser todas negativas).',
          'Ignora cada elemento que sea `None`.',
          'Actualiza `best = val` cuando `best is None` o cuando `val > best`.',
        ],
        cases: [
          { id: 'c1', label: 'Todas negativas', visible: true, inputs: { readings: [-15.0, -3.5, -9.0] }, expected: -3.5, approx: true },
          { id: 'c2', label: 'Con None intercalados', visible: true, inputs: { readings: [null, -2.0, null, 0.0, -5.0] }, expected: 0.0, approx: true },
          { id: 'c3', label: 'Solo None', visible: false, inputs: { readings: [null, null] }, expected: null },
          { id: 'c4', label: 'Lista vacía', visible: false, inputs: { readings: [] }, expected: null },
        ],
      },
      {
        id: 's2-l19-q4',
        conceptId: 's2-l19-for-acumuladores',
        role: 'debug',
        difficulty: 2,
        domain: 'nomina',
        title: 'Corregir promedio de salarios por departamento',
        prompt: 'La función `average_above_min(salaries, min_salary)` debe devolver el promedio (redondeado a 2 decimales) de todos los salarios mayores o iguales a `min_salary`. Si ningún salario cumple la condición, debe devolver `None`. Corrige los fallos de la implementación.',
        outputVar: 'return',
        entryPoint: 'average_above_min',
        astRules: { requireFor: true },
        starterCode: `def average_above_min(salaries, min_salary):
    total = 0
    for s in salaries:
        if s > min_salary:
            total += s
    return round(total / len(salaries), 2)`,
        solutionCode: `def average_above_min(salaries, min_salary):
    total = 0.0
    count = 0
    for s in salaries:
        if s >= min_salary:
            total += s
            count += 1
    if count == 0:
        return None
    return round(total / count, 2)`,
        hints: [
          'El enunciado dice "mayores o iguales" (`>=`), no estrictamente mayores.',
          'El denominador debe ser la cantidad de salarios filtrados (`count`), no `len(salaries)`.',
          'Si `count == 0`, devuelve `None` antes de dividir para evitar `ZeroDivisionError`.',
        ],
        cases: [
          { id: 'c1', label: 'Filtra y promedia', visible: true, inputs: { salaries: [1200, 2000, 2500, 3000], min_salary: 2000 }, expected: 2500.0, approx: true },
          { id: 'c2', label: 'Ninguno cumple', visible: true, inputs: { salaries: [900, 1100], min_salary: 1500 }, expected: null },
          { id: 'c3', label: 'Lista vacía', visible: false, inputs: { salaries: [], min_salary: 1000 }, expected: null },
          { id: 'c4', label: 'Exacto en el límite', visible: false, inputs: { salaries: [1500, 1500, 1000], min_salary: 1500 }, expected: 1500.0, approx: true },
        ],
      },
      {
        id: 's2-l19-q5',
        conceptId: 's2-l19-for-acumuladores',
        role: 'core',
        difficulty: 2,
        domain: 'logistica',
        title: 'Suma acumulada (running total) de inventario',
        prompt: 'Define `running_totals(deltas)` que reciba una lista de cambios diarios de inventario (positivos o negativos) y devuelva una nueva lista donde cada posición contenga el saldo acumulado hasta ese día. No modifiques `deltas`.',
        outputVar: 'return',
        entryPoint: 'running_totals',
        checkImmutability: true,
        astRules: { requireFor: true },
        starterCode: `def running_totals(deltas):
    pass`,
        solutionCode: `def running_totals(deltas):
    totals = []
    acc = 0
    for change in deltas:
        acc += change
        totals.append(acc)
    return totals`,
        hints: [
          'Mantén dos acumuladores: un entero `acc = 0` y una lista `totals = []`.',
          'En cada iteración suma `change` a `acc` y agrega `acc` a `totals`.',
          'Si `deltas` está vacía, el bucle no se ejecuta y devuelves `[]`.',
        ],
        cases: [
          { id: 'c1', label: 'Entradas y salidas', visible: true, inputs: { deltas: [10, -3, 5, -12] }, expected: [10, 7, 12, 0] },
          { id: 'c2', label: 'Lista vacía', visible: true, inputs: { deltas: [] }, expected: [] },
          { id: 'c3', label: 'Un solo día negativo', visible: false, inputs: { deltas: [-4] }, expected: [-4] },
          { id: 'c4', label: 'Cambios en cero', visible: false, inputs: { deltas: [0, 5, 0] }, expected: [0, 5, 5] },
        ],
      },
      {
        id: 's2-l19-q6',
        conceptId: 's2-l19-for-acumuladores',
        role: 'review',
        difficulty: 3,
        domain: 'logs_api',
        title: 'Racha más larga de peticiones exitosas',
        prompt: 'Define `longest_ok_streak(statuses)` que reciba una lista de códigos HTTP enteros y devuelva la longitud de la racha consecutiva más larga de códigos exitosos (entre `200` y `299`, inclusive). Si no hay ninguno exitoso, devuelve `0`.',
        outputVar: 'return',
        entryPoint: 'longest_ok_streak',
        astRules: { requireFor: true },
        starterCode: `def longest_ok_streak(statuses):
    pass`,
        solutionCode: `def longest_ok_streak(statuses):
    best = 0
    current = 0
    for code in statuses:
        if 200 <= code <= 299:
            current += 1
            if current > best:
                best = current
        else:
            current = 0
    return best`,
        hints: [
          'Lleva dos contadores: `current` (racha actual) y `best` (máxima racha vista hasta ahora).',
          'Cuando `200 <= code <= 299`, incrementa `current` y actualiza `best` si `current > best`.',
          'Si el código no está en el rango `200..299`, reinicia `current = 0`.',
        ],
        cases: [
          { id: 'c1', label: 'Dos rachas separadas', visible: true, inputs: { statuses: [200, 201, 500, 200, 204, 200, 404] }, expected: 3 },
          { id: 'c2', label: 'Racha hasta el final', visible: true, inputs: { statuses: [500, 200, 200, 299, 201] }, expected: 4 },
          { id: 'c3', label: 'Sin éxitos', visible: false, inputs: { statuses: [404, 500, 503] }, expected: 0 },
          { id: 'c4', label: 'Lista vacía', visible: false, inputs: { statuses: [] }, expected: 0 },
        ],
      },
    ],
  },

  // =========================================================================
  // L20: Secuencias con range() y Límites
  // =========================================================================
  {
    conceptId: 's2-l20-range',
    introMarkdown: [
      'Cuando necesitas repetir una acción `n` veces, generar una serie aritmética, o recorrer posiciones vecinas (`i` y `i + 1`) de una lista, Python ofrece `range(stop)` y `range(start, stop, step)`.',
      'Igual que en el slicing, **`stop` siempre es exclusivo**: `range(5)` produce `0, 1, 2, 3, 4` (cinco números, terminando en `4`). Para incluir el extremo `n`, debes pasar `n + 1` (`range(1, n + 1)`).',
      'También puedes contar hacia atrás con un paso negativo (`range(5, 0, -1)` genera `5, 4, 3, 2, 1`), recordando que el `stop` también es exclusivo en reversa.',
    ],
    mentalModelBox: {
      title: 'Modelo mental: intervalo semiabierto [start, stop)',
      points: [
        '`range(n)` produce exactamente `n` enteros: `0, 1, ..., n - 1`.',
        'Para incluir ambos extremos `[a, b]`, usa `range(a, b + 1)` (o `range(a, b - 1, -1)` si bajas).',
        'Para comparar pares adyacentes `(xs[i], xs[i + 1])`, itera sobre `range(len(xs) - 1)` para evitar `IndexError`.',
      ],
    },
    workedExample: {
      title: 'Diferencias entre lecturas consecutivas con range()',
      caption: 'Al llegar solo hasta `len(temps) - 1`, `temps[i + 1]` siempre existe sin riesgo de `IndexError`.',
      code: `def step_deltas(temps):
    deltas = []
    for i in range(len(temps) - 1):
        deltas.append(temps[i + 1] - temps[i])
    return deltas

changes = step_deltas([20, 23, 21, 25])`,
      inputs: {},
    },
    quickRecap: '`range(start, stop, step)` siempre excluye `stop`. Para incluir `end` usa `end + 1`; para pares consecutivos usa `range(len(xs) - 1)` para no salirte de rango.',
    predictions: [
      {
        id: 's2-l20-p1',
        prompt: '¿Qué lista produce `list(range(10, 2, -3))`?',
        code: `seq = list(range(10, 2, -3))`,
        options: ['[10, 7, 4, 1]', '[10, 7, 4]', '[10, 7, 4, 2]', '[]'],
        correctIndex: 1,
        explanation: 'Empieza en `10`, resta `3` (`7`, `4`) y se detiene antes de bajar o igualar `2`: `[10, 7, 4]`.',
      },
      {
        id: 's2-l20-p2',
        prompt: 'Si `nums = [5, 8, 12]`, ¿cuántas veces corre `for i in range(len(nums) - 1):`?',
        code: `nums = [5, 8, 12]
pairs = 0
for i in range(len(nums) - 1):
    pairs += 1`,
        options: ['1', '2', '3', 'IndexError'],
        correctIndex: 1,
        explanation: '`len(nums) - 1` es `2`, así que `range(2)` produce `i = 0` e `i = 1` (exactamente los 2 pares adyacentes).',
      },
    ],
    problems: [
      {
        id: 's2-l20-q1',
        conceptId: 's2-l20-range',
        role: 'core',
        difficulty: 1,
        domain: 'logistica',
        title: 'Generar códigos de lote consecutivos',
        prompt: 'Define `generate_lot_ids(prefix, start, count)` que use `range()` para devolver una lista de `count` códigos con el formato `"{prefix}-{num}"` empezando en `start`. Si `count <= 0`, devuelve `[]`.',
        outputVar: 'return',
        entryPoint: 'generate_lot_ids',
        astRules: { requireRange: true, requireFor: true },
        starterCode: `def generate_lot_ids(prefix, start, count):
    pass`,
        solutionCode: `def generate_lot_ids(prefix, start, count):
    if count <= 0:
        return []
    lots = []
    for num in range(start, start + count):
        lots.append(f"{prefix}-{num}")
    return lots`,
        hints: [
          'Si `count <= 0`, devuelve `[]` inmediatamente.',
          'Usa `range(start, start + count)` para generar exactamente `count` números consecutivos.',
          'Formatea cada código con `f"{prefix}-{num}"` y agrégalo a la lista.',
        ],
        cases: [
          { id: 'c1', label: '3 lotes desde 100', visible: true, inputs: { prefix: 'LOT', start: 100, count: 3 }, expected: ['LOT-100', 'LOT-101', 'LOT-102'] },
          { id: 'c2', label: 'count cero', visible: true, inputs: { prefix: 'BOX', start: 1, count: 0 }, expected: [] },
          { id: 'c3', label: 'Un solo lote', visible: false, inputs: { prefix: 'SKU', start: 50, count: 1 }, expected: ['SKU-50'] },
          { id: 'c4', label: 'count negativo', visible: false, inputs: { prefix: 'LOT', start: 10, count: -2 }, expected: [] },
        ],
        antiSolutions: [
          {
            name: 'while_without_range',
            code: `def generate_lot_ids(prefix, start, count):
    lots = []
    i = 0
    while i < count:
        lots.append(f"{prefix}-{start + i}")
        i += 1
    return lots`,
            expectedDiagnostic: 'AST_REQUIRED_FOR',
          },
        ],
      },
      {
        id: 's2-l20-q2',
        conceptId: 's2-l20-range',
        role: 'core',
        difficulty: 1,
        domain: 'sensores',
        title: 'Cuenta regresiva de muestreo por pasos',
        prompt: 'Define `countdown(start, step)` que use `range()` para devolver una lista descendente desde `start` hasta `1` (inclusive, nunca incluyendo `0` ni negativos), disminuyendo de `step` en `step`. Si `start <= 0` o `step <= 0`, devuelve `[]`.',
        outputVar: 'return',
        entryPoint: 'countdown',
        astRules: { requireRange: true },
        starterCode: `def countdown(start, step):
    pass`,
        solutionCode: `def countdown(start, step):
    if start <= 0 or step <= 0:
        return []
    seq = []
    for n in range(start, 0, -step):
        seq.append(n)
    return seq`,
        hints: [
          'Valida `start <= 0 or step <= 0` devolviendo `[]`.',
          'En `range(start, 0, -step)`, el límite `0` es exclusivo, por lo que `1` sí se incluye si cae en la secuencia.',
          'Recorre el `range` con `for` o conviértelo a lista con `list(range(...))`.',
        ],
        cases: [
          { id: 'c1', label: 'Paso de 2', visible: true, inputs: { start: 7, step: 2 }, expected: [7, 5, 3, 1] },
          { id: 'c2', label: 'Paso de 3', visible: true, inputs: { start: 10, step: 3 }, expected: [10, 7, 4, 1] },
          { id: 'c3', label: 'Paso par desde par', visible: false, inputs: { start: 6, step: 2 }, expected: [6, 4, 2] },
          { id: 'c4', label: 'Start cero', visible: false, inputs: { start: 0, step: 1 }, expected: [] },
        ],
      },
      {
        id: 's2-l20-q3',
        conceptId: 's2-l20-range',
        role: 'core',
        difficulty: 2,
        domain: 'sensores',
        title: 'Detectar saltos bruscos consecutivos',
        prompt: 'Define `count_spikes(readings, max_jump)` que cuente cuántas veces la diferencia absoluta entre una lectura y la inmediatamente siguiente es **estrictamente mayor** que `max_jump`. Si hay menos de 2 lecturas, devuelve `0`.',
        outputVar: 'return',
        entryPoint: 'count_spikes',
        astRules: { requireRange: true, requireFor: true },
        starterCode: `def count_spikes(readings, max_jump):
    pass`,
        solutionCode: `def count_spikes(readings, max_jump):
    spikes = 0
    for i in range(len(readings) - 1):
        if abs(readings[i + 1] - readings[i]) > max_jump:
            spikes += 1
    return spikes`,
        hints: [
          'Usa `range(len(readings) - 1)` para comparar `readings[i]` con `readings[i + 1]` sin `IndexError`.',
          'Aplica `abs(readings[i + 1] - readings[i])` porque el salto puede ser hacia arriba o hacia abajo.',
          'Con listas de 0 o 1 elementos, `range(0)` o `range(-1)` simplemente no itera y devuelve `0`.',
        ],
        cases: [
          { id: 'c1', label: 'Saltos positivos y negativos', visible: true, inputs: { readings: [20, 22, 35, 34, 10], max_jump: 10 }, expected: 2 },
          { id: 'c2', label: 'Salto igual al límite no cuenta', visible: true, inputs: { readings: [10, 20, 10], max_jump: 10 }, expected: 0 },
          { id: 'c3', label: 'Una sola lectura', visible: false, inputs: { readings: [42], max_jump: 5 }, expected: 0 },
          { id: 'c4', label: 'Lista vacía', visible: false, inputs: { readings: [], max_jump: 1 }, expected: 0 },
        ],
      },
      {
        id: 's2-l20-q4',
        conceptId: 's2-l20-range',
        role: 'debug',
        difficulty: 2,
        domain: 'nomina',
        title: 'Corregir suma inclusiva de bonos por nivel',
        prompt: 'La función `sum_tier_points(low_tier, high_tier)` debe sumar todos los enteros desde `low_tier` hasta `high_tier` **inclusive** que sean múltiplos de `5`. Si `low_tier > high_tier`, devuelve `0`. Corrige el error de límite.',
        outputVar: 'return',
        entryPoint: 'sum_tier_points',
        astRules: { requireRange: true, requireFor: true },
        starterCode: `def sum_tier_points(low_tier, high_tier):
    total = 0
    for tier in range(low_tier, high_tier):
        if tier % 5 == 0:
            total += tier
    return total`,
        solutionCode: `def sum_tier_points(low_tier, high_tier):
    total = 0
    for tier in range(low_tier, high_tier + 1):
        if tier % 5 == 0:
            total += tier
    return total`,
        hints: [
          'En `range(low_tier, high_tier)`, el extremo superior `high_tier` queda excluido.',
          'Cambia el límite superior a `high_tier + 1` para incluir `high_tier` si es múltiplo de 5.',
          'Cuando `low_tier > high_tier`, `range(low_tier, high_tier + 1)` queda vacío y devuelve `0`.',
        ],
        cases: [
          { id: 'c1', label: 'Extremo superior múltiplo de 5', visible: true, inputs: { low_tier: 5, high_tier: 15 }, expected: 30 },
          { id: 'c2', label: 'Rango de un solo valor', visible: true, inputs: { low_tier: 10, high_tier: 10 }, expected: 10 },
          { id: 'c3', label: 'Sin múltiplos en rango', visible: false, inputs: { low_tier: 1, high_tier: 4 }, expected: 0 },
          { id: 'c4', label: 'Rango invertido', visible: false, inputs: { low_tier: 20, high_tier: 10 }, expected: 0 },
        ],
      },
      {
        id: 's2-l20-q5',
        conceptId: 's2-l20-range',
        role: 'core',
        difficulty: 2,
        domain: 'logs_api',
        title: 'Dividir lista de eventos en lotes (chunks)',
        prompt: 'Define `chunk_events(events, batch_size)` que use `range()` para dividir `events` en sublistas consecutivas de tamaño máximo `batch_size` (la última puede ser más corta). Si `batch_size <= 0`, devuelve `[]`. No modifiques `events`.',
        outputVar: 'return',
        entryPoint: 'chunk_events',
        checkImmutability: true,
        astRules: { requireRange: true, requireFor: true },
        starterCode: `def chunk_events(events, batch_size):
    pass`,
        solutionCode: `def chunk_events(events, batch_size):
    if batch_size <= 0:
        return []
    batches = []
    for i in range(0, len(events), batch_size):
        batches.append(events[i : i + batch_size])
    return batches`,
        hints: [
          'Valida `batch_size <= 0` para evitar `ValueError` en `range` o bucle inválido.',
          'Avanza el índice `i` de `batch_size` en `batch_size` usando `range(0, len(events), batch_size)`.',
          'En cada paso agrega el slice `events[i : i + batch_size]`.',
        ],
        cases: [
          { id: 'c1', label: 'Último lote parcial', visible: true, inputs: { events: ['e1', 'e2', 'e3', 'e4', 'e5'], batch_size: 2 }, expected: [['e1', 'e2'], ['e3', 'e4'], ['e5']] },
          { id: 'c2', label: 'División exacta', visible: true, inputs: { events: [1, 2, 3, 4], batch_size: 2 }, expected: [[1, 2], [3, 4]] },
          { id: 'c3', label: 'Lista vacía', visible: false, inputs: { events: [], batch_size: 3 }, expected: [] },
          { id: 'c4', label: 'batch_size inválido', visible: false, inputs: { events: [1, 2], batch_size: 0 }, expected: [] },
        ],
      },
      {
        id: 's2-l20-q6',
        conceptId: 's2-l20-range',
        role: 'review',
        difficulty: 3,
        domain: 'sensores',
        title: 'Media móvil de ventana fija',
        prompt: 'Define `moving_averages(values, window)` que use `range()` para devolver una lista con el promedio (redondeado a 2 decimales) de cada ventana contigua de longitud `window`. Si `window <= 0` o `window > len(values)`, devuelve `[]`.',
        outputVar: 'return',
        entryPoint: 'moving_averages',
        checkImmutability: true,
        astRules: { requireRange: true, requireFor: true },
        starterCode: `def moving_averages(values, window):
    pass`,
        solutionCode: `def moving_averages(values, window):
    if window <= 0 or window > len(values):
        return []
    avgs = []
    for i in range(len(values) - window + 1):
        chunk = values[i : i + window]
        avgs.append(round(sum(chunk) / window, 2))
    return avgs`,
        hints: [
          'Si `len(values) == 5` y `window == 3`, hay `5 - 3 + 1 = 3` ventanas válidas (índices de inicio `0, 1, 2`).',
          'Por eso el rango exacto es `range(len(values) - window + 1)`.',
          'Calcula el promedio de cada sublista `values[i : i + window]` con `round(sum(chunk) / window, 2)`.',
        ],
        cases: [
          { id: 'c1', label: 'Ventana de 3', visible: true, inputs: { values: [10, 20, 30, 40], window: 3 }, expected: [20.0, 30.0] },
          { id: 'c2', label: 'Ventana igual al total', visible: true, inputs: { values: [5, 10, 15], window: 3 }, expected: [10.0] },
          { id: 'c3', label: 'Ventana mayor al total', visible: false, inputs: { values: [1, 2], window: 4 }, expected: [] },
          { id: 'c4', label: 'Ventana de 2 con decimales', visible: false, inputs: { values: [1, 2, 4], window: 2 }, expected: [1.5, 3.0] },
        ],
      },
    ],
  },

  // =========================================================================
  // L21: Iteración Idiomática: enumerate() y zip()
  // =========================================================================
  {
    conceptId: 's2-l21-enumerate-zip',
    introMarkdown: [
      'Escribir `for i in range(len(items)):` solo para leer `items[i]` y su posición es propenso a errores y poco idiomático en Python. Para obtener índice y elemento juntos existe **`enumerate(items, start=0)`**, que entrega pares `(index, item)` limpios.',
      'Cuando necesitas recorrer **dos o más secuencias en paralelo** (por ejemplo `prices` y `quantities`), **`zip(a, b)`** empareja los elementos posición a posición: `for price, qty in zip(prices, quantities):`.',
      'Recuerda un detalle clave de `zip()`: si las secuencias tienen distinta longitud, **`zip()` se detiene en la más corta** y descarta silenciosamente los elementos sobrantes de la más larga.',
    ],
    mentalModelBox: {
      title: 'Modelo mental: iterar sin contadores manuales',
      points: [
        '`enumerate(seq, start=1)` te da numeración natural (1, 2, 3...) sin sumar `+ 1` manualmente.',
        '`zip(seq_a, seq_b)` empareja secuencias paralelas y se detiene al agotarse la más corta.',
        'Puedes combinar ambos: `for idx, (a, b) in enumerate(zip(seq_a, seq_b)):`.',
      ],
    },
    workedExample: {
      title: 'Numerar ítems y multiplicar listas paralelas',
      caption: '`enumerate(..., start=1)` numera líneas desde 1 y `zip()` empareja precios con cantidades.',
      code: `def order_summary(items, prices, qtys):
    lines = []
    for num, (name, price, qty) in enumerate(zip(items, prices, qtys), start=1):
        lines.append(f"{num}. {name}: {price * qty}")
    return lines

report = order_summary(["Box", "Tape"], [12, 3], [2, 5])`,
      inputs: {},
    },
    quickRecap: 'Usa `enumerate()` en vez de `range(len(xs))` cuando necesites índice + valor, y `zip()` para recorrer colecciones paralelas teniendo presente que se detiene en la más corta.',
    predictions: [
      {
        id: 's2-l21-p1',
        prompt: '¿Cuántos pares produce `list(zip([1, 2, 3, 4], ["a", "b"]))`?',
        code: `pairs = list(zip([1, 2, 3, 4], ["a", "b"]))`,
        options: ['4 pares (rellena con None)', '2 pares: [(1, "a"), (2, "b")]', 'ValueError', 'IndexError'],
        correctIndex: 1,
        explanation: '`zip()` siempre se detiene al finalizar el iterable más corto, produciendo solo `[(1, "a"), (2, "b")]`.',
      },
      {
        id: 's2-l21-p2',
        prompt: '¿Qué valor guarda `first`?',
        code: `labels = ["CPU", "RAM"]
out = []
for idx, name in enumerate(labels, start=1):
    out.append(f"{idx}:{name}")
first = out[0]`,
        options: ['"0:CPU"', '"1:CPU"', '"CPU:1"', 'TypeError'],
        correctIndex: 1,
        explanation: 'Con `start=1`, el primer índice generado por `enumerate()` es `1`, por lo que `first` es `"1:CPU"`.',
      },
    ],
    problems: [
      {
        id: 's2-l21-q1',
        conceptId: 's2-l21-enumerate-zip',
        role: 'core',
        difficulty: 1,
        domain: 'logs_api',
        title: 'Encontrar índices de líneas con error',
        prompt: 'Define `error_line_numbers(lines)` que use `enumerate()` (empezando en `1`) para devolver una lista con los números de línea (base 1) cuyo contenido, tras limpiar espacios, comience con `"ERROR"`.',
        outputVar: 'return',
        entryPoint: 'error_line_numbers',
        astRules: { requireEnumerate: true, requireFor: true },
        starterCode: `def error_line_numbers(lines):
    pass`,
        solutionCode: `def error_line_numbers(lines):
    hits = []
    for line_no, text in enumerate(lines, start=1):
        if text.strip().startswith("ERROR"):
            hits.append(line_no)
    return hits`,
        hints: [
          'Usa `for line_no, text in enumerate(lines, start=1):` para obtener numeración desde 1.',
          'Limpia espacios con `text.strip()` antes de comprobar `.startswith("ERROR")`.',
          'Agrega `line_no` a la lista de resultados cuando coincida.',
        ],
        cases: [
          { id: 'c1', label: 'Dos errores', visible: true, inputs: { lines: ['INFO ok', ' ERROR db', 'WARN slow', 'ERROR timeout'] }, expected: [2, 4] },
          { id: 'c2', label: 'Sin errores', visible: true, inputs: { lines: ['INFO start', 'INFO end'] }, expected: [] },
          { id: 'c3', label: 'Lista vacía', visible: false, inputs: { lines: [] }, expected: [] },
          { id: 'c4', label: 'Error en primera línea', visible: false, inputs: { lines: ['ERROR boot'] }, expected: [1] },
        ],
        antiSolutions: [
          {
            name: 'manual_range_len',
            code: `def error_line_numbers(lines):
    hits = []
    for i in range(len(lines)):
        if lines[i].strip().startswith("ERROR"):
            hits.append(i + 1)
    return hits`,
            expectedDiagnostic: 'AST_REQUIRED_ENUMERATE',
          },
        ],
      },
      {
        id: 's2-l21-q2',
        conceptId: 's2-l21-enumerate-zip',
        role: 'core',
        difficulty: 1,
        domain: 'logistica',
        title: 'Valor total del carrito (producto punto)',
        prompt: 'Define `cart_total(prices, quantities)` que use `zip()` para multiplicar cada precio por su cantidad correspondiente y devolver la suma total redondeada a 2 decimales.',
        outputVar: 'return',
        entryPoint: 'cart_total',
        astRules: { requireZip: true, requireFor: true },
        starterCode: `def cart_total(prices, quantities):
    pass`,
        solutionCode: `def cart_total(prices, quantities):
    total = 0.0
    for price, qty in zip(prices, quantities):
        total += price * qty
    return round(total, 2)`,
        hints: [
          'Recorre ambas listas a la vez con `for price, qty in zip(prices, quantities):`.',
          'Acumula `price * qty` en `total = 0.0`.',
          'Devuelve `round(total, 2)`.',
        ],
        cases: [
          { id: 'c1', label: 'Tres productos', visible: true, inputs: { prices: [10.0, 2.5, 4.0], quantities: [2, 4, 1] }, expected: 34.0, approx: true },
          { id: 'c2', label: 'Carrito vacío', visible: true, inputs: { prices: [], quantities: [] }, expected: 0.0, approx: true },
          { id: 'c3', label: 'Longitudes distintas (zip corta)', visible: false, inputs: { prices: [5.0, 10.0, 99.0], quantities: [2, 1] }, expected: 20.0, approx: true },
          { id: 'c4', label: 'Cantidad cero', visible: false, inputs: { prices: [19.99, 5.5], quantities: [0, 2] }, expected: 11.0, approx: true },
        ],
        antiSolutions: [
          {
            name: 'manual_index_instead_of_zip',
            code: `def cart_total(prices, quantities):
    total = 0.0
    limit = min(len(prices), len(quantities))
    for i in range(limit):
        total += prices[i] * quantities[i]
    return round(total, 2)`,
            expectedDiagnostic: 'AST_REQUIRED_ZIP',
          },
        ],
      },
      {
        id: 's2-l21-q3',
        conceptId: 's2-l21-enumerate-zip',
        role: 'core',
        difficulty: 2,
        domain: 'sensores',
        title: 'Desviación máxima entre valor real y esperado',
        prompt: 'Define `max_abs_error(actuals, targets)` que use `zip()` para calcular el error absoluto `abs(actual - target)` de cada par y devuelva el mayor error encontrado. Si alguna lista está vacía, devuelve `None`.',
        outputVar: 'return',
        entryPoint: 'max_abs_error',
        astRules: { requireZip: true, requireFor: true },
        starterCode: `def max_abs_error(actuals, targets):
    pass`,
        solutionCode: `def max_abs_error(actuals, targets):
    worst = None
    for actual, target in zip(actuals, targets):
        diff = abs(actual - target)
        if worst is None or diff > worst:
            worst = diff
    return worst`,
        hints: [
          'Inicializa `worst = None` antes del bucle `for actual, target in zip(actuals, targets):`.',
          'En cada par calcula `diff = abs(actual - target)`.',
          'Si una lista está vacía, el bucle no corre y devuelves `None`.',
        ],
        cases: [
          { id: 'c1', label: 'Error máximo en medio', visible: true, inputs: { actuals: [10.0, 14.5, 20.2], targets: [10.0, 12.0, 20.0] }, expected: 2.5, approx: true },
          { id: 'c2', label: 'Sin error', visible: true, inputs: { actuals: [5, 8], targets: [5, 8] }, expected: 0, approx: true },
          { id: 'c3', label: 'Lista vacía', visible: false, inputs: { actuals: [], targets: [1, 2] }, expected: null },
          { id: 'c4', label: 'Valores negativos', visible: false, inputs: { actuals: [-10, -2], targets: [-6, -5] }, expected: 4, approx: true },
        ],
      },
      {
        id: 's2-l21-q4',
        conceptId: 's2-l21-enumerate-zip',
        role: 'debug',
        difficulty: 2,
        domain: 'nomina',
        title: 'Corregir listado numerado de empleados elegibles',
        prompt: 'La función `format_eligible(names, scores, min_score)` debe usar `zip()` y `enumerate()` para devolver strings `"#1 name"`, `"#2 name"`, etc., numerando **consecutivamente desde 1** solo a los empleados con `score >= min_score`. Corrige la numeración y el bucle.',
        outputVar: 'return',
        entryPoint: 'format_eligible',
        astRules: { requireZip: true, requireEnumerate: true },
        starterCode: `def format_eligible(names, scores, min_score):
    out = []
    for idx, (name, score) in enumerate(zip(names, scores)):
        if score >= min_score:
            out.append(f"#{idx} {name}")
    return out`,
        solutionCode: `def format_eligible(names, scores, min_score):
    eligible = []
    for name, score in zip(names, scores):
        if score >= min_score:
            eligible.append(name)
    out = []
    for rank, name in enumerate(eligible, start=1):
        out.append(f"#{rank} {name}")
    return out`,
        hints: [
          'En el código original, `idx` empieza en `0` y además incluye a los empleados descartados, dejando huecos como `#0`, `#2`.',
          'Filtra primero los nombres elegibles con `zip(names, scores)` y luego numéralos con `enumerate(eligible, start=1)`.',
          'Así la numeración siempre será `#1`, `#2`, `#3` sin saltos.',
        ],
        cases: [
          { id: 'c1', label: 'Salta descartados sin huecos', visible: true, inputs: { names: ['Ana', 'Bob', 'Cid'], scores: [70, 92, 85], min_score: 80 }, expected: ['#1 Bob', '#2 Cid'] },
          { id: 'c2', label: 'Todos elegibles', visible: true, inputs: { names: ['Li', 'Noa'], scores: [80, 95], min_score: 80 }, expected: ['#1 Li', '#2 Noa'] },
          { id: 'c3', label: 'Ninguno elegible', visible: false, inputs: { names: ['Ana'], scores: [50], min_score: 80 }, expected: [] },
          { id: 'c4', label: 'Listas vacías', visible: false, inputs: { names: [], scores: [], min_score: 10 }, expected: [] },
        ],
      },
      {
        id: 's2-l21-q5',
        conceptId: 's2-l21-enumerate-zip',
        role: 'core',
        difficulty: 2,
        domain: 'logs_api',
        title: 'Primer índice donde divergen dos trazas',
        prompt: 'Define `first_mismatch_index(expected_seq, actual_seq)` que use `enumerate()` y `zip()` para devolver el primer índice (base 0) donde los elementos difieren. Si coinciden en toda la longitud común: devuelve `None` si tienen la misma longitud, o la longitud de la más corta si una tiene elementos extra.',
        outputVar: 'return',
        entryPoint: 'first_mismatch_index',
        astRules: { requireEnumerate: true, requireZip: true },
        starterCode: `def first_mismatch_index(expected_seq, actual_seq):
    pass`,
        solutionCode: `def first_mismatch_index(expected_seq, actual_seq):
    for idx, (exp_val, act_val) in enumerate(zip(expected_seq, actual_seq)):
        if exp_val != act_val:
            return idx
    if len(expected_seq) != len(actual_seq):
        return min(len(expected_seq), len(actual_seq))
    return None`,
        hints: [
          'Itera con `for idx, (exp_val, act_val) in enumerate(zip(expected_seq, actual_seq)):` y retorna `idx` en la primera diferencia.',
          'Al terminar el bucle, recuerda que `zip()` solo comparó hasta la secuencia más corta.',
          'Si `len(expected_seq) != len(actual_seq)`, el primer punto de divergencia es `min(len(expected_seq), len(actual_seq))`.',
        ],
        cases: [
          { id: 'c1', label: 'Difieren en índice 2', visible: true, inputs: { expected_seq: ['A', 'B', 'C'], actual_seq: ['A', 'B', 'X'] }, expected: 2 },
          { id: 'c2', label: 'Idénticas', visible: true, inputs: { expected_seq: [1, 2, 3], actual_seq: [1, 2, 3] }, expected: null },
          { id: 'c3', label: 'Una más larga que otra', visible: false, inputs: { expected_seq: ['A', 'B'], actual_seq: ['A', 'B', 'C'] }, expected: 2 },
          { id: 'c4', label: 'Difieren en índice 0', visible: false, inputs: { expected_seq: [9], actual_seq: [0] }, expected: 0 },
        ],
      },
      {
        id: 's2-l21-q6',
        conceptId: 's2-l21-enumerate-zip',
        role: 'review',
        difficulty: 3,
        domain: 'logistica',
        title: 'Detectar cambios respecto al registro anterior',
        prompt: 'Define `changed_positions(items)` que use `zip()` y `enumerate()` para devolver la lista de índices (base 0) donde `items[i]` es distinto del elemento inmediatamente anterior `items[i - 1]` (empezando desde el índice `1`). Si la lista tiene menos de 2 elementos, devuelve `[]`.',
        outputVar: 'return',
        entryPoint: 'changed_positions',
        astRules: { requireEnumerate: true, requireZip: true },
        starterCode: `def changed_positions(items):
    pass`,
        solutionCode: `def changed_positions(items):
    changes = []
    for idx, (prev_item, curr_item) in enumerate(zip(items, items[1:]), start=1):
        if curr_item != prev_item:
            changes.append(idx)
    return changes`,
        hints: [
          'Un truco muy idiomático en Python para pares adyacentes es `zip(items, items[1:])`.',
          'Envuelve ese `zip` en `enumerate(..., start=1)` para que `idx` sea el índice exacto de `curr_item`.',
          'Si `items` tiene 0 o 1 elementos, `items[1:]` es `[]` y el bucle devuelve `[]` automáticamente.',
        ],
        cases: [
          { id: 'c1', label: 'Cambios de estado', visible: true, inputs: { items: ['IDLE', 'IDLE', 'RUN', 'RUN', 'STOP'] }, expected: [2, 4] },
          { id: 'c2', label: 'Sin cambios', visible: true, inputs: { items: [5, 5, 5] }, expected: [] },
          { id: 'c3', label: 'Un elemento', visible: false, inputs: { items: ['A'] }, expected: [] },
          { id: 'c4', label: 'Todos distintos', visible: false, inputs: { items: [1, 2, 3, 4] }, expected: [1, 2, 3] },
        ],
      },
    ],
  },

  // =========================================================================
  // L22: Bucles while, break, continue y Guardas
  // =========================================================================
  {
    conceptId: 's2-l22-while-control',
    introMarkdown: [
      'Usa `for` cuando sabes sobre qué colección iteras; usa **`while`** cuando la parada depende de una **condición dinámica** que evoluciona en cada paso (por ejemplo simular consumo de batería, dividir hasta converger o avanzar dos punteros).',
      'Dentro de cualquier bucle, **`break`** corta el bucle inmediatamente y **`continue`** salta el resto del cuerpo para pasar a la siguiente iteración.',
      'La regla de supervivencia de todo `while`: garantiza una **variante de progreso** que acerque el estado hacia la salida en **todas** las ramas (especialmente antes de un `continue`!). De lo contrario crearás un bucle infinito.',
    ],
    mentalModelBox: {
      title: 'Modelo mental: progreso garantizado y control de flujo',
      points: [
        'Todo `while` debe modificar su variable de control en cada camino posible hacia la condición de salida.',
        'Si usas `continue` dentro de un `while`, actualiza el índice o estado **antes** de `continue`.',
        '`break` termina el bucle actual al instante; útil para detenerse al encontrar la primera coincidencia o agotar capacidad.',
      ],
    },
    workedExample: {
      title: 'Simulación de recarga con while y condición de parada',
      caption: 'En cada iteración `level` crece estrictamente hacia `target`, asegurando que el bucle siempre termina.',
      code: `def cycles_to_charge(start_pct, step_pct, target_pct):
    cycles = 0
    level = start_pct
    while level < target_pct:
        level += step_pct
        cycles += 1
    return cycles

needed = cycles_to_charge(20, 25, 90)`,
      inputs: {},
    },
    quickRecap: 'Los bucles `while` exigen asegurar que cada iteración avance hacia la condición de parada — especialmente antes de un `continue`. Usa `break` para cortar en cuanto se alcance la meta.',
    predictions: [
      {
        id: 's2-l22-p1',
        prompt: '¿Qué devuelve `sum_until_negative([4, 3, -1, 10])`?',
        code: `def sum_until_negative(nums):
    total = 0
    for n in nums:
        if n < 0:
            break
        total += n
    return total`,
        options: ['7', '17', '16', '6'],
        correctIndex: 0,
        explanation: 'Suma `4` y `3` (`7`). Al llegar a `-1`, `break` termina el bucle de inmediato y el `10` nunca se procesa.',
      },
      {
        id: 's2-l22-p2',
        prompt: '¿Qué problema tiene este `while` si `nums = [2, 0, 5]`?',
        code: `i = 0
total = 0
while i < len(nums):
    if nums[i] == 0:
        continue
    total += nums[i]
    i += 1`,
        options: [
          'Devuelve 7 correctamente',
          'Se queda en bucle infinito cuando llega al 0',
          'Lanza IndexError',
          'Devuelve 2',
        ],
        correctIndex: 1,
        explanation: 'Cuando `i == 1`, `nums[1] == 0` ejecuta `continue` sin ejecutar `i += 1`, por lo que `i` se queda en `1` para siempre.',
      },
    ],
    problems: [
      {
        id: 's2-l22-q1',
        conceptId: 's2-l22-while-control',
        role: 'core',
        difficulty: 1,
        domain: 'sensores',
        title: 'Pasos de enfriamiento hasta temperatura segura',
        prompt: 'Define `cooling_steps(temp, target, drop_per_min)` que use un bucle `while` para contar cuántos minutos se necesitan para que `temp` baje hasta ser menor o igual a `target`, restando `drop_per_min` en cada minuto. Si `temp <= target`, devuelve `0`. Si `drop_per_min <= 0`, devuelve `None`.',
        outputVar: 'return',
        entryPoint: 'cooling_steps',
        astRules: { requireWhile: true },
        starterCode: `def cooling_steps(temp, target, drop_per_min):
    pass`,
        solutionCode: `def cooling_steps(temp, target, drop_per_min):
    if temp <= target:
        return 0
    if drop_per_min <= 0:
        return None
    minutes = 0
    current = temp
    while current > target:
        current -= drop_per_min
        minutes += 1
    return minutes`,
        hints: [
          'Valida primero si ya es segura (`temp <= target -> 0`) y luego si es imposible enfriar (`drop_per_min <= 0 -> None`).',
          'Mientras `current > target`, resta `drop_per_min` y suma `1` a `minutes`.',
          'El orden de las dos guardas importa: si ya está por debajo de `target`, se necesitan `0` minutos aunque `drop_per_min` sea `0`.',
        ],
        cases: [
          { id: 'c1', label: 'Enfriamiento normal', visible: true, inputs: { temp: 85, target: 60, drop_per_min: 10 }, expected: 3 },
          { id: 'c2', label: 'Ya en rango seguro', visible: true, inputs: { temp: 50, target: 60, drop_per_min: 5 }, expected: 0 },
          { id: 'c3', label: 'Sin enfriamiento posible', visible: false, inputs: { temp: 80, target: 60, drop_per_min: 0 }, expected: null },
          { id: 'c4', label: 'Exacto en pasos enteros', visible: false, inputs: { temp: 75, target: 60, drop_per_min: 5 }, expected: 3 },
        ],
        antiSolutions: [
          {
            name: 'formula_without_while',
            code: `def cooling_steps(temp, target, drop_per_min):
    if temp <= target:
        return 0
    if drop_per_min <= 0:
        return None
    diff = temp - target
    return (diff + drop_per_min - 1) // drop_per_min`,
            expectedDiagnostic: 'AST_REQUIRED_WHILE',
          },
        ],
      },
      {
        id: 's2-l22-q2',
        conceptId: 's2-l22-while-control',
        role: 'core',
        difficulty: 1,
        domain: 'logistica',
        title: 'Cargar camión sin exceder capacidad',
        prompt: 'Define `load_truck(weights, max_capacity)` que use un bucle `while` para cargar paquetes en orden desde el índice `0`, sumando su peso mientras el siguiente paquete quepa dentro de `max_capacity` (y deteniéndose en el primer paquete que exceda la capacidad restante). Devuelve cuántos paquetes se cargaron.',
        outputVar: 'return',
        entryPoint: 'load_truck',
        astRules: { requireWhile: true },
        starterCode: `def load_truck(weights, max_capacity):
    pass`,
        solutionCode: `def load_truck(weights, max_capacity):
    loaded = 0
    current_weight = 0
    while loaded < len(weights) and current_weight + weights[loaded] <= max_capacity:
        current_weight += weights[loaded]
        loaded += 1
    return loaded`,
        hints: [
          'En la condición del `while`, verifica `loaded < len(weights)` **antes** de leer `weights[loaded]` (cortocircuito).',
          'Verifica también que `current_weight + weights[loaded] <= max_capacity`.',
          'Actualiza tanto `current_weight` como `loaded` dentro del bucle.',
        ],
        cases: [
          { id: 'c1', label: 'Se detiene antes de exceder', visible: true, inputs: { weights: [10, 15, 20, 5], max_capacity: 30 }, expected: 2 },
          { id: 'c2', label: 'Caben todos exacto', visible: true, inputs: { weights: [10, 20], max_capacity: 30 }, expected: 2 },
          { id: 'c3', label: 'Primero ya excede', visible: false, inputs: { weights: [50, 5], max_capacity: 20 }, expected: 0 },
          { id: 'c4', label: 'Lista vacía', visible: false, inputs: { weights: [], max_capacity: 100 }, expected: 0 },
        ],
      },
      {
        id: 's2-l22-q3',
        conceptId: 's2-l22-while-control',
        role: 'core',
        difficulty: 2,
        domain: 'logs_api',
        title: 'Dividir carga a la mitad hasta bajo umbral',
        prompt: 'Define `halvings_until_safe(load, threshold)` que use `while` para contar cuántas veces debe dividirse `load` entre `2` (división real `/ 2`) hasta que sea menor o igual a `threshold`. Si `threshold <= 0`, devuelve `None`. Si `load <= threshold`, devuelve `0`.',
        outputVar: 'return',
        entryPoint: 'halvings_until_safe',
        astRules: { requireWhile: true },
        starterCode: `def halvings_until_safe(load, threshold):
    pass`,
        solutionCode: `def halvings_until_safe(load, threshold):
    if threshold <= 0:
        return None
    if load <= threshold:
        return 0
    steps = 0
    current = float(load)
    while current > threshold:
        current /= 2
        steps += 1
    return steps`,
        hints: [
          'La guarda `threshold <= 0` es esencial: dividiendo un positivo por 2 nunca llegarías a `<= 0` en pasos finitos razonables.',
          'Mientras `current > threshold`, divide `current /= 2` y suma `1` a `steps`.',
          'Si `load` ya es menor o igual a `threshold`, devuelve `0`.',
        ],
        cases: [
          { id: 'c1', label: '100 hasta 25', visible: true, inputs: { load: 100, threshold: 25 }, expected: 2 },
          { id: 'c2', label: 'Ya bajo umbral', visible: true, inputs: { load: 10, threshold: 15 }, expected: 0 },
          { id: 'c3', label: 'Umbral cero inválido', visible: false, inputs: { load: 50, threshold: 0 }, expected: null },
          { id: 'c4', label: '100 hasta 10', visible: false, inputs: { load: 100, threshold: 10 }, expected: 4 },
        ],
      },
      {
        id: 's2-l22-q4',
        conceptId: 's2-l22-while-control',
        role: 'debug',
        difficulty: 2,
        domain: 'nomina',
        title: 'Reparar suma con continue y break en registros',
        prompt: 'La función `sum_valid_until_stop(entries)` debe recorrer `entries` con `while`, ignorar cualquier `None` o número negativo, detenerse al encontrar la cadena `"STOP"`, y devolver la suma de los montos válidos procesados antes de `"STOP"`. Corrige el código para eliminar el bucle infinito y los errores de control.',
        outputVar: 'return',
        entryPoint: 'sum_valid_until_stop',
        astRules: { requireWhile: true },
        starterCode: `def sum_valid_until_stop(entries):
    i = 0
    total = 0
    while i < len(entries):
        item = entries[i]
        if item == "STOP":
            continue
        if item is None or item < 0:
            continue
        total += item
        i += 1
    return total`,
        solutionCode: `def sum_valid_until_stop(entries):
    i = 0
    total = 0
    while i < len(entries):
        item = entries[i]
        i += 1
        if item == "STOP":
            break
        if item is None or item < 0:
            continue
        total += item
    return total`,
        hints: [
          'Cuando `item == "STOP"`, debe salir del bucle con `break`, no `continue`.',
          'Si incrementas `i += 1` justo después de leer `item = entries[i]`, ningún `continue` podrá provocar un bucle infinito.',
          'Verifica que los valores `None` y negativos se omitan y solo los `>= 0` se sumen.',
        ],
        cases: [
          { id: 'c1', label: 'Ignora inválidos y corta en STOP', visible: true, inputs: { entries: [100, null, -20, 50, 'STOP', 999] }, expected: 150 },
          { id: 'c2', label: 'Sin STOP', visible: true, inputs: { entries: [25, -5, 75] }, expected: 100 },
          { id: 'c3', label: 'STOP al inicio', visible: false, inputs: { entries: ['STOP', 50] }, expected: 0 },
          { id: 'c4', label: 'Lista vacía', visible: false, inputs: { entries: [] }, expected: 0 },
        ],
      },
      {
        id: 's2-l22-q5',
        conceptId: 's2-l22-while-control',
        role: 'core',
        difficulty: 2,
        domain: 'sensores',
        title: 'Recortar ceros en ambos extremos con dos punteros',
        prompt: 'Define `trim_zero_edges(values)` que use `while` para devolver una nueva sublista sin los ceros `0` que aparezcan al principio ni al final (manteniendo cualquier `0` intermedio). No modifiques `values`.',
        outputVar: 'return',
        entryPoint: 'trim_zero_edges',
        checkImmutability: true,
        astRules: { requireWhile: true },
        starterCode: `def trim_zero_edges(values):
    pass`,
        solutionCode: `def trim_zero_edges(values):
    left = 0
    right = len(values) - 1
    while left <= right and values[left] == 0:
        left += 1
    while right >= left and values[right] == 0:
        right -= 1
    return values[left : right + 1]`,
        hints: [
          'Usa dos índices: `left = 0` avanzando hacia la derecha y `right = len(values) - 1` retrocediendo hacia la izquierda.',
          'Asegúrate de comprobar `left <= right` antes de indexar `values[left]` para soportar listas de puros ceros o vacías.',
          'Al final devuelve el slice `values[left : right + 1]`.',
        ],
        cases: [
          { id: 'c1', label: 'Ceros en extremos y en medio', visible: true, inputs: { values: [0, 0, 5, 0, 8, 0] }, expected: [5, 0, 8] },
          { id: 'c2', label: 'Todos ceros', visible: true, inputs: { values: [0, 0, 0] }, expected: [] },
          { id: 'c3', label: 'Sin ceros en bordes', visible: false, inputs: { values: [3, 0, 4] }, expected: [3, 0, 4] },
          { id: 'c4', label: 'Lista vacía', visible: false, inputs: { values: [] }, expected: [] },
        ],
      },
      {
        id: 's2-l22-q6',
        conceptId: 's2-l22-while-control',
        role: 'review',
        difficulty: 3,
        domain: 'logs_api',
        title: 'Simulador de presupuesto de reintentos',
        prompt: 'Define `max_attempts_in_budget(budget_sec, base_wait, factor)` que use `while` para simular reintentos donde el 1.er intento espera `base_wait`, el 2.º espera `base_wait * factor`, el 3.º `base_wait * factor^2`, etc., y devuelva cuántos reintentos completos caben dentro de `budget_sec` sin superarlo. Si `budget_sec <= 0` o `base_wait <= 0` o `factor <= 0`, devuelve `0`.',
        outputVar: 'return',
        entryPoint: 'max_attempts_in_budget',
        astRules: { requireWhile: true },
        starterCode: `def max_attempts_in_budget(budget_sec, base_wait, factor):
    pass`,
        solutionCode: `def max_attempts_in_budget(budget_sec, base_wait, factor):
    if budget_sec <= 0 or base_wait <= 0 or factor <= 0:
        return 0
    spent = 0.0
    wait = float(base_wait)
    attempts = 0
    while spent + wait <= budget_sec:
        spent += wait
        attempts += 1
        wait *= factor
    return attempts`,
        hints: [
          'Valida que `budget_sec`, `base_wait` y `factor` sean estrictamente mayores que `0`.',
          'Mantén `spent = 0.0` y `wait = float(base_wait)`. Mientras `spent + wait <= budget_sec`, suma `wait` a `spent`, incrementa `attempts` y multiplica `wait *= factor`.',
          'Si ni el primer `base_wait` cabe en `budget_sec`, el `while` no corre y devuelve `0`.',
        ],
        cases: [
          { id: 'c1', label: '1 + 2 + 4 = 7 <= 10', visible: true, inputs: { budget_sec: 10, base_wait: 1, factor: 2 }, expected: 3 },
          { id: 'c2', label: 'Exacto en el límite', visible: true, inputs: { budget_sec: 7, base_wait: 1, factor: 2 }, expected: 3 },
          { id: 'c3', label: 'Presupuesto insuficiente', visible: false, inputs: { budget_sec: 0.5, base_wait: 1.0, factor: 2.0 }, expected: 0 },
          { id: 'c4', label: 'Factor 1 (espera constante)', visible: false, inputs: { budget_sec: 10, base_wait: 2.5, factor: 1.0 }, expected: 4 },
        ],
      },
    ],
  },
];
