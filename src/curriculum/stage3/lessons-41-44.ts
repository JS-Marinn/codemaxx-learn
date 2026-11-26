import type { LessonSpec } from '../../types/domain';

export const LESSONS_41_TO_44: LessonSpec[] = [
  // =========================================================================
  // L41: Excepciones II: else, finally, raise y EAFP
  // =========================================================================
  {
    conceptId: 's3-l41-excepciones-raise-eafp',
    introMarkdown: [
      'A veces el comportamiento correcto de una función ante datos inválidos **no** es devolver `None` en silencio, sino **lanzar una excepción clara con `raise ValueError("mensaje")`** para que el llamador sepa inmediatamente que se violó una invariante.',
      'El bloque `try` completo en Python tiene cuatro partes:\n- `try:` solo las 1–2 líneas riesgosas.\n- `except SpecificError:` qué hacer si esas líneas fallan.\n- `else:` corre **solo si el `try` tuvo éxito** (así el código posterior no queda atrapado accidentalmente por el `except`).\n- `finally:` corre **siempre**, haya habido error, `return` o éxito (ideal para cerrar recursos o registrar marcas de cierre).',
      'Este estilo se conoce en Python como **EAFP** (*Easier to Ask for Forgiveness than Permission*): intenta la operación directamente y maneja el fallo específico en vez de comprobar cinco precondiciones antes.',
    ],
    mentalModelBox: {
      title: 'Modelo mental: fail-fast con raise + flujo try/except/else/finally',
      points: [
        'Usa `raise ValueError("...")` cuando un argumento viola el contrato de la función (ej. cantidad negativa, porcentaje fuera de 0..100).',
        '`else:` corre únicamente si NO ocurrió excepción en `try:`; mantiene el `try:` minimalista.',
        '`finally:` se ejecuta SIEMPRE antes de salir de la función, incluso si hay un `return` dentro de `try` o `except`.',
      ],
    },
    workedExample: {
      title: 'Validación fail-fast con raise y bloque try/except/else/finally',
      caption: '`else` solo corre cuando `int(raw)` tuvo éxito, mientras `finally` registra la finalización siempre.',
      code: `def parse_positive(raw, trace_log):
    try:
        val = int(raw)
    except (ValueError, TypeError):
        trace_log.append("parse_error")
        return None
    else:
        if val <= 0:
            trace_log.append("non_positive")
            return None
        trace_log.append("ok")
        return val
    finally:
        trace_log.append("done")

log = []
parsed = parse_positive("42", log)`,
      inputs: {},
    },
    quickRecap: 'Usa `raise ValueError(...)` para rechazar estados inválidos sin ocultarlos, `else:` para aislar el camino feliz tras un `try:` corto, y `finally:` para acciones de cierre garantizadas.',
    predictions: [
      {
        id: 's3-l41-p1',
        prompt: '¿Qué contiene `events` al terminar `run()`?',
        code: `events = []
def run():
    try:
        events.append("try")
        return 10
    finally:
        events.append("finally")

res = run()`,
        options: ['["try"]', '["try", "finally"]', '["finally"]', 'SyntaxError'],
        correctIndex: 1,
        explanation: 'Aunque `try` ejecute `return 10`, Python ejecuta SIEMPRE el bloque `finally` antes de entregar el retorno.',
      },
      {
        id: 's3-l41-p2',
        prompt: '¿Cuándo se ejecuta el bloque `else:` de un `try / except / else`?',
        code: `try:
    n = int("9")
except ValueError:
    tag = "err"
else:
    tag = "ok"`,
        options: [
          'Solo cuando ocurre una excepción',
          'Siempre, igual que finally',
          'Únicamente cuando el bloque try termina sin lanzar ninguna excepción',
          'Nunca si hay except',
        ],
        correctIndex: 2,
        explanation: '`else:` corre exclusivamente cuando el bloque `try` finaliza sin excepciones, evitando que errores dentro del camino feliz sean atrapados por el `except` equivocado.',
      },
    ],
    problems: [
      {
        id: 's3-l41-q1',
        conceptId: 's3-l41-excepciones-raise-eafp',
        role: 'core',
        difficulty: 1,
        domain: 'logistica',
        title: 'Validar descuento lanzando ValueError fuera de rango',
        prompt: 'Define `apply_strict_discount(price, pct)` que valide que `price >= 0` y `0 <= pct <= 100`. Si cualquiera de las dos reglas falla, debe lanzar **`ValueError`** con `raise`. Si ambos son válidos, devuelve `round(price * (1 - pct / 100), 2)`.',
        outputVar: 'return',
        entryPoint: 'apply_strict_discount',
        starterCode: `def apply_strict_discount(price, pct):
    pass`,
        solutionCode: `def apply_strict_discount(price, pct):
    if price < 0 or not (0 <= pct <= 100):
        raise ValueError("Invalid price or discount percentage")
    return round(price * (1 - pct / 100), 2)`,
        hints: [
          'Comprueba `if price < 0 or not (0 <= pct <= 100):` y ejecuta `raise ValueError(...)`.',
          'En el caso válido calcula `round(price * (1 - pct / 100), 2)`.',
          'Los límites `price == 0`, `pct == 0` y `pct == 100` son válidos.',
        ],
        cases: [
          { id: 'c1', label: 'Descuento válido', visible: true, inputs: { price: 200.0, pct: 15 }, expected: 170.0, approx: true },
          { id: 'c2', label: 'Porcentaje > 100 lanza ValueError', visible: true, inputs: { price: 100.0, pct: 120 }, expected: null, expectedRaises: 'ValueError' },
          { id: 'c3', label: 'Precio negativo lanza ValueError', visible: false, inputs: { price: -5.0, pct: 10 }, expected: null, expectedRaises: 'ValueError' },
          { id: 'c4', label: 'Descuento 100% gratis válido', visible: false, inputs: { price: 50.0, pct: 100 }, expected: 0.0, approx: true },
        ],
        antiSolutions: [
          {
            name: 'returns_none_instead_of_raise',
            code: `def apply_strict_discount(price, pct):
    if price < 0 or not (0 <= pct <= 100):
        return None
    return round(price * (1 - pct / 100), 2)`,
            expectedDiagnostic: 'EXPECTED_EXCEPTION_NOT_RAISED',
          },
        ],
      },
      {
        id: 's3-l41-q2',
        conceptId: 's3-l41-excepciones-raise-eafp',
        role: 'core',
        difficulty: 1,
        domain: 'nomina',
        title: 'Retiro de saldo con validación estricta',
        prompt: 'Define `withdraw(balance, amount)` que lance `ValueError` si `amount <= 0` o si `amount > balance`. Si el retiro es válido, devuelve el nuevo saldo `round(balance - amount, 2)`.',
        outputVar: 'return',
        entryPoint: 'withdraw',
        starterCode: `def withdraw(balance, amount):
    pass`,
        solutionCode: `def withdraw(balance, amount):
    if amount <= 0:
        raise ValueError("Withdrawal amount must be positive")
    if amount > balance:
        raise ValueError("Insufficient funds")
    return round(balance - amount, 2)`,
        hints: [
          'Usa dos guardas claras con `raise ValueError(...)`: una para `amount <= 0` y otra para `amount > balance`.',
          'Retirar exactamente todo el saldo (`amount == balance`) es válido y devuelve `0.0`.',
          'Redondea el resultado a 2 decimales.',
        ],
        cases: [
          { id: 'c1', label: 'Retiro normal', visible: true, inputs: { balance: 500.0, amount: 125.5 }, expected: 374.5, approx: true },
          { id: 'c2', label: 'Fondos insuficientes lanza ValueError', visible: true, inputs: { balance: 100.0, amount: 150.0 }, expected: null, expectedRaises: 'ValueError' },
          { id: 'c3', label: 'Monto cero lanza ValueError', visible: false, inputs: { balance: 100.0, amount: 0 }, expected: null, expectedRaises: 'ValueError' },
          { id: 'c4', label: 'Retiro total exacto', visible: false, inputs: { balance: 80.0, amount: 80.0 }, expected: 0.0, approx: true },
        ],
      },
      {
        id: 's3-l41-q3',
        conceptId: 's3-l41-excepciones-raise-eafp',
        role: 'core',
        difficulty: 2,
        domain: 'logs_api',
        title: 'Separar parseo y transformación con try / except / else / finally',
        prompt: 'Define `process_port(raw_port)` usando `try / except / else / finally` que devuelva una **tupla** `(port_or_none, status_log)`. En `try:` convierte `raw_port` a `int` (solo si no es `bool`). En `except (ValueError, TypeError):` registra `"INVALID"` y resultado `None`. En `else:` verifica `1 <= port <= 65535` (si cumple registra `"OK"`, si no registra `"OUT_OF_RANGE"` y devuelve `None`). En `finally:` agrega siempre `"CLOSED"` al final de `status_log`.',
        outputVar: 'return',
        entryPoint: 'process_port',
        returnType: 'tuple',
        astRules: { requireTry: true, forbidBareExcept: true },
        starterCode: `def process_port(raw_port):
    pass`,
        solutionCode: `def process_port(raw_port):
    log = []
    result = None
    try:
        if isinstance(raw_port, bool):
            raise TypeError("bool is not a valid port")
        port = int(raw_port)
    except (ValueError, TypeError):
        log.append("INVALID")
    else:
        if 1 <= port <= 65535:
            log.append("OK")
            result = port
        else:
            log.append("OUT_OF_RANGE")
    finally:
        log.append("CLOSED")
    return (result, log)`,
        hints: [
          'Inicializa `log = []` y `result = None` antes del `try`.',
          'Si `raw_port` es `bool`, lanza `TypeError` dentro del `try` para caer en `except (ValueError, TypeError):`.',
          'En `finally:` agrega `"CLOSED"` y devuelve `(result, log)` al final de la función.',
        ],
        cases: [
          { id: 'c1', label: 'Puerto válido', visible: true, inputs: { raw_port: '8080' }, expected: [8080, ['OK', 'CLOSED']] },
          { id: 'c2', label: 'Fuera de rango', visible: true, inputs: { raw_port: '70000' }, expected: [null, ['OUT_OF_RANGE', 'CLOSED']] },
          { id: 'c3', label: 'No numérico', visible: false, inputs: { raw_port: 'http' }, expected: [null, ['INVALID', 'CLOSED']] },
          { id: 'c4', label: 'Booleano rechazado', visible: false, inputs: { raw_port: true }, expected: [null, ['INVALID', 'CLOSED']] },
        ],
      },
      {
        id: 's3-l41-q4',
        conceptId: 's3-l41-excepciones-raise-eafp',
        role: 'debug',
        difficulty: 2,
        domain: 'sensores',
        title: 'Corregir clave obligatoria en validación de registro',
        prompt: 'La función `require_sensor_temp(payload)` debe exigir que `"temp"` exista en `payload` (si falta, lanzar `KeyError`) y que su valor sea numérico no booleano en `[-50, 150]` (si no, lanzar `ValueError`). Si es válido, devuelve `float(temp)`. Corrige los tipos de excepción lanzados.',
        outputVar: 'return',
        entryPoint: 'require_sensor_temp',
        starterCode: `def require_sensor_temp(payload):
    if "temp" not in payload:
        raise ValueError("Missing temp")
    val = payload["temp"]
    if isinstance(val, bool) or not isinstance(val, (int, float)):
        return None
    if val < -50 or val > 150:
        return None
    return float(val)`,
        solutionCode: `def require_sensor_temp(payload):
    if "temp" not in payload:
        raise KeyError("temp")
    val = payload["temp"]
    if isinstance(val, bool) or not isinstance(val, (int, float)):
        raise ValueError("temp must be numeric")
    if val < -50 or val > 150:
        raise ValueError("temp out of range")
    return float(val)`,
        hints: [
          'Cuando falta `"temp"`, el contrato exige `KeyError` (o simplemente acceder a `payload["temp"]` al estilo EAFP!).',
          'Cuando `val` no es numérico válido o sale de `[-50, 150]`, lanza `ValueError` en lugar de devolver `None`.',
          'Si todo es válido, devuelve `float(val)`.',
        ],
        cases: [
          { id: 'c1', label: 'Lectura válida', visible: true, inputs: { payload: { temp: 22 } }, expected: 22.0, approx: true },
          { id: 'c2', label: 'Falta clave lanza KeyError', visible: true, inputs: { payload: { hum: 50 } }, expected: null, expectedRaises: 'KeyError' },
          { id: 'c3', label: 'Fuera de rango lanza ValueError', visible: false, inputs: { payload: { temp: 200 } }, expected: null, expectedRaises: 'ValueError' },
          { id: 'c4', label: 'String en temp lanza ValueError', visible: false, inputs: { payload: { temp: 'hot' } }, expected: null, expectedRaises: 'ValueError' },
        ],
      },
      {
        id: 's3-l41-q5',
        conceptId: 's3-l41-excepciones-raise-eafp',
        role: 'core',
        difficulty: 2,
        domain: 'logistica',
        title: 'Convertidor EAFP de código SKU',
        prompt: 'Define `parse_sku(raw)` que valide el formato `"AAA-123"` (exactamente dos partes separadas por `"-"`, prefijo de 3 letras alfabéticas `.isalpha()` y sufijo entero positivo `> 0`). Si no cumple, lanza `ValueError`. Si es válido, devuelve la **tupla** `(prefix_upper, number_int)`.',
        outputVar: 'return',
        entryPoint: 'parse_sku',
        returnType: 'tuple',
        starterCode: `def parse_sku(raw):
    pass`,
        solutionCode: `def parse_sku(raw):
    if not isinstance(raw, str):
        raise ValueError("SKU must be a string")
    parts = raw.strip().split("-")
    if len(parts) != 2:
        raise ValueError("SKU must have format AAA-NUM")
    prefix, num_str = parts
    if len(prefix) != 3 or not prefix.isalpha():
        raise ValueError("Prefix must be 3 letters")
    num = int(num_str)
    if num <= 0:
        raise ValueError("Number must be positive")
    return (prefix.upper(), num)`,
        hints: [
          'Valida tipo string y `len(parts) == 2` tras `.strip().split("-")`.',
          '`int(num_str)` ya lanza `ValueError` automáticamente si `num_str` no es entero (estilo EAFP).',
          'Valida `len(prefix) == 3 and prefix.isalpha()` y `num > 0`, luego devuelve `(prefix.upper(), num)`.',
        ],
        cases: [
          { id: 'c1', label: 'SKU válido', visible: true, inputs: { raw: ' box-042 ' }, expected: ['BOX', 42] },
          { id: 'c2', label: 'Sin guion lanza ValueError', visible: true, inputs: { raw: 'BOX42' }, expected: null, expectedRaises: 'ValueError' },
          { id: 'c3', label: 'Número cero lanza ValueError', visible: false, inputs: { raw: 'BOX-0' }, expected: null, expectedRaises: 'ValueError' },
          { id: 'c4', label: 'Prefijo con dígitos lanza ValueError', visible: false, inputs: { raw: 'B1X-12' }, expected: null, expectedRaises: 'ValueError' },
        ],
      },
      {
        id: 's3-l41-q6',
        conceptId: 's3-l41-excepciones-raise-eafp',
        role: 'review',
        difficulty: 3,
        domain: 'logs_api',
        title: 'Validador de lote que separa éxitos y errores',
        prompt: 'Define `validate_ages(raw_ages)` usando `try / except ValueError` que defina internamente (o aparte) un validador `parse_age(raw)` que lance `ValueError` si `raw` no es un entero en `[0, 120]` (rechazando `bool` y `None`). Devuelve un diccionario `{"valid": [int, ...], "invalid_count": int}` procesando todos los elementos sin detenerse en el primer fallo.',
        outputVar: 'return',
        entryPoint: 'validate_ages',
        astRules: { requireTry: true, forbidBareExcept: true },
        starterCode: `def validate_ages(raw_ages):
    pass`,
        solutionCode: `def _parse_age(raw):
    if isinstance(raw, bool) or raw is None:
        raise ValueError("Invalid type")
    age = int(raw)
    if not (0 <= age <= 120):
        raise ValueError("Age out of range")
    return age

def validate_ages(raw_ages):
    valid = []
    invalid_count = 0
    for item in raw_ages:
        try:
            age = _parse_age(item)
        except (ValueError, TypeError):
            invalid_count += 1
        else:
            valid.append(age)
    return {"valid": valid, "invalid_count": invalid_count}`,
        hints: [
          'Encapsula la validación estricta en una función auxiliar `_parse_age(raw)` que lance `ValueError`.',
          'En `validate_ages`, llama `_parse_age(item)` dentro de `try:`, cuenta fallos en `except (ValueError, TypeError):` y agrega en `else:`.',
          'Recuerda que `0` y `120` son edades válidas.',
        ],
        cases: [
          { id: 'c1', label: 'Mezcla válidos, fuera de rango y basura', visible: true, inputs: { raw_ages: ['25', '-1', 'abc', 0, 130, true, 120] }, expected: { valid: [25, 0, 120], invalid_count: 4 } },
          { id: 'c2', label: 'Lista vacía', visible: true, inputs: { raw_ages: [] }, expected: { valid: [], invalid_count: 0 } },
          { id: 'c3', label: 'Todos inválidos', visible: false, inputs: { raw_ages: [null, 'x', -5] }, expected: { valid: [], invalid_count: 3 } },
          { id: 'c4', label: 'Todos válidos', visible: false, inputs: { raw_ages: ['18', 30] }, expected: { valid: [18, 30], invalid_count: 0 } },
        ],
      },
    ],
  },

  // =========================================================================
  // L42: Archivos en Memoria (StringIO) y Context Managers (with)
  // =========================================================================
  {
    conceptId: 's3-l42-archivos-with',
    introMarkdown: [
      'En Python, todo archivo abierto debe cerrarse incluso si ocurre un error a mitad de lectura. El **context manager `with`** garantiza ese cierre automático al salir del bloque, sin necesidad de llamar `.close()` manualmente.',
      'La interfaz de archivo de Python (iterar línea a línea con `for line in f:`, `.readline()`, `.write()`) es idéntica tanto para archivos en disco (`with open(...) as f:`) como para flujos de texto en memoria (`with io.StringIO(text) as f:`), que además son ideales para testear código de I/O de forma rápida y sin tocar el disco.',
      'El error más común al iterar un archivo con `for line in f:` es olvidar que **cada línea conserva el carácter de salto `\\n` al final**: casi siempre necesitas `line.strip()` o `line.rstrip("\\n")` antes de comparar o guardar.',
    ],
    mentalModelBox: {
      title: 'Modelo mental: protocolos de archivo + with',
      points: [
        'Usa siempre `with io.StringIO(text) as f:` (o `with open(...) as f:`): cierra el stream al salir del bloque.',
        'Iterar `for line in f:` lee línea a línea conservando `\\n` al final; limpia con `.strip()` antes de procesar.',
        'Al escribir en un buffer `with io.StringIO() as out:`, llama `out.getvalue()` **antes** de salir del `with` (después queda cerrado).',
      ],
    },
    workedExample: {
      title: 'Leer líneas limpiando comentarios y saltos de línea con with',
      caption: '`with io.StringIO(text) as f:` recorre el flujo línea por línea exactamente igual que un archivo en disco.',
      code: `import io

def non_comment_lines(raw_text):
    lines = []
    with io.StringIO(raw_text) as f:
        for line in f:
            clean = line.strip()
            if clean and not clean.startswith("#"):
                lines.append(clean)
    return lines

sample = "# config\\nhost=localhost\\n\\nport=5432\\n"
result = non_comment_lines(sample)`,
      inputs: {},
    },
    quickRecap: 'Usa `with` para abrir cualquier archivo o `io.StringIO`, limpia el salto de línea `\\n` al iterar con `for line in f:`, y extrae `buf.getvalue()` antes de cerrar el bloque `with`.',
    predictions: [
      {
        id: 's3-l42-p1',
        prompt: '¿Qué valor tiene `first_line` al iterar un stream con `for line in f:` sin `.strip()`?',
        code: `import io
with io.StringIO("alpha\\nbeta\\n") as f:
    first_line = next(f)`,
        options: ['"alpha"', '"alpha\\n"', '["alpha", "beta"]', 'ValueError'],
        correctIndex: 1,
        explanation: 'Al iterar un archivo de texto en Python, cada línea mantiene su terminador `\\n` al final (`"alpha\\n"`).',
      },
      {
        id: 's3-l42-p2',
        prompt: '¿Qué ocurre si llamas `buf.getvalue()` DESPUÉS de salir del bloque `with io.StringIO() as buf:`?',
        code: `import io
with io.StringIO() as buf:
    buf.write("ok")
text = buf.getvalue()`,
        options: ['"ok"', '""', 'ValueError: I/O operation on closed file', 'None'],
        correctIndex: 2,
        explanation: 'Al salir del `with`, `buf` se cierra automáticamente. Debes leer `text = buf.getvalue()` dentro del bloque `with`.',
      },
    ],
    problems: [
      {
        id: 's3-l42-q1',
        conceptId: 's3-l42-archivos-with',
        role: 'core',
        difficulty: 1,
        domain: 'logs_api',
        title: 'Contar líneas útiles en archivo de configuración',
        prompt: 'Define `count_active_lines(raw_text)` usando `with io.StringIO(raw_text) as f:` que cuente cuántas líneas, tras quitar espacios y saltos de línea, NO están vacías y NO empiezan con `"#"` (comentarios).',
        outputVar: 'return',
        entryPoint: 'count_active_lines',
        astRules: { requireWith: true },
        starterCode: `import io

def count_active_lines(raw_text):
    pass`,
        solutionCode: `import io

def count_active_lines(raw_text):
    count = 0
    with io.StringIO(raw_text) as f:
        for line in f:
            clean = line.strip()
            if clean and not clean.startswith("#"):
                count += 1
    return count`,
        hints: [
          'Abre el texto con `with io.StringIO(raw_text) as f:` e itera `for line in f:`.',
          'Limpia cada línea con `clean = line.strip()`.',
          'Suma `1` cuando `clean != ""` y `not clean.startswith("#")`.',
        ],
        cases: [
          { id: 'c1', label: 'Con comentarios y líneas en blanco', visible: true, inputs: { raw_text: '# header\nhost=api\n\n  # note\nport=80\n' }, expected: 2 },
          { id: 'c2', label: 'Archivo vacío', visible: true, inputs: { raw_text: '' }, expected: 0 },
          { id: 'c3', label: 'Solo comentarios', visible: false, inputs: { raw_text: '# a\n# b\n   \n' }, expected: 0 },
          { id: 'c4', label: 'Sin salto de línea final', visible: false, inputs: { raw_text: 'a=1\nb=2' }, expected: 2 },
        ],
        antiSolutions: [
          {
            name: 'split_without_with',
            code: `import io

def count_active_lines(raw_text):
    return sum(1 for ln in raw_text.splitlines() if ln.strip() and not ln.strip().startswith("#"))`,
            expectedDiagnostic: 'AST_REQUIRED_WITH',
          },
        ],
      },
      {
        id: 's3-l42-q2',
        conceptId: 's3-l42-archivos-with',
        role: 'core',
        difficulty: 1,
        domain: 'logs_api',
        title: 'Extraer líneas con prefijo de error y su número',
        prompt: 'Define `grep_errors(log_text)` usando `with io.StringIO(log_text) as f:` y `enumerate(f, start=1)` que devuelva una lista de strings `"{line_no}: {clean_line}"` para cada línea cuyo texto limpio empiece con `"ERROR"`.',
        outputVar: 'return',
        entryPoint: 'grep_errors',
        astRules: { requireWith: true, requireEnumerate: true },
        starterCode: `import io

def grep_errors(log_text):
    pass`,
        solutionCode: `import io

def grep_errors(log_text):
    matches = []
    with io.StringIO(log_text) as f:
        for num, line in enumerate(f, start=1):
            clean = line.strip()
            if clean.startswith("ERROR"):
                matches.append(f"{num}: {clean}")
    return matches`,
        hints: [
          'Un objeto archivo (`f`) es iterable directamente, así que puedes pasar `enumerate(f, start=1)`.',
          'Limpia `line.strip()` para quitar el `\\n` final antes de comprobar `.startswith("ERROR")`.',
          'Agrega `f"{num}: {clean}"` a `matches`.',
        ],
        cases: [
          { id: 'c1', label: 'Dos errores en log', visible: true, inputs: { log_text: 'INFO boot\nERROR db down\nWARN retry\nERROR timeout\n' }, expected: ['2: ERROR db down', '4: ERROR timeout'] },
          { id: 'c2', label: 'Sin errores', visible: true, inputs: { log_text: 'INFO ok\nINFO done\n' }, expected: [] },
          { id: 'c3', label: 'Texto vacío', visible: false, inputs: { log_text: '' }, expected: [] },
          { id: 'c4', label: 'Error con espacios delante', visible: false, inputs: { log_text: '  ERROR auth  \n' }, expected: ['1: ERROR auth'] },
        ],
      },
      {
        id: 's3-l42-q3',
        conceptId: 's3-l42-archivos-with',
        role: 'core',
        difficulty: 2,
        domain: 'logistica',
        title: 'Generar reporte de texto en buffer con StringIO',
        prompt: 'Define `write_manifest(items)` usando `with io.StringIO() as out:` donde `items` es una lista de pares `[sku, qty]`. Escribe la cabecera `"SKU,QTY\\n"` y luego una línea `"{sku},{qty}\\n"` por cada ítem con `qty > 0`, devolviendo el contenido completo del buffer (capturado antes de cerrar el `with`).',
        outputVar: 'return',
        entryPoint: 'write_manifest',
        astRules: { requireWith: true },
        starterCode: `import io

def write_manifest(items):
    pass`,
        solutionCode: `import io

def write_manifest(items):
    with io.StringIO() as out:
        out.write("SKU,QTY\\n")
        for sku, qty in items:
            if qty > 0:
                out.write(f"{sku},{qty}\\n")
        return out.getvalue()`,
        hints: [
          'Escribe con `out.write(...)` dentro de `with io.StringIO() as out:`.',
          'Asegúrate de llamar `return out.getvalue()` **dentro** del bloque `with`, antes de que el stream se cierre.',
          'Incluye siempre la cabecera `"SKU,QTY\\n"` incluso si no hay ítems con `qty > 0`.',
        ],
        cases: [
          { id: 'c1', label: 'Filtra qty cero', visible: true, inputs: { items: [['A1', 5], ['B2', 0], ['C3', 2]] }, expected: 'SKU,QTY\nA1,5\nC3,2\n' },
          { id: 'c2', label: 'Lista vacía solo cabecera', visible: true, inputs: { items: [] }, expected: 'SKU,QTY\n' },
          { id: 'c3', label: 'Negativos omitidos', visible: false, inputs: { items: [['X', -1], ['Y', 3]] }, expected: 'SKU,QTY\nY,3\n' },
          { id: 'c4', label: 'Un solo ítem', visible: false, inputs: { items: [['BOX', 10]] }, expected: 'SKU,QTY\nBOX,10\n' },
        ],
      },
      {
        id: 's3-l42-q4',
        conceptId: 's3-l42-archivos-with',
        role: 'debug',
        difficulty: 2,
        domain: 'sensores',
        title: 'Corregir lectura de cabecera y cierre prematuro de buffer',
        prompt: 'La función `read_non_header_sum(text)` debe usar `with io.StringIO(text) as f:`, saltar la primera línea (cabecera) con `f.readline()`, y sumar todos los números enteros de las líneas restantes (ignorando líneas vacías). Corrige los errores del código.',
        outputVar: 'return',
        entryPoint: 'read_non_header_sum',
        astRules: { requireWith: true },
        starterCode: `import io

def read_non_header_sum(text):
    with io.StringIO(text) as f:
        header = f.readline()
    total = 0
    for line in f:
        if line != "":
            total += int(line)
    return total`,
        solutionCode: `import io

def read_non_header_sum(text):
    total = 0
    with io.StringIO(text) as f:
        f.readline()
        for line in f:
            clean = line.strip()
            if clean:
                total += int(clean)
    return total`,
        hints: [
          'El bucle `for line in f:` estaba indentado FUERA del bloque `with`, cuando `f` ya estaba cerrado!',
          'Mueve el bucle dentro del `with` y limpia cada línea con `clean = line.strip()` antes de comprobar `if clean:`.',
          'Recuerda que `"\\n" != ""` es `True`, por eso `line.strip()` es indispensable para omitir líneas en blanco.',
        ],
        cases: [
          { id: 'c1', label: 'Cabecera y líneas vacías', visible: true, inputs: { text: 'value\n10\n\n25\n-5\n' }, expected: 30 },
          { id: 'c2', label: 'Solo cabecera', visible: true, inputs: { text: 'value\n' }, expected: 0 },
          { id: 'c3', label: 'Texto vacío', visible: false, inputs: { text: '' }, expected: 0 },
          { id: 'c4', label: 'Espacios alrededor de números', visible: false, inputs: { text: 'num\n  7 \n 3 \n' }, expected: 10 },
        ],
      },
      {
        id: 's3-l42-q5',
        conceptId: 's3-l42-archivos-with',
        role: 'core',
        difficulty: 2,
        domain: 'nomina',
        title: 'Leer archivo clave:valor respetando la primera aparición',
        prompt: 'Define `read_first_kv(raw_text)` usando `with io.StringIO(raw_text) as f:` que lea líneas `"key: value"`, limpie espacios en ambos lados y devuelva un diccionario `{key: value}`. Ignora líneas sin `":"` y, si una clave aparece repetida, **conserva el primer valor** leído.',
        outputVar: 'return',
        entryPoint: 'read_first_kv',
        astRules: { requireWith: true },
        starterCode: `import io

def read_first_kv(raw_text):
    pass`,
        solutionCode: `import io

def read_first_kv(raw_text):
    result = {}
    with io.StringIO(raw_text) as f:
        for line in f:
            if ":" not in line:
                continue
            key, val = line.split(":", 1)
            k = key.strip()
            v = val.strip()
            if k and k not in result:
                result[k] = v
    return result`,
        hints: [
          'Divide cada línea con `line.split(":", 1)` para que valores que contengan `":"` (como URLs o horas) no se rompan.',
          'Comprueba `if k and k not in result:` para preservar siempre la primera aparición.',
          'Limpia tanto la clave como el valor con `.strip()`.',
        ],
        cases: [
          { id: 'c1', label: 'Conserva primera clave y tolera ":" en valor', visible: true, inputs: { raw_text: 'name: Ana\nurl: https://codemaxx.dev\nname: Duplicate\n' }, expected: { name: 'Ana', url: 'https://codemaxx.dev' } },
          { id: 'c2', label: 'Ignora líneas sin dos puntos', visible: true, inputs: { raw_text: 'comment\nrole: dev\n' }, expected: { role: 'dev' } },
          { id: 'c3', label: 'Vacío', visible: false, inputs: { raw_text: '' }, expected: {} },
          { id: 'c4', label: 'Clave vacía omitida', visible: false, inputs: { raw_text: ': bad\nok: yes\n' }, expected: { ok: 'yes' } },
        ],
      },
      {
        id: 's3-l42-q6',
        conceptId: 's3-l42-archivos-with',
        role: 'review',
        difficulty: 3,
        domain: 'logs_api',
        title: 'Resumen de tamaño de líneas desde stream',
        prompt: 'Define `stream_stats(raw_text)` usando `with io.StringIO(raw_text) as f:` que devuelva un diccionario `{"lines": int, "non_empty": int, "max_len": int}` donde `"lines"` es el total de líneas leídas, `"non_empty"` cuántas tienen contenido tras `.strip()`, y `"max_len"` la longitud máxima de línea tras quitar solo los saltos `\\r\\n` (`line.rstrip("\\r\\n")`, o `0` si el texto está vacío).',
        outputVar: 'return',
        entryPoint: 'stream_stats',
        astRules: { requireWith: true },
        starterCode: `import io

def stream_stats(raw_text):
    pass`,
        solutionCode: `import io

def stream_stats(raw_text):
    total_lines = 0
    non_empty = 0
    max_len = 0
    with io.StringIO(raw_text) as f:
        for line in f:
            total_lines += 1
            if line.strip():
                non_empty += 1
            length = len(line.rstrip("\\r\\n"))
            if length > max_len:
                max_len = length
    return {"lines": total_lines, "non_empty": non_empty, "max_len": max_len}`,
        hints: [
          'Usa `line.rstrip("\\r\\n")` para medir la longitud real sin contar los caracteres de nueva línea.',
          'Incrementa `total_lines` en cada línea, y `non_empty` solo si `line.strip()` no está vacío.',
          'Si `raw_text == ""`, el bucle no corre y devuelves `{"lines": 0, "non_empty": 0, "max_len": 0}`.',
        ],
        cases: [
          { id: 'c1', label: 'Varias líneas con una vacía', visible: true, inputs: { raw_text: 'hi\n\nhello world\n' }, expected: { lines: 3, non_empty: 2, max_len: 11 } },
          { id: 'c2', label: 'Texto vacío', visible: true, inputs: { raw_text: '' }, expected: { lines: 0, non_empty: 0, max_len: 0 } },
          { id: 'c3', label: 'Saltos Windows CRLF', visible: false, inputs: { raw_text: 'abc\r\nde\r\n' }, expected: { lines: 2, non_empty: 2, max_len: 3 } },
          { id: 'c4', label: 'Solo espacios cuenta en max_len', visible: false, inputs: { raw_text: '    \na\n' }, expected: { lines: 2, non_empty: 1, max_len: 4 } },
        ],
      },
    ],
  },

  // =========================================================================
  // L43: Ingesta de Datos con csv y json
  // =========================================================================
  {
    conceptId: 's3-l43-csv-json',
    introMarkdown: [
      'Nunca parsees CSV haciendo `line.split(",")` ni JSON a mano: un valor entre comillas como `"Madrid, ES"` rompería `.split(",")` de inmediato. La librería estándar incluye **`csv`** y **`json`** listos para datos reales.',
      'Con **`csv.DictReader(f)`**, la primera línea se usa automáticamente como nombres de columna y cada fila llega como un diccionario. **Trampa crítica**: `csv.DictReader` devuelve **todos los valores como `str`** — siempre debes convertir explícitamente a `int` o `float` antes de sumar o comparar!',
      'Con **`json.loads(text)`** conviertes JSON en estructuras nativas de Python (`dict`, `list`, `int`, `float`, `bool`, `None`), capturando **`json.JSONDecodeError`** cuando el texto de entrada esté corrupto.',
    ],
    mentalModelBox: {
      title: 'Modelo mental: csv (todo es str) vs json (tipos nativos)',
      points: [
        '`csv.DictReader(io.StringIO(raw_csv))` respeta comillas y comas internas, pero TODOS sus campos llegan como `str`.',
        'Si sumas `row["qty"]` de un CSV sin `int(...)`, concatenarás strings (`"2" + "3" == "23"`) o detonarás `TypeError`!',
        '`json.loads(raw)` lanza `json.JSONDecodeError` (subclase de `ValueError`) ante JSON malformado; `json.dumps(obj, sort_keys=True)` serializa de forma determinista.',
      ],
    },
    workedExample: {
      title: 'Leer CSV con DictReader y parsear JSON de forma segura',
      caption: 'Fíjate en la conversión `int(row["qty"])` imprescindible al leer desde `csv.DictReader`.',
      code: `import csv
import io
import json

raw_csv = "sku,qty\\nA1,4\\nB2,6\\n"
with io.StringIO(raw_csv) as f:
    units = sum(int(row["qty"]) for row in csv.DictReader(f))

payload = json.loads('{"ok": true, "count": 2}')`,
      inputs: {},
    },
    quickRecap: 'Usa `csv.DictReader` (convirtiendo siempre columnas numéricas de `str` a `int`/`float`) y `json.loads` protegiendo con `except json.JSONDecodeError:`.',
    predictions: [
      {
        id: 's3-l43-p1',
        prompt: 'Si un CSV tiene la fila `A1,10`, ¿qué tipo tiene `row["qty"]` devuelto por `csv.DictReader`?',
        code: `import csv, io
with io.StringIO("sku,qty\\nA1,10\\n") as f:
    row = next(csv.DictReader(f))
kind = type(row["qty"]).__name__`,
        options: ['"int"', '"str"', '"float"', '"bytes"'],
        correctIndex: 1,
        explanation: '`csv.DictReader` jamás infiere tipos: entrega todas las celdas como `str` (`"10"`).',
      },
      {
        id: 's3-l43-p2',
        prompt: '¿Qué valor tiene `out` al ejecutar este código?',
        code: `import json
data = json.loads('{"active": false, "tag": null}')
out = (data["active"], data["tag"])`,
        options: ['("false", "null")', '(False, None)', '(0, "")', 'JSONDecodeError'],
        correctIndex: 1,
        explanation: '`json.loads` convierte `false` de JSON a `False` de Python y `null` a `None`.',
      },
    ],
    problems: [
      {
        id: 's3-l43-q1',
        conceptId: 's3-l43-csv-json',
        role: 'core',
        difficulty: 1,
        domain: 'logistica',
        title: 'Totalizar ventas desde un CSV con comillas',
        prompt: 'Define `sum_csv_revenue(raw_csv)` usando `with io.StringIO(raw_csv) as f:` y `csv.DictReader(f)`. El CSV tiene columnas `product`, `price`, `qty` (y `product` puede contener comas entre comillas). Calcula la suma de `float(price) * int(qty)` redondeada a 2 decimales.',
        outputVar: 'return',
        entryPoint: 'sum_csv_revenue',
        astRules: { requireWith: true },
        starterCode: `import csv
import io

def sum_csv_revenue(raw_csv):
    pass`,
        solutionCode: `import csv
import io

def sum_csv_revenue(raw_csv):
    total = 0.0
    with io.StringIO(raw_csv) as f:
        for row in csv.DictReader(f):
            total += float(row["price"]) * int(row["qty"])
    return round(total, 2)`,
        hints: [
          'Abre el texto con `with io.StringIO(raw_csv) as f:` y recorre `csv.DictReader(f)`.',
          'Convierte `float(row["price"])` e `int(row["qty"])` explícitamente.',
          'Devuelve `round(total, 2)`.',
        ],
        cases: [
          { id: 'c1', label: 'Producto con coma entre comillas', visible: true, inputs: { raw_csv: 'product,price,qty\n"Valve, Large",12.50,2\nTape,3.00,4\n' }, expected: 37.0, approx: true },
          { id: 'c2', label: 'Solo cabecera', visible: true, inputs: { raw_csv: 'product,price,qty\n' }, expected: 0.0, approx: true },
          { id: 'c3', label: 'Una fila decimal', visible: false, inputs: { raw_csv: 'product,price,qty\nBolt,0.35,3\n' }, expected: 1.05, approx: true },
          { id: 'c4', label: 'Cantidad cero', visible: false, inputs: { raw_csv: 'product,price,qty\nBox,10.0,0\n' }, expected: 0.0, approx: true },
        ],
      },
      {
        id: 's3-l43-q2',
        conceptId: 's3-l43-csv-json',
        role: 'core',
        difficulty: 1,
        domain: 'logs_api',
        title: 'Parsear JSON Lines (NDJSON) tolerando líneas corruptas',
        prompt: 'Define `parse_ndjson(raw_text)` usando `with io.StringIO(raw_text) as f:`, `json.loads` y `try / except json.JSONDecodeError` que devuelva una lista con todos los objetos JSON válidos (un JSON por línea), omitiendo líneas vacías o con JSON malformado.',
        outputVar: 'return',
        entryPoint: 'parse_ndjson',
        astRules: { requireWith: true, requireTry: true, forbidBareExcept: true },
        starterCode: `import io
import json

def parse_ndjson(raw_text):
    pass`,
        solutionCode: `import io
import json

def parse_ndjson(raw_text):
    records = []
    with io.StringIO(raw_text) as f:
        for line in f:
            clean = line.strip()
            if not clean:
                continue
            try:
                records.append(json.loads(clean))
            except json.JSONDecodeError:
                continue
    return records`,
        hints: [
          'Limpia cada línea con `line.strip()` y salta si está vacía.',
          'Envuelve `json.loads(clean)` en `try / except json.JSONDecodeError:`.',
          'Devuelve la lista `records`.',
        ],
        cases: [
          { id: 'c1', label: 'Válidas, vacía y corrupta', visible: true, inputs: { raw_text: '{"id": 1}\n{bad json\n\n{"id": 2, "ok": true}\n' }, expected: [{ id: 1 }, { id: 2, ok: true }] },
          { id: 'c2', label: 'Todo corrupto', visible: true, inputs: { raw_text: 'not json\n[1, 2\n' }, expected: [] },
          { id: 'c3', label: 'Vacío', visible: false, inputs: { raw_text: '' }, expected: [] },
          { id: 'c4', label: 'Un objeto válido', visible: false, inputs: { raw_text: '{"status": "OK"}' }, expected: [{ status: 'OK' }] },
        ],
      },
      {
        id: 's3-l43-q3',
        conceptId: 's3-l43-csv-json',
        role: 'core',
        difficulty: 2,
        domain: 'nomina',
        title: 'Agrupar salarios por departamento desde CSV tolerando filas sucias',
        prompt: 'Define `csv_dept_totals(raw_csv)` usando `with io.StringIO(raw_csv) as f:` y `csv.DictReader(f)` sobre columnas `dept,salary`. Suma `float(salary)` por departamento (en mayúsculas y limpio), omitiendo cualquier fila donde `salary` no pueda convertirse a `float` o sea `< 0`. Redondea cada total a 2 decimales.',
        outputVar: 'return',
        entryPoint: 'csv_dept_totals',
        astRules: { requireWith: true, requireTry: true, forbidBareExcept: true },
        starterCode: `import csv
import io

def csv_dept_totals(raw_csv):
    pass`,
        solutionCode: `import csv
import io

def csv_dept_totals(raw_csv):
    totals = {}
    with io.StringIO(raw_csv) as f:
        for row in csv.DictReader(f):
            try:
                sal = float(row["salary"])
            except (ValueError, TypeError):
                continue
            if sal < 0:
                continue
            dept = row["dept"].strip().upper()
            totals[dept] = round(totals.get(dept, 0.0) + sal, 2)
    return totals`,
        hints: [
          'Protege `float(row["salary"])` con `try / except (ValueError, TypeError): continue`.',
          'Descarta salarios negativos `if sal < 0: continue`.',
          'Acumula por `dept = row["dept"].strip().upper()` redondeando a 2 decimales.',
        ],
        cases: [
          { id: 'c1', label: 'Filas válidas y una corrupta', visible: true, inputs: { raw_csv: 'dept,salary\neng,2000\nops,N/A\nENG,1500.5\nops,-10\nops,900\n' }, expected: { ENG: 3500.5, OPS: 900.0 } },
          { id: 'c2', label: 'Solo cabecera', visible: true, inputs: { raw_csv: 'dept,salary\n' }, expected: {} },
          { id: 'c3', label: 'Salario cero válido', visible: false, inputs: { raw_csv: 'dept,salary\nhr,0\n' }, expected: { HR: 0.0 } },
          { id: 'c4', label: 'Espacios en departamento', visible: false, inputs: { raw_csv: 'dept,salary\n fin ,120.25\nFIN,79.75\n' }, expected: { FIN: 200.0 } },
        ],
      },
      {
        id: 's3-l43-q4',
        conceptId: 's3-l43-csv-json',
        role: 'debug',
        difficulty: 2,
        domain: 'sensores',
        title: 'Corregir comparación numérica sobre filas CSV',
        prompt: 'La función `high_temp_sensors(raw_csv, threshold)` lee un CSV con columnas `sensor,temp` y debe devolver una lista con los IDs de sensor cuya temperatura numérica sea estrictamente mayor que `threshold`. Corrige el bug de comparación de strings.',
        outputVar: 'return',
        entryPoint: 'high_temp_sensors',
        astRules: { requireWith: true },
        starterCode: `import csv
import io

def high_temp_sensors(raw_csv, threshold):
    alerts = []
    with io.StringIO(raw_csv) as f:
        for row in csv.DictReader(f):
            if row["temp"] > str(threshold):
                alerts.append(row["sensor"])
    return alerts`,
        solutionCode: `import csv
import io

def high_temp_sensors(raw_csv, threshold):
    alerts = []
    with io.StringIO(raw_csv) as f:
        for row in csv.DictReader(f):
            if float(row["temp"]) > threshold:
                alerts.append(row["sensor"])
    return alerts`,
        hints: [
          'Comparar strings `"9" > "30"` da `True` lexicográficamente porque `"9" > "3"`!',
          'Convierte `float(row["temp"])` antes de comparar con `threshold`.',
          'Así `9.0 > 30` da `False` y `100.0 > 30` da `True` correctamente.',
        ],
        cases: [
          { id: 'c1', label: 'Trampa lexicográfica 9 vs 30 y 100 vs 30', visible: true, inputs: { raw_csv: 'sensor,temp\nS1,9\nS2,35\nS3,100\nS4,30\n', threshold: 30 }, expected: ['S2', 'S3'] },
          { id: 'c2', label: 'Negativos', visible: true, inputs: { raw_csv: 'sensor,temp\nA,-5\nB,-20\n', threshold: -10 }, expected: ['A'] },
          { id: 'c3', label: 'Sin alertas', visible: false, inputs: { raw_csv: 'sensor,temp\nA,10\n', threshold: 20 }, expected: [] },
          { id: 'c4', label: 'Solo cabecera', visible: false, inputs: { raw_csv: 'sensor,temp\n', threshold: 0 }, expected: [] },
        ],
      },
      {
        id: 's3-l43-q5',
        conceptId: 's3-l43-csv-json',
        role: 'core',
        difficulty: 2,
        domain: 'logs_api',
        title: 'Serializar JSON canónico filtrando nulos',
        prompt: 'Define `canonical_json(raw_json)` que parsee `raw_json` con `json.loads` (devolviendo `None` si hay `json.JSONDecodeError` o si el resultado no es un `dict`), elimine las claves de primer nivel cuyo valor sea `None`, y lo vuelva a serializar con `json.dumps(..., sort_keys=True, separators=(",", ":"))`.',
        outputVar: 'return',
        entryPoint: 'canonical_json',
        astRules: { requireTry: true, forbidBareExcept: true },
        starterCode: `import json

def canonical_json(raw_json):
    pass`,
        solutionCode: `import json

def canonical_json(raw_json):
    try:
        parsed = json.loads(raw_json)
    except (json.JSONDecodeError, TypeError):
        return None
    if not isinstance(parsed, dict):
        return None
    cleaned = {k: v for k, v in parsed.items() if v is not None}
    return json.dumps(cleaned, sort_keys=True, separators=(",", ":"))`,
        hints: [
          'Captura `(json.JSONDecodeError, TypeError)` al llamar `json.loads(raw_json)`.',
          'Valida `isinstance(parsed, dict)` y filtra con `{k: v for k, v in parsed.items() if v is not None}`.',
          'Serializa con `json.dumps(cleaned, sort_keys=True, separators=(",", ":"))`.',
        ],
        cases: [
          { id: 'c1', label: 'Ordena claves y quita null', visible: true, inputs: { raw_json: '{"b": 0, "a": 1, "c": null}' }, expected: '{"a":1,"b":0}', isZeroTrapCase: true },
          { id: 'c2', label: 'JSON inválido', visible: true, inputs: { raw_json: '{broken' }, expected: null },
          { id: 'c3', label: 'Lista JSON no es dict', visible: false, inputs: { raw_json: '[1, 2, 3]' }, expected: null },
          { id: 'c4', label: 'Objeto vacío', visible: false, inputs: { raw_json: '{"x": null}' }, expected: '{}' },
        ],
      },
      {
        id: 's3-l43-q6',
        conceptId: 's3-l43-csv-json',
        role: 'review',
        difficulty: 3,
        domain: 'logistica',
        title: 'Convertir CSV filtrado a lista de diccionarios tipados',
        prompt: 'Define `load_active_products(raw_csv)` usando `with io.StringIO(raw_csv) as f:` y `csv.DictReader(f)` sobre columnas `sku,price,active`. Conserva únicamente filas donde `active.strip().lower() == "true"`, convirtiendo `price` a `float`, y devuelve una lista ordenada alfabéticamente por `"sku"` con diccionarios `{"sku": str, "price": float}`.',
        outputVar: 'return',
        entryPoint: 'load_active_products',
        astRules: { requireWith: true },
        starterCode: `import csv
import io

def load_active_products(raw_csv):
    pass`,
        solutionCode: `import csv
import io

def load_active_products(raw_csv):
    items = []
    with io.StringIO(raw_csv) as f:
        for row in csv.DictReader(f):
            if row["active"].strip().lower() == "true":
                items.append({
                    "sku": row["sku"].strip().upper(),
                    "price": float(row["price"]),
                })
    return sorted(items, key=lambda it: it["sku"])`,
        hints: [
          'Recuerda que en un CSV `"false"` es un string no vacío (truthy!): compara explícitamente `row["active"].strip().lower() == "true"`.',
          'Convierte `row["price"]` con `float(...)` y normaliza `sku` con `.strip().upper()`.',
          'Ordena al final con `sorted(items, key=lambda it: it["sku"])`.',
        ],
        cases: [
          { id: 'c1', label: 'Filtra "false" y ordena por SKU', visible: true, inputs: { raw_csv: 'sku,price,active\nb2,12.5,true\na1,4.0,false\na0,9.0,TRUE\n' }, expected: [{ sku: 'A0', price: 9.0 }, { sku: 'B2', price: 12.5 }] },
          { id: 'c2', label: 'Ninguno activo', visible: true, inputs: { raw_csv: 'sku,price,active\nx1,5.0,false\n' }, expected: [] },
          { id: 'c3', label: 'Solo cabecera', visible: false, inputs: { raw_csv: 'sku,price,active\n' }, expected: [] },
          { id: 'c4', label: 'Precio cero activo', visible: false, inputs: { raw_csv: 'sku,price,active\nfree,0,true\n' }, expected: [{ sku: 'FREE', price: 0.0 }] },
        ],
      },
    ],
  },

  // =========================================================================
  // L44: Debugging II: Bugs Silenciosos en Pipelines de Datos
  // =========================================================================
  {
    conceptId: 's3-l44-debugging-2',
    introMarkdown: [
      'Los bugs más caros en ingeniería de datos rara vez lanzan un `Traceback`: el pipeline termina con código `0`, pero **pierde registros, duplica cuentas, compara strings en vez de números, muta entradas ajenas o falla silenciosamente en un empate**.',
      'Para cazar bugs silenciosos en un pipeline de varias etapas, aplica el método de **bisección de invariantes**:\n1) Verifica tipos de entrada (¿llegaron strings desde CSV? ¿`None` en un sub-dict?).\n2) Comprueba qué pasa con listas vacías, `0`, negativos y claves repetidas.\n3) Revisa cada paso en `Paso a paso` para localizar exactamente en qué línea el dato real diverge de lo esperado.',
      'En esta lección de cierre de la Etapa 3 corregirás 6 bugs silenciosos inspirados en incidentes reales de producción.',
    ],
    mentalModelBox: {
      title: 'Modelo mental: auditoría de bugs silenciosos',
      points: [
        '**Colisión de claves**: `{item["group"]: item["val"] for ...}` sobrescribe y pierde registros del mismo grupo.',
        '**String truthiness en CSV**: `bool("false")` es `True`; `"9" > "10"` es `True`.',
        '**Mutación y empates**: revisa si mutaste la entrada, si `all([])` dio falso positivo, o si el ordenamiento rompió empates.',
      ],
    },
    workedExample: {
      title: 'Cazar un bug silencioso de colisión de claves en agregación',
      caption: 'Una dict comprehension sobrescribía montos repetidos; acumular con `.get(k, 0) + v` preserva todos los registros.',
      code: `def sum_by_user(rows):
    totals = {}
    for user, amount in rows:
        totals[user] = totals.get(user, 0) + amount
    return totals

result = sum_by_user([("ana", 10), ("bob", 5), ("ana", 15)])`,
      inputs: {},
    },
    quickRecap: 'Cuando un pipeline no lanza excepción pero falla casos borde, audita colisiones de claves, tipos desde CSV/JSON, truthiness de `"false"`/`0`, `all([])` y mutación entre pasos.',
    predictions: [
      {
        id: 's3-l44-p1',
        prompt: '¿Qué devuelve esta función cuando `rows = [("A", 10), ("A", 20)]`?',
        code: `def broken_totals(rows):
    return {k: v for k, v in rows}`,
        options: ['{"A": 30}', '{"A": 20}', '{"A": 10}', 'KeyError'],
        correctIndex: 1,
        explanation: 'La dict comprehension no acumula: sobrescribe `"A"` con el último valor (`20`), perdiendo silenciosamente los `10` anteriores.',
      },
      {
        id: 's3-l44-p2',
        prompt: '¿Qué devuelve `bool("false")` en Python cuando lees un campo booleano desde un CSV?',
        code: `flag = bool("false")`,
        options: ['False', 'True', 'None', 'ValueError'],
        correctIndex: 1,
        explanation: 'Cualquier string no vacío es truthy en Python, incluso `"false"` o `"0"`. Siempre compara `val.strip().lower() == "true"`.',
      },
    ],
    problems: [
      {
        id: 's3-l44-q1',
        conceptId: 's3-l44-debugging-2',
        role: 'debug',
        difficulty: 2,
        domain: 'logistica',
        title: 'Bug silencioso: pérdida de ventas por colisión en dict comprehension',
        prompt: 'La función `revenue_by_sku(lines)` recibe pares `[sku, amount]` y debe devolver el total acumulado por cada SKU (en mayúsculas), redondeado a 2 decimales. El código actual no lanza error, pero pierde ventas cuando un SKU aparece más de una vez. Corrígelo.',
        outputVar: 'return',
        entryPoint: 'revenue_by_sku',
        starterCode: `def revenue_by_sku(lines):
    return {sku.strip().upper(): round(amt, 2) for sku, amt in lines}`,
        solutionCode: `def revenue_by_sku(lines):
    totals = {}
    for sku, amt in lines:
        key = sku.strip().upper()
        totals[key] = round(totals.get(key, 0.0) + amt, 2)
    return totals`,
        hints: [
          'Una dict comprehension reemplaza el valor anterior cada vez que se repite una clave.',
          'Usa un bucle `for` acumulando con `totals[key] = round(totals.get(key, 0.0) + amt, 2)`.',
          'Normaliza `key = sku.strip().upper()` antes de acumular.',
        ],
        cases: [
          { id: 'c1', label: 'SKU repetido en distinta capitalización', visible: true, inputs: { lines: [['a1', 10.5], ['B2', 4.0], [' A1 ', 5.25]] }, expected: { A1: 15.75, B2: 4.0 } },
          { id: 'c2', label: 'Sin líneas', visible: true, inputs: { lines: [] }, expected: {} },
          { id: 'c3', label: 'Tres ventas del mismo SKU', visible: false, inputs: { lines: [['x', 0.1], ['X', 0.2], ['x', 0.3]] }, expected: { X: 0.6 } },
          { id: 'c4', label: 'SKU único', visible: false, inputs: { lines: [['Z9', 99.9]] }, expected: { Z9: 99.9 } },
        ],
      },
      {
        id: 's3-l44-q2',
        conceptId: 's3-l44-debugging-2',
        role: 'debug',
        difficulty: 2,
        domain: 'logs_api',
        title: 'Bug silencioso: filtro booleano roto sobre CSV',
        prompt: 'La función `count_enabled_flags(raw_csv)` lee un CSV `name,enabled` y debe contar cuántas filas tienen `enabled` igual a `"true"` (insensible a mayúsculas/espacios). El código actual cuenta mal las filas `"false"`. Corrígelo.',
        outputVar: 'return',
        entryPoint: 'count_enabled_flags',
        starterCode: `import csv
import io

def count_enabled_flags(raw_csv):
    with io.StringIO(raw_csv) as f:
        return sum(1 for row in csv.DictReader(f) if bool(row["enabled"]))`,
        solutionCode: `import csv
import io

def count_enabled_flags(raw_csv):
    with io.StringIO(raw_csv) as f:
        return sum(1 for row in csv.DictReader(f) if row["enabled"].strip().lower() == "true")`,
        hints: [
          '`bool("false")` evalúa a `True` porque `"false"` es un string no vacío!',
          'Compara explícitamente `row["enabled"].strip().lower() == "true"`.',
          'Respeta el uso de `with io.StringIO(raw_csv) as f:`.',
        ],
        cases: [
          { id: 'c1', label: 'Mezcla true y false', visible: true, inputs: { raw_csv: 'name,enabled\nf1,true\nf2,false\nf3, TRUE \n' }, expected: 2 },
          { id: 'c2', label: 'Todos false', visible: true, inputs: { raw_csv: 'name,enabled\na,false\nb,False\n' }, expected: 0 },
          { id: 'c3', label: 'Solo cabecera', visible: false, inputs: { raw_csv: 'name,enabled\n' }, expected: 0 },
          { id: 'c4', label: 'Valor vacío y true', visible: false, inputs: { raw_csv: 'name,enabled\nx,\ny,true\n' }, expected: 1 },
        ],
      },
      {
        id: 's3-l44-q3',
        conceptId: 's3-l44-debugging-2',
        role: 'debug',
        difficulty: 2,
        domain: 'sensores',
        title: 'Bug silencioso: validación vacua con all() y datos faltantes',
        prompt: 'La función `all_sensors_safe(sensors, max_temp)` debe devolver `True` únicamente si existe **al menos un sensor** con lectura `"temp"` no nula y **todos** los sensores tienen `"temp"` no nula y `<= max_temp`. Corrige los defectos del pipeline.',
        outputVar: 'return',
        entryPoint: 'all_sensors_safe',
        starterCode: `def all_sensors_safe(sensors, max_temp):
    valid = [s["temp"] for s in sensors if s.get("temp")]
    return all(t <= max_temp for t in valid)`,
        solutionCode: `def all_sensors_safe(sensors, max_temp):
    if not sensors:
        return False
    return all(s.get("temp") is not None and s["temp"] <= max_temp for s in sensors)`,
        hints: [
          'El código actual tiene 3 bugs silenciosos: (1) lista vacía da `True` por `all([])`; (2) ignora sensores con `"temp": None` en vez de fallar; (3) `if s.get("temp")` descarta `temp == 0`!',
          'Devuelve `False` si `not sensors`.',
          'Comprueba `all(s.get("temp") is not None and s["temp"] <= max_temp for s in sensors)`.',
        ],
        cases: [
          { id: 'c1', label: 'Sensor con None debe dar False', visible: true, inputs: { sensors: [{ temp: 20 }, { temp: null }], max_temp: 30 }, expected: false },
          { id: 'c2', label: 'Lista vacía debe dar False', visible: true, inputs: { sensors: [], max_temp: 30 }, expected: false },
          { id: 'c3', label: 'Temperatura 0 válida bajo tope', visible: false, inputs: { sensors: [{ temp: 0 }, { temp: 10 }], max_temp: 10 }, expected: true, isZeroTrapCase: true },
          { id: 'c4', label: 'Temperatura 0 con tope negativo debe dar False', visible: false, inputs: { sensors: [{ temp: 0 }], max_temp: -5 }, expected: false, isZeroTrapCase: true },
        ],
      },
      {
        id: 's3-l44-q4',
        conceptId: 's3-l44-debugging-2',
        role: 'debug',
        difficulty: 2,
        domain: 'nomina',
        title: 'Bug silencioso: orden de prioridad invertido y mutación',
        prompt: 'La función `top_earner_names(records, k)` debe devolver los nombres de los `k` empleados con mayor salario (desempatando alfabéticamente por `"name"` ascendente) sin modificar `records`. Corrige los errores silenciosos.',
        outputVar: 'return',
        entryPoint: 'top_earner_names',
        checkImmutability: true,
        starterCode: `def top_earner_names(records, k):
    records.sort(key=lambda r: (r["salary"], r["name"]), reverse=True)
    return [r["name"] for r in records[:k]]`,
        solutionCode: `def top_earner_names(records, k):
    if k <= 0:
        return []
    ranked = sorted(records, key=lambda r: (-r["salary"], r["name"]))
    return [r["name"] for r in ranked[:k]]`,
        hints: [
          '`records.sort(...)` mutaba la lista del llamador Y además `reverse=True` invertía el desempate de `"name"` (Z->A en lugar de A->Z)!',
          'Usa `sorted(records, key=lambda r: (-r["salary"], r["name"]))`.',
          'Añade la guarda `if k <= 0: return []`.',
        ],
        cases: [
          { id: 'c1', label: 'Empate desempatado A->Z', visible: true, inputs: { records: [{ name: 'Zoe', salary: 3000 }, { name: 'Ana', salary: 3000 }, { name: 'Bob', salary: 4500 }], k: 2 }, expected: ['Bob', 'Ana'] },
          { id: 'c2', label: 'k igual a 0', visible: true, inputs: { records: [{ name: 'Ana', salary: 2000 }], k: 0 }, expected: [] },
          { id: 'c3', label: 'Lista vacía', visible: false, inputs: { records: [], k: 3 }, expected: [] },
          { id: 'c4', label: 'Todos empatados', visible: false, inputs: { records: [{ name: 'Cid', salary: 1000 }, { name: 'Ana', salary: 1000 }, { name: 'Bob', salary: 1000 }], k: 2 }, expected: ['Ana', 'Bob'] },
        ],
      },
      {
        id: 's3-l44-q5',
        conceptId: 's3-l44-debugging-2',
        role: 'debug',
        difficulty: 3,
        domain: 'logs_api',
        title: 'Bug silencioso: excepciones silenciadas y mutación compartida en normalizador',
        prompt: 'La función `normalize_events(raw_json_list)` recibe una lista de strings JSON. Debe parsear cada objeto válido (`dict`), devolver una **nueva lista** de diccionarios con `"tags"` normalizadas a minúsculas (o `[]` si faltan) y omitir únicamente los strings con JSON inválido (`json.JSONDecodeError`), sin compartir listas entre registros. Corrige todos los defectos.',
        outputVar: 'return',
        entryPoint: 'normalize_events',
        astRules: { requireTry: true, forbidBareExcept: true },
        starterCode: `import json

DEFAULT_TAGS = []

def normalize_events(raw_json_list):
    out = []
    for raw in raw_json_list:
        try:
            obj = json.loads(raw)
            tags = obj.get("tags", DEFAULT_TAGS)
            clean_tags = [t.lower() for t in tags]
            obj["tags"] = clean_tags
            out.append(obj)
        except Exception:
            continue
    return out`,
        solutionCode: `import json

def normalize_events(raw_json_list):
    out = []
    for raw in raw_json_list:
        try:
            obj = json.loads(raw)
        except (json.JSONDecodeError, TypeError):
            continue
        if not isinstance(obj, dict):
            continue
        raw_tags = obj.get("tags") or []
        clean_tags = [t.strip().lower() for t in raw_tags if isinstance(t, str) and t.strip()]
        out.append(obj | {"tags": clean_tags})
    return out`,
        hints: [
          'El código tenía `except Exception:` amplio y fallaba silenciosamente si `obj` era una lista JSON o si `"tags"` era `None` (al hacer `for t in None` -> `TypeError` tragado por `except Exception:`)!',
          'Deja solo `json.loads(raw)` en el `try` con `except (json.JSONDecodeError, TypeError):`.',
          'Valida `isinstance(obj, dict)` y maneja `obj.get("tags") or []` limpiando cada string.',
        ],
        cases: [
          { id: 'c1', label: 'Tags en None no debe descartar evento', visible: true, inputs: { raw_json_list: ['{"id": 1, "tags": null}', '{"id": 2, "tags": ["API", " Db "]}', '{bad'] }, expected: [{ id: 1, tags: [] }, { id: 2, tags: ['api', 'db'] }] },
          { id: 'c2', label: 'Ignora JSON que no es objeto', visible: true, inputs: { raw_json_list: ['[1, 2]', '{"id": 3}'] }, expected: [{ id: 3, tags: [] }] },
          { id: 'c3', label: 'Lista vacía', visible: false, inputs: { raw_json_list: [] }, expected: [] },
          { id: 'c4', label: 'Tags vacías filtradas', visible: false, inputs: { raw_json_list: ['{"id": 4, "tags": ["", "  ", "OK"]}'] }, expected: [{ id: 4, tags: ['ok'] }] },
        ],
      },
      {
        id: 's3-l44-q6',
        conceptId: 's3-l44-debugging-2',
        role: 'debug',
        difficulty: 3,
        domain: 'logistica',
        title: 'Bug silencioso: pipeline completo de conciliación CSV + JSON',
        prompt: 'La función `reconcile_manifest(manifest_csv, scanned_json)` recibe un CSV `sku,expected_qty` y un JSON `{"sku": scanned_qty}`. Debe devolver una lista ordenada alfabéticamente por `"sku"` de los SKUs donde `scanned_qty < expected_qty` (tratando SKUs ausentes del JSON como `0`). Corrige todos los errores silenciosos del pipeline.',
        outputVar: 'return',
        entryPoint: 'reconcile_manifest',
        astRules: { requireWith: true },
        starterCode: `import csv
import io
import json

def reconcile_manifest(manifest_csv, scanned_json):
    scanned = json.loads(scanned_json)
    shortages = []
    with io.StringIO(manifest_csv) as f:
        for row in csv.DictReader(f):
            sku = row["sku"]
            expected = row["expected_qty"]
            got = scanned.get(sku) or 0
            if str(got) < expected:
                shortages.append(sku)
    return shortages`,
        solutionCode: `import csv
import io
import json

def reconcile_manifest(manifest_csv, scanned_json):
    scanned = json.loads(scanned_json)
    shortages = []
    with io.StringIO(manifest_csv) as f:
        for row in csv.DictReader(f):
            sku = row["sku"].strip()
            expected = int(row["expected_qty"])
            got = int(scanned.get(sku, 0))
            if got < expected:
                shortages.append(sku)
    return sorted(shortages)`,
        hints: [
          'Hay 3 bugs silenciosos: (1) comparaba `str(got) < expected` lexicográficamente (`"10" < "2"` es `True`!); (2) no ordenaba la lista `shortages`; (3) no limpiaba espacios en `row["sku"]`.',
          'Convierte `expected = int(row["expected_qty"])` y `got = int(scanned.get(sku, 0))`.',
          'Devuelve `sorted(shortages)`.',
        ],
        cases: [
          { id: 'c1', label: 'Trampa 10 vs 2 y faltante', visible: true, inputs: { manifest_csv: 'sku,expected_qty\nB2,2\nA1,5\nC3,10\n', scanned_json: '{"B2": 10, "A1": 3}' }, expected: ['A1', 'C3'] },
          { id: 'c2', label: 'Conciliación completa', visible: true, inputs: { manifest_csv: 'sku,expected_qty\nX1,4\n', scanned_json: '{"X1": 4}' }, expected: [] },
          { id: 'c3', label: 'Sobreescaneo no es faltante', visible: false, inputs: { manifest_csv: 'sku,expected_qty\nA,2\n', scanned_json: '{"A": 12}' }, expected: [] },
          { id: 'c4', label: 'Solo cabecera', visible: false, inputs: { manifest_csv: 'sku,expected_qty\n', scanned_json: '{}' }, expected: [] },
        ],
      },
    ],
  },
];
