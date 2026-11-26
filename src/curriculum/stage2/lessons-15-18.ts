import type { LessonSpec } from '../../types/domain';

export const LESSONS_15_TO_18: LessonSpec[] = [
  // =========================================================================
  // L15: Funciones: def, Parámetros y return vs print
  // =========================================================================
  {
    conceptId: 's2-l15-funciones',
    introMarkdown: [
      'Hasta ahora escribías scripts planos que dependían de variables globales predefinidas. En Python real, toda lógica reutilizable vive dentro de **funciones** definidas con `def name(params):`.',
      'La distinción más importante al empezar con funciones es **`return` vs `print()`**: `print()` solo envía texto a la pantalla para un humano, mientras que `return` entrega el valor al código que llamó a la función y termina su ejecución al instante.',
      'Si una función llega al final sin ejecutar un `return`, Python devuelve `None` automáticamente. Además, los **early returns** (retornos tempranos) te permiten validar casos borde arriba y mantener el flujo principal plano y limpio.',
    ],
    mentalModelBox: {
      title: 'Modelo mental: contrato entrada -> salida',
      points: [
        'Una función recibe **parámetros** como entrada y entrega un resultado con `return`.',
        'Sin `return`, toda función en Python retorna `None`, incluso si imprimió algo con `print()`.',
        'En cuanto se ejecuta `return`, la función termina inmediatamente: ninguna línea posterior corre.',
      ],
    },
    workedExample: {
      title: 'Cálculo de tarifa con retorno temprano',
      caption: 'Observa cómo `return` entrega el valor a `total_cost` y detiene la función cuando `weight_kg <= 0`.',
      code: `def calc_shipping(weight_kg, express):
    if weight_kg <= 0:
        return 0.0
    base = 5.0 + weight_kg * 1.5
    if express:
        return base + 8.0
    return base

total_cost = calc_shipping(4, True)
empty_cost = calc_shipping(0, True)`,
      inputs: {},
    },
    quickRecap: 'Una función bien diseñada devuelve datos con `return` (nunca solo `print()`), y usa retornos tempranos para resolver casos borde sin anidar `else` innecesarios.',
    predictions: [
      {
        id: 's2-l15-p1',
        prompt: '¿Qué valor guarda `total` al ejecutar este código?',
        code: `def double_value(n):
    print(n * 2)

total = double_value(7)`,
        options: ['14', '"14"', 'None', 'TypeError'],
        correctIndex: 2,
        explanation: '`double_value` solo llama `print()`, nunca ejecuta `return`. Por eso devuelve `None` y `total` queda en `None`.',
      },
      {
        id: 's2-l15-p2',
        prompt: '¿Qué devuelve `classify(120)`?',
        code: `def classify(ms):
    if ms < 100:
        return "FAST"
    return "SLOW"
    return "TIMEOUT"`,
        options: ['"FAST"', '"SLOW"', '"TIMEOUT"', 'SyntaxError'],
        correctIndex: 1,
        explanation: '`120 < 100` es `False`, así que ejecuta `return "SLOW"` y sale de inmediato; la última línea nunca se alcanza.',
      },
    ],
    problems: [
      {
        id: 's2-l15-q1',
        conceptId: 's2-l15-funciones',
        role: 'core',
        difficulty: 1,
        domain: 'logistica',
        title: 'Costo total de envío',
        prompt: 'Define la función `calc_shipping(weight_kg, rate_per_kg)` que calcule el costo total del envío sumando una tarifa base fija de `4.5` al producto del peso por la tarifa por kilogramo. Si `weight_kg` es menor o igual a `0`, devuelve `0.0`.',
        outputVar: 'return',
        entryPoint: 'calc_shipping',
        starterCode: `def calc_shipping(weight_kg, rate_per_kg):
    pass`,
        solutionCode: `def calc_shipping(weight_kg, rate_per_kg):
    if weight_kg <= 0:
        return 0.0
    return 4.5 + weight_kg * rate_per_kg`,
        hints: [
          'Comprueba primero si `weight_kg <= 0` para devolver `0.0` con un retorno temprano.',
          'En el caso normal, usa `return` con la suma de la tarifa fija `4.5` y `weight_kg * rate_per_kg`.',
          'Evita `print()`: el evaluador inspecciona el valor retornado por la función.',
        ],
        cases: [
          { id: 'c1', label: 'Paquete estándar', visible: true, inputs: { weight_kg: 3, rate_per_kg: 2.0 }, expected: 10.5, approx: true },
          { id: 'c2', label: 'Peso cero', visible: true, inputs: { weight_kg: 0, rate_per_kg: 2.5 }, expected: 0.0, approx: true },
          { id: 'c3', label: 'Peso decimal', visible: false, inputs: { weight_kg: 1.5, rate_per_kg: 4.0 }, expected: 10.5, approx: true },
          { id: 'c4', label: 'Peso negativo inválido', visible: false, inputs: { weight_kg: -2, rate_per_kg: 3.0 }, expected: 0.0, approx: true },
        ],
        antiSolutions: [
          {
            name: 'print_instead_of_return',
            code: `def calc_shipping(weight_kg, rate_per_kg):
    if weight_kg <= 0:
        print(0.0)
    else:
        print(4.5 + weight_kg * rate_per_kg)`,
            expectedDiagnostic: 'PRINT_INSTEAD_OF_RETURN',
          },
          {
            name: 'wrong_func_name',
            code: `def shipping_cost(weight_kg, rate_per_kg):
    return 4.5 + weight_kg * rate_per_kg`,
            expectedDiagnostic: 'MISSING_FUNCTION_DEF',
          },
        ],
      },
      {
        id: 's2-l15-q2',
        conceptId: 's2-l15-funciones',
        role: 'core',
        difficulty: 1,
        domain: 'sensores',
        title: 'Clasificador de estado térmico',
        prompt: 'Define `classify_temp(celsius)` que devuelva `"MISSING"` si `celsius` es `None`, `"FREEZE"` si es menor o igual a `0`, `"HOT"` si es mayor o igual a `35`, y `"NORMAL"` en cualquier otro caso.',
        outputVar: 'return',
        entryPoint: 'classify_temp',
        starterCode: `def classify_temp(celsius):
    pass`,
        solutionCode: `def classify_temp(celsius):
    if celsius is None:
        return "MISSING"
    if celsius <= 0:
        return "FREEZE"
    if celsius >= 35:
        return "HOT"
    return "NORMAL"`,
        hints: [
          'Valida `celsius is None` primero para no comparar `None <= 0`.',
          'Los retornos tempranos evitan encadenar bloques `else` profundos.',
          'Recuerda que `0` es falsy, así que nunca uses `if not celsius:` para detectar `None`.',
        ],
        cases: [
          { id: 'c1', label: 'Temperatura normal', visible: true, inputs: { celsius: 22.5 }, expected: 'NORMAL' },
          { id: 'c2', label: 'Cero exacto', visible: true, inputs: { celsius: 0 }, expected: 'FREEZE', isZeroTrapCase: true },
          { id: 'c3', label: 'Lectura ausente', visible: false, inputs: { celsius: null }, expected: 'MISSING' },
          { id: 'c4', label: 'Umbral caliente exacto', visible: false, inputs: { celsius: 35 }, expected: 'HOT' },
          { id: 'c5', label: 'Bajo cero', visible: false, inputs: { celsius: -4.2 }, expected: 'FREEZE' },
        ],
      },
      {
        id: 's2-l15-q3',
        conceptId: 's2-l15-funciones',
        role: 'core',
        difficulty: 2,
        domain: 'logs_api',
        title: 'Formateador de línea de log',
        prompt: 'Define `format_log(level, code, message)` que limpie espacios en los extremos de `level` y `message`, convierta `level` a mayúsculas y devuelva un string con el formato `"[LEVEL] CODE: message"` usando un f-string.',
        outputVar: 'return',
        entryPoint: 'format_log',
        astRules: { requireFString: true },
        starterCode: `def format_log(level, code, message):
    pass`,
        solutionCode: `def format_log(level, code, message):
    clean_level = level.strip().upper()
    clean_msg = message.strip()
    return f"[{clean_level}] {code}: {clean_msg}"`,
        hints: [
          'Recuerda que los strings son inmutables: guarda el resultado de `.strip()` y `.upper()`.',
          'Construye la salida con un f-string interpolando el nivel limpio, el código y el mensaje.',
          'Verifica el espacio después de `]` y después de `:`.',
        ],
        cases: [
          { id: 'c1', label: 'Error con espacios', visible: true, inputs: { level: ' err ', code: 502, message: ' Bad Gateway ' }, expected: '[ERR] 502: Bad Gateway' },
          { id: 'c2', label: 'Info estándar', visible: true, inputs: { level: 'info', code: 200, message: 'OK' }, expected: '[INFO] 200: OK' },
          { id: 'c3', label: 'Warn con tabs', visible: false, inputs: { level: '\twarn\n', code: 429, message: ' Rate limit ' }, expected: '[WARN] 429: Rate limit' },
          { id: 'c4', label: 'Mensaje vacío', visible: false, inputs: { level: 'debug', code: 0, message: '   ' }, expected: '[DEBUG] 0: ' },
        ],
      },
      {
        id: 's2-l15-q4',
        conceptId: 's2-l15-funciones',
        role: 'debug',
        difficulty: 2,
        domain: 'nomina',
        title: 'Corregir cálculo de pago con horas extra',
        prompt: 'La función `calc_pay(hours, hourly_rate)` debería calcular el pago total sabiendo que las primeras `40` horas se pagan a tarifa normal y cualquier hora adicional se paga al `1.5x` de la tarifa. Si `hours <= 0`, debe devolver `0.0`. Corrige los errores de la implementación.',
        outputVar: 'return',
        entryPoint: 'calc_pay',
        starterCode: `def calc_pay(hours, hourly_rate):
    if hours <= 0:
        print(0.0)
    if hours > 40:
        overtime = hours - 40
        total = 40 * hourly_rate + overtime * hourly_rate
        print(total)
    total = hours * hourly_rate
    return total`,
        solutionCode: `def calc_pay(hours, hourly_rate):
    if hours <= 0:
        return 0.0
    if hours > 40:
        overtime = hours - 40
        return 40 * hourly_rate + overtime * hourly_rate * 1.5
    return hours * hourly_rate`,
        hints: [
          'Revisa qué ocurre cuando `hours <= 0` o `hours > 40`: las ramas usan `print()` y la ejecución sigue bajando.',
          'Además, las horas extra deben multiplicarse por `1.5`.',
          'Reemplaza cada `print(...)` por `return ...` y aplica el multiplicador de horas extra.',
        ],
        cases: [
          { id: 'c1', label: 'Jornada regular', visible: true, inputs: { hours: 35, hourly_rate: 20.0 }, expected: 700.0, approx: true },
          { id: 'c2', label: 'Con horas extra', visible: true, inputs: { hours: 45, hourly_rate: 20.0 }, expected: 950.0, approx: true },
          { id: 'c3', label: 'Exactamente 40h', visible: false, inputs: { hours: 40, hourly_rate: 15.0 }, expected: 600.0, approx: true },
          { id: 'c4', label: 'Cero horas', visible: false, inputs: { hours: 0, hourly_rate: 25.0 }, expected: 0.0, approx: true },
          { id: 'c5', label: 'Horas negativas', visible: false, inputs: { hours: -3, hourly_rate: 25.0 }, expected: 0.0, approx: true },
        ],
      },
      {
        id: 's2-l15-q5',
        conceptId: 's2-l15-funciones',
        role: 'core',
        difficulty: 2,
        domain: 'logistica',
        title: 'Composición de funciones auxiliares',
        prompt: 'Define una función auxiliar `apply_discount(amount, pct)` que devuelva el monto tras aplicar un descuento porcentual `pct` (por ejemplo, `10` representa 10%), y luego define `final_invoice(subtotal, discount_pct, tax_pct)` que use `apply_discount` primero y después agregue el impuesto `tax_pct` sobre el monto descontado, redondeado a 2 decimales.',
        outputVar: 'return',
        entryPoint: 'final_invoice',
        starterCode: `def apply_discount(amount, pct):
    pass


def final_invoice(subtotal, discount_pct, tax_pct):
    pass`,
        solutionCode: `def apply_discount(amount, pct):
    return amount * (1 - pct / 100)


def final_invoice(subtotal, discount_pct, tax_pct):
    discounted = apply_discount(subtotal, discount_pct)
    total = discounted * (1 + tax_pct / 100)
    return round(total, 2)`,
        hints: [
          'En `apply_discount(amount, pct)`, devuelve `amount * (1 - pct / 100)`.',
          'En `final_invoice`, llama a `apply_discount(subtotal, discount_pct)` y guarda su resultado.',
          'Multiplica ese resultado por `(1 + tax_pct / 100)` y redondea a 2 decimales con `round(..., 2)`.',
        ],
        cases: [
          { id: 'c1', label: 'Descuento e impuesto', visible: true, inputs: { subtotal: 200.0, discount_pct: 10, tax_pct: 16 }, expected: 208.8, approx: true },
          { id: 'c2', label: 'Sin descuento', visible: true, inputs: { subtotal: 100.0, discount_pct: 0, tax_pct: 10 }, expected: 110.0, approx: true },
          { id: 'c3', label: 'Subtotal cero', visible: false, inputs: { subtotal: 0.0, discount_pct: 20, tax_pct: 16 }, expected: 0.0, approx: true },
          { id: 'c4', label: 'Redondeo exacto', visible: false, inputs: { subtotal: 99.99, discount_pct: 15, tax_pct: 8.25 }, expected: 92.0, approx: true },
        ],
      },
      {
        id: 's2-l15-q6',
        conceptId: 's2-l15-funciones',
        role: 'review',
        difficulty: 3,
        domain: 'logs_api',
        title: 'Validador de código de ticket',
        prompt: 'Define `is_valid_ticket(raw_code)` que devuelva `True` si, tras limpiar espacios en los extremos, el código tiene exactamente 9 caracteres, comienza con `"TKT-"`, y los últimos 5 caracteres son todos dígitos. En cualquier otro caso (incluyendo `None`) devuelve `False`.',
        outputVar: 'return',
        entryPoint: 'is_valid_ticket',
        starterCode: `def is_valid_ticket(raw_code):
    pass`,
        solutionCode: `def is_valid_ticket(raw_code):
    if raw_code is None:
        return False
    code = raw_code.strip()
    if len(code) != 9:
        return False
    return code.startswith("TKT-") and code[4:].isdigit()`,
        hints: [
          'Usa un retorno temprano si `raw_code is None`.',
          'Limpia con `.strip()` y valida longitud exacta `9`.',
          'Comprueba el prefijo `"TKT-"` y que el slice a partir del índice 4 cumpla `.isdigit()`.',
        ],
        cases: [
          { id: 'c1', label: 'Ticket válido con espacios', visible: true, inputs: { raw_code: '  TKT-04821  ' }, expected: true },
          { id: 'c2', label: 'Letras en sufijo', visible: true, inputs: { raw_code: 'TKT-04A21' }, expected: false },
          { id: 'c3', label: 'Entrada None', visible: false, inputs: { raw_code: null }, expected: false },
          { id: 'c4', label: 'Prefijo en minúsculas', visible: false, inputs: { raw_code: 'tkt-12345' }, expected: false },
          { id: 'c5', label: 'Longitud incorrecta', visible: false, inputs: { raw_code: 'TKT-123456' }, expected: false },
        ],
      },
    ],
  },

  // =========================================================================
  // L16: Argumentos Posicionales, Keyword y Valores por Defecto
  // =========================================================================
  {
    conceptId: 's2-l16-argumentos',
    introMarkdown: [
      'En Python puedes hacer que tus funciones sean mucho más claras definiendo **valores por defecto** (`def retry_delay(attempt, base=1.0, factor=2.0):`). Quien llama a la función puede omitir los parámetros opcionales o pasar solo el que quiera cambiar usando **argumentos nombrados (keyword arguments)**.',
      'Hay una regla de oro en las firmas: todos los parámetros sin valor por defecto (obligatorios) deben ir **antes** de los parámetros con valor por defecto.',
      'También es muy común usar `None` como centinela por defecto (por ejemplo `cap=None`) para indicar "sin límite" o "calcular valor dinámicamente", y distinguirlo limpiamente de un valor válido como `0` mediante `is None`.',
    ],
    mentalModelBox: {
      title: 'Modelo mental: orden y vinculación de argumentos',
      points: [
        'Al definir: parámetros obligatorios primero, parámetros con default después.',
        'Al llamar: los argumentos posicionales llenan de izquierda a derecha; los keyword (`tax=0.16`) se vinculan por nombre.',
        'Usa `None` como default cuando necesites distinguir "no se pasó argumento" de `0` o `""`.',
      ],
    },
    workedExample: {
      title: 'Llamadas con defaults y keyword arguments',
      caption: 'Compara cómo la misma función se invoca omitiendo defaults o cambiando solo un parámetro por nombre.',
      code: `def build_alert(sensor_id, level="WARN", include_tag=True):
    tag = f"[{level.upper()}] " if include_tag else ""
    return f"{tag}{sensor_id}"

msg_default = build_alert("S-01")
msg_crit = build_alert("S-02", level="CRIT")
msg_plain = build_alert("S-03", include_tag=False)`,
      inputs: {},
    },
    quickRecap: 'Los valores por defecto simplifican las llamadas comunes y los keyword arguments hacen explícito qué opción estás sobrescribiendo, sin depender de recordar el orden de cada bandera.',
    predictions: [
      {
        id: 's2-l16-p1',
        prompt: '¿Qué devuelve `price(100, discount=20)`?',
        code: `def price(base, tax=10, discount=0):
    return base - discount + tax

res = price(100, discount=20)`,
        options: ['80', '90', '110', 'TypeError'],
        correctIndex: 1,
        explanation: '`base` recibe `100`, `tax` conserva su valor por defecto `10`, y `discount` recibe `20`: `100 - 20 + 10 = 90`.',
      },
      {
        id: 's2-l16-p2',
        prompt: '¿Qué sucede al intentar definir esta función en Python?',
        code: `def send_job(retries=3, target):
    return f"{target}:{retries}"`,
        options: [
          'Funciona y target queda en None',
          'SyntaxError: parámetro sin default después de parámetro con default',
          'TypeError solo al llamarla',
          'Devuelve "3:target"',
        ],
        correctIndex: 1,
        explanation: 'Python prohíbe definir parámetros obligatorios después de parámetros con valor por defecto; lanza `SyntaxError` al compilar.',
      },
    ],
    problems: [
      {
        id: 's2-l16-q1',
        conceptId: 's2-l16-argumentos',
        role: 'core',
        difficulty: 1,
        domain: 'logistica',
        title: 'Etiqueta de paquete con moneda opcional',
        prompt: 'Define `format_price(amount, currency="USD", decimals=2)` que devuelva un string con el formato `"CURRENCY AMOUNT"` (por ejemplo `"USD 45.50"`), respetando la cantidad de decimales indicada.',
        outputVar: 'return',
        entryPoint: 'format_price',
        starterCode: `def format_price(amount, currency="USD", decimals=2):
    pass`,
        solutionCode: `def format_price(amount, currency="USD", decimals=2):
    return f"{currency} {amount:.{decimals}f}"`,
        hints: [
          'En un f-string puedes anidar el número de decimales así: `f"{amount:.{decimals}f}"`.',
          'Asegúrate de mantener los valores por defecto exactos: `currency="USD"` y `decimals=2`.',
          'Coloca un único espacio entre `currency` y el número formateado.',
        ],
        cases: [
          { id: 'c1', label: 'Todos los defaults', visible: true, inputs: { amount: 45.5, currency: 'USD', decimals: 2 }, callArgs: [45.5], expected: 'USD 45.50' },
          { id: 'c2', label: 'Moneda y decimales por nombre', visible: true, inputs: { amount: 1200, currency: 'JPY', decimals: 0 }, callArgs: [1200], callKwargs: { currency: 'JPY', decimals: 0 }, expected: 'JPY 1200' },
          { id: 'c3', label: 'Solo moneda cambiada', visible: false, inputs: { amount: 19.9, currency: 'EUR', decimals: 2 }, callArgs: [19.9, 'EUR'], expected: 'EUR 19.90' },
          { id: 'c4', label: 'Solo decimales por keyword', visible: false, inputs: { amount: 3.14159, currency: 'USD', decimals: 3 }, callArgs: [3.14159], callKwargs: { decimals: 3 }, expected: 'USD 3.142' },
        ],
      },
      {
        id: 's2-l16-q2',
        conceptId: 's2-l16-argumentos',
        role: 'core',
        difficulty: 1,
        domain: 'sensores',
        title: 'Acotar lectura con límites opcionales',
        prompt: 'Define `clamp_reading(value, low=0.0, high=100.0)` que devuelva `low` si `value < low`, `high` si `value > high`, y `value` si está dentro del rango. Permite que `low` o `high` sean `None` para indicar que ese extremo no tiene tope.',
        outputVar: 'return',
        entryPoint: 'clamp_reading',
        starterCode: `def clamp_reading(value, low=0.0, high=100.0):
    pass`,
        solutionCode: `def clamp_reading(value, low=0.0, high=100.0):
    if low is not None and value < low:
        return low
    if high is not None and value > high:
        return high
    return value`,
        hints: [
          'Comprueba `low is not None` antes de comparar `value < low` (para no descartar `low=0.0` ni fallar con `None`).',
          'Haz lo mismo para `high is not None and value > high`.',
          'Si ninguno de los topes se excede, devuelve `value`.',
        ],
        cases: [
          { id: 'c1', label: 'Defaults 0..100 arriba', visible: true, inputs: { value: 125.0, low: 0.0, high: 100.0 }, callArgs: [125.0], expected: 100.0, approx: true },
          { id: 'c2', label: 'Sin tope superior', visible: true, inputs: { value: 250.0, low: 0.0, high: null }, callArgs: [250.0], callKwargs: { high: null }, expected: 250.0, approx: true },
          { id: 'c3', label: 'Sin tope inferior (negativo)', visible: false, inputs: { value: -40.0, low: null, high: 50.0 }, callArgs: [-40.0], callKwargs: { low: null, high: 50.0 }, expected: -40.0, approx: true },
          { id: 'c4', label: 'Debajo de cero con default', visible: false, inputs: { value: -5.0, low: 0.0, high: 100.0 }, callArgs: [-5.0], expected: 0.0, approx: true, isZeroTrapCase: true },
        ],
      },
      {
        id: 's2-l16-q3',
        conceptId: 's2-l16-argumentos',
        role: 'core',
        difficulty: 2,
        domain: 'logs_api',
        title: 'Constructor de URL de API',
        prompt: 'Define `build_endpoint(resource, version="v1", secure=True, port=None)` que limpie posibles `/` al inicio y final de `resource` y construya la URL: protocolo (`"https"` si `secure` es `True`, si no `"http"`), host fijo `"api.pymaxx.io"`, puerto opcional `":{port}"` solo si `port is not None`, seguido de `"/{version}/{clean_resource}"`.',
        outputVar: 'return',
        entryPoint: 'build_endpoint',
        starterCode: `def build_endpoint(resource, version="v1", secure=True, port=None):
    pass`,
        solutionCode: `def build_endpoint(resource, version="v1", secure=True, port=None):
    scheme = "https" if secure else "http"
    host = f"api.pymaxx.io:{port}" if port is not None else "api.pymaxx.io"
    clean_res = resource.strip("/")
    return f"{scheme}://{host}/{version}/{clean_res}"`,
        hints: [
          'Usa `.strip("/")` sobre `resource` para eliminar barras sobrantes en ambos extremos.',
          'Agrega `:{port}` al host solo cuando `port is not None`.',
          'Arma la cadena final con `f"{scheme}://{host}/{version}/{clean_res}"`.',
        ],
        cases: [
          { id: 'c1', label: 'Defaults completos', visible: true, inputs: { resource: '/orders/', version: 'v1', secure: true, port: null }, callArgs: ['/orders/'], expected: 'https://api.pymaxx.io/v1/orders' },
          { id: 'c2', label: 'HTTP con puerto y v2', visible: true, inputs: { resource: 'metrics', version: 'v2', secure: false, port: 8080 }, callArgs: ['metrics'], callKwargs: { version: 'v2', secure: false, port: 8080 }, expected: 'http://api.pymaxx.io:8080/v2/metrics' },
          { id: 'c3', label: 'Solo versión cambiada', visible: false, inputs: { resource: '/users', version: 'v3', secure: true, port: null }, callArgs: ['/users', 'v3'], expected: 'https://api.pymaxx.io/v3/users' },
          { id: 'c4', label: 'Solo puerto cambiado', visible: false, inputs: { resource: 'health', version: 'v1', secure: true, port: 443 }, callArgs: ['health'], callKwargs: { port: 443 }, expected: 'https://api.pymaxx.io:443/v1/health' },
        ],
      },
      {
        id: 's2-l16-q4',
        conceptId: 's2-l16-argumentos',
        role: 'debug',
        difficulty: 2,
        domain: 'nomina',
        title: 'Corregir cálculo de bono con tasa por defecto',
        prompt: 'La función `calc_bonus(salary, rate=0.1, cap=None)` debe devolver `salary * rate`, pero si `cap` está definido y el bono supera `cap`, debe devolver `cap`. Además, si `rate` es `0`, el bono debe ser `0.0`. Corrige los defectos del código.',
        outputVar: 'return',
        entryPoint: 'calc_bonus',
        starterCode: `def calc_bonus(salary, rate=0.1, cap=None):
    effective_rate = rate or 0.1
    bonus = salary * effective_rate
    if cap and bonus > cap:
        return cap
    return bonus`,
        solutionCode: `def calc_bonus(salary, rate=0.1, cap=None):
    bonus = salary * rate
    if cap is not None and bonus > cap:
        return cap
    return bonus`,
        hints: [
          'Fíjate qué ocurre cuando el llamador pasa `rate=0` o `cap=0`: `or` y `if cap:` tratan el `0` como falsy.',
          'No necesitas `rate or 0.1` porque el parámetro ya tiene `rate=0.1` como valor por defecto.',
          'Para `cap`, comprueba `cap is not None` para que un tope explícito de `0` también funcione.',
        ],
        cases: [
          { id: 'c1', label: 'Default 10% sin tope', visible: true, inputs: { salary: 3000.0, rate: 0.1, cap: null }, callArgs: [3000.0], expected: 300.0, approx: true },
          { id: 'c2', label: 'Tasa cero explícita', visible: true, inputs: { salary: 3000.0, rate: 0, cap: null }, callArgs: [3000.0, 0], expected: 0.0, approx: true, isZeroTrapCase: true },
          { id: 'c3', label: 'Con tope aplicado', visible: false, inputs: { salary: 5000.0, rate: 0.2, cap: 750.0 }, callArgs: [5000.0], callKwargs: { rate: 0.2, cap: 750.0 }, expected: 750.0, approx: true },
          { id: 'c4', label: 'Tope cero explícito', visible: false, inputs: { salary: 4000.0, rate: 0.15, cap: 0.0 }, callArgs: [4000.0], callKwargs: { rate: 0.15, cap: 0.0 }, expected: 0.0, approx: true, isZeroTrapCase: true },
        ],
      },
      {
        id: 's2-l16-q5',
        conceptId: 's2-l16-argumentos',
        role: 'core',
        difficulty: 2,
        domain: 'logs_api',
        title: 'Espera exponencial para reintentos',
        prompt: 'Define `backoff_seconds(attempt, base=1.0, factor=2.0, max_wait=30.0)` que calcule el tiempo de espera como `base * (factor ** (attempt - 1))` para intentos mayores o iguales a `1` (si `attempt < 1`, devuelve `0.0`). Si `max_wait` no es `None`, limita el resultado para que nunca supere `max_wait`.',
        outputVar: 'return',
        entryPoint: 'backoff_seconds',
        starterCode: `def backoff_seconds(attempt, base=1.0, factor=2.0, max_wait=30.0):
    pass`,
        solutionCode: `def backoff_seconds(attempt, base=1.0, factor=2.0, max_wait=30.0):
    if attempt < 1:
        return 0.0
    wait = base * (factor ** (attempt - 1))
    if max_wait is not None and wait > max_wait:
        return max_wait
    return wait`,
        hints: [
          'Valida primero `attempt < 1` devolviendo `0.0`.',
          'En el intento `1`, `attempt - 1` es `0`, por lo que el factor elevado a `0` da `1` y se espera `base`.',
          'Aplica el tope `max_wait` solo si `max_wait is not None`.',
        ],
        cases: [
          { id: 'c1', label: 'Intento 1 defaults', visible: true, inputs: { attempt: 1, base: 1.0, factor: 2.0, max_wait: 30.0 }, callArgs: [1], expected: 1.0, approx: true },
          { id: 'c2', label: 'Intento 6 con tope default', visible: true, inputs: { attempt: 6, base: 1.0, factor: 2.0, max_wait: 30.0 }, callArgs: [6], expected: 30.0, approx: true },
          { id: 'c3', label: 'Sin tope máximo', visible: false, inputs: { attempt: 6, base: 1.0, factor: 2.0, max_wait: null }, callArgs: [6], callKwargs: { max_wait: null }, expected: 32.0, approx: true },
          { id: 'c4', label: 'Intento 0 inválido', visible: false, inputs: { attempt: 0, base: 2.0, factor: 3.0, max_wait: 60.0 }, callArgs: [0], expected: 0.0, approx: true },
        ],
      },
      {
        id: 's2-l16-q6',
        conceptId: 's2-l16-argumentos',
        role: 'review',
        difficulty: 3,
        domain: 'logistica',
        title: 'Recorte elegante de descripción',
        prompt: 'Define `truncate_label(text, max_len=20, suffix="...")` que primero limpie espacios en los extremos de `text`. Si la longitud ya es menor o igual a `max_len`, devuelve el texto limpio tal cual. Si la excede, recórtalo para que el resultado final (incluyendo `suffix`) tenga exactamente longitud `max_len`. Si `max_len <= len(suffix)`, devuelve solo los primeros `max_len` caracteres del texto limpio.',
        outputVar: 'return',
        entryPoint: 'truncate_label',
        starterCode: `def truncate_label(text, max_len=20, suffix="..."):
    pass`,
        solutionCode: `def truncate_label(text, max_len=20, suffix="..."):
    clean = text.strip()
    if len(clean) <= max_len:
        return clean
    if max_len <= len(suffix):
        return clean[:max_len]
    cut = max_len - len(suffix)
    return clean[:cut] + suffix`,
        hints: [
          'Limpia con `.strip()` y comprueba si `len(clean) <= max_len` antes de recortar.',
          'Calcula cuántos caracteres de `clean` caben restando `len(suffix)` a `max_len`.',
          'Atiende el caso borde en que `max_len <= len(suffix)` para evitar índices negativos en el slice.',
        ],
        cases: [
          { id: 'c1', label: 'Texto largo con defaults', visible: true, inputs: { text: '  Industrial Hydraulic Valve 400X  ', max_len: 20, suffix: '...' }, callArgs: ['  Industrial Hydraulic Valve 400X  '], expected: 'Industrial Hydrau...' },
          { id: 'c2', label: 'Cabe sin recortar', visible: true, inputs: { text: '  Box A  ', max_len: 20, suffix: '...' }, callArgs: ['  Box A  '], expected: 'Box A' },
          { id: 'c3', label: 'Sufijo personalizado', visible: false, inputs: { text: 'Priority Shipment', max_len: 10, suffix: '~' }, callArgs: ['Priority Shipment'], callKwargs: { max_len: 10, suffix: '~' }, expected: 'Priority ~' },
          { id: 'c4', label: 'max_len menor que sufijo', visible: false, inputs: { text: 'Parcel', max_len: 2, suffix: '...' }, callArgs: ['Parcel'], callKwargs: { max_len: 2 }, expected: 'Pa' },
        ],
      },
    ],
  },

  // =========================================================================
  // L17: Alcance de Variables (Scope LEGB)
  // =========================================================================
  {
    conceptId: 's2-l17-scope-legb',
    introMarkdown: [
      'Cada vez que llamas a una función, Python crea un **espacio de nombres local** independiente. Cuando lee una variable, busca su nombre siguiendo la regla **LEGB**: **L**ocal (dentro de la función), **E**nclosing (función externa si está anidada), **G**lobal (módulo) y **B**uilt-in (`len`, `max`, `int`...).',
      'Aquí ocurre uno de los errores más desconcertantes para principiantes: si dentro de una función escribes `count = count + 1` (o `count += 1`), Python decide **en tiempo de compilación** que `count` es una variable **local** a toda la función. Al intentar leerla antes de asignarla, lanza `UnboundLocalError` aunque exista un `count` global.',
      'La buena práctica en ingeniería de software es escribir **funciones puras**: recibir el estado como parámetro y devolver el nuevo estado con `return`, evitando mutar variables globales con `global`.',
    ],
    mentalModelBox: {
      title: 'Modelo mental: regla LEGB y funciones puras',
      points: [
        '**L -> E -> G -> B**: Python busca primero dentro de la función y solo sube hacia afuera si no asignas ese nombre localmente.',
        'Cualquier asignación (`x = ...`, `x += 1`) dentro de `def` marca `x` como local en todo el cuerpo de la función.',
        'Pasa configuraciones o acumuladores como parámetros y retorna el nuevo valor en vez de depender de `global`.',
      ],
    },
    workedExample: {
      title: 'Constante de módulo leída vs variable local',
      caption: 'Una función puede leer constantes de módulo sin problema, pero las variables locales nunca contaminan el exterior.',
      code: `BASE_TAX = 0.16

def add_tax(amount):
    rate = BASE_TAX
    return round(amount * (1 + rate), 2)

rate = 0.50
billed = add_tax(100)
outer_rate = rate`,
      inputs: {},
    },
    quickRecap: 'Python determina el alcance local al compilar la función: si asignas un nombre dentro de `def`, es local. Pasa los datos por parámetro y devuélvelos con `return` para evitar `UnboundLocalError` y efectos ocultos.',
    predictions: [
      {
        id: 's2-l17-p1',
        prompt: '¿Qué ocurre al ejecutar este fragmento?',
        code: `retries = 2

def bump():
    retries = retries + 1
    return retries

out = bump()`,
        options: ['out = 3', 'out = 1', 'UnboundLocalError', 'NameError'],
        correctIndex: 2,
        explanation: 'Como hay una asignación `retries = ...` dentro de `bump`, Python marca `retries` como variable local y falla al leerla en el lado derecho antes de asignarla.',
      },
      {
        id: 's2-l17-p2',
        prompt: '¿Qué valor tiene `level` al final del script?',
        code: `level = "INFO"

def preview():
    level = "DEBUG"
    return level

inner = preview()`,
        options: ['"DEBUG"', '"INFO"', 'None', 'UnboundLocalError'],
        correctIndex: 1,
        explanation: '`level = "DEBUG"` crea una variable local que solo vive dentro de `preview()`. La variable global `level` permanece en `"INFO"`.',
      },
    ],
    problems: [
      {
        id: 's2-l17-q1',
        conceptId: 's2-l17-scope-legb',
        role: 'debug',
        difficulty: 1,
        domain: 'logs_api',
        title: 'Corregir UnboundLocalError en contador de cuota',
        prompt: 'La función `remaining_quota(used, limit)` debe devolver cuánta cuota queda sin bajar de `0`. Si `used` es negativo, trátalo como `0`. El código actual intenta actualizar `limit` de forma defectuosa y provoca un error de alcance. Corrígelo sin usar `global`.',
        outputVar: 'return',
        entryPoint: 'remaining_quota',
        starterCode: `DEFAULT_LIMIT = 100

def remaining_quota(used, limit):
    if limit is None:
        DEFAULT_LIMIT = DEFAULT_LIMIT
        limit = DEFAULT_LIMIT
    if used < 0:
        used = 0
    left = limit - used
    return left if left > 0 else 0`,
        solutionCode: `DEFAULT_LIMIT = 100

def remaining_quota(used, limit):
    effective_limit = DEFAULT_LIMIT if limit is None else limit
    clean_used = 0 if used < 0 else used
    left = effective_limit - clean_used
    return left if left > 0 else 0`,
        hints: [
          'La línea `DEFAULT_LIMIT = DEFAULT_LIMIT` convierte `DEFAULT_LIMIT` en local y dispara `UnboundLocalError`.',
          'Puedes leer `DEFAULT_LIMIT` directamente sin reasignarla nunca dentro de la función.',
          'Asigna `effective_limit = DEFAULT_LIMIT if limit is None else limit` y calcula `effective_limit - clean_used`.',
        ],
        cases: [
          { id: 'c1', label: 'Límite explícito', visible: true, inputs: { used: 40, limit: 100 }, expected: 60 },
          { id: 'c2', label: 'Límite por defecto del módulo', visible: true, inputs: { used: 30, limit: null }, expected: 70 },
          { id: 'c3', label: 'Cuota agotada', visible: false, inputs: { used: 140, limit: 100 }, expected: 0 },
          { id: 'c4', label: 'Uso negativo saneado', visible: false, inputs: { used: -10, limit: null }, expected: 100 },
        ],
        antiSolutions: [
          {
            name: 'unbound_local',
            code: `DEFAULT_LIMIT = 100

def remaining_quota(used, limit):
    if limit is None:
        DEFAULT_LIMIT = DEFAULT_LIMIT
        limit = DEFAULT_LIMIT
    return max(0, limit - used)`,
            expectedDiagnostic: 'UNBOUND_LOCAL_ERROR',
          },
        ],
      },
      {
        id: 's2-l17-q2',
        conceptId: 's2-l17-scope-legb',
        role: 'core',
        difficulty: 1,
        domain: 'sensores',
        title: 'Calibración pura sin estado global',
        prompt: 'El módulo define `BASE_OFFSET = 1.5`. Define una función pura `calibrate(raw_temp, extra_offset)` que sume `BASE_OFFSET` y `extra_offset` a `raw_temp`, devolviendo el resultado redondeado a 2 decimales, sin modificar `BASE_OFFSET`.',
        outputVar: 'return',
        entryPoint: 'calibrate',
        starterCode: `BASE_OFFSET = 1.5

def calibrate(raw_temp, extra_offset):
    pass`,
        solutionCode: `BASE_OFFSET = 1.5

def calibrate(raw_temp, extra_offset):
    total_offset = BASE_OFFSET + extra_offset
    return round(raw_temp + total_offset, 2)`,
        hints: [
          'Puedes leer `BASE_OFFSET` desde el alcance global (G de LEGB) sin necesidad de declararlo `global`.',
          'Guarda la suma en una variable local nueva como `total_offset`.',
          'Devuelve `round(raw_temp + total_offset, 2)`.',
        ],
        cases: [
          { id: 'c1', label: 'Offset positivo', visible: true, inputs: { raw_temp: 20.0, extra_offset: 0.5 }, expected: 22.0, approx: true },
          { id: 'c2', label: 'Offset negativo', visible: true, inputs: { raw_temp: 10.25, extra_offset: -1.5 }, expected: 10.25, approx: true },
          { id: 'c3', label: 'Temp negativa', visible: false, inputs: { raw_temp: -5.125, extra_offset: 0.0 }, expected: -3.62, approx: true },
          { id: 'c4', label: 'Cero exacto', visible: false, inputs: { raw_temp: 0.0, extra_offset: 0.0 }, expected: 1.5, approx: true },
        ],
      },
      {
        id: 's2-l17-q3',
        conceptId: 's2-l17-scope-legb',
        role: 'debug',
        difficulty: 2,
        domain: 'nomina',
        title: 'Evitar variable oculta en cálculo de retención',
        prompt: 'La función `calc_withholding(gross, is_contractor)` debe aplicar una tasa del `10%` si `is_contractor` es `True` o del `22%` si es `False`, y restar una deducción fija de `50.0` (nunca devolviendo menos de `0.0`). Corrige el error de alcance.',
        outputVar: 'return',
        entryPoint: 'calc_withholding',
        starterCode: `BASE_RATE = 0.22

def calc_withholding(gross, is_contractor):
    if is_contractor:
        BASE_RATE = 0.10
    tax = gross * BASE_RATE - 50.0
    return round(tax, 2) if tax > 0 else 0.0`,
        solutionCode: `BASE_RATE = 0.22

def calc_withholding(gross, is_contractor):
    rate = 0.10 if is_contractor else BASE_RATE
    tax = gross * rate - 50.0
    return round(tax, 2) if tax > 0 else 0.0`,
        hints: [
          'Cuando `is_contractor` es `False`, la rama `if` no corre, pero `BASE_RATE` fue marcada como local por la asignación dentro del `if` -> `UnboundLocalError`.',
          'Usa una variable local distinta (`rate`) para elegir entre `0.10` y `BASE_RATE`.',
          'Recuerda limitar el resultado mínimo a `0.0` y redondear a 2 decimales.',
        ],
        cases: [
          { id: 'c1', label: 'Empleado regular', visible: true, inputs: { gross: 1000.0, is_contractor: false }, expected: 170.0, approx: true },
          { id: 'c2', label: 'Contratista', visible: true, inputs: { gross: 1000.0, is_contractor: true }, expected: 50.0, approx: true },
          { id: 'c3', label: 'Deducción supera impuesto', visible: false, inputs: { gross: 300.0, is_contractor: true }, expected: 0.0, approx: true },
          { id: 'c4', label: 'Bruto cero', visible: false, inputs: { gross: 0.0, is_contractor: false }, expected: 0.0, approx: true },
        ],
      },
      {
        id: 's2-l17-q4',
        conceptId: 's2-l17-scope-legb',
        role: 'core',
        difficulty: 2,
        domain: 'logistica',
        title: 'Función auxiliar anidada (alcance Enclosing)',
        prompt: 'Define `format_parcel_line(code, weight_kg, unit_rate)` que use una función interna auxiliar para calcular el costo (`weight_kg * unit_rate` con mínimo `3.0`) aprovechando las variables del alcance envolvente (Enclosing), y devuelva `"{clean_code}: ${cost:.2f}"` donde `clean_code` no tenga espacios y esté en mayúsculas.',
        outputVar: 'return',
        entryPoint: 'format_parcel_line',
        starterCode: `def format_parcel_line(code, weight_kg, unit_rate):
    pass`,
        solutionCode: `def format_parcel_line(code, weight_kg, unit_rate):
    min_charge = 3.0

    def compute_cost():
        raw = weight_kg * unit_rate
        return raw if raw >= min_charge else min_charge

    clean_code = code.strip().upper()
    cost = compute_cost()
    return f"{clean_code}: \${cost:.2f}"`,
        hints: [
          'Una función interna definida dentro de `format_parcel_line` puede leer `weight_kg`, `unit_rate` y `min_charge` desde el alcance Enclosing (E de LEGB).',
          'Asegúrate de que el costo nunca baje de `3.0`.',
          'Formatea el precio con `:.2f` después del signo `$`.',
        ],
        cases: [
          { id: 'c1', label: 'Sobre el mínimo', visible: true, inputs: { code: '  pkg-9 ', weight_kg: 4.0, unit_rate: 2.5 }, expected: 'PKG-9: $10.00' },
          { id: 'c2', label: 'Aplica tarifa mínima', visible: true, inputs: { code: 'mini-1', weight_kg: 0.5, unit_rate: 2.0 }, expected: 'MINI-1: $3.00' },
          { id: 'c3', label: 'Exacto en el mínimo', visible: false, inputs: { code: 'p-3', weight_kg: 1.5, unit_rate: 2.0 }, expected: 'P-3: $3.00' },
          { id: 'c4', label: 'Peso cero', visible: false, inputs: { code: ' zero ', weight_kg: 0.0, unit_rate: 5.0 }, expected: 'ZERO: $3.00' },
        ],
      },
      {
        id: 's2-l17-q5',
        conceptId: 's2-l17-scope-legb',
        role: 'debug',
        difficulty: 2,
        domain: 'sensores',
        title: 'Reparar sombreado de builtin (B de LEGB)',
        prompt: 'Define `span_width(a, b, c)` que devuelva la diferencia entre el valor mayor y el valor menor de los tres números. Corrige el código para que no oculte nombres integrados de Python.',
        outputVar: 'return',
        entryPoint: 'span_width',
        starterCode: `def span_width(a, b, c):
    max = a if a >= b else b
    if c > max:
        max = c
    min = a if a <= b else b
    if c < min:
        min = c
    return max - min`,
        solutionCode: `def span_width(a, b, c):
    highest = max(a, b, c)
    lowest = min(a, b, c)
    return highest - lowest`,
        hints: [
          'En la regla LEGB, si nombras una variable local `max` o `min`, ocultas las funciones integradas `max()` y `min()`.',
          'Renombra las variables locales a nombres descriptivos como `highest` y `lowest`.',
          'Puedes usar directamente `max(a, b, c) - min(a, b, c)`.',
        ],
        cases: [
          { id: 'c1', label: 'Valores positivos', visible: true, inputs: { a: 12, b: 4, c: 9 }, expected: 8 },
          { id: 'c2', label: 'Incluye negativos', visible: true, inputs: { a: -5, b: 3, c: -1 }, expected: 8 },
          { id: 'c3', label: 'Todos iguales', visible: false, inputs: { a: 7, b: 7, c: 7 }, expected: 0 },
          { id: 'c4', label: 'Decimales', visible: false, inputs: { a: 1.5, b: 4.25, c: 2.0 }, expected: 2.75, approx: true },
        ],
        antiSolutions: [
          {
            name: 'shadow_max_builtin',
            code: `def span_width(a, b, c):
    max = a if a >= b else b
    return max`,
            expectedDiagnostic: 'BUILTIN_SHADOWED',
          },
        ],
      },
      {
        id: 's2-l17-q6',
        conceptId: 's2-l17-scope-legb',
        role: 'review',
        difficulty: 3,
        domain: 'logs_api',
        title: 'Evaluador de SLA con umbral del módulo',
        prompt: 'El módulo define `SLA_MS = 250`. Define `sla_status(latency_ms, override_ms=None)` que use `override_ms` si no es `None` o `SLA_MS` en caso contrario. Devuelve `"INVALID"` si `latency_ms is None` o `latency_ms < 0`, `"OK"` si `latency_ms <= limit`, y `"BREACH"` si lo supera.',
        outputVar: 'return',
        entryPoint: 'sla_status',
        starterCode: `SLA_MS = 250

def sla_status(latency_ms, override_ms=None):
    pass`,
        solutionCode: `SLA_MS = 250

def sla_status(latency_ms, override_ms=None):
    if latency_ms is None or latency_ms < 0:
        return "INVALID"
    limit = SLA_MS if override_ms is None else override_ms
    if latency_ms <= limit:
        return "OK"
    return "BREACH"`,
        hints: [
          'Valida `latency_ms is None or latency_ms < 0` primero.',
          'Lee `SLA_MS` sin reasignarla, asignando `limit` según `override_ms is None`.',
          'Compara con `<=` porque el límite exacto cumple el SLA.',
        ],
        cases: [
          { id: 'c1', label: 'Dentro de SLA default', visible: true, inputs: { latency_ms: 250, override_ms: null }, callArgs: [250], expected: 'OK' },
          { id: 'c2', label: 'Override más estricto', visible: true, inputs: { latency_ms: 180, override_ms: 100 }, callArgs: [180, 100], expected: 'BREACH' },
          { id: 'c3', label: 'Latencia cero válida', visible: false, inputs: { latency_ms: 0, override_ms: 0 }, callArgs: [0, 0], expected: 'OK', isZeroTrapCase: true },
          { id: 'c4', label: 'Latencia None', visible: false, inputs: { latency_ms: null, override_ms: null }, callArgs: [null], expected: 'INVALID' },
          { id: 'c5', label: 'Latencia negativa', visible: false, inputs: { latency_ms: -5, override_ms: 100 }, callArgs: [-5, 100], expected: 'INVALID' },
        ],
      },
    ],
  },

  // =========================================================================
  // L18: Listas: Creación, Acceso y Mutación en Sitio
  // =========================================================================
  {
    conceptId: 's2-l18-listas',
    introMarkdown: [
      'A diferencia de los strings (inmutables), las **listas** (`list`) son secuencias ordenadas y **mutables**: puedes reemplazar elementos por índice (`items[0] = "X"`), agregar al final con `.append(x)`, concatenar otra secuencia con `.extend(other)`, insertar con `.insert(i, x)` o quitar y recuperar un elemento con `.pop()`.',
      'Aquí vive el error #1 de quienes vienen de strings: los métodos que modifican una lista en sitio (`.append()`, `.extend()`, `.insert()`, `.remove()`, `.sort()`, `.reverse()`) **devuelven `None`**, no la lista. Escribir `items = items.append(x)` borra tu lista y la reemplaza por `None`.',
      'Cuando necesites una versión ordenada o extendida **sin modificar la lista original**, usa `sorted(items)` o crea una lista nueva (`items + [x]`), en vez de `.sort()` o `.append()` sobre la entrada.',
    ],
    mentalModelBox: {
      title: 'Modelo mental: métodos en sitio vs nuevas listas',
      points: [
        '`.append(x)`, `.extend(seq)`, `.sort()` y `.reverse()` mutan en sitio y retornan **`None`**.',
        '`sorted(seq)` y el slicing `seq[a:b]` crean y devuelven una **lista nueva** sin tocar la original.',
        '`.append([1, 2])` agrega una lista como un solo elemento; `.extend([1, 2])` agrega cada elemento por separado.',
      ],
    },
    workedExample: {
      title: 'Operaciones de lista y diferencia entre sorted() y .sort()',
      caption: 'Fíjate que `sorted(weights)` crea una lista nueva mientras `queue.append(...)` modifica `queue` en sitio.',
      code: `weights = [12, 4, 9]
ordered = sorted(weights)
queue = ["A", "B"]
queue.append("C")
first_out = queue.pop(0)
remaining = len(queue)`,
      inputs: {},
    },
    quickRecap: 'Llamar `xs.append(v)` o `xs.sort()` modifica `xs` en memoria y retorna `None`. Nunca asignes el resultado de un método mutador de lista; usa `sorted(xs)` o una copia si necesitas preservar el original.',
    predictions: [
      {
        id: 's2-l18-p1',
        prompt: '¿Qué valor tiene `result` al terminar este código?',
        code: `nums = [3, 1, 2]
result = nums.sort()`,
        options: ['[1, 2, 3]', '[3, 1, 2]', 'None', 'TypeError'],
        correctIndex: 2,
        explanation: '`.sort()` ordena `nums` en sitio y devuelve `None`. Si quieres una nueva lista ordenada sin `None`, usa `sorted(nums)`.',
      },
      {
        id: 's2-l18-p2',
        prompt: '¿Qué contiene `batch` después de estas dos líneas?',
        code: `batch = [10, 20]
batch.append([30, 40])`,
        options: [
          '[10, 20, 30, 40]',
          '[10, 20, [30, 40]]',
          '[[10, 20], 30, 40]',
          'TypeError',
        ],
        correctIndex: 1,
        explanation: '`.append()` inserta el argumento completo como un único elemento al final. Para añadir 30 y 40 individualmente habría que usar `.extend([30, 40])`.',
      },
    ],
    problems: [
      {
        id: 's2-l18-q1',
        conceptId: 's2-l18-listas',
        role: 'core',
        difficulty: 1,
        domain: 'logistica',
        title: 'Agregar prioridad al inicio y cierre al final',
        prompt: 'Define `wrap_route(stops, start_hub, end_hub)` que devuelva una **nueva lista** con `start_hub` al inicio, todas las paradas de `stops` en medio y `end_hub` al final, sin modificar la lista `stops` original.',
        outputVar: 'return',
        entryPoint: 'wrap_route',
        checkImmutability: true,
        starterCode: `def wrap_route(stops, start_hub, end_hub):
    pass`,
        solutionCode: `def wrap_route(stops, start_hub, end_hub):
    route = [start_hub]
    route.extend(stops)
    route.append(end_hub)
    return route`,
        hints: [
          'Crea una nueva lista iniciando con `[start_hub]` para no mutar `stops`.',
          'Agrega todos los elementos de `stops` con `.extend(stops)` (o concatenando `[start_hub] + stops + [end_hub]`).',
          'Agrega `end_hub` al final con `.append(end_hub)` sin asignar su retorno.',
        ],
        cases: [
          { id: 'c1', label: 'Ruta con dos paradas', visible: true, inputs: { stops: ['B', 'C'], start_hub: 'A', end_hub: 'D' }, expected: ['A', 'B', 'C', 'D'] },
          { id: 'c2', label: 'Sin paradas intermedias', visible: true, inputs: { stops: [], start_hub: 'HQ', end_hub: 'PORT' }, expected: ['HQ', 'PORT'] },
          { id: 'c3', label: 'Una parada', visible: false, inputs: { stops: ['HUB-2'], start_hub: 'HUB-1', end_hub: 'HUB-3' }, expected: ['HUB-1', 'HUB-2', 'HUB-3'] },
          { id: 'c4', label: 'Paradas repetidas válidas', visible: false, inputs: { stops: ['X', 'X'], start_hub: 'S', end_hub: 'E' }, expected: ['S', 'X', 'X', 'E'] },
        ],
        antiSolutions: [
          {
            name: 'assign_append_none',
            code: `def wrap_route(stops, start_hub, end_hub):
    route = [start_hub]
    route = route.extend(stops)
    return route`,
            expectedDiagnostic: 'LIST_METHOD_RETURNS_NONE',
          },
          {
            name: 'mutates_input_stops',
            code: `def wrap_route(stops, start_hub, end_hub):
    stops.insert(0, start_hub)
    stops.append(end_hub)
    return stops`,
            expectedDiagnostic: 'UNEXPECTED_INPUT_MUTATION',
          },
        ],
      },
      {
        id: 's2-l18-q2',
        conceptId: 's2-l18-listas',
        role: 'core',
        difficulty: 1,
        domain: 'sensores',
        title: 'Ventana de las últimas N lecturas',
        prompt: 'Define `latest_window(readings, count)` que devuelva una lista con las últimas `count` lecturas en el mismo orden. Si `count <= 0`, devuelve una lista vacía `[]`. No modifiques `readings`.',
        outputVar: 'return',
        entryPoint: 'latest_window',
        checkImmutability: true,
        starterCode: `def latest_window(readings, count):
    pass`,
        solutionCode: `def latest_window(readings, count):
    if count <= 0:
        return []
    return readings[-count:]`,
        hints: [
          'Recuerda el peligro de `readings[-0:]`: en Python `-0` es `0`, así que `readings[0:]` devolvería toda la lista.',
          'Por eso valida primero `if count <= 0: return []`.',
          'Para cualquier `count > 0`, `readings[-count:]` funciona incluso si `count` supera `len(readings)`.',
        ],
        cases: [
          { id: 'c1', label: 'Últimas 3 lecturas', visible: true, inputs: { readings: [10, 12, 15, 14, 18], count: 3 }, expected: [15, 14, 18] },
          { id: 'c2', label: 'count igual a 0', visible: true, inputs: { readings: [10, 12, 15], count: 0 }, expected: [] },
          { id: 'c3', label: 'count mayor al tamaño', visible: false, inputs: { readings: [7, 8], count: 5 }, expected: [7, 8] },
          { id: 'c4', label: 'Lista vacía', visible: false, inputs: { readings: [], count: 2 }, expected: [] },
          { id: 'c5', label: 'count negativo', visible: false, inputs: { readings: [1, 2, 3], count: -2 }, expected: [] },
        ],
      },
      {
        id: 's2-l18-q3',
        conceptId: 's2-l18-listas',
        role: 'core',
        difficulty: 2,
        domain: 'nomina',
        title: 'Top K salarios ordenados de mayor a menor',
        prompt: 'Define `top_salaries(salaries, k)` que devuelva una **nueva lista** con los `k` salarios más altos ordenados de mayor a menor, sin alterar la lista `salaries` original. Si `k <= 0`, devuelve `[]`.',
        outputVar: 'return',
        entryPoint: 'top_salaries',
        checkImmutability: true,
        starterCode: `def top_salaries(salaries, k):
    pass`,
        solutionCode: `def top_salaries(salaries, k):
    if k <= 0:
        return []
    ordered = sorted(salaries, reverse=True)
    return ordered[:k]`,
        hints: [
          'Usa `sorted(salaries, reverse=True)` en lugar de `salaries.sort()` para no mutar la entrada ni recibir `None`.',
          'Valida `k <= 0` devolviendo `[]`.',
          'Toma los primeros `k` elementos con slicing `[:k]`.',
        ],
        cases: [
          { id: 'c1', label: 'Top 2 salarios', visible: true, inputs: { salaries: [2100, 3500, 1800, 4200], k: 2 }, expected: [4200, 3500] },
          { id: 'c2', label: 'k mayor que la lista', visible: true, inputs: { salaries: [1500, 2000], k: 5 }, expected: [2000, 1500] },
          { id: 'c3', label: 'k igual a 0', visible: false, inputs: { salaries: [3000, 4000], k: 0 }, expected: [] },
          { id: 'c4', label: 'Salarios repetidos', visible: false, inputs: { salaries: [2500, 2500, 1900], k: 2 }, expected: [2500, 2500] },
        ],
        antiSolutions: [
          {
            name: 'return_sort_none',
            code: `def top_salaries(salaries, k):
    if k <= 0:
        return []
    return salaries.sort(reverse=True)[:k]`,
            expectedDiagnostic: 'LIST_METHOD_RETURNS_NONE',
          },
        ],
      },
      {
        id: 's2-l18-q4',
        conceptId: 's2-l18-listas',
        role: 'debug',
        difficulty: 2,
        domain: 'logs_api',
        title: 'Corregir fusión de colas de eventos',
        prompt: 'La función `merge_queues(primary, secondary, urgent_event)` debe devolver una nueva lista que empiece por `urgent_event` (solo si no es `None`), seguida por los elementos de `primary` y luego los elementos individuales de `secondary`, sin modificar `primary` ni `secondary`. Corrige el código.',
        outputVar: 'return',
        entryPoint: 'merge_queues',
        checkImmutability: true,
        starterCode: `def merge_queues(primary, secondary, urgent_event):
    merged = primary
    if urgent_event is not None:
        merged = merged.insert(0, urgent_event)
    merged.append(secondary)
    return merged`,
        solutionCode: `def merge_queues(primary, secondary, urgent_event):
    merged = []
    if urgent_event is not None:
        merged.append(urgent_event)
    merged.extend(primary)
    merged.extend(secondary)
    return merged`,
        hints: [
          '`merged = primary` no copia la lista: mutaría `primary`. Empieza con una lista vacía `[]`.',
          '`.insert()` devuelve `None`, así que nunca hagas `merged = merged.insert(...)`.',
          'Usa `.extend(secondary)` en vez de `.append(secondary)` para no anidar la segunda lista.',
        ],
        cases: [
          { id: 'c1', label: 'Con evento urgente', visible: true, inputs: { primary: ['E1', 'E2'], secondary: ['E3'], urgent_event: 'ALERT' }, expected: ['ALERT', 'E1', 'E2', 'E3'] },
          { id: 'c2', label: 'Sin evento urgente', visible: true, inputs: { primary: ['E1'], secondary: ['E2', 'E3'], urgent_event: null }, expected: ['E1', 'E2', 'E3'] },
          { id: 'c3', label: 'Colas vacías con urgente', visible: false, inputs: { primary: [], secondary: [], urgent_event: 'BOOT' }, expected: ['BOOT'] },
          { id: 'c4', label: 'Todo vacío', visible: false, inputs: { primary: [], secondary: [], urgent_event: null }, expected: [] },
        ],
      },
      {
        id: 's2-l18-q5',
        conceptId: 's2-l18-listas',
        role: 'core',
        difficulty: 2,
        domain: 'sensores',
        title: 'Promedio recortado (sin extremo mínimo ni máximo)',
        prompt: 'Define `trimmed_mean(values)` que descarte una copia del valor mínimo y una del valor máximo, y devuelva el promedio de los valores restantes redondeado a 2 decimales. Si la lista tiene menos de 3 elementos, devuelve `None`. No modifiques `values`.',
        outputVar: 'return',
        entryPoint: 'trimmed_mean',
        checkImmutability: true,
        starterCode: `def trimmed_mean(values):
    pass`,
        solutionCode: `def trimmed_mean(values):
    if len(values) < 3:
        return None
    ordered = sorted(values)
    middle = ordered[1:-1]
    return round(sum(middle) / len(middle), 2)`,
        hints: [
          'Si `len(values) < 3`, no queda nada tras quitar mínimo y máximo: devuelve `None`.',
          'Ordena en una lista nueva con `sorted(values)` y recorta el primero y el último con `[1:-1]`.',
          'Calcula `sum(middle) / len(middle)` y redondea a 2 decimales.',
        ],
        cases: [
          { id: 'c1', label: 'Descarta pico atípico', visible: true, inputs: { values: [20, 21, 19, 99, 20] }, expected: 20.33, approx: true },
          { id: 'c2', label: 'Menos de 3 datos', visible: true, inputs: { values: [10, 20] }, expected: null },
          { id: 'c3', label: 'Exactamente 3 datos', visible: false, inputs: { values: [100, 15, 2] }, expected: 15.0, approx: true },
          { id: 'c4', label: 'Valores repetidos en extremos', visible: false, inputs: { values: [5, 5, 10, 20, 20] }, expected: 11.67, approx: true },
        ],
      },
      {
        id: 's2-l18-q6',
        conceptId: 's2-l18-listas',
        role: 'review',
        difficulty: 3,
        domain: 'logistica',
        title: 'Rotación circular de turnos de entrega',
        prompt: 'Define `rotate_right(items, steps)` que devuelva una nueva lista rotada `steps` posiciones hacia la derecha (por ejemplo `[1, 2, 3, 4]` rotada `1` da `[4, 1, 2, 3]`). Debe funcionar aunque `steps` sea mayor que la longitud de la lista, igual a `0`, o cuando `items` esté vacía. No modifiques `items`.',
        outputVar: 'return',
        entryPoint: 'rotate_right',
        checkImmutability: true,
        starterCode: `def rotate_right(items, steps):
    pass`,
        solutionCode: `def rotate_right(items, steps):
    if len(items) == 0:
        return []
    shift = steps % len(items)
    if shift == 0:
        return items[:]
    return items[-shift:] + items[:-shift]`,
        hints: [
          'Si `items` está vacía, devuelve `[]` antes de calcular el módulo para evitar `ZeroDivisionError`.',
          'Normaliza `shift = steps % len(items)` para manejar rotaciones mayores que el tamaño de la lista.',
          'Si `shift == 0`, devuelve una copia `items[:]`; si no, concatena `items[-shift:] + items[:-shift]`.',
        ],
        cases: [
          { id: 'c1', label: 'Rotación de 1', visible: true, inputs: { items: ['A', 'B', 'C', 'D'], steps: 1 }, expected: ['D', 'A', 'B', 'C'] },
          { id: 'c2', label: 'Rotación mayor al largo', visible: true, inputs: { items: [1, 2, 3], steps: 5 }, expected: [2, 3, 1] },
          { id: 'c3', label: 'Rotación múltiplo exacto', visible: false, inputs: { items: [10, 20, 30], steps: 6 }, expected: [10, 20, 30] },
          { id: 'c4', label: 'Lista vacía', visible: false, inputs: { items: [], steps: 3 }, expected: [] },
        ],
      },
    ],
  },
];
