import type { LessonSpec } from '../../types/domain';

export const LESSONS_1_TO_5: LessonSpec[] = [
  // =========================================================================
  // LECCIÓN 1: Valores, Expresiones y Variables como Etiquetas
  // =========================================================================
  {
    conceptId: 's1-l01-variables',
    introMarkdown: [
      'En Python, una **variable no es una caja** que guarda datos adentro: es una **etiqueta** pegada a un objeto en memoria. Cuando escribes `total = 120`, Python crea el objeto entero `120` y le pega la etiqueta `total`.',
      'Si luego escribes `backup = total` y después reasignas `total = 150`, solo moviste la etiqueta `total` hacia un objeto nuevo (`150`). La etiqueta `backup` sigue apuntando tranquilamente a `120`.',
      'Además, en Python **asignar** (`result = ...`) guarda el valor en memoria, mientras que `print(...)` solo lo muestra en consola y no entrega ningún dato al programa.',
    ],
    mentalModelBox: {
      title: 'Modelo Mental Clave',
      points: [
        'Primero se evalúa por completo el lado derecho del `=` y luego se pega la etiqueta del lado izquierdo.',
        'Reasignar `count = count + 10` crea un objeto nuevo y mueve la etiqueta `count` hacia él.',
        'Usa nombres claros en inglés y en `snake_case`, y evita sobrescribir nombres integrados como `str`, `int` o `len`.',
      ],
    },
    workedExample: {
      title: 'Trazando etiquetas en un ajuste de inventario',
      caption: 'Pulsa "Run" para ver cómo cambian las variables al reasignar `current_stock` mientras `initial_stock` conserva su valor.',
      code: `initial_stock = 40
current_stock = initial_stock
current_stock = current_stock - 7
restock = 15
final_stock = current_stock + restock`,
      inputs: {},
    },
    quickRecap:
      'Las variables son etiquetas apuntando a objetos. Reasignar una etiqueta con `=` no altera otras etiquetas previas con valores inmutables. Guarda siempre tu salida en la variable pedida en lugar de usar solo `print()`.',
    predictions: [
      {
        id: 'l01-pred-1',
        prompt: '¿Qué valor tendrá `backup_price` al terminar de ejecutarse este código?',
        code: `price = 80
backup_price = price
price = price + 20`,
        options: ['100', '80', '20', 'Error de ejecución'],
        correctIndex: 1,
        explanation:
          '`backup_price = price` pega la etiqueta `backup_price` al objeto `80`. Al reasignar `price = price + 20`, solo la etiqueta `price` se mueve al nuevo objeto `100`; `backup_price` sigue apuntando a `80`.',
      },
      {
        id: 'l01-pred-2',
        prompt: '¿Qué valor tendrá `a` después de estas tres líneas?',
        code: `a = 5
b = a * 2
a = b - a`,
        options: ['5', '10', '0', '15'],
        correctIndex: 0,
        explanation:
          'En la línea 2, `b` apunta a `10`. En la línea 3, Python evalúa primero el lado derecho `b - a` (`10 - 5 = 5`) antes de mover la etiqueta `a`.',
      },
    ],
    problems: [
      {
        id: 's1-l01-p1',
        conceptId: 's1-l01-variables',
        role: 'core',
        difficulty: 1,
        domain: 'logistica',
        title: 'Subtotal de un pedido',
        prompt:
          'Recibes el precio por unidad en `unit_price` y la cantidad pedida en `quantity`. Calcula el costo total y guárdalo en la variable `subtotal`.',
        outputVar: 'subtotal',
        starterCode: `# Inputs: unit_price, quantity
`,
        solutionCode: `subtotal = unit_price * quantity`,
        hints: [
          'Necesitas multiplicar el precio de una unidad por el número de unidades.',
          'Usa el operador `*` entre `unit_price` y `quantity`.',
          'Escribe exactamente: `subtotal = unit_price * quantity`',
        ],
        cases: [
          { id: 'v1', label: 'Pedido estándar', visible: true, inputs: { unit_price: 25, quantity: 4 }, expected: 100 },
          { id: 'v2', label: 'Una sola unidad', visible: true, inputs: { unit_price: 79, quantity: 1 }, expected: 79 },
          { id: 'h1', label: 'Cantidad cero', visible: false, inputs: { unit_price: 50, quantity: 0 }, expected: 0 },
          { id: 'h2', label: 'Volumen alto', visible: false, inputs: { unit_price: 120, quantity: 35 }, expected: 4200 },
        ],
        antiSolutions: [
          { name: 'print_instead_of_assign', code: 'print(unit_price * quantity)', expectedDiagnostic: 'PRINT_INSTEAD_OF_ASSIGNMENT' },
          { name: 'hardcoded_input', code: 'unit_price = 25\nsubtotal = unit_price * quantity', expectedDiagnostic: 'HARDCODED_INPUT_OVERWRITE' },
        ],
      },
      {
        id: 's1-l01-p2',
        conceptId: 's1-l01-variables',
        role: 'core',
        difficulty: 1,
        domain: 'logistica',
        title: 'Stock tras despacho y reposición',
        prompt:
          'Un almacén empieza con `initial_stock` cajas. Se despachan `shipped` cajas y luego llegan `received` cajas nuevas. Calcula el inventario final en `final_stock`.',
        outputVar: 'final_stock',
        starterCode: `# Inputs: initial_stock, shipped, received
`,
        solutionCode: `after_shipment = initial_stock - shipped
final_stock = after_shipment + received`,
        hints: [
          'Al inventario inicial hay que restarle lo enviado y sumarle lo recibido.',
          'Puedes usar una variable intermedia como `after_shipment` o combinarlo en una línea.',
          'Escribe: `final_stock = initial_stock - shipped + received`',
        ],
        cases: [
          { id: 'v1', label: 'Jornada normal', visible: true, inputs: { initial_stock: 50, shipped: 18, received: 12 }, expected: 44 },
          { id: 'v2', label: 'Sin reposición', visible: true, inputs: { initial_stock: 30, shipped: 30, received: 0 }, expected: 0 },
          { id: 'h1', label: 'Sin envíos', visible: false, inputs: { initial_stock: 10, shipped: 0, received: 25 }, expected: 35 },
        ],
      },
      {
        id: 's1-l01-p3',
        conceptId: 's1-l01-variables',
        role: 'core',
        difficulty: 2,
        domain: 'nomina',
        title: 'Salario neto con bono y retención',
        prompt:
          'Un empleado tiene `base_salary`, recibe un `bonus` fijo y se le descuenta un impuesto fijo `tax`. Guarda el monto neto a pagar en `net_salary`.',
        outputVar: 'net_salary',
        starterCode: `# Inputs: base_salary, bonus, tax
`,
        solutionCode: `gross_salary = base_salary + bonus
net_salary = gross_salary - tax`,
        hints: [
          'Primero suma el salario base y el bono para obtener el bruto.',
          'Al total bruto réstale `tax`.',
          'Escribe: `net_salary = base_salary + bonus - tax`',
        ],
        cases: [
          { id: 'v1', label: 'Nómina mensual', visible: true, inputs: { base_salary: 2400, bonus: 300, tax: 450 }, expected: 2250 },
          { id: 'v2', label: 'Sin bono', visible: true, inputs: { base_salary: 1800, bonus: 0, tax: 200 }, expected: 1600 },
          { id: 'h1', label: 'Bono igual a impuesto', visible: false, inputs: { base_salary: 3100, bonus: 500, tax: 500 }, expected: 3100 },
        ],
      },
      {
        id: 's1-l01-p4',
        conceptId: 's1-l01-variables',
        role: 'debug',
        difficulty: 2,
        domain: 'sensores',
        title: 'Debug: Intercambio de lecturas',
        prompt:
          'El siguiente código debe intercambiar los valores de `reading_a` y `reading_b` y luego guardar la diferencia `reading_a - reading_b` en `diff`. Actualmente devuelve un resultado incorrecto; encuentra el error y corrígelo.',
        outputVar: 'diff',
        starterCode: `# Inputs: reading_a, reading_b
reading_a = reading_b
reading_b = reading_a
diff = reading_a - reading_b`,
        solutionCode: `temp = reading_a
reading_a = reading_b
reading_b = temp
diff = reading_a - reading_b`,
        hints: [
          'Antes de mover la etiqueta `reading_a` hacia el valor de `reading_b`, guarda el original en `temp = reading_a`.',
          'Luego asigna `reading_a = reading_b` y `reading_b = temp`.',
          'Orden correcto:\n`temp = reading_a`\n`reading_a = reading_b`\n`reading_b = temp`\n`diff = reading_a - reading_b`',
        ],
        cases: [
          { id: 'v1', label: 'B mayor que A', visible: true, inputs: { reading_a: 18, reading_b: 25 }, expected: 7 },
          { id: 'v2', label: 'A mayor que B', visible: true, inputs: { reading_a: 30, reading_b: 12 }, expected: -18 },
          { id: 'h1', label: 'Lecturas iguales', visible: false, inputs: { reading_a: 10, reading_b: 10 }, expected: 0 },
        ],
      },
      {
        id: 's1-l01-p5',
        conceptId: 's1-l01-variables',
        role: 'review',
        difficulty: 2,
        domain: 'logs_api',
        title: 'Solicitudes exitosas de un servicio',
        prompt:
          'Un servidor procesó `total_requests`, de las cuales `errors_4xx` fueron errores de cliente y `errors_5xx` fueron fallos internos. Calcula cuántas solicitudes fueron exitosas en `successful`.',
        outputVar: 'successful',
        starterCode: `# Inputs: total_requests, errors_4xx, errors_5xx
`,
        solutionCode: `total_errors = errors_4xx + errors_5xx
successful = total_requests - total_errors`,
        hints: [
          'Suma primero ambos tipos de errores.',
          'Resta el total de errores a `total_requests`.',
          'Escribe: `successful = total_requests - (errors_4xx + errors_5xx)`',
        ],
        cases: [
          { id: 'v1', label: 'Tráfico típico', visible: true, inputs: { total_requests: 1000, errors_4xx: 42, errors_5xx: 8 }, expected: 950 },
          { id: 'v2', label: 'Sin errores', visible: true, inputs: { total_requests: 320, errors_4xx: 0, errors_5xx: 0 }, expected: 320 },
          { id: 'h1', label: 'Caída total', visible: false, inputs: { total_requests: 150, errors_4xx: 50, errors_5xx: 100 }, expected: 0 },
        ],
      },
      {
        id: 's1-l01-p6',
        conceptId: 's1-l01-variables',
        role: 'review',
        difficulty: 2,
        domain: 'logistica',
        title: 'Peso total del paquete con embalaje',
        prompt:
          'Cada artículo pesa `item_weight` gramos, el pedido lleva `units` artículos y la caja vacía pesa `box_weight` gramos. Guarda el peso total en `total_weight`.',
        outputVar: 'total_weight',
        starterCode: `# Inputs: item_weight, units, box_weight
`,
        solutionCode: `total_weight = item_weight * units + box_weight`,
        hints: [
          'Calcula primero el peso de todos los artículos juntos.',
          'Luego suma el peso fijo de la caja vacía.',
          'Escribe: `total_weight = item_weight * units + box_weight`',
        ],
        cases: [
          { id: 'v1', label: 'Caja mediana', visible: true, inputs: { item_weight: 250, units: 3, box_weight: 120 }, expected: 870 },
          { id: 'v2', label: 'Caja vacía', visible: true, inputs: { item_weight: 400, units: 0, box_weight: 95 }, expected: 95 },
          { id: 'h1', label: 'Envío pesado', visible: false, inputs: { item_weight: 1200, units: 5, box_weight: 300 }, expected: 6300 },
        ],
      },
    ],
  },

  // =========================================================================
  // LECCIÓN 2: Números y Aritmética Real vs Entera
  // =========================================================================
  {
    conceptId: 's1-l02-numeros',
    introMarkdown: [
      'Python distingue dos tipos numéricos fundamentales: `int` (enteros exactos de tamaño ilimitado) y `float` (decimales en punto flotante).',
      'La diferencia que más bugs genera al principio está en la división: **`/` siempre produce un `float`** (`10 / 2` devuelve `5.0`), mientras que **`//` realiza división entera** (`10 // 3` devuelve `3`) y **`%` obtiene el residuo o módulo** (`10 % 3` devuelve `1`).',
      'En precedencia, `**` (potencia) se evalúa primero, luego `*`, `/`, `//`, `%`, y al final `+` y `-`. Ante cualquier duda, agrupa con paréntesis explícitos.',
    ],
    mentalModelBox: {
      title: 'Modelo Mental Clave',
      points: [
        '`/` → división real (siempre `float`). `//` → cociente entero. `%` → residuo.',
        'Siempre se cumple: `dividend == (dividend // divisor) * divisor + (dividend % divisor)`.',
        'En decimales binarios (`float`), `0.1 + 0.2` es `0.30000000000000004`; usa `round(x, 2)` al redondear montos en esta etapa.',
      ],
    },
    workedExample: {
      title: 'Empacando pedidos en cajas completas',
      caption: 'Observa cómo `//` y `%` trabajan en pareja para separar cuántas cajas llenas salen y cuántas unidades sobran.',
      code: `units = 53
box_capacity = 12
full_boxes = units // box_capacity
leftover = units % box_capacity
avg_fill = round(units / box_capacity, 2)`,
      inputs: {},
    },
    quickRecap:
      'Usa `//` para cocientes enteros (cajas, minutos completos, páginas), `%` para el residuo y `/` solo cuando necesites decimales. Usa paréntesis para dejar clara la precedencia.',
    predictions: [
      {
        id: 'l02-pred-1',
        prompt: '¿Qué valor y tipo devuelve `14 / 2` en Python 3?',
        code: `result = 14 / 2`,
        options: ['7 (int)', '7.0 (float)', '7.0 (str)', 'Error'],
        correctIndex: 1,
        explanation:
          'En Python 3, el operador `/` siempre produce un `float`, incluso cuando la división es exacta. Para obtener el entero `7`, usa `14 // 2`.',
      },
      {
        id: 'l02-pred-2',
        prompt: '¿Cuál es el valor de `x`?',
        code: `x = 2 + 3 * 4 ** 2`,
        options: ['80', '50', '400', '146'],
        correctIndex: 1,
        explanation:
          'Precedencia: primero `4 ** 2` (= 16), luego `3 * 16` (= 48), y por último `2 + 48` (= 50).',
      },
    ],
    problems: [
      {
        id: 's1-l02-p1',
        conceptId: 's1-l02-numeros',
        role: 'core',
        difficulty: 1,
        domain: 'logistica',
        title: 'Cajas completas para envío',
        prompt:
          'Tienes `total_bottles` y cada caja soporta exactamente `capacity` botellas. Calcula cuántas **cajas completamente llenas** (entero `int`) puedes armar y guárdalo en `full_boxes`.',
        outputVar: 'full_boxes',
        starterCode: `# Inputs: total_bottles, capacity
`,
        solutionCode: `full_boxes = total_bottles // capacity`,
        hints: [
          'Necesitas un número entero, no un decimal.',
          'Recuerda la diferencia entre `/` (división decimal) y `//` (división entera).',
          'Escribe: `full_boxes = total_bottles // capacity`',
        ],
        cases: [
          { id: 'v1', label: 'Con sobrante', visible: true, inputs: { total_bottles: 50, capacity: 6 }, expected: 8 },
          { id: 'v2', label: 'División exacta', visible: true, inputs: { total_bottles: 24, capacity: 6 }, expected: 4 },
          { id: 'h1', label: 'Menos que una caja', visible: false, inputs: { total_bottles: 5, capacity: 12 }, expected: 0 },
        ],
        antiSolutions: [
          { name: 'float_div', code: 'full_boxes = total_bottles / capacity', expectedDiagnostic: 'FLOAT_DIVISION_INSTEAD_OF_FLOOR' },
        ],
      },
      {
        id: 's1-l02-p2',
        conceptId: 's1-l02-numeros',
        role: 'core',
        difficulty: 1,
        domain: 'logs_api',
        title: 'Segundos sobrantes tras convertir a minutos',
        prompt:
          'Un proceso tardó `total_seconds`. Calcula cuántos segundos quedan sobrantes después de contar los minutos completos (un valor entre `0` y `59`) en `remaining_seconds`.',
        outputVar: 'remaining_seconds',
        starterCode: `# Inputs: total_seconds
`,
        solutionCode: `remaining_seconds = total_seconds % 60`,
        hints: [
          'Cada minuto tiene 60 segundos; quieres el resto tras agrupar de 60 en 60.',
          'El operador módulo `%` devuelve el residuo de una división.',
          'Escribe: `remaining_seconds = total_seconds % 60`',
        ],
        cases: [
          { id: 'v1', label: '2 minutos y 15 s', visible: true, inputs: { total_seconds: 135 }, expected: 15 },
          { id: 'v2', label: 'Minuto exacto', visible: true, inputs: { total_seconds: 180 }, expected: 0 },
          { id: 'h1', label: 'Menos de un minuto', visible: false, inputs: { total_seconds: 42 }, expected: 42 },
        ],
      },
      {
        id: 's1-l02-p3',
        conceptId: 's1-l02-numeros',
        role: 'core',
        difficulty: 2,
        domain: 'logistica',
        title: 'Precio con descuento porcentual redondeado',
        prompt:
          'Recibes un `price` y un porcentaje `discount_pct` (por ejemplo `15` significa 15%). Calcula el precio final redondeado a 2 decimales y guárdalo en `final_price`.',
        outputVar: 'final_price',
        starterCode: `# Inputs: price, discount_pct
`,
        solutionCode: `factor = 1 - (discount_pct / 100)
final_price = round(price * factor, 2)`,
        hints: [
          'Un descuento del 15% implica multiplicar el precio por `1 - 15 / 100`.',
          'Envuelve el resultado en `round(..., 2)` para redondear a centavos.',
          'Escribe: `final_price = round(price * (1 - discount_pct / 100), 2)`',
        ],
        cases: [
          { id: 'v1', label: 'Descuento 15%', visible: true, inputs: { price: 80, discount_pct: 15 }, expected: 68.0, approx: true },
          { id: 'v2', label: 'Precio decimal', visible: true, inputs: { price: 49.99, discount_pct: 20 }, expected: 39.99, approx: true },
          { id: 'h1', label: 'Sin descuento', visible: false, inputs: { price: 120.5, discount_pct: 0 }, expected: 120.5, approx: true },
        ],
      },
      {
        id: 's1-l02-p4',
        conceptId: 's1-l02-numeros',
        role: 'debug',
        difficulty: 2,
        domain: 'sensores',
        title: 'Debug: Promedio de lecturas incorrecto',
        prompt:
          'Este código debe calcular el promedio de tres lecturas de temperatura (`t1`, `t2`, `t3`) redondeado a 1 decimal, pero devuelve un valor incorrecto. Encuentra el fallo y corrígelo.',
        outputVar: 'avg_temp',
        starterCode: `# Inputs: t1, t2, t3
avg_temp = round(t1 + t2 + t3 / 3, 1)`,
        solutionCode: `avg_temp = round((t1 + t2 + t3) / 3, 1)`,
        hints: [
          'En `t1 + t2 + t3 / 3`, Python divide solo `t3` entre 3 antes de sumar.',
          'Agrupa la suma completa con paréntesis antes de dividir.',
          'Escribe: `avg_temp = round((t1 + t2 + t3) / 3, 1)`',
        ],
        cases: [
          { id: 'v1', label: 'Temperaturas estables', visible: true, inputs: { t1: 20, t2: 22, t3: 24 }, expected: 22.0, approx: true },
          { id: 'v2', label: 'Con decimales', visible: true, inputs: { t1: 18.5, t2: 19.0, t3: 21.2 }, expected: 19.6, approx: true },
          { id: 'h1', label: 'Temperaturas negativas', visible: false, inputs: { t1: -3, t2: -6, t3: 0 }, expected: -3.0, approx: true },
        ],
      },
      {
        id: 's1-l02-p5',
        conceptId: 's1-l02-numeros',
        role: 'review',
        difficulty: 2,
        domain: 'logs_api',
        title: 'Páginas necesarias sin dejar registros fuera',
        prompt:
          'Una API devuelve hasta `per_page` resultados por solicitud. Si hay `total_records` (siempre `>= 1`), calcula el **número entero de páginas** necesarias para cubrirlos todos en `pages`.',
        outputVar: 'pages',
        starterCode: `# Inputs: total_records, per_page
`,
        solutionCode: `pages = (total_records + per_page - 1) // per_page`,
        hints: [
          'Si tienes 21 registros y caben 10 por página, necesitas 3 páginas; con 20, necesitas exactamente 2.',
          'La fórmula entera de techo sin usar `math.ceil` es `(total + capacity - 1) // capacity`.',
          'Escribe: `pages = (total_records + per_page - 1) // per_page`',
        ],
        cases: [
          { id: 'v1', label: 'Sobra 1 registro', visible: true, inputs: { total_records: 21, per_page: 10 }, expected: 3 },
          { id: 'v2', label: 'Múltiplo exacto', visible: true, inputs: { total_records: 20, per_page: 10 }, expected: 2 },
          { id: 'h1', label: 'Un solo registro', visible: false, inputs: { total_records: 1, per_page: 25 }, expected: 1 },
        ],
      },
      {
        id: 's1-l02-p6',
        conceptId: 's1-l02-numeros',
        role: 'review',
        difficulty: 2,
        domain: 'nomina',
        title: 'Conversión de centavos a dólares enteros',
        prompt:
          'Para evitar errores de `float`, el sistema guarda montos en `cents` (`int`). Calcula cuántos dólares enteros hay en `whole_dollars` (`int`).',
        outputVar: 'whole_dollars',
        starterCode: `# Inputs: cents
`,
        solutionCode: `whole_dollars = cents // 100`,
        hints: [
          '100 centavos equivalen a 1 dólar entero.',
          'Usa división entera `//` para descartar los centavos sobrantes y conservar el tipo `int`.',
          'Escribe: `whole_dollars = cents // 100`',
        ],
        cases: [
          { id: 'v1', label: 'Monto con centavos', visible: true, inputs: { cents: 12495 }, expected: 124 },
          { id: 'v2', label: 'Monto exacto', visible: true, inputs: { cents: 5000 }, expected: 50 },
          { id: 'h1', label: 'Menos de un dólar', visible: false, inputs: { cents: 85 }, expected: 0 },
        ],
      },
    ],
  },

  // =========================================================================
  // LECCIÓN 3: Strings e Inmutabilidad
  // =========================================================================
  {
    conceptId: 's1-l03-strings',
    introMarkdown: [
      'Un **string (`str`)** es una secuencia ordenada de caracteres delimitada por comillas simples (`\'...\'`) o dobles (`"..."`). Puedes unir textos con `+`, repetir un patrón con `*` y medir su longitud con `len(text)`.',
      'La regla más importante de los strings en Python es la **inmutabilidad**: una vez creado un string en memoria, **jamás puede modificarse en sitio**.',
      'Por eso, cuando ejecutas `code.upper()`, Python crea y devuelve un **nuevo** string en mayúsculas, pero `code` sigue igual. Si no guardas el resultado en una variable, el cambio se pierde.',
    ],
    mentalModelBox: {
      title: 'Modelo Mental Clave',
      points: [
        'Los strings son inmutables: todo método de `str` devuelve un string nuevo.',
        'Llamar `name.upper()` suelto en una línea sin `=` no tiene ningún efecto.',
        '`len("")` es `0` y los espacios también cuentan como caracteres dentro de `len()`.',
      ],
    },
    workedExample: {
      title: 'Inmutabilidad visible en memoria',
      caption: 'Ejecuta el bloque y nota que `raw_sku` conserva sus minúsculas aunque creemos `upper_sku`.',
      code: `raw_sku = "ab-402"
upper_sku = raw_sku.upper()
length = len(upper_sku)
divider = "-" * 4
badge = divider + upper_sku + divider`,
      inputs: {},
    },
    quickRecap:
      'Los strings nunca se modifican en sitio. Guarda siempre el valor retornado por métodos como `.upper()` o `.lower()`. Usa `+` para concatenar strings, `*` para repetir y `len()` para contar caracteres.',
    predictions: [
      {
        id: 'l03-pred-1',
        prompt: '¿Qué valor tendrá `city` al final?',
        code: `city = "austin"
city.upper()`,
        options: ['"AUSTIN"', '"austin"', 'None', 'Error de sintaxis'],
        correctIndex: 1,
        explanation:
          'Los strings son inmutables. `city.upper()` creó `"AUSTIN"` y lo descartó porque no se asignó a ninguna variable; `city` sigue apuntando a `"austin"`.',
      },
      {
        id: 'l03-pred-2',
        prompt: '¿Qué devuelve `len("ab " * 3)`?',
        code: `n = len("ab " * 3)`,
        options: ['6', '9', '3', 'Error'],
        correctIndex: 1,
        explanation:
          '`"ab "` tiene 3 caracteres (el espacio cuenta). Repetido 3 veces produce `"ab ab ab "`, cuya longitud es `9`.',
      },
    ],
    problems: [
      {
        id: 's1-l03-p1',
        conceptId: 's1-l03-strings',
        role: 'core',
        difficulty: 1,
        domain: 'logistica',
        title: 'Armar código compuesto de bodega',
        prompt:
          'Recibes un `prefix` (ej. `"west"`) y un `code` (ej. `"a12"`). Construye `warehouse_id` uniendo ambos en MAYÚSCULAS separados por un guion `"-"` (ej. `"WEST-A12"`).',
        outputVar: 'warehouse_id',
        starterCode: `# Inputs: prefix, code
`,
        solutionCode: `warehouse_id = prefix.upper() + "-" + code.upper()`,
        hints: [
          'Usa `.upper()` para convertir a mayúsculas y `+` para unir las partes.',
          'No olvides insertar el guion `"-"` entre ambos textos.',
          'Escribe: `warehouse_id = (prefix + "-" + code).upper()`',
        ],
        cases: [
          { id: 'v1', label: 'Código mixto', visible: true, inputs: { prefix: 'west', code: 'a12' }, expected: 'WEST-A12' },
          { id: 'v2', label: 'Ya en mayúsculas', visible: true, inputs: { prefix: 'SOUTH', code: '99' }, expected: 'SOUTH-99' },
          { id: 'h1', label: 'Con guion interno', visible: false, inputs: { prefix: 'north', code: 'x-5' }, expected: 'NORTH-X-5' },
        ],
      },
      {
        id: 's1-l03-p2',
        conceptId: 's1-l03-strings',
        role: 'core',
        difficulty: 1,
        domain: 'logs_api',
        title: 'Contar caracteres totales de una URL',
        prompt:
          'Tienes una URL base `host` y un `endpoint`. Únelos en una sola cadena y guarda la cantidad total de caracteres en `url_length`.',
        outputVar: 'url_length',
        starterCode: `# Inputs: host, endpoint
`,
        solutionCode: `full_url = host + endpoint
url_length = len(full_url)`,
        hints: [
          'Concatena `host + endpoint` para obtener la URL completa.',
          'Aplica `len(...)` sobre el resultado.',
          'Escribe: `url_length = len(host + endpoint)`',
        ],
        cases: [
          { id: 'v1', label: 'API v1', visible: true, inputs: { host: 'https://api.io', endpoint: '/orders' }, expected: 21 },
          { id: 'v2', label: 'Endpoint vacío', visible: true, inputs: { host: 'http://local', endpoint: '' }, expected: 12 },
          { id: 'h1', label: 'Ruta larga', visible: false, inputs: { host: 'https://app.py', endpoint: '/v2/health/check' }, expected: 30 },
        ],
      },
      {
        id: 's1-l03-p3',
        conceptId: 's1-l03-strings',
        role: 'core',
        difficulty: 2,
        domain: 'nomina',
        title: 'Subrayado dinámico de título',
        prompt:
          'Para un reporte en texto plano, genera una línea de signos `"="` que tenga exactamente la misma longitud que el string `title`, y guárdala en `underline`.',
        outputVar: 'underline',
        starterCode: `# Inputs: title
`,
        solutionCode: `underline = "=" * len(title)`,
        hints: [
          'Averigua cuántos caracteres tiene `title` usando `len(title)`.',
          'Multiplica el string `"="` por esa longitud.',
          'Escribe: `underline = "=" * len(title)`',
        ],
        cases: [
          { id: 'v1', label: 'Título corto', visible: true, inputs: { title: 'Payroll' }, expected: '=======' },
          { id: 'v2', label: 'Con espacio', visible: true, inputs: { title: 'Q1 Report' }, expected: '=========' },
          { id: 'h1', label: 'Título vacío', visible: false, inputs: { title: '' }, expected: '' },
        ],
      },
      {
        id: 's1-l03-p4',
        conceptId: 's1-l03-strings',
        role: 'debug',
        difficulty: 2,
        domain: 'nomina',
        title: 'Debug: Correo sin normalizar',
        prompt:
          'El código intenta normalizar `email` a minúsculas y guardarlo en `normalized_email`, pero el resultado sale sin cambios. Encuentra el fallo y corrígelo.',
        outputVar: 'normalized_email',
        starterCode: `# Inputs: email
email.lower()
normalized_email = email`,
        solutionCode: `normalized_email = email.lower()`,
        hints: [
          'Llamar `email.lower()` sin asignarlo descarta el nuevo string.',
          'Asigna directamente el retorno de `email.lower()` a `normalized_email`.',
          'Escribe: `normalized_email = email.lower()`',
        ],
        cases: [
          { id: 'v1', label: 'Mezcla mayúsculas', visible: true, inputs: { email: 'Alice.Smith@Corp.COM' }, expected: 'alice.smith@corp.com' },
          { id: 'v2', label: 'Ya en minúsculas', visible: true, inputs: { email: 'support@py.dev' }, expected: 'support@py.dev' },
          { id: 'h1', label: 'Todo mayúsculas', visible: false, inputs: { email: 'ADMIN@IO.NET' }, expected: 'admin@io.net' },
        ],
        antiSolutions: [
          { name: 'unassigned_lower', code: 'email.lower()\nnormalized_email = email', expectedDiagnostic: 'STRING_METHOD_NOT_ASSIGNED' },
        ],
      },
      {
        id: 's1-l03-p5',
        conceptId: 's1-l03-strings',
        role: 'review',
        difficulty: 1,
        domain: 'sensores',
        title: 'Enmascarar clave con asteriscos',
        prompt:
          'Construye un string de asteriscos `"*"` repetido tantas veces como caracteres tenga `sensor_key`, y guárdalo en `mask`.',
        outputVar: 'mask',
        starterCode: `# Inputs: sensor_key
`,
        solutionCode: `mask = "*" * len(sensor_key)`,
        hints: [
          'Mide el largo de `sensor_key` con `len(...)`.',
          'Repite `"*"` ese número de veces.',
          'Escribe: `mask = "*" * len(sensor_key)`',
        ],
        cases: [
          { id: 'v1', label: 'Clave 6 chars', visible: true, inputs: { sensor_key: 'SN9042' }, expected: '******' },
          { id: 'v2', label: 'Clave vacía', visible: true, inputs: { sensor_key: '' }, expected: '' },
          { id: 'h1', label: 'Clave larga', visible: false, inputs: { sensor_key: 'ALPHA-1234' }, expected: '**********' },
        ],
      },
      {
        id: 's1-l03-p6',
        conceptId: 's1-l03-strings',
        role: 'review',
        difficulty: 2,
        domain: 'logistica',
        title: 'Nombre de usuario en formato snake_case',
        prompt:
          'Une `first_name` y `last_name` en minúsculas separados por un guion bajo `"_"` (ej. `"grace_hopper"`) en `user_slug`.',
        outputVar: 'user_slug',
        starterCode: `# Inputs: first_name, last_name
`,
        solutionCode: `user_slug = first_name.lower() + "_" + last_name.lower()`,
        hints: [
          'Convierte ambos textos a minúsculas con `.lower()`.',
          'Concatena con `"_"` en el medio.',
          'Escribe: `user_slug = (first_name + "_" + last_name).lower()`',
        ],
        cases: [
          { id: 'v1', label: 'Capitalizado', visible: true, inputs: { first_name: 'Grace', last_name: 'Hopper' }, expected: 'grace_hopper' },
          { id: 'v2', label: 'Todo mayúsculas', visible: true, inputs: { first_name: 'ALAN', last_name: 'TURING' }, expected: 'alan_turing' },
          { id: 'h1', label: 'Ya en minúsculas', visible: false, inputs: { first_name: 'ada', last_name: 'lovelace' }, expected: 'ada_lovelace' },
        ],
      },
    ],
  },

  // =========================================================================
  // LECCIÓN 4: Formateo Moderno con f-strings
  // =========================================================================
  {
    conceptId: 's1-l04-fstrings',
    introMarkdown: [
      'En Python no puedes concatenar directamente un `str` con un número usando `+` (`"Total: " + 50` lanza `TypeError`). La solución moderna, rápida y legible son los **f-strings**: cadenas con el prefijo `f` antes de las comillas.',
      'Dentro de `{...}` puedes evaluar variables o expresiones completas, y después de dos puntos `:` añadir **especificadores de formato**:',
      '- `{price:.2f}` fija exactamente 2 decimales (`49.5` → `"49.50"`).\n- `{amount:,.2f}` añade separador de miles y 2 decimales (`12500` → `"12,500.00"`).\n- `{order_num:04d}` rellena con ceros a la izquierda hasta 4 dígitos (`7` → `"0007"`).',
    ],
    mentalModelBox: {
      title: 'Modelo Mental Clave',
      points: [
        'Sin la `f` pegada a la comilla, `{variable}` es solo texto literal.',
        'Los especificadores van tras `:` dentro de la llave: `{value:spec}`.',
        '`:.2f` redondea para presentación y siempre muestra ambos ceros decimales.',
      ],
    },
    workedExample: {
      title: 'Generando una línea de factura formateada',
      caption: 'Observa cómo un solo f-string formatea folios con ceros a la izquierda y montos monetarios con miles y 2 decimales.',
      code: `order_num = 42
product = "Monitor"
total = 1299.5
invoice_line = f"ORD-{order_num:05d} | {product} | \${total:,.2f}"`,
      inputs: {},
    },
    quickRecap:
      'Usa `f"..."` para interpolar variables y expresiones sin convertir manualmente con `str()`. Formatea decimales con `:.2f`, miles con `,.2f` y relleno con ceros usando `:04d`.',
    predictions: [
      {
        id: 'l04-pred-1',
        prompt: '¿Qué produce exactamente este código?',
        code: `price = 12.5
text = "Total: {price:.2f}"`,
        options: ['"Total: 12.50"', '"Total: 12.5"', '"Total: {price:.2f}"', 'Error de sintaxis'],
        correctIndex: 2,
        explanation:
          'Falta la letra `f` antes de la comilla inicial. Sin ella, Python trata `{price:.2f}` como caracteres literales.',
      },
      {
        id: 'l04-pred-2',
        prompt: '¿Qué valor guarda `code`?',
        code: `num = 7
code = f"ID-{num:04d}"`,
        options: ['"ID-7000"', '"ID-0007"', '"ID-007"', '"ID-7"'],
        correctIndex: 1,
        explanation:
          'El especificador `:04d` formatea un entero (`d`) ocupando un ancho mínimo de 4 caracteres rellenando con ceros a la izquierda: `"0007"`.',
      },
    ],
    problems: [
      {
        id: 's1-l04-p1',
        conceptId: 's1-l04-fstrings',
        role: 'core',
        difficulty: 1,
        domain: 'logistica',
        title: 'Etiqueta de precio con 2 decimales',
        prompt:
          'Recibes `product` (`str`) y `price` (`float`). Usando un **f-string**, crea `label` con el formato exacto `"<product>: $<price con 2 decimales>"` (ej. `"Keyboard: $45.50"`).',
        outputVar: 'label',
        starterCode: `# Inputs: product, price
`,
        solutionCode: `label = f"{product}: \${price:.2f}"`,
        hints: [
          'Inicia la cadena con `f"` y coloca `{product}` y `{price:.2f}`.',
          'Incluye el símbolo `$` justo antes de `{price:.2f}` y un espacio después de `:`.',
          'Escribe: `label = f"{product}: ${price:.2f}"`',
        ],
        cases: [
          { id: 'v1', label: 'Un decimal en entrada', visible: true, inputs: { product: 'Keyboard', price: 45.5 }, expected: 'Keyboard: $45.50' },
          { id: 'v2', label: 'Entero exacto', visible: true, inputs: { product: 'Cable', price: 12 }, expected: 'Cable: $12.00' },
          { id: 'h1', label: 'Redondeo a 2 decimales', visible: false, inputs: { product: 'USB Hub', price: 19.996 }, expected: 'USB Hub: $20.00' },
        ],
        astRules: { requireFString: true },
        antiSolutions: [
          { name: 'missing_f_prefix', code: 'label = "{product}: ${price:.2f}"', expectedDiagnostic: 'MISSING_FSTRING_PREFIX' },
        ],
      },
      {
        id: 's1-l04-p2',
        conceptId: 's1-l04-fstrings',
        role: 'core',
        difficulty: 2,
        domain: 'logistica',
        title: 'ID de orden con ceros a la izquierda',
        prompt:
          'Genera `order_id` usando un f-string con el formato `"ORD-XXXXX"` donde el entero `order_num` ocupa siempre 5 dígitos rellenado con ceros a la izquierda (ej. `42` → `"ORD-00042"`).',
        outputVar: 'order_id',
        starterCode: `# Inputs: order_num
`,
        solutionCode: `order_id = f"ORD-{order_num:05d}"`,
        hints: [
          'Usa el especificador de formato para enteros con relleno de ceros.',
          'El ancho pedido es 5 dígitos: `:05d`.',
          'Escribe: `order_id = f"ORD-{order_num:05d}"`',
        ],
        cases: [
          { id: 'v1', label: 'Folio pequeño', visible: true, inputs: { order_num: 42 }, expected: 'ORD-00042' },
          { id: 'v2', label: 'Folio de 5 dígitos', visible: true, inputs: { order_num: 12345 }, expected: 'ORD-12345' },
          { id: 'h1', label: 'Folio 1', visible: false, inputs: { order_num: 1 }, expected: 'ORD-00001' },
        ],
        astRules: { requireFString: true },
      },
      {
        id: 's1-l04-p3',
        conceptId: 's1-l04-fstrings',
        role: 'core',
        difficulty: 2,
        domain: 'nomina',
        title: 'Resumen financiero con separador de miles',
        prompt:
          'Dados `employee` (`str`) y `amount` (`float`), genera `summary` con un f-string en el formato `"<employee> | USD <amount con comas y 2 decimales>"` (ej. `"Laura | USD 3,450.00"`).',
        outputVar: 'summary',
        starterCode: `# Inputs: employee, amount
`,
        solutionCode: `summary = f"{employee} | USD {amount:,.2f}"`,
        hints: [
          'Combina la coma de miles `,` y `.2f` dentro del especificador.',
          'El formato numérico es `{amount:,.2f}`.',
          'Escribe: `summary = f"{employee} | USD {amount:,.2f}"`',
        ],
        cases: [
          { id: 'v1', label: 'Salario típico', visible: true, inputs: { employee: 'Laura', amount: 3450 }, expected: 'Laura | USD 3,450.00' },
          { id: 'v2', label: 'Monto grande', visible: true, inputs: { employee: 'Alex', amount: 12500.75 }, expected: 'Alex | USD 12,500.75' },
          { id: 'h1', label: 'Menor a mil', visible: false, inputs: { employee: 'Sam', amount: 850.5 }, expected: 'Sam | USD 850.50' },
        ],
        astRules: { requireFString: true },
      },
      {
        id: 's1-l04-p4',
        conceptId: 's1-l04-fstrings',
        role: 'debug',
        difficulty: 2,
        domain: 'sensores',
        title: 'Debug: Alerta de sensor defectuosa',
        prompt:
          'El siguiente código falla al construir la alerta del sensor. Corrígelo usando un f-string para obtener exactamente `"Sensor <sensor_id>: <temp con 1 decimal>C"`.',
        outputVar: 'alert',
        starterCode: `# Inputs: sensor_id, temp
alert = "Sensor " + sensor_id + ": " + temp + "C"`,
        solutionCode: `alert = f"Sensor {sensor_id}: {temp:.1f}C"`,
        hints: [
          'No necesitas concatenar con `+` ni convertir con `str()`.',
          'Usa `f"Sensor {sensor_id}: {temp:.1f}C"`.',
          'Escribe exactamente: `alert = f"Sensor {sensor_id}: {temp:.1f}C"`',
        ],
        cases: [
          { id: 'v1', label: 'Lectura normal', visible: true, inputs: { sensor_id: 'S-04', temp: 23.45 }, expected: 'Sensor S-04: 23.4C' },
          { id: 'v2', label: 'Lectura entera', visible: true, inputs: { sensor_id: 'S-09', temp: 18 }, expected: 'Sensor S-09: 18.0C' },
          { id: 'h1', label: 'Bajo cero', visible: false, inputs: { sensor_id: 'S-01', temp: -4.26 }, expected: 'Sensor S-01: -4.3C' },
        ],
        astRules: { requireFString: true },
        antiSolutions: [
          { name: 'str_int_concat', code: 'alert = "Sensor " + sensor_id + ": " + temp + "C"', expectedDiagnostic: 'TYPE_ERROR_STR_INT' },
        ],
      },
      {
        id: 's1-l04-p5',
        conceptId: 's1-l04-fstrings',
        role: 'review',
        difficulty: 2,
        domain: 'logs_api',
        title: 'Línea estructurada de log HTTP',
        prompt:
          'Con `method` (`str`), `path` (`str`), `status_code` (`int`) y `latency_ms` (`float`), crea `log_line` con el formato `"[<method>] <path> -> <status_code> (<latency_ms con 1 decimal>ms)"`.',
        outputVar: 'log_line',
        starterCode: `# Inputs: method, path, status_code, latency_ms
`,
        solutionCode: `log_line = f"[{method}] {path} -> {status_code} ({latency_ms:.1f}ms)"`,
        hints: [
          'Usa un solo f-string con los 4 campos.',
          'Formatea `latency_ms` con `:.1f` seguido de `ms)` sin espacio antes de `ms`.',
          'Escribe: `log_line = f"[{method}] {path} -> {status_code} ({latency_ms:.1f}ms)"`',
        ],
        cases: [
          { id: 'v1', label: 'GET 200', visible: true, inputs: { method: 'GET', path: '/users', status_code: 200, latency_ms: 42.34 }, expected: '[GET] /users -> 200 (42.3ms)' },
          { id: 'v2', label: 'POST 201', visible: true, inputs: { method: 'POST', path: '/orders', status_code: 201, latency_ms: 110 }, expected: '[POST] /orders -> 201 (110.0ms)' },
          { id: 'h1', label: 'Error 500', visible: false, inputs: { method: 'DELETE', path: '/items/9', status_code: 500, latency_ms: 5.04 }, expected: '[DELETE] /items/9 -> 500 (5.0ms)' },
        ],
        astRules: { requireFString: true },
      },
      {
        id: 's1-l04-p6',
        conceptId: 's1-l04-fstrings',
        role: 'review',
        difficulty: 2,
        domain: 'sensores',
        title: 'Porcentaje de batería formateado',
        prompt:
          'Recibes una proporción `battery_level` entre `0.0` y `1.0` (ej. `0.875`). Usando un f-string con formato de porcentaje a 1 decimal, produce `battery_label` como `"Battery: 87.5%"`.',
        outputVar: 'battery_label',
        starterCode: `# Inputs: battery_level (float between 0.0 and 1.0)
`,
        solutionCode: `battery_label = f"Battery: {battery_level:.1%}"`,
        hints: [
          'El formato `:.1%` multiplica automáticamente por 100, redondea a 1 decimal y agrega `%`.',
          'Asegúrate de usar exactamente el prefijo `"Battery: "`.',
          'Escribe: `battery_label = f"Battery: {battery_level:.1%}"`',
        ],
        cases: [
          { id: 'v1', label: 'Carga alta', visible: true, inputs: { battery_level: 0.875 }, expected: 'Battery: 87.5%' },
          { id: 'v2', label: 'Carga completa', visible: true, inputs: { battery_level: 1.0 }, expected: 'Battery: 100.0%' },
          { id: 'h1', label: 'Sin batería', visible: false, inputs: { battery_level: 0.0 }, expected: 'Battery: 0.0%' },
        ],
        astRules: { requireFString: true },
      },
    ],
  },

  // =========================================================================
  // LECCIÓN 5: Indexación y Slicing de Secuencias
  // =========================================================================
  {
    conceptId: 's1-l05-slicing',
    introMarkdown: [
      'Cada carácter de un string tiene una posición llamada **índice**, empezando desde `0` por la izquierda y desde `-1` por la derecha (`text[-1]` es siempre el último carácter).',
      'Para extraer un fragmento usa **slicing**: `text[start:stop:step]`. La regla de oro es **inicio inclusivo, fin exclusivo**: `"PYTHON"[0:3]` devuelve `"PYT"` (índices 0, 1 y 2; longitud = `3 - 0 = 3`).',
      'Una ventaja enorme del slicing frente a la indexación directa: `text[99]` lanza `IndexError`, pero `text[:99]` nunca falla; simplemente devuelve hasta donde alcanza el string.',
    ],
    mentalModelBox: {
      title: 'Modelo Mental Clave',
      points: [
        '`s[:n]` toma los primeros `n` caracteres; `s[-n:]` toma los últimos `n` (cuidado si `n == 0`).',
        'El índice final es EXCLUSIVO: `s[2:5]` tiene exactamente `5 - 2 = 3` caracteres.',
        '`s[::-1]` invierte cualquier string creando uno nuevo.',
      ],
    },
    workedExample: {
      title: 'Desarmando una fecha ISO con slicing',
      caption: 'Observa cómo las posiciones fijas en `"2026-11-26"` permiten extraer año, mes y día directamente.',
      code: `iso_date = "2026-11-26"
year = iso_date[:4]
month = iso_date[5:7]
day = iso_date[-2:]
reversed_date = iso_date[::-1]`,
      inputs: {},
    },
    quickRecap:
      'Índices desde `0` (o `-1` desde el final). En `s[start:stop:step]`, `start` se incluye y `stop` se excluye. El slicing nunca lanza `IndexError` aunque el límite exceda el tamaño del string.',
    predictions: [
      {
        id: 'l05-pred-1',
        prompt: '¿Qué valor tiene `part`?',
        code: `sku = "SKU-4829-US"
part = sku[4:8]`,
        options: ['"4829"', '"-4829"', '"4829-"', '"829-"'],
        correctIndex: 0,
        explanation:
          'Índice 4 es `"4"`, 5 es `"8"`, 6 es `"2"`, 7 es `"9"`. Como el índice 8 (`"-"`) es exclusivo, el resultado es `"4829"`.',
      },
      {
        id: 'l05-pred-2',
        prompt: '¿Qué sucede al ejecutar `"OK"[:10]`?',
        code: `result = "OK"[:10]`,
        options: ['Lanza IndexError', 'Devuelve "OK"', 'Devuelve "OK        "', 'Devuelve ""'],
        correctIndex: 1,
        explanation:
          'El slicing recorta automáticamente al largo disponible sin lanzar `IndexError`. Por eso `"OK"[:10]` devuelve `"OK"`.',
      },
    ],
    problems: [
      {
        id: 's1-l05-p1',
        conceptId: 's1-l05-slicing',
        role: 'core',
        difficulty: 1,
        domain: 'logistica',
        title: 'Extraer código de país de un SKU',
        prompt:
          'Cada `sku` termina con un guion y 2 letras de país (ej. `"SKU-4829-US"`). Extrae únicamente los últimos 2 caracteres usando slicing y guárdalos en `country_code`.',
        outputVar: 'country_code',
        starterCode: `# Inputs: sku
`,
        solutionCode: `country_code = sku[-2:]`,
        hints: [
          'Usa un índice negativo para contar desde el final del string.',
          'Omitir el índice final (`[-2:]`) indica "hasta el último carácter".',
          'Escribe: `country_code = sku[-2:]`',
        ],
        cases: [
          { id: 'v1', label: 'SKU EE.UU.', visible: true, inputs: { sku: 'SKU-4829-US' }, expected: 'US' },
          { id: 'v2', label: 'SKU corto', visible: true, inputs: { sku: 'A1-MX' }, expected: 'MX' },
          { id: 'h1', label: 'SKU largo', visible: false, inputs: { sku: 'PROD-999111-ES' }, expected: 'ES' },
        ],
        astRules: { requireSlice: true },
      },
      {
        id: 's1-l05-p2',
        conceptId: 's1-l05-slicing',
        role: 'core',
        difficulty: 1,
        domain: 'sensores',
        title: 'Extraer mes de una fecha ISO',
        prompt:
          'Recibes `iso_date` siempre en formato `"YYYY-MM-DD"` (ej. `"2026-09-14"`). Extrae los 2 caracteres del mes usando slicing en `month`.',
        outputVar: 'month',
        starterCode: `# Inputs: iso_date
`,
        solutionCode: `month = iso_date[5:7]`,
        hints: [
          'Los primeros 4 caracteres son el año (0..3) y el índice 4 es el primer guion `"-"`.',
          'El mes ocupa los índices 5 y 6; recuerda que el límite superior es exclusivo.',
          'Escribe: `month = iso_date[5:7]`',
        ],
        cases: [
          { id: 'v1', label: 'Septiembre', visible: true, inputs: { iso_date: '2026-09-14' }, expected: '09' },
          { id: 'v2', label: 'Diciembre', visible: true, inputs: { iso_date: '2025-12-31' }, expected: '12' },
          { id: 'h1', label: 'Enero', visible: false, inputs: { iso_date: '2030-01-01' }, expected: '01' },
        ],
        astRules: { requireSlice: true },
      },
      {
        id: 's1-l05-p3',
        conceptId: 's1-l05-slicing',
        role: 'core',
        difficulty: 2,
        domain: 'logs_api',
        title: 'Quitar corchetes exteriores de un tag',
        prompt:
          'Los logs envuelven el nivel de severidad entre corchetes, como `"[ERROR]"` o `"[INFO]"`. Extrae el texto interior quitando el primer y último carácter con un solo slice en `level`.',
        outputVar: 'level',
        starterCode: `# Inputs: tag
`,
        solutionCode: `level = tag[1:-1]`,
        hints: [
          'El primer carácter está en el índice 0, así que empieza en `1`.',
          'El último carácter está en `-1`; al ponerlo como fin exclusivo, queda fuera.',
          'Escribe: `level = tag[1:-1]`',
        ],
        cases: [
          { id: 'v1', label: 'Tag ERROR', visible: true, inputs: { tag: '[ERROR]' }, expected: 'ERROR' },
          { id: 'v2', label: 'Tag INFO', visible: true, inputs: { tag: '[INFO]' }, expected: 'INFO' },
          { id: 'h1', label: 'Corchetes vacíos', visible: false, inputs: { tag: '[]' }, expected: '' },
        ],
        astRules: { requireSlice: true },
      },
      {
        id: 's1-l05-p4',
        conceptId: 's1-l05-slicing',
        role: 'debug',
        difficulty: 2,
        domain: 'logistica',
        title: 'Debug: Extracción incompleta de orden',
        prompt:
          'Este código debe extraer los 4 dígitos centrales de `order_code` (ej. `"ORD-7391-OK"` → `"7391"`), pero devuelve un resultado incompleto. Corrígelo.',
        outputVar: 'digits',
        starterCode: `# Inputs: order_code (format "ORD-XXXX-...")
digits = order_code[4:7]`,
        solutionCode: `digits = order_code[4:8]`,
        hints: [
          'Cuenta cuántos caracteres hay en `order_code[4:7]`: `7 - 4 = 3` caracteres.',
          'Para extraer 4 caracteres empezando en el índice 4, el índice final debe ser `4 + 4 = 8`.',
          'Escribe: `digits = order_code[4:8]`',
        ],
        cases: [
          { id: 'v1', label: 'Orden estándar', visible: true, inputs: { order_code: 'ORD-7391-OK' }, expected: '7391' },
          { id: 'v2', label: 'Orden con ceros', visible: true, inputs: { order_code: 'ORD-0042-PEND' }, expected: '0042' },
          { id: 'h1', label: 'Sin sufijo extra', visible: false, inputs: { order_code: 'ORD-9999' }, expected: '9999' },
        ],
        astRules: { requireSlice: true },
      },
      {
        id: 's1-l05-p5',
        conceptId: 's1-l05-slicing',
        role: 'review',
        difficulty: 2,
        domain: 'nomina',
        title: 'Enmascarar cuenta bancaria dejando los últimos 4',
        prompt:
          'Recibes un número de cuenta `account` (`str` de al menos 4 dígitos). Conserva los últimos 4 dígitos visibles y reemplaza los anteriores por `"*"` en `masked_account` (ej. `"12345678"` → `"****5678"`).',
        outputVar: 'masked_account',
        starterCode: `# Inputs: account
`,
        solutionCode: `masked_account = "*" * (len(account) - 4) + account[-4:]`,
        hints: [
          'Los últimos 4 caracteres se obtienen con `account[-4:]`.',
          '¿Cuántos asteriscos necesitas? `len(account) - 4`.',
          'Escribe: `masked_account = "*" * (len(account) - 4) + account[-4:]`',
        ],
        cases: [
          { id: 'v1', label: '8 dígitos', visible: true, inputs: { account: '12345678' }, expected: '****5678' },
          { id: 'v2', label: 'Exactamente 4 dígitos', visible: true, inputs: { account: '9021' }, expected: '9021' },
          { id: 'h1', label: '12 dígitos', visible: false, inputs: { account: '550011229988' }, expected: '********9988' },
        ],
        astRules: { requireSlice: true },
      },
      {
        id: 's1-l05-p6',
        conceptId: 's1-l05-slicing',
        role: 'review',
        difficulty: 2,
        domain: 'sensores',
        title: 'Leer trama de sensor en orden inverso',
        prompt:
          'Un protocolo legacy envía los bytes de verificación al revés en `frame`. Invierte el string completo usando slicing con paso negativo y guárdalo en `reversed_frame`.',
        outputVar: 'reversed_frame',
        starterCode: `# Inputs: frame
`,
        solutionCode: `reversed_frame = frame[::-1]`,
        hints: [
          'El tercer parámetro del slice `[start:stop:step]` controla la dirección.',
          'Con paso `-1` y omitiendo inicio y fin recorres toda la cadena al revés.',
          'Escribe: `reversed_frame = frame[::-1]`',
        ],
        cases: [
          { id: 'v1', label: 'Trama hex', visible: true, inputs: { frame: 'A1B2C3' }, expected: '3C2B1A' },
          { id: 'v2', label: 'Un carácter', visible: true, inputs: { frame: 'Z' }, expected: 'Z' },
          { id: 'h1', label: 'Cadena vacía', visible: false, inputs: { frame: '' }, expected: '' },
        ],
        astRules: { requireSlice: true },
      },
    ],
  },
];
