import type { ProblemSpec } from '../../types/domain';

/**
 * Stage 1 Synthesis Problems (Mixed Review / Stage Checkpoints).
 * All Python code and domain tokens are in idiomatic English; instructions & hints are in Spanish.
 */
export const STAGE1_SYNTHESIS_PROBLEMS: ProblemSpec[] = [
  {
    id: 's1-syn-01',
    conceptId: 'stage1-synthesis',
    relatedConcepts: ['s1-l06-metodos-texto', 's1-l10-none-identidad', 's1-l13-conversiones', 's1-l04-fstrings'],
    role: 'synthesis',
    difficulty: 3,
    domain: 'logistica',
    title: 'Síntesis 1: Etiqueta de cobro desde registro crudo',
    prompt:
      'Recibes `raw_price` (`str` o `None`, ej. `" $80.00 "`) y `discount` (`int` o `None`, puede ser `0`). Si `raw_price` es `None` o queda vacío tras limpiar, guarda `"INVALID"` en `ticket`. Si es válido, limpia `"$"` y `","`, convierte a `float`, aplica el descuento (si es `None`, usa `0`) y devuelve un f-string `"TOTAL: $<monto con 2 decimales>"`.',
    outputVar: 'ticket',
    starterCode: `# Inputs: raw_price (str or None), discount (int or None)
`,
    solutionCode: `if raw_price is None or not raw_price.strip():
    ticket = "INVALID"
else:
    base = float(raw_price.strip().replace("$", "").replace(",", ""))
    applied = 0 if discount is None else discount
    final_amount = base * (1 - applied / 100)
    ticket = f"TOTAL: \${final_amount:.2f}"`,
    hints: [
      'Valida primero si `raw_price is None` o si `raw_price.strip()` queda vacío.',
      'Respeta `discount = 0` usando `is None`, no `discount or 0`.',
      'Calcula `final_amount = base * (1 - applied / 100)` y formatea con `f"TOTAL: ${final_amount:.2f}"`.',
    ],
    cases: [
      { id: 'v1', label: 'Registro completo con 10%', visible: true, inputs: { raw_price: ' $120.00 ', discount: 10 }, expected: 'TOTAL: $108.00' },
      { id: 'v2', label: 'Precio nulo', visible: true, inputs: { raw_price: null, discount: 10 }, expected: 'INVALID' },
      { id: 'h1', label: 'Descuento 0 explícito', visible: false, inputs: { raw_price: '$1,000.50', discount: 0 }, expected: 'TOTAL: $1000.50', isZeroTrapCase: true },
      { id: 'h2', label: 'Precio solo espacios', visible: false, inputs: { raw_price: '   ', discount: null }, expected: 'INVALID' },
    ],
  },
  {
    id: 's1-syn-02',
    conceptId: 'stage1-synthesis',
    relatedConcepts: ['s1-l05-slicing', 's1-l06-metodos-texto', 's1-l11-condicionales', 's1-l13-conversiones'],
    role: 'synthesis',
    difficulty: 3,
    domain: 'logs_api',
    title: 'Síntesis 2: Clasificador de línea de log HTTP',
    prompt:
      'Recibes `line` (`str` o `None`, ej. `"  503 /api/pay  "`). Si `line` es `None`, guarda `"INVALID"` en `category`. Si no, limpia bordes, extrae los primeros 3 caracteres y valida que sean 3 dígitos. Si no lo son, `"INVALID"`. Si lo son: `200..299` → `"OK"`, `400..499` → `"CLIENT_ERR"`, `500..599` → `"SERVER_ERR"`, otro número → `"OTHER"`.',
    outputVar: 'category',
    starterCode: `# Inputs: line (str or None)
`,
    solutionCode: `if line is None:
    category = "INVALID"
else:
    cleaned = line.strip()
    prefix = cleaned[:3]
    if len(prefix) == 3 and prefix.isdigit():
        code = int(prefix)
        if 200 <= code <= 299:
            category = "OK"
        elif 400 <= code <= 499:
            category = "CLIENT_ERR"
        elif 500 <= code <= 599:
            category = "SERVER_ERR"
        else:
            category = "OTHER"
    else:
        category = "INVALID"`,
    hints: [
      'Comprueba `line is None` primero; luego extrae `prefix = line.strip()[:3]`.',
      'Valida `len(prefix) == 3 and prefix.isdigit()` antes de llamar `int(prefix)`.',
      'Clasifica el entero con rangos encadenados `200 <= code <= 299`, etc.',
    ],
    cases: [
      { id: 'v1', label: 'Error servidor 503', visible: true, inputs: { line: '  503 /api/pay  ' }, expected: 'SERVER_ERR' },
      { id: 'v2', label: 'Log 200', visible: true, inputs: { line: '200 /health' }, expected: 'OK' },
      { id: 'h1', label: 'Log sin código', visible: false, inputs: { line: 'WARN disk full' }, expected: 'INVALID' },
      { id: 'h2', label: 'Línea None', visible: false, inputs: { line: null }, expected: 'INVALID' },
      { id: 'h3', label: 'Redirección 301', visible: false, inputs: { line: '301 /old' }, expected: 'OTHER' },
    ],
  },
  {
    id: 's1-syn-03',
    conceptId: 'stage1-synthesis',
    relatedConcepts: ['s1-l02-numeros', 's1-l08-logica-cortocircuito', 's1-l10-none-identidad', 's1-l12-guardas-ternario'],
    role: 'synthesis',
    difficulty: 3,
    domain: 'sensores',
    title: 'Síntesis 3: Detector de anomalía en sensores',
    prompt:
      'Un panel recibe `curr_reading` (`float` o `None`), `base_reading` (`float` o `None`) y `in_calibration` (`bool`). Guarda `True` en `trigger_alarm` únicamente si: NO está en calibración, ninguna lectura es `None`, `base_reading` no es cero y la variación relativa (diferencia absoluta dividida entre el valor absoluto de `base_reading`) supera estrictamente el 25% (`0.25`).',
    outputVar: 'trigger_alarm',
    starterCode: `# Inputs: curr_reading, base_reading (float or None), in_calibration (bool)
`,
    solutionCode: `trigger_alarm = (
    not in_calibration
    and curr_reading is not None
    and base_reading is not None
    and base_reading != 0
    and (abs(curr_reading - base_reading) / abs(base_reading)) > 0.25
)`,
    hints: [
      'Ordena las guardas por cortocircuito: primero `not in_calibration`, luego los dos `is not None`, luego `base_reading != 0`, y al final la división.',
      'Usa `abs(...)` en numerador y denominador por si `base_reading` es negativa.',
      'Combina todas las condiciones con `and` en una expresión booleana.',
    ],
    cases: [
      { id: 'v1', label: 'Desviación del 30%', visible: true, inputs: { curr_reading: 130.0, base_reading: 100.0, in_calibration: false }, expected: true },
      { id: 'v2', label: 'En calibración (ignorar)', visible: true, inputs: { curr_reading: 200.0, base_reading: 100.0, in_calibration: true }, expected: false },
      { id: 'h1', label: 'Base cero (proteger división)', visible: false, inputs: { curr_reading: 10.0, base_reading: 0.0, in_calibration: false }, expected: false },
      { id: 'h2', label: 'Lectura actual 0.0 (100% caída)', visible: false, inputs: { curr_reading: 0.0, base_reading: 20.0, in_calibration: false }, expected: true, isZeroTrapCase: true },
      { id: 'h3', label: 'Base None', visible: false, inputs: { curr_reading: 20.0, base_reading: null, in_calibration: false }, expected: false },
    ],
  },
  {
    id: 's1-syn-04',
    conceptId: 'stage1-synthesis',
    relatedConcepts: ['s1-l02-numeros', 's1-l04-fstrings', 's1-l11-condicionales', 's1-l12-guardas-ternario'],
    role: 'synthesis',
    difficulty: 3,
    domain: 'logistica',
    title: 'Síntesis 4: Resumen de empaque de almacén',
    prompt:
      'Dados `units` (`int >= 0`) y `per_box` (`int > 0`), calcula cuántas cajas llenas salen y cuántas unidades quedan sueltas. Construye `pack_summary` con un f-string:\n- Si `units == 0` → `"Empty"`\n- Si no sobran sueltas → `"<boxes> full box"` (si `boxes == 1`) o `"<boxes> full boxes"`\n- Si sobran sueltas → `"<boxes> box(es) + <loose> loose"` (usa `"box"` si `boxes == 1`, si no `"boxes"`).',
    outputVar: 'pack_summary',
    starterCode: `# Inputs: units (int), per_box (int)
`,
    solutionCode: `if units == 0:
    pack_summary = "Empty"
else:
    boxes = units // per_box
    loose = units % per_box
    box_word = "box" if boxes == 1 else "boxes"
    if loose == 0:
        pack_summary = f"{boxes} full {box_word}"
    else:
        pack_summary = f"{boxes} {box_word} + {loose} loose"`,
    hints: [
      'Usa `//` para `boxes` y `%` para `loose`.',
      'Usa un ternario para pluralizar `box_word = "box" if boxes == 1 else "boxes"`.',
      'Maneja primero la guarda `if units == 0:`.',
    ],
    cases: [
      { id: 'v1', label: 'Cajas + 1 suelta', visible: true, inputs: { units: 25, per_box: 12 }, expected: '2 boxes + 1 loose' },
      { id: 'v2', label: '1 caja exacta', visible: true, inputs: { units: 12, per_box: 12 }, expected: '1 full box' },
      { id: 'h1', label: 'Cero unidades', visible: false, inputs: { units: 0, per_box: 10 }, expected: 'Empty' },
      { id: 'h2', label: '0 cajas + 3 sueltas', visible: false, inputs: { units: 3, per_box: 10 }, expected: '0 boxes + 3 loose' },
    ],
  },
  {
    id: 's1-syn-05',
    conceptId: 'stage1-synthesis',
    relatedConcepts: ['s1-l05-slicing', 's1-l06-metodos-texto', 's1-l08-logica-cortocircuito', 's1-l10-none-identidad'],
    role: 'synthesis',
    difficulty: 3,
    domain: 'nomina',
    title: 'Síntesis 5: Enmascarador seguro de correo corporativo',
    prompt:
      'Recibes `email` (`str` o `None`). Si es `None`, no contiene `"@"` o no hay caracteres antes de `"@"` al limpiar espacios extremos, guarda `"INVALID"` en `safe_email`. Si es válido, límpialo, pásalo a minúsculas y enmascáralo dejando solo la primera letra del usuario, `"***"` y el dominio con `"@"` incluido (ej. `"  Alice@Corp.IO "` → `"a***@corp.io"`).',
    outputVar: 'safe_email',
    starterCode: `# Inputs: email (str or None)
`,
    solutionCode: `if email is None:
    safe_email = "INVALID"
else:
    cleaned = email.strip().lower()
    at_pos = cleaned.find("@")
    if at_pos <= 0:
        safe_email = "INVALID"
    else:
        safe_email = f"{cleaned[0]}***{cleaned[at_pos:]}"`,
    hints: [
      'Usa `at_pos = cleaned.find("@")`. Si devuelve `-1` o `0`, el correo es inválido.',
      'El primer carácter es `cleaned[0]` y el dominio con `@` incluido es `cleaned[at_pos:]`.',
      'Combínalos con `f"{cleaned[0]}***{cleaned[at_pos:]}"`.',
    ],
    cases: [
      { id: 'v1', label: 'Correo corporativo', visible: true, inputs: { email: '  Alice@Corp.IO ' }, expected: 'a***@corp.io' },
      { id: 'v2', label: 'Sin arroba', visible: true, inputs: { email: 'missing-at.com' }, expected: 'INVALID' },
      { id: 'h1', label: 'Nada antes de arroba', visible: false, inputs: { email: '@corp.io' }, expected: 'INVALID' },
      { id: 'h2', label: 'Correo None', visible: false, inputs: { email: null }, expected: 'INVALID' },
    ],
  },
  {
    id: 's1-syn-06',
    conceptId: 'stage1-synthesis',
    relatedConcepts: ['s1-l09-truthiness', 's1-l10-none-identidad', 's1-l11-condicionales', 's1-l13-conversiones', 's1-l14-debugging-1'],
    role: 'synthesis',
    difficulty: 3,
    domain: 'nomina',
    title: 'Síntesis 6: Validador integral de nómina diaria',
    prompt:
      'Recibes `raw_hours` (`str` o `None`) y `hourly_rate` (`float` o `None`). Calcula `daily_pay`:\n1. Si cualquiera es `None`, guarda `"DATA_ERROR"`.\n2. Limpia `raw_hours`; si no representa un entero no negativo válido, guarda `"HOURS_ERROR"`.\n3. Convierte a entero `hours`. Si `hours > 16` o `hourly_rate <= 0`, guarda `"OUT_OF_RANGE"`.\n4. Las primeras 8 horas se pagan a tarifa normal; las horas por encima de 8 se pagan al `1.5x`. Redondea el total a 2 decimales.',
    outputVar: 'daily_pay',
    starterCode: `# Inputs: raw_hours (str or None), hourly_rate (float or None)
`,
    solutionCode: `if raw_hours is None or hourly_rate is None:
    daily_pay = "DATA_ERROR"
else:
    cleaned = raw_hours.strip()
    if not cleaned.isdigit():
        daily_pay = "HOURS_ERROR"
    else:
        hours = int(cleaned)
        if hours > 16 or hourly_rate <= 0:
            daily_pay = "OUT_OF_RANGE"
        elif hours <= 8:
            daily_pay = round(hours * hourly_rate, 2)
        else:
            overtime = hours - 8
            daily_pay = round(8 * hourly_rate + overtime * hourly_rate * 1.5, 2)`,
    hints: [
      'Aplica las guardas en orden: primero `None`, luego `.isdigit()`, luego rangos.',
      'Si `hours <= 8`, paga `hours * hourly_rate`; si `hours > 8`, las primeras 8 a tarifa normal y `(hours - 8)` por `hourly_rate * 1.5`.',
      'Recuerda que `"0"` horas trabajadas es válido y debe pagar `0.0`.',
    ],
    cases: [
      { id: 'v1', label: 'Jornada con 2h extra', visible: true, inputs: { raw_hours: ' 10 ', hourly_rate: 20.0 }, expected: 220.0, approx: true },
      { id: 'v2', label: 'Horas inválidas', visible: true, inputs: { raw_hours: 'eight', hourly_rate: 20.0 }, expected: 'HOURS_ERROR' },
      { id: 'h1', label: 'Cero horas válidas', visible: false, inputs: { raw_hours: '0', hourly_rate: 25.0 }, expected: 0.0, approx: true, isZeroTrapCase: true },
      { id: 'h2', label: 'Exceso de horas (>16)', visible: false, inputs: { raw_hours: '20', hourly_rate: 20.0 }, expected: 'OUT_OF_RANGE' },
      { id: 'h3', label: 'Tarifa None', visible: false, inputs: { raw_hours: '8', hourly_rate: null }, expected: 'DATA_ERROR' },
    ],
  },
];
