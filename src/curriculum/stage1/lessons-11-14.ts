import type { LessonSpec } from '../../types/domain';

export const LESSONS_11_TO_14: LessonSpec[] = [
  // =========================================================================
  // LECCIÓN 11: Ramas Condicionales (if / elif / else)
  // =========================================================================
  {
    conceptId: 's1-l11-condicionales',
    introMarkdown: [
      'En una cadena `if` / `elif` / `else`, Python evalúa las condiciones **de arriba hacia abajo** y ejecuta **únicamente la primera rama verdadera**. Todas las ramas posteriores se saltan.',
      'Por eso el **orden de los umbrales es crítico**: si evalúas `if score >= 60:` antes de `elif score >= 90:`, un `95` entrará en la primera rama y jamás llegará a la segunda (código muerto).',
      'Siempre ordena escaleras numéricas de forma monótona (de mayor a menor o de menor a mayor) y usa `else` para capturar explícitamente el caso restante.',
    ],
    mentalModelBox: {
      title: 'Modelo Mental Clave',
      points: [
        'En `if / elif / else` solo corre UNA rama: la primera que resulte `True`.',
        'Ordena umbrales de lo más estricto a lo más amplio (`>= 90`, luego `>= 75`, luego `>= 60`).',
        'Cada cabecera lleva `:` al final y su bloque exactamente 4 espacios de sangría.',
      ],
    },
    workedExample: {
      title: 'Clasificación de severidad de latencia',
      caption: 'Ejecuta el bloque y observa cómo al coincidir un umbral las ramas inferiores nunca se evalúan.',
      code: `latency_ms = 620
if latency_ms >= 1000:
    severity = "critical"
elif latency_ms >= 500:
    severity = "high"
elif latency_ms >= 200:
    severity = "moderate"
else:
    severity = "normal"`,
      inputs: {},
    },
    quickRecap:
      'En `if / elif / else` solo se ejecuta la primera rama verdadera. Ordena siempre condiciones numéricas desde el umbral más estricto al menos estricto para evitar ramas inalcanzables.',
    predictions: [
      {
        id: 'l11-pred-1',
        prompt: '¿Qué valor termina en `tier` con `points = 95`?',
        code: `points = 95
if points >= 50:
    tier = "bronze"
elif points >= 90:
    tier = "gold"
else:
    tier = "none"`,
        options: ['"gold"', '"bronze"', '"none"', 'Error'],
        correctIndex: 1,
        explanation:
          'Como `95 >= 50` ya es `True`, entra en la primera rama (`"bronze"`) y nunca llega a evaluar `elif points >= 90:`. El orden está invertido.',
      },
      {
        id: 'l11-pred-2',
        prompt: '¿Cuál es la diferencia clave entre escribir dos `if` seguidos frente a `if` + `elif`?',
        code: `# Option A: if c1 ... / if c2 ...
# Option B: if c1 ... / elif c2 ...`,
        options: [
          'No hay diferencia alguna',
          'Con dos `if` pueden ejecutarse ambos bloques; con `if/elif` solo uno',
          '`elif` es obligatorio después de todo `if`',
          'Dos `if` dan SyntaxError',
        ],
        correctIndex: 1,
        explanation:
          'Dos `if` independientes se evalúan siempre por separado (el segundo puede sobrescribir el resultado del primero); `elif` garantiza exclusión mutua.',
      },
    ],
    problems: [
      {
        id: 's1-l11-p1',
        conceptId: 's1-l11-condicionales',
        role: 'core',
        difficulty: 1,
        domain: 'logistica',
        title: 'Tarifa de envío por peso del paquete',
        prompt:
          'Calcula `shipping_fee` (`float`) según `weight_kg`:\n- Menor o igual a `1.0` kg → `5.0`\n- Mayor a `1.0` y hasta `5.0` kg inclusive → `12.0`\n- Mayor a `5.0` kg → `25.0`',
        outputVar: 'shipping_fee',
        starterCode: `# Inputs: weight_kg
`,
        solutionCode: `if weight_kg <= 1.0:
    shipping_fee = 5.0
elif weight_kg <= 5.0:
    shipping_fee = 12.0
else:
    shipping_fee = 25.0`,
        hints: [
          'Evalúa de menor a mayor peso: primero `<= 1.0`, luego `<= 5.0`, y `else` para el resto.',
          'Recuerda los dos puntos `:` y 4 espacios de indentación.',
          'Escribe:\n`if weight_kg <= 1.0:`\n`    shipping_fee = 5.0`\n`elif weight_kg <= 5.0:`\n`    shipping_fee = 12.0`\n`else:`\n`    shipping_fee = 25.0`',
        ],
        cases: [
          { id: 'v1', label: 'Paquete ligero', visible: true, inputs: { weight_kg: 0.8 }, expected: 5.0, approx: true },
          { id: 'v2', label: 'Borde exacto 5 kg', visible: true, inputs: { weight_kg: 5.0 }, expected: 12.0, approx: true },
          { id: 'h1', label: 'Borde exacto 1 kg', visible: false, inputs: { weight_kg: 1.0 }, expected: 5.0, approx: true },
          { id: 'h2', label: 'Paquete pesado', visible: false, inputs: { weight_kg: 7.5 }, expected: 25.0, approx: true },
        ],
        antiSolutions: [
          { name: 'missing_colon', code: 'if weight_kg <= 1.0\n    shipping_fee = 5.0', expectedDiagnostic: 'SYNTAX_MISSING_COLON' },
        ],
      },
      {
        id: 's1-l11-p2',
        conceptId: 's1-l11-condicionales',
        role: 'core',
        difficulty: 2,
        domain: 'logs_api',
        title: 'Clasificar familia de código HTTP',
        prompt:
          'Dado `status_code` (`int`), asigna a `status_family`:\n- `200..299` → `"success"`\n- `300..399` → `"redirect"`\n- `400..499` → `"client_error"`\n- `500..599` → `"server_error"`\n- Cualquier otro → `"unknown"`',
        outputVar: 'status_family',
        starterCode: `# Inputs: status_code (int)
`,
        solutionCode: `if 200 <= status_code <= 299:
    status_family = "success"
elif 300 <= status_code <= 399:
    status_family = "redirect"
elif 400 <= status_code <= 499:
    status_family = "client_error"
elif 500 <= status_code <= 599:
    status_family = "server_error"
else:
    status_family = "unknown"`,
        hints: [
          'Usa comparaciones encadenadas como `200 <= status_code <= 299` en cada rama.',
          'Termina con `else:` para capturar códigos fuera de 200..599.',
          'Encadena 4 ramas `if/elif` y un `else: status_family = "unknown"`.',
        ],
        cases: [
          { id: 'v1', label: '201 Created', visible: true, inputs: { status_code: 201 }, expected: 'success' },
          { id: 'v2', label: '404 Not Found', visible: true, inputs: { status_code: 404 }, expected: 'client_error' },
          { id: 'h1', label: '503 Service Unavailable', visible: false, inputs: { status_code: 503 }, expected: 'server_error' },
          { id: 'h2', label: 'Fuera de rango (100)', visible: false, inputs: { status_code: 100 }, expected: 'unknown' },
        ],
      },
      {
        id: 's1-l11-p3',
        conceptId: 's1-l11-condicionales',
        role: 'core',
        difficulty: 2,
        domain: 'sensores',
        title: 'Estado térmico con dato opcional',
        prompt:
          'Recibes `temp` (`float` o `None`). Asigna a `thermal_state`:\n- Si es `None` → `"no_data"`\n- Si es menor que `0.0` → `"freezing"`\n- Si está entre `0.0` y `35.0` inclusive → `"normal"`\n- Si supera `35.0` → `"overheating"`',
        outputVar: 'thermal_state',
        starterCode: `# Inputs: temp (float or None)
`,
        solutionCode: `if temp is None:
    thermal_state = "no_data"
elif temp < 0.0:
    thermal_state = "freezing"
elif temp <= 35.0:
    thermal_state = "normal"
else:
    thermal_state = "overheating"`,
        hints: [
          'La primera rama SIEMPRE debe comprobar `if temp is None:` para evitar `TypeError`.',
          'Si ya pasaste `elif temp < 0.0:`, en el siguiente `elif` sabes que `temp >= 0.0`.',
          'Orden: `is None` → `< 0.0` → `<= 35.0` → `else`.',
        ],
        cases: [
          { id: 'v1', label: 'Sin señal', visible: true, inputs: { temp: null }, expected: 'no_data' },
          { id: 'v2', label: '0.0°C (normal)', visible: true, inputs: { temp: 0.0 }, expected: 'normal', isZeroTrapCase: true },
          { id: 'h1', label: 'Bajo cero', visible: false, inputs: { temp: -1.5 }, expected: 'freezing' },
          { id: 'h2', label: 'Sobrecalentamiento', visible: false, inputs: { temp: 35.1 }, expected: 'overheating' },
        ],
      },
      {
        id: 's1-l11-p4',
        conceptId: 's1-l11-condicionales',
        role: 'debug',
        difficulty: 2,
        domain: 'nomina',
        title: 'Debug: Escalera de bonos por ventas',
        prompt:
          'Este código debe asignar `bonus_pct` según `sales`: desde `10000` → `15`, desde `5000` → `10`, desde `2000` → `5`, menor → `0`. Actualmente asigna bonos incorrectos a varios vendedores; encuentra el error y corrígelo.',
        outputVar: 'bonus_pct',
        starterCode: `# Inputs: sales
if sales >= 2000:
    bonus_pct = 5
elif sales >= 5000:
    bonus_pct = 10
elif sales >= 10000:
    bonus_pct = 15
else:
    bonus_pct = 0`,
        solutionCode: `if sales >= 10000:
    bonus_pct = 15
elif sales >= 5000:
    bonus_pct = 10
elif sales >= 2000:
    bonus_pct = 5
else:
    bonus_pct = 0`,
        hints: [
          'Un vendedor con `sales = 12000` cumple `>= 2000` y sale inmediatamente con `5`.',
          'Invierte el orden para evaluar del umbral más alto (`10000`) al más bajo (`2000`).',
          'Orden correcto: `>= 10000` (15), `>= 5000` (10), `>= 2000` (5), `else` (0).',
        ],
        cases: [
          { id: 'v1', label: 'Nivel máximo', visible: true, inputs: { sales: 12000 }, expected: 15 },
          { id: 'v2', label: 'Nivel medio', visible: true, inputs: { sales: 6500 }, expected: 10 },
          { id: 'h1', label: 'Sin bono', visible: false, inputs: { sales: 1999 }, expected: 0 },
        ],
      },
      {
        id: 's1-l11-p5',
        conceptId: 's1-l11-condicionales',
        role: 'review',
        difficulty: 2,
        domain: 'logistica',
        title: 'Prioridad de despacho de orden',
        prompt:
          'Asigna `priority` según `is_express` (`bool`) y `amount` (`float`):\n- Si `is_express` y `amount >= 100` → `"P1"`\n- Si `is_express` (con menor monto) o `amount >= 300` → `"P2"`\n- En cualquier otro caso → `"P3"`',
        outputVar: 'priority',
        starterCode: `# Inputs: is_express (bool), amount (float)
`,
        solutionCode: `if is_express and amount >= 100:
    priority = "P1"
elif is_express or amount >= 300:
    priority = "P2"
else:
    priority = "P3"`,
        hints: [
          'Evalúa primero el caso más específico (`is_express and amount >= 100`).',
          'En el `elif`, basta con `is_express or amount >= 300`.',
          'Escribe:\n`if is_express and amount >= 100:`\n`    priority = "P1"`\n`elif is_express or amount >= 300:`\n`    priority = "P2"`\n`else:`\n`    priority = "P3"`',
        ],
        cases: [
          { id: 'v1', label: 'Express alto', visible: true, inputs: { is_express: true, amount: 150 }, expected: 'P1' },
          { id: 'v2', label: 'Estándar muy alto', visible: true, inputs: { is_express: false, amount: 350 }, expected: 'P2' },
          { id: 'h1', label: 'Express bajo', visible: false, inputs: { is_express: true, amount: 40 }, expected: 'P2' },
          { id: 'h2', label: 'Pedido regular', visible: false, inputs: { is_express: false, amount: 80 }, expected: 'P3' },
        ],
      },
      {
        id: 's1-l11-p6',
        conceptId: 's1-l11-condicionales',
        role: 'review',
        difficulty: 2,
        domain: 'sensores',
        title: 'Estado de batería en 4 niveles',
        prompt:
          'Dado `battery_pct` (`int` de 0 a 100), asigna a `battery_state`:\n- `<= 10` → `"critical"`\n- `<= 30` → `"low"`\n- `<= 80` → `"medium"`\n- `> 80` → `"high"`',
        outputVar: 'battery_state',
        starterCode: `# Inputs: battery_pct (int)
`,
        solutionCode: `if battery_pct <= 10:
    battery_state = "critical"
elif battery_pct <= 30:
    battery_state = "low"
elif battery_pct <= 80:
    battery_state = "medium"
else:
    battery_state = "high"`,
        hints: [
          'Evalúa de menor a mayor: `<= 10`, `<= 30`, `<= 80`, `else`.',
          'Verifica los bordes exactos `10`, `30` y `80`.',
          'Cuatro ramas ordenadas ascendentemente.',
        ],
        cases: [
          { id: 'v1', label: 'Crítica exacta', visible: true, inputs: { battery_pct: 10 }, expected: 'critical' },
          { id: 'v2', label: 'Media', visible: true, inputs: { battery_pct: 65 }, expected: 'medium' },
          { id: 'h1', label: 'Alta', visible: false, inputs: { battery_pct: 81 }, expected: 'high' },
          { id: 'h2', label: 'Cero por ciento', visible: false, inputs: { battery_pct: 0 }, expected: 'critical' },
        ],
      },
    ],
  },

  // =========================================================================
  // LECCIÓN 12: Cláusulas de Guarda y Expresión Condicional
  // =========================================================================
  {
    conceptId: 's1-l12-guardas-ternario',
    introMarkdown: [
      'Cuando necesitas elegir entre **dos valores simples** en función de una condición, Python ofrece la **expresión condicional (ternario)**: `value_if_true if condition else value_if_false`.',
      'Fíjate en el orden natural de lectura en inglés: primero el valor si es verdadero, luego `if condition`, y al final `else value_if_false`. Ambas ramas son obligatorias.',
      'Y cuando hay múltiples validaciones (ej. dato nulo, negativo o vacío), usa **cláusulas de guarda** al principio del bloque `if / elif` para descartar casos inválidos primero y evitar pirámides de `if` anidados.',
    ],
    mentalModelBox: {
      title: 'Modelo Mental Clave',
      points: [
        'Sintaxis del ternario: `result = A if condition else B`.',
        'Usa ternarios solo para elecciones simples de 2 valores; nunca anides 3 ternarios juntos.',
        'Valida primero los casos inválidos (`None`, vacíos, negativos) antes del cálculo principal.',
      ],
    },
    workedExample: {
      title: 'Aplanando decisiones con ternario',
      caption: 'Compara lo limpio que resulta elegir una etiqueta o tasa en una sola expresión.',
      code: `stock = 0
availability = "In stock" if stock > 0 else "Out of stock"
coupon = "VIP10"
discount_rate = 0.10 if coupon == "VIP10" else 0.0`,
      inputs: {},
    },
    quickRecap:
      'Para elecciones simples de dos valores usa `A if condition else B`. Para validaciones múltiples, descarta casos inválidos (`None`, negativos, vacíos) al inicio con cláusulas de guarda planas.',
    predictions: [
      {
        id: 'l12-pred-1',
        prompt: '¿Qué valor asigna este ternario cuando `balance = -5`?',
        code: `balance = -5
status = "OK" if balance >= 0 else "OVERDRAFT"`,
        options: ['"OK"', '"OVERDRAFT"', 'False', 'SyntaxError'],
        correctIndex: 1,
        explanation:
          '`balance >= 0` es `False` (`-5 >= 0` es falso), así que la expresión condicional devuelve la rama `else`: `"OVERDRAFT"`.',
      },
      {
        id: 'l12-pred-2',
        prompt: '¿Cuál es el error en `label = if active "ON" else "OFF"`?',
        code: `label = if active "ON" else "OFF"`,
        options: [
          'Ninguno, es válido en Python',
          'Faltan paréntesis alrededor de `active`',
          'El orden correcto en Python es `"ON" if active else "OFF"`',
          'No se puede usar con strings',
        ],
        correctIndex: 2,
        explanation:
          'En Python la expresión condicional siempre pone el valor verdadero PRIMERO: `"ON" if active else "OFF"`.',
      },
    ],
    problems: [
      {
        id: 's1-l12-p1',
        conceptId: 's1-l12-guardas-ternario',
        role: 'core',
        difficulty: 1,
        domain: 'logistica',
        title: 'Etiqueta de disponibilidad en una línea',
        prompt:
          'Usando una **expresión condicional (ternario)**, asigna `"In stock"` a `availability` si `units > 0`, o `"Out of stock"` en caso contrario.',
        outputVar: 'availability',
        starterCode: `# Inputs: units (int)
`,
        solutionCode: `availability = "In stock" if units > 0 else "Out of stock"`,
        hints: [
          'Estructura: `"value_if_true" if condition else "value_if_false"`.',
          'La condición es `units > 0`.',
          'Escribe: `availability = "In stock" if units > 0 else "Out of stock"`',
        ],
        cases: [
          { id: 'v1', label: 'Con inventario', visible: true, inputs: { units: 5 }, expected: 'In stock' },
          { id: 'v2', label: 'Sin inventario', visible: true, inputs: { units: 0 }, expected: 'Out of stock' },
          { id: 'h1', label: 'Una unidad', visible: false, inputs: { units: 1 }, expected: 'In stock' },
        ],
        astRules: { requireTernary: true },
        antiSolutions: [
          { name: 'normal_if_no_ternary', code: 'if units > 0:\n    availability = "In stock"\nelse:\n    availability = "Out of stock"', expectedDiagnostic: 'AST_REQUIRED_TERNARY' },
        ],
      },
      {
        id: 's1-l12-p2',
        conceptId: 's1-l12-guardas-ternario',
        role: 'core',
        difficulty: 2,
        domain: 'sensores',
        title: 'Valor por defecto seguro contra 0 con ternario',
        prompt:
          'Usando una expresión condicional (ternario), guarda `reading` en `safe_value` si tiene un valor presente, o `0.0` si es `None`. (Tanto `-5.0` como `0.0` deben conservarse).',
        outputVar: 'safe_value',
        starterCode: `# Inputs: reading (float or None)
`,
        solutionCode: `safe_value = reading if reading is not None else 0.0`,
        hints: [
          'Es el reemplazo seguro de `reading or 0.0`.',
          'Escribe `reading if reading is not None else 0.0`.',
          'Escribe exactamente: `safe_value = reading if reading is not None else 0.0`',
        ],
        cases: [
          { id: 'v1', label: 'Lectura negativa', visible: true, inputs: { reading: -5.0 }, expected: -5.0, approx: true },
          { id: 'v2', label: 'Lectura None', visible: true, inputs: { reading: null }, expected: 0.0, approx: true },
          { id: 'h1', label: 'Lectura 0.0', visible: false, inputs: { reading: 0.0 }, expected: 0.0, approx: true, isZeroTrapCase: true },
        ],
        astRules: { requireTernary: true, requireIsNone: true },
      },
      {
        id: 's1-l12-p3',
        conceptId: 's1-l12-guardas-ternario',
        role: 'core',
        difficulty: 2,
        domain: 'logs_api',
        title: 'Normalizar latencia con mínimo cero',
        prompt:
          'Por desfase de reloj, `latency_ms` a veces llega negativa. Usando una expresión ternaria, guarda `0` en `clean_latency` si `latency_ms < 0`, o `latency_ms` en caso contrario.',
        outputVar: 'clean_latency',
        starterCode: `# Inputs: latency_ms (int)
`,
        solutionCode: `clean_latency = 0 if latency_ms < 0 else latency_ms`,
        hints: [
          'Si `latency_ms < 0`, el resultado es `0`; de lo contrario, `latency_ms`.',
          'Escribe el ternario en una línea.',
          'Escribe: `clean_latency = 0 if latency_ms < 0 else latency_ms`',
        ],
        cases: [
          { id: 'v1', label: 'Latencia positiva', visible: true, inputs: { latency_ms: 84 }, expected: 84 },
          { id: 'v2', label: 'Desfase negativo', visible: true, inputs: { latency_ms: -12 }, expected: 0 },
          { id: 'h1', label: 'Cero exacto', visible: false, inputs: { latency_ms: 0 }, expected: 0 },
        ],
        astRules: { requireTernary: true },
      },
      {
        id: 's1-l12-p4',
        conceptId: 's1-l12-guardas-ternario',
        role: 'debug',
        difficulty: 2,
        domain: 'nomina',
        title: 'Debug: Validación de pago por horas',
        prompt:
          'Calcula `pay`: si `hours` o `hourly_rate` es `None`, guarda `"null_error"`; si `hours` es negativo o `hourly_rate` no es positivo, guarda `"range_error"`; si todo es válido, guarda el total redondeado a 2 decimales. El código actual falla en algunos casos; corrígelo.',
        outputVar: 'pay',
        starterCode: `# Inputs: hours, hourly_rate (float or None)
if hours < 0 or hourly_rate <= 0:
    pay = "range_error"
elif hours is None or hourly_rate is None:
    pay = "null_error"
else:
    pay = round(hours * hourly_rate, 2)`,
        solutionCode: `if hours is None or hourly_rate is None:
    pay = "null_error"
elif hours < 0 or hourly_rate <= 0:
    pay = "range_error"
else:
    pay = round(hours * hourly_rate, 2)`,
        hints: [
          'La guarda de `None` SIEMPRE debe evaluarse antes de cualquier comparación `<` o `<=`.',
          'Intercambia la primera rama `if` con la segunda `elif`.',
          'Primero `if hours is None or hourly_rate is None:`, luego `elif hours < 0 or hourly_rate <= 0:`, y al final `else:`.',
        ],
        cases: [
          { id: 'v1', label: 'Cálculo válido', visible: true, inputs: { hours: 8, hourly_rate: 25.5 }, expected: 204.0, approx: true },
          { id: 'v2', label: 'Horas None', visible: true, inputs: { hours: null, hourly_rate: 25.5 }, expected: 'null_error' },
          { id: 'h1', label: 'Tarifa cero (inválida)', visible: false, inputs: { hours: 5, hourly_rate: 0 }, expected: 'range_error' },
          { id: 'h2', label: 'Cero horas trabajadas (válido)', visible: false, inputs: { hours: 0, hourly_rate: 20 }, expected: 0.0, approx: true, isZeroTrapCase: true },
        ],
      },
      {
        id: 's1-l12-p5',
        conceptId: 's1-l12-guardas-ternario',
        role: 'review',
        difficulty: 2,
        domain: 'logistica',
        title: 'Pluralización limpia en mensaje de carrito',
        prompt:
          'Usando un ternario para elegir `"item"` (cuando `item_count == 1`) o `"items"` (para cualquier otro valor), arma `cart_message` con un f-string (ej. `"1 item"`, `"4 items"`, `"0 items"`).',
        outputVar: 'cart_message',
        starterCode: `# Inputs: item_count (int)
`,
        solutionCode: `word = "item" if item_count == 1 else "items"
cart_message = f"{item_count} {word}"`,
        hints: [
          'Singular solo cuando `item_count == 1`; tanto `0` como `2` o más van en plural.',
          'Guarda `word = "item" if item_count == 1 else "items"` y luego usa un f-string.',
          'Escribe:\n`word = "item" if item_count == 1 else "items"`\n`cart_message = f"{item_count} {word}"`',
        ],
        cases: [
          { id: 'v1', label: 'Singular', visible: true, inputs: { item_count: 1 }, expected: '1 item' },
          { id: 'v2', label: 'Plural', visible: true, inputs: { item_count: 4 }, expected: '4 items' },
          { id: 'h1', label: 'Cero artículos', visible: false, inputs: { item_count: 0 }, expected: '0 items' },
        ],
        astRules: { requireTernary: true, requireFString: true },
      },
      {
        id: 's1-l12-p6',
        conceptId: 's1-l12-guardas-ternario',
        role: 'review',
        difficulty: 2,
        domain: 'logs_api',
        title: 'Etiqueta HTTP PASS / FAIL con ternario',
        prompt:
          'Usando un ternario, asigna `"FAIL"` a `http_result` si `status_code >= 400`, o `"PASS"` si es menor que `400`.',
        outputVar: 'http_result',
        starterCode: `# Inputs: status_code (int)
`,
        solutionCode: `http_result = "FAIL" if status_code >= 400 else "PASS"`,
        hints: [
          'Valor verdadero `"FAIL"`, condición `status_code >= 400`, valor falso `"PASS"`.',
          'Recuerda el orden: `A if condition else B`.',
          'Escribe: `http_result = "FAIL" if status_code >= 400 else "PASS"`',
        ],
        cases: [
          { id: 'v1', label: '200 OK', visible: true, inputs: { status_code: 200 }, expected: 'PASS' },
          { id: 'v2', label: '400 Bad Request', visible: true, inputs: { status_code: 400 }, expected: 'FAIL' },
          { id: 'h1', label: '500 Internal Error', visible: false, inputs: { status_code: 500 }, expected: 'FAIL' },
        ],
        astRules: { requireTernary: true },
      },
    ],
  },

  // =========================================================================
  // LECCIÓN 13: Conversión de Tipos y Validación Defensiva
  // =========================================================================
  {
    conceptId: 's1-l13-conversiones',
    introMarkdown: [
      'Los datos externos (formularios, CSV, variables de entorno) llegan casi siempre como **`str`**, aunque parezcan números (`"42"`, `"19.95"`). Antes de hacer cálculos debes convertirlos explícitamente con `int(...)` o `float(...)`.',
      '**Trampas clásicas de conversión:**\n- `int("3.5")` lanza `ValueError` (primero habría que usar `float("3.5")`).\n- `int("abc")` lanza `ValueError`; por eso validamos con `.isdigit()` antes de convertir enteros no negativos.\n- `"-5".isdigit()` devuelve `False` porque `"-"` no es un dígito; si admites negativos, revisa primero el prefijo `"-"`!',
      'Recuerda también que `bool("False")` es `True` —para convertir texto booleano se compara `raw.strip().lower() == "true"`.',
    ],
    mentalModelBox: {
      title: 'Modelo Mental Clave',
      points: [
        'Limpia primero con `.strip()` antes de validar con `.isdigit()` o convertir.',
        '`"42".isdigit()` es `True`, pero `"-42".isdigit()` y `"3.5".isdigit()` son `False`.',
        'Para parsear booleanos desde texto, compara `s.strip().lower() == "true"`, nunca `bool(s)`.',
      ],
    },
    workedExample: {
      title: 'Parseo defensivo de una cantidad desde CSV',
      caption: 'Valida la cadena limpia antes de llamar a `int()` para evitar que una fila sucia derrumbe el proceso.',
      code: `raw_qty = "  18  "
cleaned = raw_qty.strip()
if cleaned.isdigit():
    quantity = int(cleaned)
else:
    quantity = 0`,
      inputs: {},
    },
    quickRecap:
      'Limpia con `.strip()` antes de convertir texto a número. Valida enteros positivos con `.isdigit()`, maneja el signo `"-"` explícitamente si aceptas negativos, y nunca uses `bool(text)` para parsear `"true"`/`"false"`.',
    predictions: [
      {
        id: 'l13-pred-1',
        prompt: '¿Qué sucede al ejecutar `int("12.0")`?',
        code: `n = int("12.0")`,
        options: ['Devuelve 12', 'Devuelve 12.0', 'Lanza ValueError', 'Devuelve "12"'],
        correctIndex: 2,
        explanation:
          '`int()` sobre un string solo acepta dígitos enteros (y signo opcional). Para `"12.0"` debes convertir primero a `float("12.0")` y luego `int(...)` si deseas truncar.',
      },
      {
        id: 'l13-pred-2',
        prompt: '¿Qué evalúa `"-7".isdigit()`?',
        code: `is_num = "-7".isdigit()`,
        options: ['True', 'False', 'ValueError', '-7'],
        correctIndex: 1,
        explanation:
          '`.isdigit()` exige que TODOS los caracteres sean dígitos. Como `"-"` es un signo y no un dígito, devuelve `False`.',
      },
    ],
    problems: [
      {
        id: 's1-l13-p1',
        conceptId: 's1-l13-conversiones',
        role: 'core',
        difficulty: 1,
        domain: 'logistica',
        title: 'Parsear cantidad entera segura desde texto',
        prompt:
          'Recibes `raw_qty` (`str`). Limpia los bordes; si representa un número entero no negativo válido, conviértelo a `int` y guárdalo en `quantity`. Si no es válido, guarda `None`.',
        outputVar: 'quantity',
        starterCode: `# Inputs: raw_qty (str)
`,
        solutionCode: `cleaned = raw_qty.strip()
quantity = int(cleaned) if cleaned.isdigit() else None`,
        hints: [
          'Limpia primero con `cleaned = raw_qty.strip()`.',
          'Verifica `cleaned.isdigit()` antes de llamar `int(cleaned)`.',
          'Escribe:\n`cleaned = raw_qty.strip()`\n`quantity = int(cleaned) if cleaned.isdigit() else None`',
        ],
        cases: [
          { id: 'v1', label: 'Entero con espacios', visible: true, inputs: { raw_qty: '  42 ' }, expected: 42 },
          { id: 'v2', label: 'Texto inválido', visible: true, inputs: { raw_qty: 'dozen' }, expected: null },
          { id: 'h1', label: 'Decimal inválido para entero', visible: false, inputs: { raw_qty: '3.5' }, expected: null },
          { id: 'h2', label: 'Vacío', visible: false, inputs: { raw_qty: '   ' }, expected: null },
        ],
        antiSolutions: [
          { name: 'direct_int_crash', code: 'quantity = int(raw_qty)', expectedDiagnostic: 'VALUE_ERROR_CONVERSION' },
        ],
      },
      {
        id: 's1-l13-p2',
        conceptId: 's1-l13-conversiones',
        role: 'core',
        difficulty: 2,
        domain: 'logs_api',
        title: 'Parsear bandera booleana de variable de entorno',
        prompt:
          'Las variables de entorno llegan como texto (`"true"`, `"TRUE"`, `"1"`, `"false"`, `"0"`). Guarda `True` en `debug_enabled` solo si `env_val` (ignorando espacios extremos y mayúsculas) representa `"true"` o `"1"`, y `False` en cualquier otro caso.',
        outputVar: 'debug_enabled',
        starterCode: `# Inputs: env_val (str)
`,
        solutionCode: `norm = env_val.strip().lower()
debug_enabled = norm == "true" or norm == "1"`,
        hints: [
          'Jamás uses `bool(env_val)` porque `bool("false")` es `True`.',
          'Normaliza con `norm = env_val.strip().lower()` y compara contra `"true"` y `"1"`.',
          'Escribe:\n`norm = env_val.strip().lower()`\n`debug_enabled = norm == "true" or norm == "1"`',
        ],
        cases: [
          { id: 'v1', label: 'TRUE con espacios', visible: true, inputs: { env_val: ' TRUE ' }, expected: true },
          { id: 'v2', label: 'String "false"', visible: true, inputs: { env_val: 'false' }, expected: false },
          { id: 'h1', label: 'String "1"', visible: false, inputs: { env_val: '1' }, expected: true },
          { id: 'h2', label: 'String "0"', visible: false, inputs: { env_val: '0' }, expected: false },
        ],
      },
      {
        id: 's1-l13-p3',
        conceptId: 's1-l13-conversiones',
        role: 'core',
        difficulty: 2,
        domain: 'logistica',
        title: 'Convertir precio sucio a float y calcular IVA',
        prompt:
          'Recibes `raw_price` formateado como texto (ej. `" $1,200.50 "`). Limpia símbolos y separadores, conviértelo a número y calcula el total con 16% de impuesto redondeado a 2 decimales en `total_with_tax`.',
        outputVar: 'total_with_tax',
        starterCode: `# Inputs: raw_price (str)
`,
        solutionCode: `cleaned = raw_price.strip().replace("$", "").replace(",", "")
price_num = float(cleaned)
total_with_tax = round(price_num * 1.16, 2)`,
        hints: [
          'Primero quita espacios, `"$"` y `","`.',
          'Convierte el string resultante a `float(...)`.',
          'Multiplica por `1.16` y envuelve en `round(..., 2)`.',
        ],
        cases: [
          { id: 'v1', label: 'Precio formateado', visible: true, inputs: { raw_price: ' $1,000.00 ' }, expected: 1160.0, approx: true },
          { id: 'v2', label: 'Con centavos', visible: true, inputs: { raw_price: '$49.50' }, expected: 57.42, approx: true },
          { id: 'h1', label: 'Sin símbolo', visible: false, inputs: { raw_price: '250' }, expected: 290.0, approx: true },
        ],
      },
      {
        id: 's1-l13-p4',
        conceptId: 's1-l13-conversiones',
        role: 'debug',
        difficulty: 3,
        domain: 'sensores',
        title: 'Debug: Parseo de temperaturas negativas',
        prompt:
          'Un sensor envía enteros como texto (ej. `"-12"`, `"0"`, `"24"`, `"ERR"`). El código actual rechaza lecturas negativas; corrígelo para aceptar enteros positivos, cero y negativos, y guardar `None` si el texto no es válido.',
        outputVar: 'temp_int',
        starterCode: `# Inputs: raw_temp (str)
cleaned = raw_temp.strip()
if cleaned.isdigit():
    temp_int = int(cleaned)
else:
    temp_int = None`,
        solutionCode: `cleaned = raw_temp.strip()
digits_part = cleaned[1:] if cleaned.startswith("-") else cleaned
if digits_part.isdigit():
    temp_int = int(cleaned)
else:
    temp_int = None`,
        hints: [
          'Si `cleaned` empieza con `"-"`, verifica que el resto (`cleaned[1:]`) sean solo dígitos.',
          'Con `"-"` solo, `"".isdigit()` es `False`, así que `digits_part.isdigit()` lo rechaza automáticamente.',
          'Escribe:\n`cleaned = raw_temp.strip()`\n`digits_part = cleaned[1:] if cleaned.startswith("-") else cleaned`\n`temp_int = int(cleaned) if digits_part.isdigit() else None`',
        ],
        cases: [
          { id: 'v1', label: 'Temperatura negativa', visible: true, inputs: { raw_temp: ' -12 ' }, expected: -12 },
          { id: 'v2', label: 'Error de sensor', visible: true, inputs: { raw_temp: 'ERR' }, expected: null },
          { id: 'h1', label: 'Solo signo menos', visible: false, inputs: { raw_temp: '-' }, expected: null },
          { id: 'h2', label: 'Cero', visible: false, inputs: { raw_temp: '0' }, expected: 0 },
        ],
      },
      {
        id: 's1-l13-p5',
        conceptId: 's1-l13-conversiones',
        role: 'review',
        difficulty: 2,
        domain: 'nomina',
        title: 'Calcular edad desde año de nacimiento en texto',
        prompt:
          'Recibes `birth_year_str` (`str`, ej. `"1994"`) y `current_year` (`int`). Si `birth_year_str` limpio tiene exactamente 4 dígitos válidos, calcula la edad en `age`; en caso contrario, guarda `None`.',
        outputVar: 'age',
        starterCode: `# Inputs: birth_year_str (str), current_year (int)
`,
        solutionCode: `cleaned = birth_year_str.strip()
if len(cleaned) == 4 and cleaned.isdigit():
    age = current_year - int(cleaned)
else:
    age = None`,
        hints: [
          'Limpia con `.strip()` y valida tanto `len(cleaned) == 4` como `cleaned.isdigit()`.',
          'Si es válido, resta `current_year - int(cleaned)`.',
          'Si no cumple, asigna `None`.',
        ],
        cases: [
          { id: 'v1', label: 'Año válido', visible: true, inputs: { birth_year_str: ' 1994 ', current_year: 2026 }, expected: 32 },
          { id: 'v2', label: 'Año incompleto', visible: true, inputs: { birth_year_str: '94', current_year: 2026 }, expected: null },
          { id: 'h1', label: 'Texto no numérico', visible: false, inputs: { birth_year_str: 'N/A ', current_year: 2026 }, expected: null },
        ],
      },
      {
        id: 's1-l13-p6',
        conceptId: 's1-l13-conversiones',
        role: 'review',
        difficulty: 2,
        domain: 'logs_api',
        title: 'Extraer y convertir código HTTP de un log',
        prompt:
          'Cada línea `log_text` empieza con 3 dígitos del código HTTP seguido de espacio (ej. `"404 Not Found"`). Extrae los primeros 3 caracteres y, si forman un entero válido, guárdalo como `int` en `http_status` (o `None` si no es válido).',
        outputVar: 'http_status',
        starterCode: `# Inputs: log_text (str)
`,
        solutionCode: `prefix = log_text.strip()[:3]
http_status = int(prefix) if len(prefix) == 3 and prefix.isdigit() else None`,
        hints: [
          'Usa `prefix = log_text.strip()[:3]` para tomar de forma segura los primeros 3 caracteres.',
          'Verifica que tenga longitud 3 y que `prefix.isdigit()` sea `True`.',
          'Convierte con `int(prefix)` o devuelve `None`.',
        ],
        cases: [
          { id: 'v1', label: 'Log 404', visible: true, inputs: { log_text: '404 Not Found' }, expected: 404 },
          { id: 'v2', label: 'Log corrupto', visible: true, inputs: { log_text: 'ERR timeout' }, expected: null },
          { id: 'h1', label: 'Log demasiado corto', visible: false, inputs: { log_text: '20' }, expected: null },
        ],
      },
    ],
  },

  // =========================================================================
  // LECCIÓN 14: Debugging I: Leer Tracebacks y Trazar Estado
  // =========================================================================
  {
    conceptId: 's1-l14-debugging-1',
    introMarkdown: [
      'Saber programar no es escribir código sin errores a la primera: es **diagnosticar con método** cuando algo falla. En Python, un error tiene dos caras: los **errores ruidosos** (excepciones con traceback) y los **bugs silenciosos** (el código corre pero devuelve un valor incorrecto).',
      '**Protocolo de 3 pasos para depurar:**\n1. **Lee el traceback de abajo hacia arriba:** la última línea te dice el tipo exacto (`TypeError`, `ValueError`, `IndexError`) y la causa; la línea anterior indica el número de línea.\n2. **Inspecciona tipos reales, no supuestos:** `"100"` no es `100`, `None` no es `0`, `10 / 2` es `5.0`.\n3. **Usa `Paso a paso`:** comprueba en qué línea exacta la variable diverge de lo esperado.',
    ],
    mentalModelBox: {
      title: 'Checklist de Debugging — Etapa 1',
      points: [
        '¿Operaste sobre `None` antes de comprobar `is None`?',
        '¿Confundiste `0` o `0.0` con dato faltante por usar `or` / `if x:`?',
        '¿Faltó asignar el retorno de un método de string (`.strip()`, `.lower()`)?',
        '¿Está invertido el orden de `if/elif`, falta `:` o usaste `/` en lugar de `//`?',
      ],
    },
    workedExample: {
      title: 'Aislando 2 bugs ocultos paso a paso',
      caption: 'Ejecuta el bloque para ver cómo conviven limpieza de texto, validación de `None` y descuento `0` sin errores.',
      code: `raw_price = " $80.00 "
discount = 0
if raw_price is None:
    total = None
else:
    base = float(raw_price.strip().replace("$", ""))
    applied = discount if discount is not None else 10
    total = round(base * (1 - applied / 100), 2)`,
      inputs: {},
    },
    quickRecap:
      'Lee tracebacks de abajo hacia arriba, revisa tipos reales (`str` vs `int` vs `None`) y usa la ejecución paso a paso para localizar la primera línea donde el estado real diverge del esperado.',
    predictions: [
      {
        id: 'l14-pred-1',
        prompt: 'Este fragmento corre SIN lanzar error, pero tiene un bug silencioso cuando `shipping = 0`. ¿Cuál es?',
        code: `price = 50
shipping = 0
total = price + (shipping or 10)`,
        options: [
          'Lanza TypeError',
          'Suma 10 en vez de 0 porque 0 es falsy',
          'Devuelve 50.0 en vez de 50',
          'No tiene ningún bug',
        ],
        correctIndex: 1,
        explanation:
          'Como `0` es falsy, `shipping or 10` evalúa a `10`, cobrando envío gratis como si costara 10. Debe usarse `shipping if shipping is not None else 10`.',
      },
      {
        id: 'l14-pred-2',
        prompt: 'Al leer un traceback de Python, ¿qué línea te dice el tipo y la descripción directa del error?',
        code: `Traceback (most recent call last):
  File "<user_code>", line 4, in <module>
    total = price + "10"
TypeError: unsupported operand type(s) for +: 'int' and 'str'`,
        options: [
          'La primera línea ("Traceback...")',
          'La última línea ("TypeError: ...")',
          'Solo el nombre del archivo',
          'Ninguna, hay que adivinarlo',
        ],
        correctIndex: 1,
        explanation:
          'Los tracebacks de Python siempre ponen el error más específico al final (última línea) y el punto exacto de fallo justo encima.',
      },
    ],
    problems: [
      {
        id: 's1-l14-p1',
        conceptId: 's1-l14-debugging-1',
        role: 'debug',
        difficulty: 2,
        domain: 'logistica',
        title: 'Debug: Cálculo de factura desde texto',
        prompt:
          'El código recibe `price_str` (ej. `" $40.00 "`) y `quantity` (`int`), y debe guardar en `total` el costo total redondeado a 2 decimales. Actualmente falla al ejecutarse; encuentra todos los errores y corrígelo.',
        outputVar: 'total',
        starterCode: `# Inputs: price_str (str), quantity (int)
price_str.strip().replace("$", "")
total = round(price_str * quantity, 2)`,
        solutionCode: `cleaned = price_str.strip().replace("$", "")
total = round(float(cleaned) * quantity, 2)`,
        hints: [
          'Primero guarda el resultado de `.strip().replace("$", "")` en una variable.',
          'Luego conviértelo con `float(...)` antes de multiplicar por `quantity`.',
          'Escribe:\n`cleaned = price_str.strip().replace("$", "")`\n`total = round(float(cleaned) * quantity, 2)`',
        ],
        cases: [
          { id: 'v1', label: 'Pedido normal', visible: true, inputs: { price_str: ' $40.00 ', quantity: 3 }, expected: 120.0, approx: true },
          { id: 'v2', label: 'Con centavos', visible: true, inputs: { price_str: '$12.50', quantity: 2 }, expected: 25.0, approx: true },
          { id: 'h1', label: 'Cantidad cero', visible: false, inputs: { price_str: '$99.99', quantity: 0 }, expected: 0.0, approx: true },
        ],
      },
      {
        id: 's1-l14-p2',
        conceptId: 's1-l14-debugging-1',
        role: 'debug',
        difficulty: 2,
        domain: 'sensores',
        title: 'Debug: Alerta de nivel de sensor',
        prompt:
          'Debe guardar `"NO_SIGNAL"` en `alert` si `level` es `None`, `"CRITICAL"` si `level <= 10`, o `"OK"` si `level > 10`. El código actual produce resultados incorrectos en un caso borde; encuéntralo y corrígelo.',
        outputVar: 'alert',
        starterCode: `# Inputs: level (int or None)
if not level:
    alert = "NO_SIGNAL"
elif level <= 10:
    alert = "CRITICAL"
else:
    alert = "OK"`,
        solutionCode: `if level is None:
    alert = "NO_SIGNAL"
elif level <= 10:
    alert = "CRITICAL"
else:
    alert = "OK"`,
        hints: [
          '`not 0` evalúa a `True`, así que el sensor en nivel `0` cae en `"NO_SIGNAL"` en vez de `"CRITICAL"`.',
          'Reemplaza `if not level:` por `if level is None:`.',
          'Escribe `if level is None:` en la primera línea.',
        ],
        cases: [
          { id: 'v1', label: 'Sensor ausente', visible: true, inputs: { level: null }, expected: 'NO_SIGNAL' },
          { id: 'v2', label: 'Nivel normal', visible: true, inputs: { level: 45 }, expected: 'OK' },
          { id: 'h1', label: 'Nivel 0 (crítico real)', visible: false, inputs: { level: 0 }, expected: 'CRITICAL', isZeroTrapCase: true },
        ],
      },
      {
        id: 's1-l14-p3',
        conceptId: 's1-l14-debugging-1',
        role: 'debug',
        difficulty: 3,
        domain: 'logs_api',
        title: 'Debug: Control de acceso por token y rol',
        prompt:
          'Solo permite acceso (`allowed = True`) si `token` no es `None`, contiene texto real y `role` es `"admin"` o `"ops"`. El código actual tiene varios fallos de seguridad; corrígelo.',
        outputVar: 'allowed',
        starterCode: `# Inputs: token (str or None), role (str)
allowed = bool(token.strip()) and role == "admin" or "ops"`,
        solutionCode: `allowed = (
    token is not None
    and bool(token.strip())
    and (role == "admin" or role == "ops")
)`,
        hints: [
          'Hay 3 bugs juntos: `token` puede ser `None`, `"ops"` suelto siempre es truthy y faltan paréntesis en el `or`.',
          'Pon `token is not None and bool(token.strip())` primero.',
          'Termina con `and (role == "admin" or role == "ops")`.',
        ],
        cases: [
          { id: 'v1', label: 'Ops válido', visible: true, inputs: { token: 'abc123', role: 'ops' }, expected: true },
          { id: 'v2', label: 'Rol invitado rechazado', visible: true, inputs: { token: 'abc123', role: 'guest' }, expected: false },
          { id: 'h1', label: 'Token None', visible: false, inputs: { token: null, role: 'admin' }, expected: false },
          { id: 'h2', label: 'Token solo espacios', visible: false, inputs: { token: '   ', role: 'admin' }, expected: false },
        ],
      },
      {
        id: 's1-l14-p4',
        conceptId: 's1-l14-debugging-1',
        role: 'debug',
        difficulty: 3,
        domain: 'nomina',
        title: 'Debug: Formato de duración de jornada',
        prompt:
          'Recibes `total_minutes` (`int`). Debe producir `"Xh Ym"` (ej. `135` → `"2h 15m"`) usando un f-string. El código actual no devuelve el formato esperado; encuentra los errores y corrígelo.',
        outputVar: 'duration',
        starterCode: `# Inputs: total_minutes (int)
hours = total_minutes / 60
mins = total_minutes % 60
duration = "{hours}h {mins}m"`,
        solutionCode: `hours = total_minutes // 60
mins = total_minutes % 60
duration = f"{hours}h {mins}m"`,
        hints: [
          'Cambia `/` por `//` para obtener horas enteras.',
          'Agrega el prefijo `f` al string de salida.',
          'Escribe:\n`hours = total_minutes // 60`\n`mins = total_minutes % 60`\n`duration = f"{hours}h {mins}m"`',
        ],
        cases: [
          { id: 'v1', label: '2h 15m', visible: true, inputs: { total_minutes: 135 }, expected: '2h 15m' },
          { id: 'v2', label: 'Hora exacta', visible: true, inputs: { total_minutes: 120 }, expected: '2h 0m' },
          { id: 'h1', label: 'Menos de una hora', visible: false, inputs: { total_minutes: 45 }, expected: '0h 45m' },
        ],
        astRules: { requireFString: true },
      },
      {
        id: 's1-l14-p5',
        conceptId: 's1-l14-debugging-1',
        role: 'review',
        difficulty: 3,
        domain: 'logistica',
        title: 'Debug: Extractor de año desde SKU',
        prompt:
          'Un `sku` válido tiene formato `"PRD-YYYY-NN"` (11 caracteres tras limpiar espacios, empieza por `"PRD-"` y los 4 caracteres del año son dígitos). Guarda el año como `int` en `sku_year`, o `None` si `sku` es `None` o inválido. Encuentra todos los fallos del código actual y corrígelo.',
        outputVar: 'sku_year',
        starterCode: `# Inputs: sku (str or None)
cleaned = sku.strip().upper()
if cleaned.startswith("PRD-"):
    sku_year = int(cleaned[4:7])
else:
    sku_year = None`,
        solutionCode: `if sku is None:
    sku_year = None
else:
    cleaned = sku.strip().upper()
    year_part = cleaned[4:8]
    if len(cleaned) == 11 and cleaned.startswith("PRD-") and year_part.isdigit():
        sku_year = int(year_part)
    else:
        sku_year = None`,
        hints: [
          'Valida primero `if sku is None:`.',
          '4 dígitos empezando en el índice 4 corresponden al slice `[4:8]`, no `[4:7]`.',
          'Comprueba `len(cleaned) == 11`, `startswith("PRD-")` y `year_part.isdigit()` antes de `int(year_part)`.',
        ],
        cases: [
          { id: 'v1', label: 'SKU válido', visible: true, inputs: { sku: ' prd-2026-09 ' }, expected: 2026 },
          { id: 'v2', label: 'SKU None', visible: true, inputs: { sku: null }, expected: null },
          { id: 'h1', label: 'Año con letras', visible: false, inputs: { sku: 'PRD-20XX-01' }, expected: null },
          { id: 'h2', label: 'Longitud incorrecta', visible: false, inputs: { sku: 'PRD-2026' }, expected: null },
        ],
      },
      {
        id: 's1-l14-p6',
        conceptId: 's1-l14-debugging-1',
        role: 'review',
        difficulty: 3,
        domain: 'sensores',
        title: 'Debug: Promedio de dos lecturas opcionales',
        prompt:
          'Calcula en `avg_reading` el promedio de `a` y `b` redondeado a 1 decimal cuando ambos tienen valor. Si solo uno es `None`, usa el valor disponible redondeado a 1 decimal. Si ambos son `None`, guarda `None`. El código actual falla en varios casos; corrígelo.',
        outputVar: 'avg_reading',
        starterCode: `# Inputs: a, b (float or None)
if a and b:
    avg_reading = round((a + b) / 2, 1)
elif a:
    avg_reading = round(a, 1)
else:
    avg_reading = round(b, 1)`,
        solutionCode: `if a is None and b is None:
    avg_reading = None
elif a is None:
    avg_reading = round(b, 1)
elif b is None:
    avg_reading = round(a, 1)
else:
    avg_reading = round((a + b) / 2, 1)`,
        hints: [
          'Comprueba primero `a is None and b is None`.',
          'Luego maneja `elif a is None:` y `elif b is None:` por separado.',
          'En el `else` ambos son números reales (incluso `0.0`) y puedes promediarlos con seguridad.',
        ],
        cases: [
          { id: 'v1', label: 'Ambos presentes', visible: true, inputs: { a: 10.0, b: 14.0 }, expected: 12.0, approx: true },
          { id: 'v2', label: 'Ambos None', visible: true, inputs: { a: null, b: null }, expected: null },
          { id: 'h1', label: 'Uno en 0.0 y otro en 10.0', visible: false, inputs: { a: 0.0, b: 10.0 }, expected: 5.0, approx: true, isZeroTrapCase: true },
          { id: 'h2', label: 'Solo b en 0.0', visible: false, inputs: { a: null, b: 0.0 }, expected: 0.0, approx: true, isZeroTrapCase: true },
        ],
      },
    ],
  },
];
