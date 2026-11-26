import type { LessonSpec } from '../../types/domain';

export const LESSONS_6_TO_10: LessonSpec[] = [
  // =========================================================================
  // LECCIÓN 6: Limpieza de Texto con Métodos de String
  // =========================================================================
  {
    conceptId: 's1-l06-metodos-texto',
    introMarkdown: [
      'Los datos reales de usuarios, archivos CSV y logs casi nunca llegan limpios: traen espacios accidentales al inicio/final, mayúsculas mezcladas o símbolos sobrantes.',
      'Como cada método de `str` devuelve un string nuevo, puedes **encadenarlos de izquierda a derecha**: `raw_text.strip().lower().replace(" ", "_")`.',
      'También cuentas con comprobadores seguros que devuelven booleanos: `.startswith(prefix)` y `.endswith(suffix)`, mucho más claros y seguros que comparar slices manuales.',
    ],
    mentalModelBox: {
      title: 'Modelo Mental Clave',
      points: [
        '`.strip()` elimina espacios, tabs y saltos de línea `\\n` en los extremos (no en el interior).',
        '`.replace(old, new)` sustituye todas las apariciones sin modificar el original.',
        'Encadena siempre la limpieza (`.strip().lower()`) ANTES de comparar o revisar prefijos.',
      ],
    },
    workedExample: {
      title: 'Normalizando un registro sucio de orden',
      caption: 'Observa cómo cada llamada encadenada produce un identificador limpio y consistente.',
      code: `raw_code = "   ORDER # 402-us  \\n"
trimmed = raw_code.strip()
normalized = trimmed.lower().replace(" ", "").replace("#", "-")
is_order = normalized.startswith("order-")`,
      inputs: {},
    },
    quickRecap:
      'Limpia extremos con `.strip()`, unifica caja con `.lower()` / `.upper()`, sustituye texto con `.replace()` y verifica prefijos o sufijos con `.startswith()` y `.endswith()`.',
    predictions: [
      {
        id: 'l06-pred-1',
        prompt: '¿Qué devuelve `"  hello   world  ".strip()`?',
        code: `result = "  hello   world  ".strip()`,
        options: ['"helloworld"', '"hello world"', '"hello   world"', '"  hello   world"'],
        correctIndex: 2,
        explanation:
          '`.strip()` solo recorta espacios en los extremos izquierdo y derecho; conserva intactos los espacios internos entre `"hello"` y `"world"`.',
      },
      {
        id: 'l06-pred-2',
        prompt: '¿Cuál es el resultado de `is_csv`?',
        code: `filename = "  Report_2026.CSV "
is_csv = filename.strip().lower().endswith(".csv")`,
        options: ['True', 'False', '".csv"', 'Error'],
        correctIndex: 0,
        explanation:
          '`.strip()` quita los espacios de los bordes, `.lower()` convierte `.CSV` en `.csv` y `.endswith(".csv")` devuelve `True`.',
      },
    ],
    problems: [
      {
        id: 's1-l06-p1',
        conceptId: 's1-l06-metodos-texto',
        role: 'core',
        difficulty: 1,
        domain: 'nomina',
        title: 'Normalizar correo electrónico sucio',
        prompt:
          'El campo `raw_email` viene de un formulario con espacios accidentales y mayúsculas mezcladas. Quita los espacios de los extremos y conviértelo a minúsculas en `clean_email`.',
        outputVar: 'clean_email',
        starterCode: `# Inputs: raw_email
`,
        solutionCode: `clean_email = raw_email.strip().lower()`,
        hints: [
          'Usa `.strip()` para limpiar extremos y `.lower()` para minúsculas.',
          'Puedes encadenar ambos métodos en la misma expresión.',
          'Escribe: `clean_email = raw_email.strip().lower()`',
        ],
        cases: [
          { id: 'v1', label: 'Espacios y mayúsculas', visible: true, inputs: { raw_email: '  Alice@PyMaxx.IO  ' }, expected: 'alice@pymaxx.io' },
          { id: 'v2', label: 'Con tab y salto de línea', visible: true, inputs: { raw_email: '\tDEV@CORP.COM\n' }, expected: 'dev@corp.com' },
          { id: 'h1', label: 'Ya limpio', visible: false, inputs: { raw_email: 'user@site.org' }, expected: 'user@site.org' },
        ],
        antiSolutions: [
          { name: 'forgot_assign', code: 'raw_email.strip().lower()\nclean_email = raw_email', expectedDiagnostic: 'STRING_METHOD_NOT_ASSIGNED' },
        ],
      },
      {
        id: 's1-l06-p2',
        conceptId: 's1-l06-metodos-texto',
        role: 'core',
        difficulty: 2,
        domain: 'logistica',
        title: 'Limpiar precio en texto para parseo',
        prompt:
          'Un proveedor envía precios como `" $1,250.50 "`. Elimina espacios extremos, el símbolo `"$"` y todas las comas `","`, guardando el string numérico limpio (ej. `"1250.50"`) en `price_text`.',
        outputVar: 'price_text',
        starterCode: `# Inputs: raw_price
`,
        solutionCode: `price_text = raw_price.strip().replace("$", "").replace(",", "")`,
        hints: [
          'Reemplazar por `""` (string vacío) elimina un carácter.',
          'Encadena `.strip()`, `.replace("$", "")` y `.replace(",", "")`.',
          'Escribe: `price_text = raw_price.strip().replace("$", "").replace(",", "")`',
        ],
        cases: [
          { id: 'v1', label: 'Con dólar y coma', visible: true, inputs: { raw_price: ' $1,250.50 ' }, expected: '1250.50' },
          { id: 'v2', label: 'Millones', visible: true, inputs: { raw_price: '$1,000,000' }, expected: '1000000' },
          { id: 'h1', label: 'Sin símbolos', visible: false, inputs: { raw_price: '  45.00 ' }, expected: '45.00' },
        ],
      },
      {
        id: 's1-l06-p3',
        conceptId: 's1-l06-metodos-texto',
        role: 'core',
        difficulty: 2,
        domain: 'logs_api',
        title: 'Detectar rutas administrativas',
        prompt:
          'Comprueba si `raw_path` (que puede traer espacios extremos y mayúsculas) comienza con `"/admin/"` tras normalizarla. Guarda `True` o `False` en `is_admin`.',
        outputVar: 'is_admin',
        starterCode: `# Inputs: raw_path
`,
        solutionCode: `is_admin = raw_path.strip().lower().startswith("/admin/")`,
        hints: [
          'Primero quita espacios y pasa a minúsculas.',
          'Luego aplica `.startswith("/admin/")`.',
          'Escribe: `is_admin = raw_path.strip().lower().startswith("/admin/")`',
        ],
        cases: [
          { id: 'v1', label: 'Ruta admin en mayúsculas', visible: true, inputs: { raw_path: '  /ADMIN/users ' }, expected: true },
          { id: 'v2', label: 'Ruta pública', visible: true, inputs: { raw_path: '/api/orders' }, expected: false },
          { id: 'h1', label: 'Prefijo engañoso sin slash', visible: false, inputs: { raw_path: '/administrator' }, expected: false },
        ],
      },
      {
        id: 's1-l06-p4',
        conceptId: 's1-l06-metodos-texto',
        role: 'debug',
        difficulty: 2,
        domain: 'logs_api',
        title: 'Debug: Validación de archivos .json',
        prompt:
          'Este código debe comprobar si `filename` corresponde a un archivo `.json` sin importar mayúsculas ni espacios sobrantes, pero falla en varios casos. Corrígelo.',
        outputVar: 'is_json',
        starterCode: `# Inputs: filename
is_json = filename.endswith(".json")`,
        solutionCode: `is_json = filename.strip().lower().endswith(".json")`,
        hints: [
          'Si `filename` es `"events.JSON "`, `.endswith(".json")` falla por el espacio final y las mayúsculas.',
          'Normaliza con `.strip().lower()` antes de `.endswith(".json")`.',
          'Escribe: `is_json = filename.strip().lower().endswith(".json")`',
        ],
        cases: [
          { id: 'v1', label: 'Mayúsculas y espacio', visible: true, inputs: { filename: ' events.JSON  ' }, expected: true },
          { id: 'v2', label: 'Extensión CSV', visible: true, inputs: { filename: 'sales.csv' }, expected: false },
          { id: 'h1', label: 'Sin extensión', visible: false, inputs: { filename: 'json_backup' }, expected: false },
        ],
      },
      {
        id: 's1-l06-p5',
        conceptId: 's1-l06-metodos-texto',
        role: 'review',
        difficulty: 2,
        domain: 'logistica',
        title: 'Crear slug limpio para URL de producto',
        prompt:
          'Convierte `product_name` en un slug: quita espacios externos, pasa a minúsculas y reemplaza cada espacio interno `" "` por un guion `"-"`. Guárdalo en `slug`.',
        outputVar: 'slug',
        starterCode: `# Inputs: product_name
`,
        solutionCode: `slug = product_name.strip().lower().replace(" ", "-")`,
        hints: [
          'Llama `.strip()` ANTES de `.replace(" ", "-")` para evitar guiones en los bordes.',
          'Encadena `.strip().lower().replace(" ", "-")`.',
          'Escribe: `slug = product_name.strip().lower().replace(" ", "-")`',
        ],
        cases: [
          { id: 'v1', label: 'Producto con bordes', visible: true, inputs: { product_name: '  Optical Mouse Pro  ' }, expected: 'optical-mouse-pro' },
          { id: 'v2', label: 'Una palabra', visible: true, inputs: { product_name: 'Laptop' }, expected: 'laptop' },
          { id: 'h1', label: 'Mayúsculas mixtas', visible: false, inputs: { product_name: 'USB C Hub' }, expected: 'usb-c-hub' },
        ],
      },
      {
        id: 's1-l06-p6',
        conceptId: 's1-l06-metodos-texto',
        role: 'review',
        difficulty: 2,
        domain: 'sensores',
        title: 'Estandarizar código de sensor',
        prompt:
          'Los técnicos escriben IDs de sensor con guiones bajos y espacios (ej. `" sn_04_north "`). Quita bordes, reemplaza `"_"` por `"-"` y pasa todo a MAYÚSCULAS en `sensor_code`.',
        outputVar: 'sensor_code',
        starterCode: `# Inputs: raw_id
`,
        solutionCode: `sensor_code = raw_id.strip().replace("_", "-").upper()`,
        hints: [
          'Quita los espacios de los bordes con `.strip()`.',
          'Cambia `"_"` por `"-"` con `.replace("_", "-")` y aplica `.upper()`.',
          'Escribe: `sensor_code = raw_id.strip().replace("_", "-").upper()`',
        ],
        cases: [
          { id: 'v1', label: 'Sensor estándar', visible: true, inputs: { raw_id: ' sn_04_north ' }, expected: 'SN-04-NORTH' },
          { id: 'v2', label: 'Sin guiones bajos', visible: true, inputs: { raw_id: 's01' }, expected: 'S01' },
          { id: 'h1', label: 'Mezcla', visible: false, inputs: { raw_id: '\tTemp_A_1\n' }, expected: 'TEMP-A-1' },
        ],
      },
    ],
  },

  // =========================================================================
  // LECCIÓN 7: Comparaciones, Booleanos y Encadenamiento
  // =========================================================================
  {
    conceptId: 's1-l07-comparaciones',
    introMarkdown: [
      'Toda comparación (`==`, `!=`, `<`, `<=`, `>`, `>=`) evalúa directamente a un valor **booleano** (`True` o `False`). No necesitas escribir un `if` para devolver un booleano: `is_adult = age >= 18` ya es limpio e idiomático.',
      'Una característica elegante de Python es el **encadenamiento de comparaciones**: en lugar de repetir la variable dos veces, puedes escribir `0 <= temp <= 40`, exactamente igual que en matemáticas.',
      'Presta atención a los **límites inclusivos vs exclusivos**: "al menos 100" es `>= 100`, mientras que "mayor que 100" es `> 100`.',
    ],
    mentalModelBox: {
      title: 'Modelo Mental Clave',
      points: [
        '`=` asigna; `==` compara igualdad de valor.',
        'Encadenamiento idiomático: `low <= value <= high`.',
        'El operador `in` comprueba si una subcadena aparece dentro de un texto (`"ERROR" in log_line`).',
      ],
    },
    workedExample: {
      title: 'Validando rangos de operación de un sensor',
      caption: 'Comprueba cómo cada expresión produce directamente `True` o `False` sin bloques `if`.',
      code: `temp = 24.5
in_safe_range = 15.0 <= temp <= 30.0
is_critical = temp >= 45.0
message = "OK: sensor stable"
has_ok = "OK" in message`,
      inputs: {},
    },
    quickRecap:
      'Las comparaciones producen directamente `True` o `False`. Usa `low <= x <= high` para rangos y distingue cuidadosamente `<=` (incluye el límite) de `<` (excluye el límite).',
    predictions: [
      {
        id: 'l07-pred-1',
        prompt: '¿Qué evalúa `10 <= 10 < 20`?',
        code: `result = 10 <= 10 < 20`,
        options: ['True', 'False', 'Error de sintaxis', '10'],
        correctIndex: 0,
        explanation:
          'Python interpreta `10 <= 10 < 20` como `(10 <= 10) and (10 < 20)`. Ambas partes son `True`, así que el resultado es `True`.',
      },
      {
        id: 'l07-pred-2',
        prompt: '¿Qué devuelve `"py" in "Python"`?',
        code: `found = "py" in "Python"`,
        options: ['True', 'False', 'None', 'TypeError'],
        correctIndex: 1,
        explanation:
          'Las comparaciones de strings en Python distinguen mayúsculas y minúsculas (`case-sensitive`): `"py"` no coincide con `"Py"`.',
      },
    ],
    problems: [
      {
        id: 's1-l07-p1',
        conceptId: 's1-l07-comparaciones',
        role: 'core',
        difficulty: 1,
        domain: 'sensores',
        title: 'Temperatura dentro del rango seguro',
        prompt:
          'Una cámara fría opera de forma segura si `temp` está entre `2.0` y `8.0` grados **inclusive**. Guarda `True` o `False` en `is_safe` usando encadenamiento de comparaciones.',
        outputVar: 'is_safe',
        starterCode: `# Inputs: temp
`,
        solutionCode: `is_safe = 2.0 <= temp <= 8.0`,
        hints: [
          '"Inclusive" significa que `2.0` y `8.0` exactos deben dar `True`.',
          'Usa `<=` en ambos extremos.',
          'Escribe: `is_safe = 2.0 <= temp <= 8.0`',
        ],
        cases: [
          { id: 'v1', label: 'Dentro del rango', visible: true, inputs: { temp: 5.2 }, expected: true },
          { id: 'v2', label: 'Límite exacto inferior', visible: true, inputs: { temp: 2.0 }, expected: true },
          { id: 'h1', label: 'Límite exacto superior', visible: false, inputs: { temp: 8.0 }, expected: true },
          { id: 'h2', label: 'Justo fuera del rango', visible: false, inputs: { temp: 8.1 }, expected: false },
        ],
      },
      {
        id: 's1-l07-p2',
        conceptId: 's1-l07-comparaciones',
        role: 'core',
        difficulty: 1,
        domain: 'logs_api',
        title: 'Detectar código HTTP de éxito (2xx)',
        prompt:
          'En HTTP, un código de estado representa éxito si `status_code` está entre `200` y `299` inclusive. Guarda el booleano en `is_success`.',
        outputVar: 'is_success',
        starterCode: `# Inputs: status_code
`,
        solutionCode: `is_success = 200 <= status_code <= 299`,
        hints: [
          'Comprueba si `status_code` es mayor o igual a 200 y menor o igual a 299.',
          'Encadena la comparación: `200 <= status_code <= 299`.',
          'Escribe: `is_success = 200 <= status_code <= 299`',
        ],
        cases: [
          { id: 'v1', label: '200 OK', visible: true, inputs: { status_code: 200 }, expected: true },
          { id: 'v2', label: '404 Not Found', visible: true, inputs: { status_code: 404 }, expected: false },
          { id: 'h1', label: '299 límite superior', visible: false, inputs: { status_code: 299 }, expected: true },
          { id: 'h2', label: '300 redirección', visible: false, inputs: { status_code: 300 }, expected: false },
        ],
      },
      {
        id: 's1-l07-p3',
        conceptId: 's1-l07-comparaciones',
        role: 'core',
        difficulty: 2,
        domain: 'logistica',
        title: 'Califica para envío gratis',
        prompt:
          'Un pedido tiene envío gratis (`free_shipping`) si `subtotal` es **al menos `50.0`** y `weight_kg` es **estrictamente menor que `10.0`**. Guarda el booleano en `free_shipping`.',
        outputVar: 'free_shipping',
        starterCode: `# Inputs: subtotal, weight_kg
`,
        solutionCode: `free_shipping = subtotal >= 50.0 and weight_kg < 10.0`,
        hints: [
          '"Al menos 50.0" es `>= 50.0`; "estrictamente menor que 10.0" es `< 10.0`.',
          'Combina ambas comparaciones con `and`.',
          'Escribe: `free_shipping = subtotal >= 50.0 and weight_kg < 10.0`',
        ],
        cases: [
          { id: 'v1', label: 'Cumple ambos', visible: true, inputs: { subtotal: 65.0, weight_kg: 4.5 }, expected: true },
          { id: 'v2', label: 'Peso exacto 10 kg (no cumple)', visible: true, inputs: { subtotal: 100.0, weight_kg: 10.0 }, expected: false },
          { id: 'h1', label: 'Subtotal exacto 50', visible: false, inputs: { subtotal: 50.0, weight_kg: 9.9 }, expected: true },
        ],
      },
      {
        id: 's1-l07-p4',
        conceptId: 's1-l07-comparaciones',
        role: 'debug',
        difficulty: 2,
        domain: 'logs_api',
        title: 'Debug: Detección de timeouts en logs',
        prompt:
          'Este código debe detectar si `log_entry` contiene la palabra `"timeout"` sin distinguir mayúsculas ni minúsculas, pero falla en algunos registros. Corrígelo.',
        outputVar: 'is_timeout',
        starterCode: `# Inputs: log_entry
is_timeout = "timeout" in log_entry`,
        solutionCode: `is_timeout = "timeout" in log_entry.lower()`,
        hints: [
          'El operador `in` distingue mayúsculas de minúsculas.',
          'Normaliza `log_entry` con `.lower()` antes de buscar `"timeout"`.',
          'Escribe: `is_timeout = "timeout" in log_entry.lower()`',
        ],
        cases: [
          { id: 'v1', label: 'Log en mayúsculas', visible: true, inputs: { log_entry: 'ERR: DB TIMEOUT after 5s' }, expected: true },
          { id: 'v2', label: 'Log normal', visible: true, inputs: { log_entry: 'INFO: request completed' }, expected: false },
          { id: 'h1', label: 'Log capitalizado', visible: false, inputs: { log_entry: 'Warning: Timeout detected' }, expected: true },
        ],
      },
      {
        id: 's1-l07-p5',
        conceptId: 's1-l07-comparaciones',
        role: 'review',
        difficulty: 1,
        domain: 'nomina',
        title: 'Verificar longitud válida de contraseña',
        prompt:
          'Una contraseña `password` cumple la política de tamaño si tiene entre `8` y `32` caracteres inclusive. Guarda `True` o `False` en `valid_length`.',
        outputVar: 'valid_length',
        starterCode: `# Inputs: password
`,
        solutionCode: `valid_length = 8 <= len(password) <= 32`,
        hints: [
          'Usa `len(password)` para obtener el número de caracteres.',
          'Encadena `8 <= len(password) <= 32`.',
          'Escribe: `valid_length = 8 <= len(password) <= 32`',
        ],
        cases: [
          { id: 'v1', label: 'Exactamente 8', visible: true, inputs: { password: 'abcd1234' }, expected: true },
          { id: 'v2', label: 'Muy corta (7)', visible: true, inputs: { password: 'abc1234' }, expected: false },
          { id: 'h1', label: 'Demasiado larga (33)', visible: false, inputs: { password: 'a'.repeat(33) }, expected: false },
        ],
      },
      {
        id: 's1-l07-p6',
        conceptId: 's1-l07-comparaciones',
        role: 'review',
        difficulty: 2,
        domain: 'logistica',
        title: 'Confirmar múltiplo exacto de lote',
        prompt:
          'Un proveedor solo despacha pedidos donde `units` es mayor que `0` y es múltiplo exacto de `batch_size`. Guarda el booleano en `valid_batch`.',
        outputVar: 'valid_batch',
        starterCode: `# Inputs: units, batch_size
`,
        solutionCode: `valid_batch = units > 0 and units % batch_size == 0`,
        hints: [
          'Un número es múltiplo exacto de otro cuando su residuo `%` es `0`.',
          'Comprueba también `units > 0` porque `0 % 6 == 0`.',
          'Escribe: `valid_batch = units > 0 and units % batch_size == 0`',
        ],
        cases: [
          { id: 'v1', label: 'Múltiplo exacto', visible: true, inputs: { units: 24, batch_size: 6 }, expected: true },
          { id: 'v2', label: 'Sobra residuo', visible: true, inputs: { units: 25, batch_size: 6 }, expected: false },
          { id: 'h1', label: 'Cero unidades (no válido)', visible: false, inputs: { units: 0, batch_size: 6 }, expected: false },
        ],
      },
    ],
  },

  // =========================================================================
  // LECCIÓN 8: Lógica Booleana y Cortocircuito
  // =========================================================================
  {
    conceptId: 's1-l08-logica-cortocircuito',
    introMarkdown: [
      'Los operadores `not`, `and` y `or` combinan condiciones con esta precedencia estricta: **primero `not`, luego `and`, y al final `or`**. Cuando mezcles `and` y `or`, usa paréntesis para evitar ambigüedad.',
      '**Trampa clásica:** escribir `status == "A" or "B"`. Python evalúa `(status == "A") or ("B")`. Como `"B"` es un string no vacío, ¡siempre resulta verdadero! Repite la comparación: `status == "A" or status == "B"`.',
      '**Cortocircuito (Short-Circuit):** en `A and B`, si `A` es `False`, Python **ni siquiera evalúa `B`**. Eso permite escribir guardas seguras en una línea, como `divisor != 0 and (total / divisor) > 5`.',
    ],
    mentalModelBox: {
      title: 'Modelo Mental Clave',
      points: [
        'Precedencia: `not` > `and` > `or`. Ante mezcla de `and` y `or`, pon paréntesis.',
        'Nunca escribas `x == "a" or "b"`: repite el operando (`x == "a" or x == "b"`).',
        'El cortocircuito en `and` evita `ZeroDivisionError` e `IndexError` si pones la guarda primero.',
      ],
    },
    workedExample: {
      title: 'Cortocircuito protegiendo una división y un índice',
      caption: 'Con `count = 0`, `count > 0` es `False`, así que Python nunca llega a ejecutar `total / count`.',
      code: `total = 500
count = 0
high_avg = count > 0 and (total / count) >= 100
code = ""
starts_with_a = len(code) > 0 and code[0] == "A"`,
      inputs: {},
    },
    quickRecap:
      'Repite siempre la variable en comparaciones con `or` (`x == "a" or x == "b"`), usa paréntesis al combinar `and` con `or`, y pon la guarda de seguridad a la izquierda de `and` para aprovechar el cortocircuito.',
    predictions: [
      {
        id: 'l08-pred-1',
        prompt: '¿Qué valor evalúa `is_valid` cuando `plan = "free"`?',
        code: `plan = "free"
is_valid = plan == "pro" or "enterprise"`,
        options: ['False', 'True', '"enterprise"', 'TypeError'],
        correctIndex: 2,
        explanation:
          '`plan == "pro"` es `False`, así que `or` devuelve el segundo operando tal cual: `"enterprise"` (que además es truthy). Debe escribirse `plan == "pro" or plan == "enterprise"`.',
      },
      {
        id: 'l08-pred-2',
        prompt: '¿Qué ocurre al ejecutar esta línea con `divisor = 0`?',
        code: `divisor = 0
ok = divisor != 0 and (100 / divisor) > 10`,
        options: ['ZeroDivisionError', 'False', 'True', 'None'],
        correctIndex: 1,
        explanation:
          'Gracias al cortocircuito de `and`, como `divisor != 0` ya es `False`, Python detiene la evaluación y nunca divide entre cero.',
      },
    ],
    problems: [
      {
        id: 's1-l08-p1',
        conceptId: 's1-l08-logica-cortocircuito',
        role: 'core',
        difficulty: 1,
        domain: 'logistica',
        title: 'Estado elegible para cancelación',
        prompt:
          'Un pedido puede cancelarse (`can_cancel`) solo si su `status` es `"pending"` o `"confirmed"`. Guarda `True` o `False` en `can_cancel`.',
        outputVar: 'can_cancel',
        starterCode: `# Inputs: status
`,
        solutionCode: `can_cancel = status == "pending" or status == "confirmed"`,
        hints: [
          'Cuidado: no escribas `status == "pending" or "confirmed"`.',
          'Repite `status == ...` a ambos lados del `or`.',
          'Escribe: `can_cancel = status == "pending" or status == "confirmed"`',
        ],
        cases: [
          { id: 'v1', label: 'Pendiente', visible: true, inputs: { status: 'pending' }, expected: true },
          { id: 'v2', label: 'Enviado (no cancelable)', visible: true, inputs: { status: 'shipped' }, expected: false },
          { id: 'h1', label: 'Confirmado', visible: false, inputs: { status: 'confirmed' }, expected: true },
        ],
        antiSolutions: [
          { name: 'or_literal_trap', code: 'can_cancel = status == "pending" or "confirmed"', expectedDiagnostic: 'OR_LITERAL_ALWAYS_TRUTHY' },
        ],
      },
      {
        id: 's1-l08-p2',
        conceptId: 's1-l08-logica-cortocircuito',
        role: 'core',
        difficulty: 2,
        domain: 'logs_api',
        title: 'Tasa de error segura con cortocircuito',
        prompt:
          'Calcula `error_alert` (`True` o `False`): hay alerta si hubo al menos una solicitud (`total` mayor que cero) **y** la proporción de fallos (`errors` sobre `total`) supera estrictamente el 5% (`0.05`). Asegúrate de que no falle cuando no hay tráfico.',
        outputVar: 'error_alert',
        starterCode: `# Inputs: errors, total
`,
        solutionCode: `error_alert = total > 0 and (errors / total) > 0.05`,
        hints: [
          'Si divides cuando `total == 0`, lanzarás `ZeroDivisionError`.',
          'Coloca `total > 0` primero y une con `and`.',
          'Escribe: `error_alert = total > 0 and (errors / total) > 0.05`',
        ],
        cases: [
          { id: 'v1', label: '10% de errores', visible: true, inputs: { errors: 10, total: 100 }, expected: true },
          { id: 'v2', label: 'Sin tráfico (total=0)', visible: true, inputs: { errors: 0, total: 0 }, expected: false },
          { id: 'h1', label: 'Justo 5% (no supera)', visible: false, inputs: { errors: 5, total: 100 }, expected: false },
        ],
        antiSolutions: [
          { name: 'no_guard_div_zero', code: 'error_alert = (errors / total) > 0.05', expectedDiagnostic: 'ZERO_DIVISION_ERROR' },
        ],
      },
      {
        id: 's1-l08-p3',
        conceptId: 's1-l08-logica-cortocircuito',
        role: 'core',
        difficulty: 2,
        domain: 'nomina',
        title: 'Control de acceso por rol y estado',
        prompt:
          'Un usuario tiene acceso al panel financiero (`has_access`) si `is_active` es `True` **y además** su `role` es `"admin"` o `"finance"`. Usa paréntesis correctamente.',
        outputVar: 'has_access',
        starterCode: `# Inputs: is_active (bool), role (str)
`,
        solutionCode: `has_access = is_active and (role == "admin" or role == "finance")`,
        hints: [
          'Recuerda que `and` tiene mayor precedencia que `or`.',
          'Sin paréntesis, un usuario inactivo de `"finance"` pasaría por error.',
          'Escribe: `has_access = is_active and (role == "admin" or role == "finance")`',
        ],
        cases: [
          { id: 'v1', label: 'Admin activo', visible: true, inputs: { is_active: true, role: 'admin' }, expected: true },
          { id: 'v2', label: 'Finance inactivo (bloqueado)', visible: true, inputs: { is_active: false, role: 'finance' }, expected: false },
          { id: 'h1', label: 'Finance activo', visible: false, inputs: { is_active: true, role: 'finance' }, expected: true },
          { id: 'h2', label: 'Support activo', visible: false, inputs: { is_active: true, role: 'support' }, expected: false },
        ],
      },
      {
        id: 's1-l08-p4',
        conceptId: 's1-l08-logica-cortocircuito',
        role: 'debug',
        difficulty: 2,
        domain: 'sensores',
        title: 'Debug: Validación de código experimental',
        prompt:
          'Este código debe comprobar si `code` no está vacío y empieza por `"X"`, pero lanza un error en un caso borde. Encuentra la causa y corrígelo.',
        outputVar: 'is_experimental',
        starterCode: `# Inputs: code (str)
is_experimental = code[0] == "X" and len(code) > 0`,
        solutionCode: `is_experimental = len(code) > 0 and code[0] == "X"`,
        hints: [
          'Python evalúa `and` estrictamente de izquierda a derecha.',
          'Pon `len(code) > 0` primero para que `code[0]` solo se evalúe si existe.',
          'Escribe: `is_experimental = len(code) > 0 and code[0] == "X"`',
        ],
        cases: [
          { id: 'v1', label: 'Código experimental', visible: true, inputs: { code: 'X-900' }, expected: true },
          { id: 'v2', label: 'String vacío', visible: true, inputs: { code: '' }, expected: false },
          { id: 'h1', label: 'Otro prefijo', visible: false, inputs: { code: 'A-100' }, expected: false },
        ],
        antiSolutions: [
          { name: 'reversed_guard', code: 'is_experimental = code[0] == "X" and len(code) > 0', expectedDiagnostic: 'INDEX_ERROR_BOUNDS' },
        ],
      },
      {
        id: 's1-l08-p5',
        conceptId: 's1-l08-logica-cortocircuito',
        role: 'review',
        difficulty: 2,
        domain: 'logistica',
        title: 'Descuento VIP con restricción de bloqueo',
        prompt:
          'Un cliente recibe descuento (`has_discount`) si **no** está `is_blocked` y además cumple al menos una condición: `is_vip` es `True` o `amount >= 200`.',
        outputVar: 'has_discount',
        starterCode: `# Inputs: is_blocked (bool), is_vip (bool), amount (float)
`,
        solutionCode: `has_discount = (not is_blocked) and (is_vip or amount >= 200)`,
        hints: [
          'Usa `not is_blocked` para negar la bandera booleana.',
          'Agrupa `is_vip or amount >= 200` entre paréntesis.',
          'Escribe: `has_discount = (not is_blocked) and (is_vip or amount >= 200)`',
        ],
        cases: [
          { id: 'v1', label: 'VIP no bloqueado', visible: true, inputs: { is_blocked: false, is_vip: true, amount: 50 }, expected: true },
          { id: 'v2', label: 'Bloqueado con monto alto', visible: true, inputs: { is_blocked: true, is_vip: false, amount: 500 }, expected: false },
          { id: 'h1', label: 'No VIP, monto 200 exacto', visible: false, inputs: { is_blocked: false, is_vip: false, amount: 200 }, expected: true },
        ],
      },
      {
        id: 's1-l08-p6',
        conceptId: 's1-l08-logica-cortocircuito',
        role: 'review',
        difficulty: 2,
        domain: 'sensores',
        title: 'Ventana de mantenimiento inactiva',
        prompt:
          'Se dispara una notificación real (`should_notify`) si `alert_active` es `True` y **no** se cumple que `in_maintenance` o `is_test` sean `True`.',
        outputVar: 'should_notify',
        starterCode: `# Inputs: alert_active, in_maintenance, is_test
`,
        solutionCode: `should_notify = alert_active and not (in_maintenance or is_test)`,
        hints: [
          'Si está en mantenimiento O es prueba, NO se debe notificar.',
          'Usa `not (in_maintenance or is_test)`.',
          'Escribe: `should_notify = alert_active and not (in_maintenance or is_test)`',
        ],
        cases: [
          { id: 'v1', label: 'Alerta real', visible: true, inputs: { alert_active: true, in_maintenance: false, is_test: false }, expected: true },
          { id: 'v2', label: 'En mantenimiento', visible: true, inputs: { alert_active: true, in_maintenance: true, is_test: false }, expected: false },
          { id: 'h1', label: 'Alerta de prueba', visible: false, inputs: { alert_active: true, in_maintenance: false, is_test: true }, expected: false },
        ],
      },
    ],
  },

  // =========================================================================
  // LECCIÓN 9: Truthiness y Falsiness en Python
  // =========================================================================
  {
    conceptId: 's1-l09-truthiness',
    introMarkdown: [
      'En Python, **cualquier objeto** puede evaluarse en un contexto booleano (`bool(x)` o dentro de un `if`). Son **falsy** (evalúan a `False`): `False`, `None`, `0`, `0.0`, `""` y colecciones vacías. Casi todo lo demás es **truthy** —¡incluso `" "` o `"False"`!',
      'El patrón `name or "Guest"` aprovecha el truthiness para dar un valor por defecto cuando un string está vacío.',
      '**¡Peligro crítico en producción!** Nunca uses `if discount:` o `discount or 10` cuando **`0` o `0.0` es un dato válido**. Como `0` es falsy, Python lo confundiría con un dato faltante.',
    ],
    mentalModelBox: {
      title: 'Modelo Mental Clave',
      points: [
        'Falsy: `False`, `None`, `0`, `0.0`, `""`. Truthy: `"0"`, `"False"`, `" "`, `-1`.',
        'Para strings vacíos o solo espacios, usa `bool(text.strip())` antes de decidir si falta.',
        'Cuando `0` es un dato válido (temperatura `0.0`, descuento `0%`, stock `0`), comprueba `is not None`.',
      ],
    },
    workedExample: {
      title: 'La trampa de 0.0 con `or` vs validación explícita',
      caption: 'Con `temp = 0.0`, la versión ingenua con `or` sobreescribe la medición real con 20.0.',
      code: `temp = 0.0
wrong_temp = temp or 20.0
right_temp = temp if temp is not None else 20.0
raw_alias = "   "
has_alias = bool(raw_alias.strip())`,
      inputs: {},
    },
    quickRecap:
      '`0`, `0.0`, `""` y `None` son falsy; `" "` y `"False"` son truthy. Usa `text.strip()` para validar texto no vacío y evita `value or default` cuando `0` sea un dato válido.',
    predictions: [
      {
        id: 'l09-pred-1',
        prompt: '¿Qué valor tiene `applied_discount`?',
        code: `discount = 0
applied_discount = discount or 15`,
        options: ['0', '15', 'True', 'False'],
        correctIndex: 1,
        explanation:
          '`0` es falsy en Python. Por eso `0 or 15` descarta el `0` y devuelve `15` —un bug clásico si el cliente tenía 0% de descuento explícito.',
      },
      {
        id: 'l09-pred-2',
        prompt: '¿Qué devuelve `bool("False")`?',
        code: `result = bool("False")`,
        options: ['False', 'True', 'None', 'ValueError'],
        correctIndex: 1,
        explanation:
          '`"False"` es un string de 5 caracteres (no está vacío). Todo string no vacío es truthy, así que `bool("False")` es `True`.',
      },
    ],
    problems: [
      {
        id: 's1-l09-p1',
        conceptId: 's1-l09-truthiness',
        role: 'core',
        difficulty: 1,
        domain: 'nomina',
        title: 'Detectar campo de texto realmente lleno',
        prompt:
          'Un formulario entrega `comment` (`str`). Guarda `True` en `has_content` solo si contiene al menos un carácter que no sea espacio en blanco.',
        outputVar: 'has_content',
        starterCode: `# Inputs: comment (str)
`,
        solutionCode: `has_content = bool(comment.strip())`,
        hints: [
          'Un string con solo espacios `"   "` es truthy, pero está vacío para el usuario.',
          'Aplica `.strip()` y convierte a booleano con `bool(...)`.',
          'Escribe: `has_content = bool(comment.strip())`',
        ],
        cases: [
          { id: 'v1', label: 'Texto válido', visible: true, inputs: { comment: '  Leave at door ' }, expected: true },
          { id: 'v2', label: 'Solo espacios', visible: true, inputs: { comment: '    ' }, expected: false },
          { id: 'h1', label: 'Cadena vacía', visible: false, inputs: { comment: '' }, expected: false },
        ],
      },
      {
        id: 's1-l09-p2',
        conceptId: 's1-l09-truthiness',
        role: 'core',
        difficulty: 2,
        domain: 'logistica',
        title: 'Nombre de destinatario con respaldo limpio',
        prompt:
          'Si `recipient` (`str`) tiene contenido real (ignorando espacios en los extremos), guarda ese texto limpio en `customer_label`; si está vacío o son solo espacios, guarda `"Guest Customer"`.',
        outputVar: 'customer_label',
        starterCode: `# Inputs: recipient (str)
`,
        solutionCode: `customer_label = recipient.strip() or "Guest Customer"`,
        hints: [
          'Con strings, `clean_text or "Fallback"` funciona perfecto porque el único string falsy es `""`.',
          'Primero aplica `.strip()` para que `"   "` se convierta en `""`.',
          'Escribe: `customer_label = recipient.strip() or "Guest Customer"`',
        ],
        cases: [
          { id: 'v1', label: 'Nombre con espacios', visible: true, inputs: { recipient: '  Sofia Ruiz  ' }, expected: 'Sofia Ruiz' },
          { id: 'v2', label: 'Solo espacios', visible: true, inputs: { recipient: '   ' }, expected: 'Guest Customer' },
          { id: 'h1', label: 'Vacío', visible: false, inputs: { recipient: '' }, expected: 'Guest Customer' },
        ],
      },
      {
        id: 's1-l09-p3',
        conceptId: 's1-l09-truthiness',
        role: 'core',
        difficulty: 2,
        domain: 'sensores',
        title: 'Respetar 0.0°C como medición real',
        prompt:
          'Un sensor envía `temp` (`float` o `None`). Si `temp` es `None`, guarda `20.0`; en cualquier otro caso conserva `temp` exactamente (¡no pierdas `0.0`!). Guárdalo en `final_temp`.',
        outputVar: 'final_temp',
        starterCode: `# Inputs: temp (float or None)
`,
        solutionCode: `if temp is None:
    final_temp = 20.0
else:
    final_temp = temp`,
        hints: [
          'No uses `temp or 20.0`, porque `0.0` es falsy y sería reemplazado por `20.0`.',
          'Comprueba explícitamente `if temp is None:`.',
          'Escribe:\n`if temp is None:`\n`    final_temp = 20.0`\n`else:`\n`    final_temp = temp`',
        ],
        cases: [
          { id: 'v1', label: 'Lectura normal', visible: true, inputs: { temp: 14.5 }, expected: 14.5, approx: true },
          { id: 'v2', label: 'Sensor desconectado (None)', visible: true, inputs: { temp: null }, expected: 20.0, approx: true },
          { id: 'h1', label: 'Punto de congelación (0.0)', visible: false, inputs: { temp: 0.0 }, expected: 0.0, approx: true, isZeroTrapCase: true },
        ],
        antiSolutions: [
          { name: 'falsy_zero_or', code: 'final_temp = temp or 20.0', expectedDiagnostic: 'FALSY_ZERO_TRAP' },
        ],
      },
      {
        id: 's1-l09-p4',
        conceptId: 's1-l09-truthiness',
        role: 'debug',
        difficulty: 2,
        domain: 'logistica',
        title: 'Debug: Descuento por defecto incorrecto',
        prompt:
          'Este código debe aplicar un descuento por defecto del `10`% únicamente cuando `discount` es `None`, respetando cualquier valor numérico explícito. Encuentra el fallo y corrígelo.',
        outputVar: 'final_discount',
        starterCode: `# Inputs: discount (int or None)
final_discount = discount or 10`,
        solutionCode: `if discount is None:
    final_discount = 10
else:
    final_discount = discount`,
        hints: [
          'El operador `or` no distingue entre `None` y `0`.',
          'Usa `if discount is None:` para asignar `10`, y `else` para conservar `discount`.',
          'Escribe:\n`if discount is None:`\n`    final_discount = 10`\n`else:`\n`    final_discount = discount`',
        ],
        cases: [
          { id: 'v1', label: 'Descuento explícito 25%', visible: true, inputs: { discount: 25 }, expected: 25 },
          { id: 'v2', label: 'Sin especificar (None)', visible: true, inputs: { discount: null }, expected: 10 },
          { id: 'h1', label: 'Descuento explícito 0%', visible: false, inputs: { discount: 0 }, expected: 0, isZeroTrapCase: true },
        ],
        antiSolutions: [
          { name: 'or_zero_bug', code: 'final_discount = discount or 10', expectedDiagnostic: 'FALSY_ZERO_TRAP' },
        ],
      },
      {
        id: 's1-l09-p5',
        conceptId: 's1-l09-truthiness',
        role: 'review',
        difficulty: 2,
        domain: 'logs_api',
        title: 'Prioridad de alias de usuario',
        prompt:
          'Elige el primer nombre con contenido real (sin espacios extremos) entre `nickname`, `name` y finalmente `"guest"`. Guárdalo limpio en `display_name`.',
        outputVar: 'display_name',
        starterCode: `# Inputs: nickname (str), name (str)
`,
        solutionCode: `display_name = nickname.strip() or name.strip() or "guest"`,
        hints: [
          'Aplica `.strip()` a `nickname` y a `name` antes de encadenarlos con `or`.',
          'El operador `or` devuelve el primer operando truthy de izquierda a derecha.',
          'Escribe: `display_name = nickname.strip() or name.strip() or "guest"`',
        ],
        cases: [
          { id: 'v1', label: 'Tiene apodo', visible: true, inputs: { nickname: '  neo ', name: 'Thomas' }, expected: 'neo' },
          { id: 'v2', label: 'Sin apodo, usa nombre', visible: true, inputs: { nickname: '   ', name: '  Elena ' }, expected: 'Elena' },
          { id: 'h1', label: 'Ambos vacíos', visible: false, inputs: { nickname: '', name: '  ' }, expected: 'guest' },
        ],
      },
      {
        id: 's1-l09-p6',
        conceptId: 's1-l09-truthiness',
        role: 'review',
        difficulty: 2,
        domain: 'nomina',
        title: 'Registrar horas extra respetando 0 horas',
        prompt:
          'Recibes `overtime_hours` (`int` o `None`). Si es `None`, significa "dato faltante" y debes guardar `-1` en `record`. Si es `0` o mayor, guarda ese mismo número exacto.',
        outputVar: 'record',
        starterCode: `# Inputs: overtime_hours (int or None)
`,
        solutionCode: `if overtime_hours is None:
    record = -1
else:
    record = overtime_hours`,
        hints: [
          '0 horas extra es un registro válido y debe quedarse en `0`, no convertirse en `-1`.',
          'Valida específicamente `if overtime_hours is None:`.',
          'Escribe:\n`if overtime_hours is None:`\n`    record = -1`\n`else:`\n`    record = overtime_hours`',
        ],
        cases: [
          { id: 'v1', label: 'Con horas extra', visible: true, inputs: { overtime_hours: 4 }, expected: 4 },
          { id: 'v2', label: 'Dato ausente', visible: true, inputs: { overtime_hours: null }, expected: -1 },
          { id: 'h1', label: 'Cero horas extra', visible: false, inputs: { overtime_hours: 0 }, expected: 0, isZeroTrapCase: true },
        ],
        antiSolutions: [
          { name: 'if_truthy_zero', code: 'if overtime_hours:\n    record = overtime_hours\nelse:\n    record = -1', expectedDiagnostic: 'FALSY_ZERO_TRAP' },
        ],
      },
    ],
  },

  // =========================================================================
  // LECCIÓN 10: Semántica de None e Identidad (is vs ==)
  // =========================================================================
  {
    conceptId: 's1-l10-none-identidad',
    introMarkdown: [
      '`None` es el equivalente en Python al `NULL` de SQL: representa explícitamente la **ausencia de un valor**. Solo existe **un único objeto `None`** en toda la memoria del intérprete (es un *singleton*).',
      'Por eso, la regla oficial de Python (PEP 8) es comprobarlo siempre por **identidad** con `is None` o `is not None`, nunca con `== None`. Mientras `==` compara si dos objetos tienen el mismo valor, `is` pregunta si dos etiquetas apuntan exactamente al mismo objeto.',
      'Además, `None` **no soporta aritmética ni métodos de string**: `None + 5` o `None.strip()` lanzan `TypeError` / `AttributeError`. Siempre protege la operación comprobando `is not None` primero.',
    ],
    mentalModelBox: {
      title: 'Modelo Mental Clave',
      points: [
        'Comprueba `None` SIEMPRE con `x is None` o `x is not None` (jamás `== None`).',
        'No uses `is` para comparar números o strings entre sí (usa `==`); reserva `is` para `None`.',
        'Protege cualquier cálculo o método con `x is not None` antes de tocar `x`.',
      ],
    },
    workedExample: {
      title: 'Limpieza segura de un campo opcional',
      caption: 'Si `note` es `None`, el `if` evita llamar `.strip()` sobre `NoneType`.',
      code: `note = None
if note is None:
    safe_note = "NO NOTE"
else:
    safe_note = note.strip().upper()`,
      inputs: {},
    },
    quickRecap:
      'Usa siempre `is None` / `is not None` para detectar ausencia de datos y valida antes de llamar métodos o hacer operaciones aritméticas sobre variables opcionales.',
    predictions: [
      {
        id: 'l10-pred-1',
        prompt: '¿Qué ocurre al ejecutar `text = None; res = text.strip()`?',
        code: `text = None
res = text.strip()`,
        options: ['res vale ""', 'res vale None', 'Lanza AttributeError', 'Lanza NameError'],
        correctIndex: 2,
        explanation:
          '`None` es de tipo `NoneType`, que no posee el método `.strip()`. Intentar llamarlo lanza `AttributeError`.',
      },
      {
        id: 'l10-pred-2',
        prompt: '¿Cuál es la forma idiomática recomendada en Python para verificar si `value` no es nulo?',
        code: `# Choose the idiomatic Python check`,
        options: ['value != None', 'not value == None', 'value is not None', 'bool(value) == True'],
        correctIndex: 2,
        explanation:
          '`value is not None` comprueba identidad directa contra el singleton `None`, no confunde `0` ni `""` con nulo y sigue PEP 8.',
      },
    ],
    problems: [
      {
        id: 's1-l10-p1',
        conceptId: 's1-l10-none-identidad',
        role: 'core',
        difficulty: 1,
        domain: 'sensores',
        title: 'Verificar lectura presente',
        prompt:
          'Recibes `reading` (`float` o `None`). Guarda `True` en `has_reading` si el sensor envió un valor (incluyendo `0.0`) y `False` si el dato está ausente, usando la comprobación idiomática de identidad.',
        outputVar: 'has_reading',
        starterCode: `# Inputs: reading (float or None)
`,
        solutionCode: `has_reading = reading is not None`,
        hints: [
          'La expresión `reading is not None` ya evalúa directamente a `True` o `False`.',
          'Evita usar `!= None`.',
          'Escribe: `has_reading = reading is not None`',
        ],
        cases: [
          { id: 'v1', label: 'Lectura positiva', visible: true, inputs: { reading: 12.4 }, expected: true },
          { id: 'v2', label: 'Ausente (None)', visible: true, inputs: { reading: null }, expected: false },
          { id: 'h1', label: 'Cero exacto', visible: false, inputs: { reading: 0.0 }, expected: true, isZeroTrapCase: true },
        ],
        astRules: { requireIsNone: true, forbidEqualityNone: true },
        antiSolutions: [
          { name: 'eq_none', code: 'has_reading = reading != None', expectedDiagnostic: 'EQUALITY_WITH_NONE' },
        ],
      },
      {
        id: 's1-l10-p2',
        conceptId: 's1-l10-none-identidad',
        role: 'core',
        difficulty: 2,
        domain: 'logistica',
        title: 'Normalizar código postal opcional sin fallar',
        prompt:
          'Recibes `postal_code` (`str` o `None`). Si `postal_code` es `None`, guarda `"N/A"` en `clean_postal`. Si no es `None`, quita espacios extremos y conviértelo a mayúsculas.',
        outputVar: 'clean_postal',
        starterCode: `# Inputs: postal_code (str or None)
`,
        solutionCode: `if postal_code is None:
    clean_postal = "N/A"
else:
    clean_postal = postal_code.strip().upper()`,
        hints: [
          'Comprueba primero `if postal_code is None:` antes de llamar `.strip()`.',
          'En el `else` ya sabes con certeza que `postal_code` es un `str`.',
          'Escribe:\n`if postal_code is None:`\n`    clean_postal = "N/A"`\n`else:`\n`    clean_postal = postal_code.strip().upper()`',
        ],
        cases: [
          { id: 'v1', label: 'Código sucio', visible: true, inputs: { postal_code: '  ab12  ' }, expected: 'AB12' },
          { id: 'v2', label: 'Código ausente', visible: true, inputs: { postal_code: null }, expected: 'N/A' },
          { id: 'h1', label: 'Código numérico en string', visible: false, inputs: { postal_code: '94107' }, expected: '94107' },
        ],
        astRules: { requireIsNone: true, forbidEqualityNone: true },
        antiSolutions: [
          { name: 'method_on_none', code: 'clean_postal = postal_code.strip().upper()', expectedDiagnostic: 'TYPE_ERROR_NONE_OP' },
        ],
      },
      {
        id: 's1-l10-p3',
        conceptId: 's1-l10-none-identidad',
        role: 'core',
        difficulty: 2,
        domain: 'nomina',
        title: 'Sumar bono opcional al salario base',
        prompt:
          'Recibes `salary` (`int`) y `bonus` (`int` o `None`). Calcula `total`: si `bonus` es `None`, suma `0`; si tiene valor, súmalo al salario.',
        outputVar: 'total',
        starterCode: `# Inputs: salary (int), bonus (int or None)
`,
        solutionCode: `if bonus is None:
    total = salary
else:
    total = salary + bonus`,
        hints: [
          'No puedes ejecutar `salary + None` directamente (`TypeError`).',
          'Verifica `if bonus is None:` para devolver solo `salary`.',
          'Escribe:\n`if bonus is None:`\n`    total = salary`\n`else:`\n`    total = salary + bonus`',
        ],
        cases: [
          { id: 'v1', label: 'Con bono', visible: true, inputs: { salary: 2000, bonus: 350 }, expected: 2350 },
          { id: 'v2', label: 'Bono None', visible: true, inputs: { salary: 2000, bonus: null }, expected: 2000 },
          { id: 'h1', label: 'Bono cero', visible: false, inputs: { salary: 1800, bonus: 0 }, expected: 1800, isZeroTrapCase: true },
        ],
        astRules: { requireIsNone: true, forbidEqualityNone: true },
        antiSolutions: [
          { name: 'add_none', code: 'total = salary + bonus', expectedDiagnostic: 'TYPE_ERROR_NONE_OP' },
        ],
      },
      {
        id: 's1-l10-p4',
        conceptId: 's1-l10-none-identidad',
        role: 'debug',
        difficulty: 2,
        domain: 'logs_api',
        title: 'Debug: Detector de bots ante datos nulos',
        prompt:
          'Este código intenta comprobar si `user_agent` corresponde a un bot (`"bot"` sin distinguir mayúsculas), pero tiene errores de estilo y falla cuando el dato está ausente. Corrígelo.',
        outputVar: 'is_bot',
        starterCode: `# Inputs: user_agent (str or None)
is_bot = "bot" in user_agent.lower() and user_agent != None`,
        solutionCode: `is_bot = user_agent is not None and "bot" in user_agent.lower()`,
        hints: [
          'Cambia `!= None` por `is not None`.',
          'Mueve `user_agent is not None` al inicio para que el cortocircuito proteja `.lower()`.',
          'Escribe: `is_bot = user_agent is not None and "bot" in user_agent.lower()`',
        ],
        cases: [
          { id: 'v1', label: 'Googlebot', visible: true, inputs: { user_agent: 'Mozilla/5.0 GoogleBot' }, expected: true },
          { id: 'v2', label: 'Header ausente (None)', visible: true, inputs: { user_agent: null }, expected: false },
          { id: 'h1', label: 'Navegador humano', visible: false, inputs: { user_agent: 'Chrome/129.0' }, expected: false },
        ],
        astRules: { requireIsNone: true, forbidEqualityNone: true },
        antiSolutions: [
          { name: 'eq_none_debug', code: 'is_bot = user_agent != None and "bot" in user_agent.lower()', expectedDiagnostic: 'EQUALITY_WITH_NONE' },
        ],
      },
      {
        id: 's1-l10-p5',
        conceptId: 's1-l10-none-identidad',
        role: 'review',
        difficulty: 2,
        domain: 'sensores',
        title: 'Seleccionar sensor primario o de respaldo',
        prompt:
          'Tienes `primary` (`float` o `None`) y `backup` (`float` o `None`). Usa `primary` si no es `None`; si lo es, usa `backup`; si ambos son `None`, guarda `None` en `selected_reading`.',
        outputVar: 'selected_reading',
        starterCode: `# Inputs: primary, backup (float or None)
`,
        solutionCode: `if primary is not None:
    selected_reading = primary
else:
    selected_reading = backup`,
        hints: [
          'Recuerda que `0.0` en `primary` es una lectura válida y NO debe saltar al respaldo.',
          'Si `primary is not None`, eliges `primary`; en caso contrario, `backup`.',
          'Escribe:\n`if primary is not None:`\n`    selected_reading = primary`\n`else:`\n`    selected_reading = backup`',
        ],
        cases: [
          { id: 'v1', label: 'Primario activo', visible: true, inputs: { primary: 18.2, backup: 19.0 }, expected: 18.2, approx: true },
          { id: 'v2', label: 'Primario caído', visible: true, inputs: { primary: null, backup: 19.0 }, expected: 19.0, approx: true },
          { id: 'h1', label: 'Primario en 0.0 exacto', visible: false, inputs: { primary: 0.0, backup: 15.0 }, expected: 0.0, approx: true, isZeroTrapCase: true },
          { id: 'h2', label: 'Ambos caídos', visible: false, inputs: { primary: null, backup: null }, expected: null },
        ],
        astRules: { requireIsNone: true, forbidEqualityNone: true },
      },
      {
        id: 's1-l10-p6',
        conceptId: 's1-l10-none-identidad',
        role: 'review',
        difficulty: 2,
        domain: 'logistica',
        title: 'Medir variación entre precio anterior y actual',
        prompt:
          'Si `prev_price` es `None`, no existe referencia y `price_delta` debe ser `None`. De lo contrario, guarda la diferencia (`curr_price` menos `prev_price`) redondeada a 2 decimales.',
        outputVar: 'price_delta',
        starterCode: `# Inputs: prev_price (float or None), curr_price (float)
`,
        solutionCode: `if prev_price is None:
    price_delta = None
else:
    price_delta = round(curr_price - prev_price, 2)`,
        hints: [
          'Comprueba primero `if prev_price is None:`.',
          'En el `else`, resta `curr_price - prev_price` y redondea a 2 decimales.',
          'Escribe:\n`if prev_price is None:`\n`    price_delta = None`\n`else:`\n`    price_delta = round(curr_price - prev_price, 2)`',
        ],
        cases: [
          { id: 'v1', label: 'Subida de precio', visible: true, inputs: { prev_price: 50.0, curr_price: 54.25 }, expected: 4.25, approx: true },
          { id: 'v2', label: 'Producto nuevo (None)', visible: true, inputs: { prev_price: null, curr_price: 54.25 }, expected: null },
          { id: 'h1', label: 'Precio anterior 0.0', visible: false, inputs: { prev_price: 0.0, curr_price: 12.5 }, expected: 12.5, approx: true, isZeroTrapCase: true },
        ],
        astRules: { requireIsNone: true, forbidEqualityNone: true },
      },
    ],
  },
];
