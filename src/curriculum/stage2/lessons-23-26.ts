import type { LessonSpec } from '../../types/domain';

export const LESSONS_23_TO_26: LessonSpec[] = [
  // =========================================================================
  // L23: Tuplas y Desempaquetado (Unpacking)
  // =========================================================================
  {
    conceptId: 's2-l23-tuplas-unpacking',
    introMarkdown: [
      'Una **tupla** (`tuple`) es una secuencia ordenada e **inmutable**, ideal para representar registros de tamaño fijo (coordenadas `(lat, lon)`, rangos `(low, high)`) y para **retornar múltiples valores** desde una función: `return low, high`.',
      'Dos detalles que distinguen a quien domina Python: una tupla la crea la **coma**, no los paréntesis — por eso una tupla de un solo elemento se escribe `(x,)` y NO `(x)` (que es simplemente `x`).',
      'El **desempaquetado (unpacking)** te permite asignar varios nombres a la vez (`a, b = b, a` para intercambiar sin variable temporal) e incluso capturar el resto con `*`: `head, *middle, tail = seq`.',
    ],
    mentalModelBox: {
      title: 'Modelo mental: registros inmutables y unpacking',
      points: [
        'Usa `tuple` para estructuras de posición fija (`(min_val, max_val)`) y `list` para colecciones homogéneas de largo variable.',
        'Tupla de 1 elemento: siempre con coma `(item,)`; sin coma `(item)` NO es una tupla.',
        'Desempaquetado extendido: `first, *rest = items` captura `rest` como una `list` (incluso vacía).',
      ],
    },
    workedExample: {
      title: 'Retorno múltiple y desempaquetado de registros',
      caption: '`min_max` devuelve una tupla de 2 valores que se desempaqueta directamente en `low, high`.',
      code: `def min_max(nums):
    low = nums[0]
    high = nums[0]
    for n in nums[1:]:
        if n < low:
            low = n
        if n > high:
            high = n
    return (low, high)

low_t, high_t = min_max([18, 24, 15, 29])
singleton = (low_t,)`,
      inputs: {},
    },
    quickRecap: 'Las tuplas representan registros fijos e inmutables. Escribe `(a, b)` o `return a, b` para múltiples retornos, `(x,)` para un solo elemento, y `a, *rest = seq` para desempaquetar con elegancia.',
    predictions: [
      {
        id: 's2-l23-p1',
        prompt: '¿Qué devuelve `type(a).__name__` y `type(b).__name__`?',
        code: `a = (42)
b = (42,)`,
        options: [
          'a es tuple, b es tuple',
          'a es int, b es tuple',
          'a es int, b es list',
          'SyntaxError en b',
        ],
        correctIndex: 1,
        explanation: 'Los paréntesis solos solo agrupan expresiones (`(42)` es el `int` `42`). La coma en `(42,)` es lo que crea la `tuple`.',
      },
      {
        id: 's2-l23-p2',
        prompt: '¿Qué valores reciben `first`, `middle` y `last`?',
        code: `first, *middle, last = [10, 20]`,
        options: [
          'ValueError: faltan elementos',
          'first=10, middle=[], last=20',
          'first=10, middle=None, last=20',
          'first=10, middle=(), last=20',
        ],
        correctIndex: 1,
        explanation: 'El objetivo con `*` (`*middle`) siempre captura una `list`, y si no sobran elementos en medio recibe la lista vacía `[]`.',
      },
    ],
    problems: [
      {
        id: 's2-l23-q1',
        conceptId: 's2-l23-tuplas-unpacking',
        role: 'core',
        difficulty: 1,
        domain: 'sensores',
        title: 'Retornar tupla (mínimo, máximo) de lecturas',
        prompt: 'Define `min_max_tuple(readings)` que devuelva una **tupla** `(low, high)` con el valor mínimo y máximo de `readings`. Si `readings` está vacía, devuelve `(None, None)`.',
        outputVar: 'return',
        entryPoint: 'min_max_tuple',
        returnType: 'tuple',
        starterCode: `def min_max_tuple(readings):
    pass`,
        solutionCode: `def min_max_tuple(readings):
    if len(readings) == 0:
        return (None, None)
    return (min(readings), max(readings))`,
        hints: [
          'Asegúrate de devolver una `tuple` `(a, b)`, NO una `list` `[a, b]`.',
          'Atiende el caso borde de lista vacía devolviendo `(None, None)`.',
          'Puedes usar `min(readings)` y `max(readings)` una vez que comprobaste que no está vacía.',
        ],
        cases: [
          { id: 'c1', label: 'Lecturas mixtas', visible: true, inputs: { readings: [12, -3, 25, 7] }, expected: [-3, 25] },
          { id: 'c2', label: 'Lista vacía', visible: true, inputs: { readings: [] }, expected: [null, null] },
          { id: 'c3', label: 'Un solo dato', visible: false, inputs: { readings: [9.5] }, expected: [9.5, 9.5] },
          { id: 'c4', label: 'Todos iguales', visible: false, inputs: { readings: [0, 0, 0] }, expected: [0, 0] },
        ],
        antiSolutions: [
          {
            name: 'returns_list_instead_of_tuple',
            code: `def min_max_tuple(readings):
    if len(readings) == 0:
        return [None, None]
    return [min(readings), max(readings)]`,
            expectedDiagnostic: 'EXPECTED_TUPLE_GOT_LIST',
          },
        ],
      },
      {
        id: 's2-l23-q2',
        conceptId: 's2-l23-tuplas-unpacking',
        role: 'core',
        difficulty: 1,
        domain: 'logistica',
        title: 'Dividir cajas llenas y unidades sobrantes',
        prompt: 'Define `pack_boxes(units, box_size)` que devuelva una **tupla** `(full_boxes, leftover)` con cuántas cajas completas de tamaño `box_size` se llenan y cuántas unidades sobran. Si `units <= 0` o `box_size <= 0`, devuelve `(0, 0)`.',
        outputVar: 'return',
        entryPoint: 'pack_boxes',
        returnType: 'tuple',
        starterCode: `def pack_boxes(units, box_size):
    pass`,
        solutionCode: `def pack_boxes(units, box_size):
    if units <= 0 or box_size <= 0:
        return (0, 0)
    return (units // box_size, units % box_size)`,
        hints: [
          'Usa división entera `//` para las cajas completas y módulo `%` para las unidades sobrantes (o `divmod(units, box_size)`).',
          'Valida `units <= 0 or box_size <= 0` devolviendo `(0, 0)`.',
          'Devuelve una tupla de 2 enteros.',
        ],
        cases: [
          { id: 'c1', label: 'Con sobrantes', visible: true, inputs: { units: 27, box_size: 6 }, expected: [4, 3] },
          { id: 'c2', label: 'División exacta', visible: true, inputs: { units: 24, box_size: 6 }, expected: [4, 0] },
          { id: 'c3', label: 'Menos de una caja', visible: false, inputs: { units: 3, box_size: 10 }, expected: [0, 3] },
          { id: 'c4', label: 'box_size cero', visible: false, inputs: { units: 10, box_size: 0 }, expected: [0, 0] },
        ],
      },
      {
        id: 's2-l23-q3',
        conceptId: 's2-l23-tuplas-unpacking',
        role: 'core',
        difficulty: 2,
        domain: 'logs_api',
        title: 'Separar cabecera, cuerpo y cierre con unpacking',
        prompt: 'Define `split_packet(frames)` que reciba una lista de al menos 2 elementos y use desempaquetado para devolver una **tupla** de 3 elementos: `(first_frame, middle_count, last_frame)`, donde `middle_count` es la cantidad de frames intermedios. Si `frames` tiene menos de 2 elementos, devuelve `(None, 0, None)`.',
        outputVar: 'return',
        entryPoint: 'split_packet',
        returnType: 'tuple',
        starterCode: `def split_packet(frames):
    pass`,
        solutionCode: `def split_packet(frames):
    if len(frames) < 2:
        return (None, 0, None)
    head, *middle, tail = frames
    return (head, len(middle), tail)`,
        hints: [
          'Comprueba `len(frames) < 2` primero para evitar `ValueError` al desempaquetar.',
          'Con `head, *middle, tail = frames`, `middle` captura todos los elementos intermedios en una lista.',
          'Devuelve `(head, len(middle), tail)` como tupla.',
        ],
        cases: [
          { id: 'c1', label: 'Paquete con 3 intermedios', visible: true, inputs: { frames: ['SYN', 'D1', 'D2', 'D3', 'FIN'] }, expected: ['SYN', 3, 'FIN'] },
          { id: 'c2', label: 'Solo cabecera y cierre', visible: true, inputs: { frames: ['START', 'END'] }, expected: ['START', 0, 'END'] },
          { id: 'c3', label: 'Un solo frame', visible: false, inputs: { frames: ['ONLY'] }, expected: [null, 0, null] },
          { id: 'c4', label: 'Vacío', visible: false, inputs: { frames: [] }, expected: [null, 0, null] },
        ],
      },
      {
        id: 's2-l23-q4',
        conceptId: 's2-l23-tuplas-unpacking',
        role: 'debug',
        difficulty: 2,
        domain: 'nomina',
        title: 'Corregir tupla de 1 elemento y suma de pares',
        prompt: 'La función `summarize_shifts(shifts)` recibe una lista de pares `[name, hours]` y debe devolver una **tupla** `(total_hours,)` de 1 solo elemento cuando `include_count` es `False`, o `(total_hours, len(shifts))` cuando `include_count` es `True`. Corrige la creación de la tupla y el desempaquetado.',
        outputVar: 'return',
        entryPoint: 'summarize_shifts',
        returnType: 'tuple',
        starterCode: `def summarize_shifts(shifts, include_count):
    total = 0
    for item in shifts:
        total += item[0]
    if include_count:
        return [total, len(shifts)]
    return (total)`,
        solutionCode: `def summarize_shifts(shifts, include_count):
    total = 0
    for _name, hours in shifts:
        total += hours
    if include_count:
        return (total, len(shifts))
    return (total,)`,
        hints: [
          'Desempaqueta cada registro como `for _name, hours in shifts:` para sumar `hours` (posición 1, no 0).',
          'Cuando `include_count` es `True`, devuelve una tupla `(total, len(shifts))`, no una lista.',
          'Cuando `include_count` es `False`, recuerda la coma obligatoria para la tupla de 1 elemento: `(total,)`.',
        ],
        cases: [
          { id: 'c1', label: 'Tupla de 1 elemento', visible: true, inputs: { shifts: [['Ana', 8], ['Bob', 6]], include_count: false }, expected: [14] },
          { id: 'c2', label: 'Tupla con conteo', visible: true, inputs: { shifts: [['Ana', 8], ['Bob', 6]], include_count: true }, expected: [14, 2] },
          { id: 'c3', label: 'Sin turnos (1 elemento)', visible: false, inputs: { shifts: [], include_count: false }, expected: [0] },
          { id: 'c4', label: 'Un turno con conteo', visible: false, inputs: { shifts: [['Cid', 5]], include_count: true }, expected: [5, 1] },
        ],
      },
      {
        id: 's2-l23-q5',
        conceptId: 's2-l23-tuplas-unpacking',
        role: 'core',
        difficulty: 2,
        domain: 'sensores',
        title: 'Normalizar intervalo ordenado (low, high)',
        prompt: 'Define `normalize_bounds(a, b)` que reciba dos números y devuelva una **tupla** `(low, high)` garantizando que `low <= high` (intercambiándolos si vienen al revés).',
        outputVar: 'return',
        entryPoint: 'normalize_bounds',
        returnType: 'tuple',
        starterCode: `def normalize_bounds(a, b):
    pass`,
        solutionCode: `def normalize_bounds(a, b):
    if a > b:
        a, b = b, a
    return (a, b)`,
        hints: [
          'En Python puedes intercambiar dos variables sin temporal con `a, b = b, a`.',
          'Si `a > b`, intercámbialas antes de retornar.',
          'Devuelve siempre la tupla `(a, b)`.',
        ],
        cases: [
          { id: 'c1', label: 'Invertidos', visible: true, inputs: { a: 40, b: 10 }, expected: [10, 40] },
          { id: 'c2', label: 'Ya ordenados', visible: true, inputs: { a: -5, b: 12 }, expected: [-5, 12] },
          { id: 'c3', label: 'Iguales', visible: false, inputs: { a: 7, b: 7 }, expected: [7, 7] },
          { id: 'c4', label: 'Negativos invertidos', visible: false, inputs: { a: -2.5, b: -8.0 }, expected: [-8.0, -2.5] },
        ],
      },
      {
        id: 's2-l23-q6',
        conceptId: 's2-l23-tuplas-unpacking',
        role: 'review',
        difficulty: 3,
        domain: 'logistica',
        title: 'Desempaquetar registros de despacho',
        prompt: 'Define `dispatch_stats(shipments)` donde cada elemento de `shipments` es un registro de 3 valores `[route_code, weight_kg, delivered]` (`str`, `float`, `bool`). Devuelve una **tupla** `(delivered_count, delivered_weight)` con cuántos despachos fueron entregados y su peso total redondeado a 2 decimales.',
        outputVar: 'return',
        entryPoint: 'dispatch_stats',
        returnType: 'tuple',
        starterCode: `def dispatch_stats(shipments):
    pass`,
        solutionCode: `def dispatch_stats(shipments):
    count = 0
    weight = 0.0
    for _route, kg, delivered in shipments:
        if delivered:
            count += 1
            weight += kg
    return (count, round(weight, 2))`,
        hints: [
          'Desempaqueta los 3 campos directo en el `for`: `for _route, kg, delivered in shipments:`.',
          'Suma solo cuando `delivered` sea `True`.',
          'Devuelve una tupla `(count, round(weight, 2))`.',
        ],
        cases: [
          { id: 'c1', label: 'Mezcla entregados y pendientes', visible: true, inputs: { shipments: [['R1', 4.5, true], ['R2', 10.0, false], ['R3', 2.25, true]] }, expected: [2, 6.75] },
          { id: 'c2', label: 'Ninguno entregado', visible: true, inputs: { shipments: [['R1', 5.0, false]] }, expected: [0, 0.0] },
          { id: 'c3', label: 'Lista vacía', visible: false, inputs: { shipments: [] }, expected: [0, 0.0] },
          { id: 'c4', label: 'Todos entregados', visible: false, inputs: { shipments: [['A', 1.1, true], ['B', 2.2, true]] }, expected: [2, 3.3] },
        ],
      },
    ],
  },

  // =========================================================================
  // L24: Aliasing, Mutabilidad y Copias (Shallow vs Deep)
  // =========================================================================
  {
    conceptId: 's2-l24-aliasing-copias',
    introMarkdown: [
      'Recuerda el modelo de etiquetas de la Etapa 1: en Python, escribir `b = a` **nunca copia** una lista; solo pega una segunda etiqueta al **mismo objeto en memoria** (mismo `id()`). Esto se llama **aliasing**. Si haces `b.append(99)`, `a` también cambia.',
      'Para copiar una lista de elementos simples (números, strings), basta una **copia superficial (shallow copy)**: `a.copy()`, `list(a)` o `a[:]`. Eso crea una lista externa nueva con otro `id()`.',
      'Pero si la lista contiene **objetos mutables anidados** (por ejemplo una matriz `[[1, 2], [3, 4]]` o una lista de diccionarios), una copia superficial sigue compartiendo las sublistas internas! Para aislar estructuras anidadas por completo necesitas **`copy.deepcopy(data)`** o copiar explícitamente cada sublista.',
    ],
    mentalModelBox: {
      title: 'Modelo mental: tres niveles de independencia',
      points: [
        '**Alias (`b = a`)**: comparten el mismo contenedor (`a is b` es `True`). Mutar uno muta el otro.',
        '**Shallow copy (`a.copy()`, `a[:]`)**: contenedor externo nuevo, pero los elementos internos siguen siendo los mismos objetos.',
        '**Deep copy (`copy.deepcopy(a)`)**: duplica recursivamente todos los niveles; cero referencias compartidas.',
      ],
    },
    workedExample: {
      title: 'Inspecciona los objectId de alias vs copia superficial vs deepcopy',
      caption: 'Usa el botón Ejecutar para ver cómo `alias` y `original` mutan juntos, mientras `deep` queda intacto.',
      code: `import copy

original = [[1, 2], [3, 4]]
alias = original
shallow = original.copy()
deep = copy.deepcopy(original)

shallow[0].append(99)
same_as_alias = original is alias
deep_untouched = deep[0]`,
      inputs: {},
    },
    quickRecap: '`b = a` es un alias, no una copia. Usa `.copy()` o `[:]` para listas planas, y `copy.deepcopy()` (o copias manuales por fila) siempre que haya listas o diccionarios anidados.',
    predictions: [
      {
        id: 's2-l24-p1',
        prompt: '¿Qué contiene `a` al ejecutar estas tres líneas?',
        code: `a = [10, 20]
b = a
b.append(30)`,
        options: ['[10, 20]', '[10, 20, 30]', '[30]', 'Error'],
        correctIndex: 1,
        explanation: '`b = a` crea un alias al mismo objeto lista en memoria. Mutar `b` muta el objeto que `a` también referencia.',
      },
      {
        id: 's2-l24-p2',
        prompt: '¿Qué valor tiene `grid[0]` al finalizar?',
        code: `grid = [[1, 2], [3, 4]]
clone = grid.copy()
clone[0].append(9)`,
        options: ['[1, 2]', '[1, 2, 9]', '[[1, 2], 9]', 'Error'],
        correctIndex: 1,
        explanation: '`.copy()` es superficial: `clone` es una lista externa nueva, pero `clone[0]` y `grid[0]` siguen apuntando a la **misma** sublista interna.',
      },
    ],
    problems: [
      {
        id: 's2-l24-q1',
        conceptId: 's2-l24-aliasing-copias',
        role: 'core',
        difficulty: 1,
        domain: 'logistica',
        title: 'Agregar parada sin mutar el itinerario original',
        prompt: 'Define `with_extra_stop(stops, new_stop)` que devuelva una nueva lista con los elementos de `stops` seguidos por `new_stop`, garantizando que la lista `stops` original no sufra ningún cambio.',
        outputVar: 'return',
        entryPoint: 'with_extra_stop',
        checkImmutability: true,
        starterCode: `def with_extra_stop(stops, new_stop):
    pass`,
        solutionCode: `def with_extra_stop(stops, new_stop):
    updated = stops.copy()
    updated.append(new_stop)
    return updated`,
        hints: [
          'Crea una copia independiente con `updated = stops.copy()` antes de llamar `.append(new_stop)`.',
          'Nunca hagas `updated = stops` porque mutarías la entrada del llamador.',
          'Devuelve `updated`.',
        ],
        cases: [
          { id: 'c1', label: 'Agrega nueva parada', visible: true, inputs: { stops: ['MAD', 'BCN'], new_stop: 'VLC' }, expected: ['MAD', 'BCN', 'VLC'] },
          { id: 'c2', label: 'Itinerario vacío', visible: true, inputs: { stops: [], new_stop: 'HQ' }, expected: ['HQ'] },
          { id: 'c3', label: 'Una parada previa', visible: false, inputs: { stops: ['N1'], new_stop: 'N2' }, expected: ['N1', 'N2'] },
          { id: 'c4', label: 'Parada repetida permitida', visible: false, inputs: { stops: ['A'], new_stop: 'A' }, expected: ['A', 'A'] },
        ],
        antiSolutions: [
          {
            name: 'alias_mutates_input',
            code: `def with_extra_stop(stops, new_stop):
    updated = stops
    updated.append(new_stop)
    return updated`,
            expectedDiagnostic: 'UNEXPECTED_INPUT_MUTATION',
          },
        ],
      },
      {
        id: 's2-l24-q2',
        conceptId: 's2-l24-aliasing-copias',
        role: 'core',
        difficulty: 2,
        domain: 'sensores',
        title: 'Actualizar una celda en una matriz sin mutar la entrada',
        prompt: 'Define `set_cell(grid, row, col, value)` que reciba una matriz (lista de listas), devuelva una **copia profunda** con `grid[row][col]` actualizado a `value`, y deje la matriz `grid` original completamente intacta.',
        outputVar: 'return',
        entryPoint: 'set_cell',
        checkImmutability: true,
        starterCode: `import copy

def set_cell(grid, row, col, value):
    pass`,
        solutionCode: `import copy

def set_cell(grid, row, col, value):
    cloned = copy.deepcopy(grid)
    cloned[row][col] = value
    return cloned`,
        hints: [
          'Como `grid` es una lista de listas, `grid.copy()` NO protege las filas internas.',
          'Usa `cloned = copy.deepcopy(grid)` (o copia explícitamente cada fila con un bucle `for`).',
          'Asigna `cloned[row][col] = value` y retorna `cloned`.',
        ],
        cases: [
          { id: 'c1', label: 'Actualiza celda 0,1', visible: true, inputs: { grid: [[1, 2], [3, 4]], row: 0, col: 1, value: 99 }, expected: [[1, 99], [3, 4]] },
          { id: 'c2', label: 'Actualiza esquina inferior', visible: true, inputs: { grid: [[0, 0], [0, 0]], row: 1, col: 1, value: 7 }, expected: [[0, 0], [0, 7]] },
          { id: 'c3', label: 'Matriz 1x1', visible: false, inputs: { grid: [[5]], row: 0, col: 0, value: -1 }, expected: [[-1]] },
          { id: 'c4', label: 'Matriz 3x2', visible: false, inputs: { grid: [[1, 2], [3, 4], [5, 6]], row: 2, col: 0, value: 50 }, expected: [[1, 2], [3, 4], [50, 6]] },
        ],
        antiSolutions: [
          {
            name: 'shallow_copy_leaks_mutation',
            code: `import copy

def set_cell(grid, row, col, value):
    cloned = grid.copy()
    cloned[row][col] = value
    return cloned`,
            expectedDiagnostic: 'UNEXPECTED_INPUT_MUTATION',
          },
        ],
      },
      {
        id: 's2-l24-q3',
        conceptId: 's2-l24-aliasing-copias',
        role: 'debug',
        difficulty: 2,
        domain: 'logs_api',
        title: 'Corregir fuga de mutación en copia de lotes',
        prompt: 'La función `append_marker(batches, marker)` debe devolver una nueva lista de lotes donde cada sublista tenga `marker` agregado al final, sin modificar las sublistas de `batches`. Corrige el fallo de copia superficial.',
        outputVar: 'return',
        entryPoint: 'append_marker',
        checkImmutability: true,
        starterCode: `def append_marker(batches, marker):
    copied = batches.copy()
    for batch in copied:
        batch.append(marker)
    return copied`,
        solutionCode: `def append_marker(batches, marker):
    result = []
    for batch in batches:
        new_batch = batch.copy()
        new_batch.append(marker)
        result.append(new_batch)
    return result`,
        hints: [
          '`batches.copy()` solo duplica la lista exterior; cada `batch` dentro del bucle sigue siendo la misma sublista original.',
          'Copia cada sublista (`new_batch = batch.copy()`) antes de llamar `.append(marker)`, o usa `copy.deepcopy(batches)`.',
          'Agrega `new_batch` a una lista nueva `result`.',
        ],
        cases: [
          { id: 'c1', label: 'Dos lotes', visible: true, inputs: { batches: [['a', 'b'], ['c']], marker: 'END' }, expected: [['a', 'b', 'END'], ['c', 'END']] },
          { id: 'c2', label: 'Sublista vacía', visible: true, inputs: { batches: [[]], marker: 'X' }, expected: [['X']] },
          { id: 'c3', label: 'Sin lotes', visible: false, inputs: { batches: [], marker: 'EOF' }, expected: [] },
          { id: 'c4', label: 'Tres lotes numéricos', visible: false, inputs: { batches: [[1], [2, 3], []], marker: 0 }, expected: [[1, 0], [2, 3, 0], [0]] },
        ],
      },
      {
        id: 's2-l24-q4',
        conceptId: 's2-l24-aliasing-copias',
        role: 'core',
        difficulty: 2,
        domain: 'nomina',
        title: 'Aplicar aumento a copia de planilla anidada',
        prompt: 'Define `apply_raise(records, pct)` donde `records` es una lista de pares `[name, salary]`. Devuelve una lista nueva donde cada salario aumente en `pct` por ciento (redondeado a 2 decimales), sin mutar ningún elemento de `records`.',
        outputVar: 'return',
        entryPoint: 'apply_raise',
        checkImmutability: true,
        starterCode: `def apply_raise(records, pct):
    pass`,
        solutionCode: `def apply_raise(records, pct):
    updated = []
    for name, salary in records:
        new_salary = round(salary * (1 + pct / 100), 2)
        updated.append([name, new_salary])
    return updated`,
        hints: [
          'Construye una nueva sublista `[name, new_salary]` en cada iteración en lugar de modificar `record[1] = ...`.',
          'Calcula `round(salary * (1 + pct / 100), 2)`.',
          'Así garantizas independencia total respecto a `records`.',
        ],
        cases: [
          { id: 'c1', label: 'Aumento del 10%', visible: true, inputs: { records: [['Ana', 2000.0], ['Bob', 3500.0]], pct: 10 }, expected: [['Ana', 2200.0], ['Bob', 3850.0]] },
          { id: 'c2', label: 'Aumento cero', visible: true, inputs: { records: [['Cid', 1500.0]], pct: 0 }, expected: [['Cid', 1500.0]] },
          { id: 'c3', label: 'Lista vacía', visible: false, inputs: { records: [], pct: 15 }, expected: [] },
          { id: 'c4', label: 'Porcentaje decimal', visible: false, inputs: { records: [['Eve', 1000.0]], pct: 7.5 }, expected: [['Eve', 1075.0]] },
        ],
      },
      {
        id: 's2-l24-q5',
        conceptId: 's2-l24-aliasing-copias',
        role: 'core',
        difficulty: 2,
        domain: 'sensores',
        title: 'Transponer una matriz rectangular sin aliasing',
        prompt: 'Define `transpose(matrix)` que reciba una matriz rectangular no vacía de `rows × cols` y devuelva su transpuesta (`cols × rows`) como una lista nueva de listas, sin mutar `matrix`. Si `matrix` está vacía, devuelve `[]`.',
        outputVar: 'return',
        entryPoint: 'transpose',
        checkImmutability: true,
        starterCode: `def transpose(matrix):
    pass`,
        solutionCode: `def transpose(matrix):
    if len(matrix) == 0:
        return []
    cols = len(matrix[0])
    result = []
    for c in range(cols):
        new_row = []
        for r in range(len(matrix)):
            new_row.append(matrix[r][c])
        result.append(new_row)
    return result`,
        hints: [
          'Si `len(matrix) == 0`, devuelve `[]`.',
          'Crea una nueva lista `new_row = []` por cada columna `c` en `range(len(matrix[0]))`.',
          'Recorre cada fila `r` y agrega `matrix[r][c]` a `new_row`.',
        ],
        cases: [
          { id: 'c1', label: 'Matriz 2x3 -> 3x2', visible: true, inputs: { matrix: [[1, 2, 3], [4, 5, 6]] }, expected: [[1, 4], [2, 5], [3, 6]] },
          { id: 'c2', label: 'Matriz 1x3 -> 3x1', visible: true, inputs: { matrix: [[7, 8, 9]] }, expected: [[7], [8], [9]] },
          { id: 'c3', label: 'Matriz cuadrada 2x2', visible: false, inputs: { matrix: [['a', 'b'], ['c', 'd']] }, expected: [['a', 'c'], ['b', 'd']] },
          { id: 'c4', label: 'Matriz vacía', visible: false, inputs: { matrix: [] }, expected: [] },
        ],
      },
      {
        id: 's2-l24-q6',
        conceptId: 's2-l24-aliasing-copias',
        role: 'review',
        difficulty: 3,
        domain: 'logistica',
        title: 'Invertir el orden de lotes y su contenido sin mutar',
        prompt: 'Define `deep_reverse_batches(batches)` que devuelva una nueva lista con los lotes en orden inverso y cada lote también invertido internamente, sin modificar `batches` ni sus sublistas.',
        outputVar: 'return',
        entryPoint: 'deep_reverse_batches',
        checkImmutability: true,
        starterCode: `def deep_reverse_batches(batches):
    pass`,
        solutionCode: `def deep_reverse_batches(batches):
    result = []
    for batch in batches[::-1]:
        result.append(batch[::-1])
    return result`,
        hints: [
          'El slicing `[::-1]` crea una copia invertida sin tocar la lista original.',
          'Recorre `batches[::-1]` y por cada sublista agrega `batch[::-1]` a `result`.',
          'Evita `.reverse()` sobre las listas originales porque muta en sitio y devuelve `None`.',
        ],
        cases: [
          { id: 'c1', label: 'Dos lotes', visible: true, inputs: { batches: [[1, 2], [3, 4, 5]] }, expected: [[5, 4, 3], [2, 1]] },
          { id: 'c2', label: 'Un lote', visible: true, inputs: { batches: [['a', 'b', 'c']] }, expected: [['c', 'b', 'a']] },
          { id: 'c3', label: 'Vacío', visible: false, inputs: { batches: [] }, expected: [] },
          { id: 'c4', label: 'Incluye sublista vacía', visible: false, inputs: { batches: [[], [9]] }, expected: [[9], []] },
        ],
      },
    ],
  },

  // =========================================================================
  // L25: Las 3 Trampas Clásicas de Mutabilidad
  // =========================================================================
  {
    conceptId: 's2-l25-trampas-mutabilidad',
    introMarkdown: [
      'En Python existen **tres bugs legendarios** relacionados con mutabilidad que atrapan incluso a programadores intermedios:\n1) **Argumento mutable por defecto**: `def add_item(x, bag=[]):` crea la lista `[]` **una sola vez al definir la función**, no en cada llamada. Todas las llamadas futuras comparten y contaminan la misma lista.\n2) **Multiplicación de sublistas**: `grid = [[0] * 3] * 3` crea **3 referencias a la misma fila**. Cambiar `grid[0][0] = 1` cambia también `grid[1][0]` y `grid[2][0]`!\n3) **Borrar mientras se itera**: llamar `items.remove(x)` o `del items[i]` dentro de `for x in items:` desplaza los índices y hace que el bucle **salte elementos adyacentes** sin revisarlos.',
      'Cada trampa tiene un antídoto definitivo y simple:',
      '1) Usa `bag=None` y crea `bag = []` dentro de la función. 2) Construye matrices con un bucle `for` que cree una fila independiente por iteración. 3) Nunca borres en sitio mientras iteras: construye una nueva lista con los elementos que sí deseas conservar.',
    ],
    mentalModelBox: {
      title: 'Modelo mental: los 3 antídotos definitivos',
      points: [
        '**Default mutable -> `None` sentinel**: `def fn(x, log=None):` + `target = [] if log is None else log.copy()`.',
        '**Matriz sin alias -> bucle `for`**: crea `[fill] * cols` nuevo en cada iteración del bucle de filas.',
        '**Filtrar sin saltar -> lista nueva**: acumula los elementos válidos en `kept = []` en vez de usar `.remove()` en el `for`.',
      ],
    },
    workedExample: {
      title: 'Los tres patrones seguros en acción',
      caption: 'Comprueba cómo cada fila de `board` es independiente y cómo `append_event` nunca comparte estado entre llamadas.',
      code: `def make_grid(rows, cols, fill=0):
    grid = []
    for _ in range(rows):
        grid.append([fill] * cols)
    return grid

def record_event(event, log=None):
    out = [] if log is None else log.copy()
    out.append(event)
    return out

board = make_grid(2, 2, 0)
board[0][0] = 9
first_log = record_event("START")
second_log = record_event("PING")`,
      inputs: {},
    },
    quickRecap: 'Memoriza los 3 antídotos: `None` en lugar de `[]`/`{}` en `def`, bucle por fila en lugar de `[[0]*c]*r`, y nueva lista acumulada en lugar de `.remove()` dentro de un `for`.',
    predictions: [
      {
        id: 's2-l25-p1',
        prompt: '¿Qué devuelve la **segunda** llamada `push("B")`?',
        code: `def push(item, items=[]):
    items.append(item)
    return items

first = push("A")
second = push("B")`,
        options: ['["B"]', '["A", "B"]', 'None', 'TypeError'],
        correctIndex: 1,
        explanation: 'La lista por defecto `[]` se evalúa una única vez al definir `push`. La segunda llamada reutiliza la misma lista que ya contenía `"A"`, devolviendo `["A", "B"]`.',
      },
      {
        id: 's2-l25-p2',
        prompt: '¿Qué contiene `nums` tras este bucle con `.remove()`?',
        code: `nums = [2, 2, 3, 4]
for n in nums:
    if n == 2:
        nums.remove(n)`,
        options: ['[3, 4]', '[2, 3, 4]', '[2, 2, 3, 4]', 'IndexError'],
        correctIndex: 1,
        explanation: 'Al borrar el primer `2` en índice `0`, el segundo `2` se corre al índice `0` y el iterador avanza al índice `1` (`3`), saltándose el segundo `2`!',
      },
    ],
    problems: [
      {
        id: 's2-l25-q1',
        conceptId: 's2-l25-trampas-mutabilidad',
        role: 'debug',
        difficulty: 1,
        domain: 'logs_api',
        title: 'Neutralizar argumento mutable por defecto',
        prompt: 'Define `append_audit(entry, history=None)` que devuelva una nueva lista con los elementos de `history` (o vacía si `history` es `None`) más `entry` al final, sin compartir listas entre llamadas y sin mutar `history` si fue proporcionada.',
        outputVar: 'return',
        entryPoint: 'append_audit',
        checkImmutability: true,
        astRules: { forbidMutableDefault: true },
        starterCode: `def append_audit(entry, history=[]):
    history.append(entry)
    return history`,
        solutionCode: `def append_audit(entry, history=None):
    result = [] if history is None else history.copy()
    result.append(entry)
    return result`,
        hints: [
          'Cambia `history=[]` por `history=None` en la firma.',
          'Dentro de la función crea `result = [] if history is None else history.copy()`.',
          'Agrega `entry` a `result` y devuélvelo.',
        ],
        cases: [
          { id: 'c1', label: 'Primera llamada con default', visible: true, inputs: { entry: 'LOGIN', history: null }, callArgs: ['LOGIN'], expected: ['LOGIN'] },
          { id: 'c2', label: 'Segunda llamada con default (independiente)', visible: true, inputs: { entry: 'LOGOUT', history: null }, callArgs: ['LOGOUT'], expected: ['LOGOUT'] },
          { id: 'c3', label: 'Con historial existente', visible: false, inputs: { entry: 'BUY', history: ['LOGIN'] }, callArgs: ['BUY', ['LOGIN']], expected: ['LOGIN', 'BUY'] },
          { id: 'c4', label: 'Con historial vacío explícito', visible: false, inputs: { entry: 'PING', history: [] }, callArgs: ['PING', []], expected: ['PING'] },
        ],
        antiSolutions: [
          {
            name: 'mutable_default_list',
            code: `def append_audit(entry, history=[]):
    history.append(entry)
    return history`,
            expectedDiagnostic: 'MUTABLE_DEFAULT_ARG',
          },
        ],
      },
      {
        id: 's2-l25-q2',
        conceptId: 's2-l25-trampas-mutabilidad',
        role: 'debug',
        difficulty: 2,
        domain: 'sensores',
        title: 'Construir matriz sin filas aliased y marcar un punto',
        prompt: 'La función `mark_grid(rows, cols, mark_row, mark_col, symbol)` debe crear una matriz de `rows × cols` rellena de `"."` y colocar `symbol` únicamente en `(mark_row, mark_col)`. Corrige la trampa de `[[...]*cols]*rows`.',
        outputVar: 'return',
        entryPoint: 'mark_grid',
        starterCode: `def mark_grid(rows, cols, mark_row, mark_col, symbol):
    grid = [["."] * cols] * rows
    grid[mark_row][mark_col] = symbol
    return grid`,
        solutionCode: `def mark_grid(rows, cols, mark_row, mark_col, symbol):
    grid = []
    for _ in range(rows):
        grid.append(["."] * cols)
    grid[mark_row][mark_col] = symbol
    return grid`,
        hints: [
          '`[["."] * cols] * rows` repite la misma referencia de fila `rows` veces.',
          'Usa un bucle `for _ in range(rows):` y agrega `["."] * cols` (una nueva lista cada vez).',
          'Ahora `grid[mark_row][mark_col] = symbol` modifica únicamente esa celda.',
        ],
        cases: [
          { id: 'c1', label: 'Matriz 3x3 marcada', visible: true, inputs: { rows: 3, cols: 3, mark_row: 1, mark_col: 2, symbol: 'X' }, expected: [['.', '.', '.'], ['.', '.', 'X'], ['.', '.', '.']] },
          { id: 'c2', label: 'Matriz 2x2 esquina', visible: true, inputs: { rows: 2, cols: 2, mark_row: 0, mark_col: 0, symbol: 'S' }, expected: [['S', '.'], ['.', '.']] },
          { id: 'c3', label: 'Matriz 1x4', visible: false, inputs: { rows: 1, cols: 4, mark_row: 0, mark_col: 3, symbol: '*' }, expected: [['.', '.', '.', '*']] },
          { id: 'c4', label: 'Matriz 2x1', visible: false, inputs: { rows: 2, cols: 1, mark_row: 1, mark_col: 0, symbol: '1' }, expected: [['.'], ['1']] },
        ],
      },
      {
        id: 's2-l25-q3',
        conceptId: 's2-l25-trampas-mutabilidad',
        role: 'debug',
        difficulty: 2,
        domain: 'logistica',
        title: 'Eliminar códigos cancelados sin saltar elementos',
        prompt: 'La función `remove_cancelled(orders)` debe devolver una nueva lista sin ninguna orden que comience por `"CANCEL-"`, sin modificar la lista original y sin saltarse elementos consecutivos. Corrige el código.',
        outputVar: 'return',
        entryPoint: 'remove_cancelled',
        checkImmutability: true,
        starterCode: `def remove_cancelled(orders):
    for code in orders:
        if code.startswith("CANCEL-"):
            orders.remove(code)
    return orders`,
        solutionCode: `def remove_cancelled(orders):
    active = []
    for code in orders:
        if not code.startswith("CANCEL-"):
            active.append(code)
    return active`,
        hints: [
          'Llamar `orders.remove(code)` dentro de `for code in orders:` muta la entrada y además salta códigos cancelados seguidos.',
          'Crea una nueva lista `active = []` y agrega solo las órdenes que NO empiecen con `"CANCEL-"`.',
          'Devuelve `active`.',
        ],
        cases: [
          { id: 'c1', label: 'Dos canceladas seguidas', visible: true, inputs: { orders: ['ORD-1', 'CANCEL-2', 'CANCEL-3', 'ORD-4'] }, expected: ['ORD-1', 'ORD-4'] },
          { id: 'c2', label: 'Todas canceladas', visible: true, inputs: { orders: ['CANCEL-1', 'CANCEL-2'] }, expected: [] },
          { id: 'c3', label: 'Ninguna cancelada', visible: false, inputs: { orders: ['ORD-1', 'ORD-2'] }, expected: ['ORD-1', 'ORD-2'] },
          { id: 'c4', label: 'Lista vacía', visible: false, inputs: { orders: [] }, expected: [] },
        ],
      },
      {
        id: 's2-l25-q4',
        conceptId: 's2-l25-trampas-mutabilidad',
        role: 'core',
        difficulty: 2,
        domain: 'nomina',
        title: 'Registrar deducciones con diccionario por defecto seguro',
        prompt: 'Define `add_deduction(name, amount, deductions=None)` que devuelva un nuevo diccionario copiando `deductions` (o `{}` si es `None`) y sumando `amount` a la clave `name` (creándola si no existía). Nunca uses `{}` como default ni mutes el diccionario de entrada.',
        outputVar: 'return',
        entryPoint: 'add_deduction',
        checkImmutability: true,
        astRules: { forbidMutableDefault: true },
        starterCode: `def add_deduction(name, amount, deductions=None):
    pass`,
        solutionCode: `def add_deduction(name, amount, deductions=None):
    updated = {} if deductions is None else deductions.copy()
    updated[name] = updated.get(name, 0) + amount
    return updated`,
        hints: [
          'Usa `deductions=None` y crea `updated = {} if deductions is None else deductions.copy()`.',
          'Suma el monto con `updated[name] = updated.get(name, 0) + amount`.',
          'Devuelve `updated` para que las llamadas posteriores sin segundo argumento empiecen limpias.',
        ],
        cases: [
          { id: 'c1', label: 'Primera llamada con default', visible: true, inputs: { name: 'TAX', amount: 120, deductions: null }, callArgs: ['TAX', 120], expected: { TAX: 120 } },
          { id: 'c2', label: 'Segunda llamada con default limpia', visible: true, inputs: { name: 'INS', amount: 45, deductions: null }, callArgs: ['INS', 45], expected: { INS: 45 } },
          { id: 'c3', label: 'Acumula sobre clave existente', visible: false, inputs: { name: 'TAX', amount: 30, deductions: { TAX: 100 } }, callArgs: ['TAX', 30, { TAX: 100 }], expected: { TAX: 130 } },
          { id: 'c4', label: 'Agrega clave nueva a dict existente', visible: false, inputs: { name: 'FEE', amount: 10, deductions: { TAX: 50 } }, callArgs: ['FEE', 10, { TAX: 50 }], expected: { TAX: 50, FEE: 10 } },
        ],
        antiSolutions: [
          {
            name: 'mutable_default_dict',
            code: `def add_deduction(name, amount, deductions={}):
    deductions[name] = deductions.get(name, 0) + amount
    return deductions`,
            expectedDiagnostic: 'MUTABLE_DEFAULT_ARG',
          },
        ],
      },
      {
        id: 's2-l25-q5',
        conceptId: 's2-l25-trampas-mutabilidad',
        role: 'core',
        difficulty: 2,
        domain: 'sensores',
        title: 'Filtrar picos consecutivos sin mutar en sitio',
        prompt: 'Define `drop_outliers(values, low, high)` que devuelva una lista nueva conservando únicamente los números que cumplan `low <= v <= high` (omitiendo también `None`), sin modificar `values`.',
        outputVar: 'return',
        entryPoint: 'drop_outliers',
        checkImmutability: true,
        starterCode: `def drop_outliers(values, low, high):
    pass`,
        solutionCode: `def drop_outliers(values, low, high):
    kept = []
    for v in values:
        if v is not None and low <= v <= high:
            kept.append(v)
    return kept`,
        hints: [
          'Construye `kept = []` en vez de intentar eliminar elementos de `values`.',
          'Valida `v is not None` antes de evaluar `low <= v <= high`.',
          'Los límites `low` y `high` son inclusivos.',
        ],
        cases: [
          { id: 'c1', label: 'Outliers adyacentes', visible: true, inputs: { values: [10, 999, 888, 15, -5, 20], low: 0, high: 50 }, expected: [10, 15, 20] },
          { id: 'c2', label: 'Incluye None y bordes', visible: true, inputs: { values: [null, 0, 50, 51], low: 0, high: 50 }, expected: [0, 50] },
          { id: 'c3', label: 'Todos descartados', visible: false, inputs: { values: [-1, -2, null], low: 0, high: 10 }, expected: [] },
          { id: 'c4', label: 'Lista vacía', visible: false, inputs: { values: [], low: 0, high: 10 }, expected: [] },
        ],
      },
      {
        id: 's2-l25-q6',
        conceptId: 's2-l25-trampas-mutabilidad',
        role: 'review',
        difficulty: 3,
        domain: 'logs_api',
        title: 'Crear tabla de métricas con valores iniciales independientes',
        prompt: 'Define `init_buckets(count, initial_item=None)` que devuelva una lista de `count` listas independientes; si `initial_item is not None`, cada sublista debe empezar conteniendo `[initial_item]`, si no `[]`. Asegúrate de que ninguna sublista comparta referencia con otra.',
        outputVar: 'return',
        entryPoint: 'init_buckets',
        starterCode: `def init_buckets(count, initial_item=None):
    pass`,
        solutionCode: `def init_buckets(count, initial_item=None):
    buckets = []
    for _ in range(count):
        if initial_item is not None:
            buckets.append([initial_item])
        else:
            buckets.append([])
    return buckets`,
        hints: [
          'Nunca uses `[[]] * count` porque todas las cubetas serían la misma lista.',
          'Dentro de `for _ in range(count):`, crea una lista literal nueva (`[]` o `[initial_item]`).',
          'Comprueba `initial_item is not None` para que un `initial_item=0` sí se incluya.',
        ],
        cases: [
          { id: 'c1', label: 'Cubetas vacías', visible: true, inputs: { count: 3, initial_item: null }, callArgs: [3], expected: [[], [], []] },
          { id: 'c2', label: 'Cubetas con cero inicial', visible: true, inputs: { count: 2, initial_item: 0 }, callArgs: [2, 0], expected: [[0], [0]], isZeroTrapCase: true },
          { id: 'c3', label: 'Cero cubetas', visible: false, inputs: { count: 0, initial_item: 'A' }, callArgs: [0, 'A'], expected: [] },
          { id: 'c4', label: 'Cubetas con string', visible: false, inputs: { count: 2, initial_item: 'OK' }, callArgs: [2, 'OK'], expected: [['OK'], ['OK']] },
        ],
      },
    ],
  },

  // =========================================================================
  // L26: Diccionarios I: Acceso Seguro y Mutación
  // =========================================================================
  {
    conceptId: 's2-l26-dicts-acceso',
    introMarkdown: [
      'Un **diccionario** (`dict`) asocia claves únicas e inmutables (como strings, ints o tuplas) con cualquier valor en tiempo promedio `O(1)`. Es la estructura reina en Python para configuraciones, catálogos, payloads JSON y tablas de búsqueda.',
      'El error más frecuente con diccionarios es usar `d[key]` cuando la clave podría no existir, lo que detona `KeyError`. Para lecturas seguras usa **`d.get(key, default)`** o comprueba pertenencia con **`if key in d:`** (que busca entre las **claves**, no entre los valores).',
      'También cuida la trampa del cero: si `stock = {"A": 0}` y escribes `stock.get("A") or 10`, obtendrás `10` en lugar de `0`! Usa siempre `stock.get("A", 10)` (o `if key in stock:`).',
    ],
    mentalModelBox: {
      title: 'Modelo mental: acceso seguro y sin falsos defaults',
      points: [
        '`d[key]` lanza `KeyError` si `key` no existe; `d.get(key, fallback)` devuelve `fallback` sin fallar.',
        '`key in d` comprueba si `key` existe en las **claves** en `O(1)`.',
        '`d.pop(key, default)` elimina y retorna el valor de forma segura sin `KeyError`.',
      ],
    },
    workedExample: {
      title: 'Consulta segura con .get() vs trampa del cero',
      caption: 'Observa cómo `.get("A", 99)` respeta el valor real `0`, mientras `.get("Z", 99)` usa el valor por defecto.',
      code: `stock = {"A": 0, "B": 14}
qty_a = stock.get("A", 99)
qty_z = stock.get("Z", 99)
has_b = "B" in stock
updated = stock.copy()
updated["C"] = 5`,
      inputs: {},
    },
    quickRecap: 'Usa `d.get(k, default)` o `k in d` para evitar `KeyError`, evita `d.get(k) or default` cuando `0` o `""` son válidos, y copia con `.copy()` si no debes mutar el diccionario original.',
    predictions: [
      {
        id: 's2-l26-p1',
        prompt: '¿Qué valor devuelve `retries` con este código?',
        code: `cfg = {"retries": 0}
retries = cfg.get("retries", 3)`,
        options: ['3', '0', 'None', 'KeyError'],
        correctIndex: 1,
        explanation: 'Como la clave `"retries"` SÍ existe en `cfg`, `.get()` devuelve su valor real `0` y no aplica el default `3`.',
      },
      {
        id: 's2-l26-p2',
        prompt: '¿Qué evalúa `"OK" in statuses`?',
        code: `statuses = {200: "OK", 404: "NOT_FOUND"}
found = "OK" in statuses`,
        options: ['True', 'False', 'KeyError', 'TypeError'],
        correctIndex: 1,
        explanation: 'El operador `in` sobre un diccionario busca únicamente entre sus **claves** (`200`, `404`), no entre sus valores (`"OK"`).',
      },
    ],
    problems: [
      {
        id: 's2-l26-q1',
        conceptId: 's2-l26-dicts-acceso',
        role: 'core',
        difficulty: 1,
        domain: 'logistica',
        title: 'Consultar tarifa por zona con respaldo seguro',
        prompt: 'Define `lookup_rate(rates, zone, fallback=15.0)` que limpie espacios y pase `zone` a mayúsculas antes de buscarla en el diccionario `rates`. Si la zona existe, devuelve su tarifa (incluso si es `0.0`); si no existe, devuelve `fallback`.',
        outputVar: 'return',
        entryPoint: 'lookup_rate',
        starterCode: `def lookup_rate(rates, zone, fallback=15.0):
    pass`,
        solutionCode: `def lookup_rate(rates, zone, fallback=15.0):
    key = zone.strip().upper()
    return rates.get(key, fallback)`,
        hints: [
          'Normaliza la clave con `key = zone.strip().upper()`.',
          'Usa `rates.get(key, fallback)` en lugar de `rates[key]` para evitar `KeyError`.',
          'No uses `rates.get(key) or fallback` porque una tarifa gratuita `0.0` se perdería.',
        ],
        cases: [
          { id: 'c1', label: 'Zona encontrada con espacios', visible: true, inputs: { rates: { NORTH: 8.5, SOUTH: 12.0 }, zone: ' north ', fallback: 15.0 }, expected: 8.5, approx: true },
          { id: 'c2', label: 'Zona ausente usa fallback', visible: true, inputs: { rates: { NORTH: 8.5 }, zone: 'WEST', fallback: 20.0 }, expected: 20.0, approx: true },
          { id: 'c3', label: 'Tarifa gratuita 0.0', visible: false, inputs: { rates: { LOCAL: 0.0 }, zone: 'local', fallback: 15.0 }, expected: 0.0, approx: true, isZeroTrapCase: true },
          { id: 'c4', label: 'Diccionario vacío', visible: false, inputs: { rates: {}, zone: 'EAST', fallback: 15.0 }, callArgs: [{}, 'EAST'], expected: 15.0, approx: true },
        ],
        antiSolutions: [
          {
            name: 'direct_bracket_keyerror',
            code: `def lookup_rate(rates, zone, fallback=15.0):
    key = zone.strip().upper()
    return rates[key]`,
            expectedDiagnostic: 'KEY_ERROR_ACCESS',
          },
        ],
      },
      {
        id: 's2-l26-q2',
        conceptId: 's2-l26-dicts-acceso',
        role: 'core',
        difficulty: 1,
        domain: 'logs_api',
        title: 'Lectura anidada segura de configuración',
        prompt: 'Define `get_timeout(config)` que reciba un diccionario `config` que puede contener la clave `"http"` (otro diccionario) y dentro la clave `"timeout_ms"`. Devuelve el valor de `"timeout_ms"` si existe y no es `None`; en cualquier otro caso devuelve `3000`.',
        outputVar: 'return',
        entryPoint: 'get_timeout',
        starterCode: `def get_timeout(config):
    pass`,
        solutionCode: `def get_timeout(config):
    http_cfg = config.get("http")
    if http_cfg is None:
        return 3000
    timeout = http_cfg.get("timeout_ms")
    if timeout is None:
        return 3000
    return timeout`,
        hints: [
          'Extrae primero `http_cfg = config.get("http")` y comprueba si es `None`.',
          'Luego extrae `timeout = http_cfg.get("timeout_ms")` y comprueba `is None` (para respetar un posible `0`).',
          'Nunca encadenes `config["http"]["timeout_ms"]` directamente.',
        ],
        cases: [
          { id: 'c1', label: 'Configuración completa', visible: true, inputs: { config: { http: { timeout_ms: 1500 } } }, expected: 1500 },
          { id: 'c2', label: 'Falta sección http', visible: true, inputs: { config: { db: { port: 5432 } } }, expected: 3000 },
          { id: 'c3', label: 'timeout_ms en None', visible: false, inputs: { config: { http: { timeout_ms: null } } }, expected: 3000 },
          { id: 'c4', label: 'timeout_ms igual a 0', visible: false, inputs: { config: { http: { timeout_ms: 0 } } }, expected: 0, isZeroTrapCase: true },
        ],
      },
      {
        id: 's2-l26-q3',
        conceptId: 's2-l26-dicts-acceso',
        role: 'core',
        difficulty: 2,
        domain: 'logistica',
        title: 'Ajustar inventario sin mutar el original',
        prompt: 'Define `adjust_stock(inventory, sku, delta)` que devuelva una copia del diccionario `inventory` sumando `delta` al stock actual de `sku` (partiendo de `0` si `sku` no existía). Si el nuevo stock resulta `<= 0`, elimina la clave `sku` del diccionario resultante. No modifiques `inventory`.',
        outputVar: 'return',
        entryPoint: 'adjust_stock',
        checkImmutability: true,
        starterCode: `def adjust_stock(inventory, sku, delta):
    pass`,
        solutionCode: `def adjust_stock(inventory, sku, delta):
    updated = inventory.copy()
    new_qty = updated.get(sku, 0) + delta
    if new_qty <= 0:
        updated.pop(sku, None)
    else:
        updated[sku] = new_qty
    return updated`,
        hints: [
          'Empieza copiando `updated = inventory.copy()` para no mutar `inventory`.',
          'Calcula `new_qty = updated.get(sku, 0) + delta`.',
          'Si `new_qty <= 0`, usa `updated.pop(sku, None)` para borrar sin lanzar `KeyError` si no existía.',
        ],
        cases: [
          { id: 'c1', label: 'Incremento normal', visible: true, inputs: { inventory: { A1: 5 }, sku: 'A1', delta: 3 }, expected: { A1: 8 } },
          { id: 'c2', label: 'Agotado se elimina', visible: true, inputs: { inventory: { A1: 5, B2: 2 }, sku: 'A1', delta: -5 }, expected: { B2: 2 } },
          { id: 'c3', label: 'SKU nuevo positivo', visible: false, inputs: { inventory: { A1: 5 }, sku: 'C3', delta: 4 }, expected: { A1: 5, C3: 4 } },
          { id: 'c4', label: 'SKU inexistente con delta negativo', visible: false, inputs: { inventory: { A1: 5 }, sku: 'Z9', delta: -2 }, expected: { A1: 5 } },
        ],
      },
      {
        id: 's2-l26-q4',
        conceptId: 's2-l26-dicts-acceso',
        role: 'debug',
        difficulty: 2,
        domain: 'nomina',
        title: 'Corregir mezcla de configuraciones de usuario',
        prompt: 'La función `merge_settings(defaults, overrides)` debe devolver un nuevo diccionario con todas las claves de `defaults` sobrescritas por las claves de `overrides` (salvo cuando el valor en `overrides` sea `None`, en cuyo caso se conserva el valor de `defaults`). No modifiques los diccionarios originales. Corrige el código.',
        outputVar: 'return',
        entryPoint: 'merge_settings',
        checkImmutability: true,
        starterCode: `def merge_settings(defaults, overrides):
    merged = defaults
    for key in overrides:
        if overrides[key]:
            merged[key] = overrides[key]
    return merged`,
        solutionCode: `def merge_settings(defaults, overrides):
    merged = defaults.copy()
    for key in overrides:
        val = overrides[key]
        if val is not None:
            merged[key] = val
    return merged`,
        hints: [
          '`merged = defaults` muta el diccionario original; usa `defaults.copy()`.',
          '`if overrides[key]:` descarta valores falsy válidos como `False`, `0` o `""`!',
          'Comprueba `if val is not None:` para ignorar solo `None`.',
        ],
        cases: [
          { id: 'c1', label: 'Sobrescribe con False y 0', visible: true, inputs: { defaults: { notify: true, retries: 3 }, overrides: { notify: false, retries: 0 } }, expected: { notify: false, retries: 0 }, isZeroTrapCase: true },
          { id: 'c2', label: 'Ignora override en None', visible: true, inputs: { defaults: { theme: 'light', lang: 'es' }, overrides: { theme: null, lang: 'en' } }, expected: { theme: 'light', lang: 'en' } },
          { id: 'c3', label: 'Clave nueva en overrides', visible: false, inputs: { defaults: { a: 1 }, overrides: { b: 2 } }, expected: { a: 1, b: 2 } },
          { id: 'c4', label: 'Overrides vacío', visible: false, inputs: { defaults: { a: 1 }, overrides: {} }, expected: { a: 1 } },
        ],
      },
      {
        id: 's2-l26-q5',
        conceptId: 's2-l26-dicts-acceso',
        role: 'core',
        difficulty: 2,
        domain: 'sensores',
        title: 'Traducir códigos de alerta con valor por defecto',
        prompt: 'Define `decode_alerts(codes, catalog)` que reciba una lista de códigos y un diccionario `catalog`, y devuelva una lista con la descripción de cada código usando `"UNKNOWN"` para cualquier código que no esté en `catalog`.',
        outputVar: 'return',
        entryPoint: 'decode_alerts',
        starterCode: `def decode_alerts(codes, catalog):
    pass`,
        solutionCode: `def decode_alerts(codes, catalog):
    labels = []
    for code in codes:
        labels.append(catalog.get(code, "UNKNOWN"))
    return labels`,
        hints: [
          'Recorre `codes` con un bucle `for`.',
          'Para cada `code`, usa `catalog.get(code, "UNKNOWN")` y agrégalo a `labels`.',
          'Si `codes` está vacía, devuelve `[]`.',
        ],
        cases: [
          { id: 'c1', label: 'Con código desconocido', visible: true, inputs: { codes: ['E1', 'E9', 'E2'], catalog: { E1: 'OVERHEAT', E2: 'LOW_BAT' } }, expected: ['OVERHEAT', 'UNKNOWN', 'LOW_BAT'] },
          { id: 'c2', label: 'Catálogo vacío', visible: true, inputs: { codes: ['E1'], catalog: {} }, expected: ['UNKNOWN'] },
          { id: 'c3', label: 'Lista vacía', visible: false, inputs: { codes: [], catalog: { E1: 'OK' } }, expected: [] },
          { id: 'c4', label: 'Códigos repetidos', visible: false, inputs: { codes: ['A', 'A'], catalog: { A: 'PING' } }, expected: ['PING', 'PING'] },
        ],
      },
      {
        id: 's2-l26-q6',
        conceptId: 's2-l26-dicts-acceso',
        role: 'review',
        difficulty: 3,
        domain: 'logs_api',
        title: 'Eliminar claves sensibles de un payload',
        prompt: 'Define `redact_fields(payload, secret_keys)` que devuelva una copia del diccionario `payload` donde todas las claves presentes en la lista `secret_keys` que existan en `payload` hayan sido eliminadas. No modifiques `payload`.',
        outputVar: 'return',
        entryPoint: 'redact_fields',
        checkImmutability: true,
        starterCode: `def redact_fields(payload, secret_keys):
    pass`,
        solutionCode: `def redact_fields(payload, secret_keys):
    clean = payload.copy()
    for key in secret_keys:
        clean.pop(key, None)
    return clean`,
        hints: [
          'Copia `payload` con `clean = payload.copy()` para mantener intacto el original.',
          'Recorre `secret_keys` y llama `clean.pop(key, None)` (pasando `None` como default para no fallar si una clave no existía).',
          'Devuelve `clean`.',
        ],
        cases: [
          { id: 'c1', label: 'Elimina token y password', visible: true, inputs: { payload: { user: 'ana', password: '123', token: 'xyz' }, secret_keys: ['password', 'token', 'ssn'] }, expected: { user: 'ana' } },
          { id: 'c2', label: 'Sin claves sensibles', visible: true, inputs: { payload: { id: 1, ok: true }, secret_keys: ['secret'] }, expected: { id: 1, ok: true } },
          { id: 'c3', label: 'Elimina todas las claves', visible: false, inputs: { payload: { pin: '9999' }, secret_keys: ['pin'] }, expected: {} },
          { id: 'c4', label: 'Payload vacío', visible: false, inputs: { payload: {}, secret_keys: ['a'] }, expected: {} },
        ],
      },
    ],
  },
];
