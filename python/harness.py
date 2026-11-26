"""
PyMaxx — 4-Layer Python Grader & Visual Memory Tracer (Stages 1 & 2+).
Supports both script/variable mode (Stage 1) and function mode with immutability,
mutable-default, tuple/set strict typing, and plain-language Spanish diagnostics (Stage 2+).
Runs identically inside Pyodide (browser Web Worker) and local CPython (CI validator).
"""
from __future__ import annotations

import ast
import copy
import difflib
import io
import json
import math
import re
import sys
import traceback
from contextlib import redirect_stdout
from typing import Any

BUILTINS_WATCH = {
    "str", "int", "float", "bool", "len", "round", "min", "max", "sum", "abs", "list", "dict", "set", "tuple", "type", "range"
}

STRING_MUTATION_LIKE_METHODS = {
    "strip", "lstrip", "rstrip", "lower", "upper", "title", "capitalize", "replace", "split", "swapcase", "casefold"
}

LIST_INPLACE_NONE_METHODS = {
    "append", "extend", "insert", "remove", "sort", "reverse", "clear"
}

DIAGNOSTIC_CATALOG = {
    "SYNTAX_MISSING_COLON": (
        "Falta el carácter ':' al final de la cabecera",
        "En Python, cabeceras como `if`, `elif`, `else`, `for`, `while` o `def` deben terminar siempre con dos puntos `:` antes del bloque indentado."
    ),
    "SYNTAX_ASSIGN_IN_CONDITION": (
        "Usaste '=' (asignación) dentro de una condición",
        "Un solo `=` asigna un valor a una variable. Para comparar igualdad dentro de un `if` o `while` usa doble igual `==`."
    ),
    "SYNTAX_INDENTATION": (
        "Error de indentación (espacios al inicio de línea)",
        "Python agrupa bloques usando sangría consistente (4 espacios). Revisa la alineación dentro de `def`, `if`, `for` o `while`."
    ),
    "SYNTAX_GENERIC": (
        "Error de sintaxis en tu código Python",
        "Python no pudo interpretar la estructura de esa línea. Revisa paréntesis, corchetes, comillas sin cerrar o símbolos faltantes."
    ),
    "PRINT_INSTEAD_OF_ASSIGNMENT": (
        "Imprimiste el resultado con print() en lugar de guardarlo",
        "`print()` solo muestra texto en la consola, pero el ejercicio espera que guardes el resultado en la variable de salida indicada."
    ),
    "PRINT_INSTEAD_OF_RETURN": (
        "Imprimiste el resultado con print() pero la función devolvió None",
        "Tu función mostró el resultado en consola con `print()`, pero sin `return` una función en Python devuelve `None`. Usa `return` para entregar el valor."
    ),
    "MISSING_FUNCTION_DEF": (
        "No se encontró la función esperada",
        "Asegúrate de definir la función exactamente con el nombre pedido (`def nombre(...):`), respetando minúsculas y guiones bajos."
    ),
    "MISSING_OUTPUT_VARIABLE": (
        "No se definió la variable de salida esperada",
        "Asegúrate de asignar tu respuesta final exactamente al nombre de variable pedido en el enunciado."
    ),
    "HARDCODED_INPUT_OVERWRITE": (
        "Sobrescribiste una variable de entrada con un valor fijo",
        "Las variables de entrada ya vienen cargadas para cada caso de prueba (incluidos los casos ocultos). Úsalas directamente sin sobrescribirlas con constantes."
    ),
    "STRING_METHOD_NOT_ASSIGNED": (
        "Los strings son inmutables: llamaste un método sin guardar su resultado",
        "Métodos como `.strip()`, `.lower()` o `.replace()` NO modifican el string original; devuelven un string nuevo que debes asignar."
    ),
    "LIST_METHOD_RETURNS_NONE": (
        "Ese método de lista modifica en sitio y devuelve None",
        "Métodos como `.append()`, `.extend()`, `.sort()` o `.reverse()` modifican la lista directamente y siempre retornan `None`. Llámalos sin asignar su resultado (`items.append(x)`, no `items = items.append(x)`)."
    ),
    "MUTABLE_DEFAULT_ARG": (
        "Trampa de argumento mutable por defecto",
        "Usaste una lista (`[]`), diccionario (`{}`) o conjunto como valor por defecto en `def`. En Python ese objeto se crea UNA sola vez y se comparte entre todas las llamadas. Usa `None` por defecto y crea la colección dentro de la función."
    ),
    "UNEXPECTED_INPUT_MUTATION": (
        "Tu función mutó un argumento mutable de entrada",
        "La lista o diccionario que recibiste como parámetro fue modificado en sitio. Trabaja sobre una copia (`.copy()` / `copy.deepcopy()`) o construye una estructura nueva para no alterar los datos del llamador."
    ),
    "EMPTY_CURLY_DICT_NOT_SET": (
        "`{}` crea un diccionario vacío, no un set",
        "En Python, las llaves vacías `{}` siempre crean un `dict`. Para crear un conjunto vacío usa `set()`."
    ),
    "EXPECTED_TUPLE_GOT_LIST": (
        "Devolviste una lista en lugar de una tupla",
        "Los valores coinciden, pero este ejercicio espera una `tuple` inmutable (por ejemplo `(a, b)`), no una `list` (`[a, b]`)."
    ),
    "EXPECTED_SET_GOT_LIST": (
        "Devolviste una lista en lugar de un conjunto (set)",
        "Los elementos coinciden, pero el ejercicio espera un `set` (`{...}` o `set(...)`), no una `list`."
    ),
    "MISSING_FSTRING_PREFIX": (
        "Falta el prefijo f antes de las comillas del f-string",
        "Tu resultado contiene llaves literales `{...}`. Para que Python evalúe las variables dentro de las llaves, escribe `f\"...\"`."
    ),
    "OR_LITERAL_ALWAYS_TRUTHY": (
        "Trampa con 'or': un valor literal siempre evalúa a True",
        "Escribir `x == 'a' or 'b'` se evalúa como `(x == 'a') or ('b')`, que siempre es truthy. Repite la comparación: `x == 'a' or x == 'b'`."
    ),
    "EQUALITY_WITH_NONE": (
        "Usa 'is None' o 'is not None' en lugar de '==' / '!='",
        "En Python, `None` es un objeto único (singleton). La forma idiomática y segura de comprobar ausencia de valor es `valor is None` o `valor is not None`."
    ),
    "FLOAT_DIVISION_INSTEAD_OF_FLOOR": (
        "Usaste división real '/' en lugar de división entera '//'",
        "El operador `/` siempre produce un `float`, incluso si la división es exacta. Cuando necesites un cociente entero, usa `//`."
    ),
    "FALSY_ZERO_TRAP": (
        "Trampa de truthiness: tu código trató 0 (o 0.0) como si faltara el dato",
        "En Python, `0` y `0.0` son falsy, así que `if value:` los descarta igual que a `None`. Cuando `0` sea un dato válido, comprueba explícitamente `is not None`."
    ),
    "BUILTIN_SHADOWED": (
        "Sobrescribiste un nombre integrado de Python",
        "Evita nombrar variables como funciones o tipos integrados (`str`, `int`, `len`, `list`, `dict`, `set`, `sum`, `min`, `max`), porque ocultas el builtin original."
    ),
    "AST_REQUIRED_FSTRING": (
        "Esta lección evalúa el uso de un f-string",
        "Usa un f-string (`f\"...\"`) para construir el texto."
    ),
    "AST_REQUIRED_SLICE": (
        "Esta lección evalúa el uso de slicing",
        "Extrae la subsecuencia con sintaxis de slice `[start:stop]` o `[start:stop:step]`."
    ),
    "AST_REQUIRED_TERNARY": (
        "Usa una expresión condicional (ternario)",
        "Resuelve el cálculo usando la expresión condicional de una línea: `a if condition else b`."
    ),
    "AST_REQUIRED_FOR": (
        "Esta lección evalúa el uso de un bucle for",
        "Resuelve el problema recorriendo la colección con un bucle `for`."
    ),
    "AST_REQUIRED_WHILE": (
        "Esta lección evalúa el uso de un bucle while",
        "Resuelve el problema usando un bucle `while` con condición de parada segura."
    ),
    "AST_REQUIRED_RANGE": (
        "Esta lección evalúa el uso de range()",
        "Genera la secuencia numérica o los índices usando `range(...)`."
    ),
    "AST_REQUIRED_ENUMERATE": (
        "Esta lección evalúa el uso de enumerate()",
        "Usa `enumerate(...)` para obtener índice y elemento juntos de forma idiomática."
    ),
    "AST_REQUIRED_ZIP": (
        "Esta lección evalúa el uso de zip()",
        "Usa `zip(...)` para recorrer las secuencias en paralelo."
    ),
    "AST_REQUIRED_SET": (
        "Esta lección evalúa el uso de conjuntos (set)",
        "Usa un `set` (`set(...)` o `{...}`) para aprovechar unicidad y operaciones de conjuntos."
    ),
    "BARE_OR_BROAD_EXCEPT": (
        "Evita capturar excepciones de forma demasiado amplia (`except:` o `except Exception:`)",
        "Capturar todas las excepciones oculta errores de programación reales (`NameError`, `TypeError`, etc.). Captura únicamente las excepciones específicas esperadas (por ejemplo `except ValueError:` o `except (KeyError, TypeError):`)."
    ),
    "AST_REQUIRED_LIST_COMP": (
        "Esta lección evalúa el uso de una list comprehension",
        "Resuelve la transformación/filtrado usando una list comprehension `[expr for item in seq ...]`."
    ),
    "AST_REQUIRED_DICT_COMP": (
        "Esta lección evalúa el uso de una dict comprehension",
        "Construye el diccionario usando una dict comprehension `{k: v for ...}`."
    ),
    "AST_REQUIRED_SET_COMP": (
        "Esta lección evalúa el uso de una set comprehension",
        "Construye el conjunto usando una set comprehension `{expr for ...}`."
    ),
    "AST_REQUIRED_LAMBDA": (
        "Esta lección evalúa el uso de una función lambda",
        "Usa una función anónima `lambda ...:` como clave de ordenamiento o transformación."
    ),
    "AST_REQUIRED_TRY": (
        "Esta lección evalúa manejo de excepciones con try / except",
        "Protege la operación riesgosa con un bloque `try / except` específico."
    ),
    "AST_REQUIRED_WITH": (
        "Esta lección evalúa el uso de un context manager con with",
        "Usa `with ... as ...:` para gestionar y cerrar el recurso automáticamente."
    ),
    "AST_REQUIRED_STAR_ARGS": (
        "Esta lección evalúa el uso de *args o **kwargs",
        "Declara parámetros variádicos (`*args` y/o `**kwargs`) en la firma de la función."
    ),
    "EXPECTED_EXCEPTION_NOT_RAISED": (
        "Se esperaba que tu función lanzara una excepción",
        "Para este caso de entrada inválida, la función debe validar los datos y lanzar la excepción pedida con `raise` en lugar de devolver un valor."
    ),
    "WRONG_EXCEPTION_TYPE": (
        "Se lanzó un tipo de excepción distinto al esperado",
        "Tu función lanzó un error, pero no es el tipo de excepción especificado en el enunciado."
    ),
    "AST_FORBIDDEN_CONSTRUCT": (
        "Usaste un constructo no permitido en este ejercicio",
        "Este ejercicio busca practicar los fundamentos de esta etapa sin recurrir a ese constructo."
    ),
}


def _safe_repr(val: Any, max_len: int = 120) -> str:
    try:
        r = repr(val)
    except Exception:
        r = "<object>"
    if len(r) > max_len:
        return r[: max_len - 3] + "..."
    return r


def _values_equal(
    actual: Any,
    expected: Any,
    approx: bool = False,
    return_type: str = "any",
    _top_level: bool = True,
) -> bool:
    if return_type == "tuple":
        if not isinstance(actual, tuple):
            return False
        if not isinstance(expected, (list, tuple)) or len(actual) != len(expected):
            return False
        return all(_values_equal(a, e, approx, "any", False) for a, e in zip(actual, expected))

    if return_type == "set":
        if not isinstance(actual, set):
            return False
        if not isinstance(expected, (list, set, tuple)):
            return False
        return actual == set(expected)

    if isinstance(expected, bool) or isinstance(actual, bool):
        return type(actual) is type(expected) and actual == expected
    if (approx or not _top_level) and isinstance(expected, (int, float)) and isinstance(actual, (int, float)):
        return math.isclose(float(actual), float(expected), rel_tol=1e-6, abs_tol=1e-6)
    if _top_level and isinstance(expected, int) and isinstance(actual, float):
        return False
    if isinstance(expected, list) and isinstance(actual, list):
        if len(expected) != len(actual):
            return False
        return all(_values_equal(a, e, approx, "any", False) for a, e in zip(actual, expected))
    if not _top_level and isinstance(expected, list) and isinstance(actual, tuple):
        if len(expected) != len(actual):
            return False
        return all(_values_equal(a, e, approx, "any", False) for a, e in zip(actual, expected))
    if isinstance(expected, tuple) and isinstance(actual, tuple):
        if len(expected) != len(actual):
            return False
        return all(_values_equal(a, e, approx, "any", False) for a, e in zip(actual, expected))
    if isinstance(expected, dict) and isinstance(actual, dict):
        if set(expected.keys()) != set(actual.keys()):
            return False
        return all(_values_equal(actual[k], expected[k], approx, "any", False) for k in expected)
    return actual == expected


def _diagnose_syntax_error(err: SyntaxError, user_code: str) -> tuple[str, str, str, int | None]:
    lineno = err.lineno
    lines = user_code.splitlines()
    bad_line = lines[lineno - 1].strip() if lineno and 1 <= lineno <= len(lines) else ""
    msg = (err.msg or "").lower()

    if isinstance(err, (IndentationError, TabError)) or "indent" in msg:
        title, expl = DIAGNOSTIC_CATALOG["SYNTAX_INDENTATION"]
        return "SYNTAX_INDENTATION", title, f"{expl} (Línea {lineno}: `{bad_line}`).", lineno

    if re.match(r"^(if|elif|else|for|while|def)\b", bad_line) and not bad_line.endswith(":"):
        if re.search(r"^(if|elif|while)\b.*[^=!<>]=[^=]", bad_line):
            title, expl = DIAGNOSTIC_CATALOG["SYNTAX_ASSIGN_IN_CONDITION"]
            return "SYNTAX_ASSIGN_IN_CONDITION", title, f"{expl} (Línea {lineno}).", lineno
        title, expl = DIAGNOSTIC_CATALOG["SYNTAX_MISSING_COLON"]
        return "SYNTAX_MISSING_COLON", title, f"{expl} (Línea {lineno}: `{bad_line}`).", lineno

    if "invalid syntax" in msg and re.search(r"\b(if|elif|while)\b.*[^=!<>]=[^=]", bad_line):
        title, expl = DIAGNOSTIC_CATALOG["SYNTAX_ASSIGN_IN_CONDITION"]
        return "SYNTAX_ASSIGN_IN_CONDITION", title, f"{expl} (Línea {lineno}).", lineno

    title, expl = DIAGNOSTIC_CATALOG["SYNTAX_GENERIC"]
    detail = f" Detalle de CPython en línea {lineno}: {err.msg}." if lineno else f" Detalle: {err.msg}."
    return "SYNTAX_GENERIC", title, expl + detail, lineno


def _check_ast_blocking(
    tree: ast.AST,
    input_names: set[str],
    ast_rules: dict[str, Any],
    is_function_mode: bool,
) -> tuple[str, str, str, int | None] | None:
    # 1. Dangerous calls
    for node in ast.walk(tree):
        if isinstance(node, ast.Call) and isinstance(node.func, ast.Name):
            if node.func.id in {"eval", "exec", "__import__", "compile"}:
                title, expl = DIAGNOSTIC_CATALOG["AST_FORBIDDEN_CONSTRUCT"]
                return "AST_FORBIDDEN_CONSTRUCT", title, f"No uses `{node.func.id}()` para resolver ejercicios.", getattr(node, "lineno", None)

    # 2. Builtin shadowing
    for node in ast.walk(tree):
        if isinstance(node, ast.Assign):
            for target in node.targets:
                if isinstance(target, ast.Name) and target.id in BUILTINS_WATCH and target.id not in input_names:
                    title, expl = DIAGNOSTIC_CATALOG["BUILTIN_SHADOWED"]
                    return "BUILTIN_SHADOWED", title, f"Nombraste una variable `{target.id}`, que sobrescribe el nombre integrado de Python.", node.lineno

    # 3. Hardcoded overwrite of input variable in script mode
    if not is_function_mode:
        for node in getattr(tree, "body", []):
            if isinstance(node, ast.Assign) and isinstance(node.value, ast.Constant):
                for target in node.targets:
                    if isinstance(target, ast.Name) and target.id in input_names:
                        title, expl = DIAGNOSTIC_CATALOG["HARDCODED_INPUT_OVERWRITE"]
                        return "HARDCODED_INPUT_OVERWRITE", title, f"Reasignaste `{target.id} = {_safe_repr(node.value.value)}` al inicio. {expl}", node.lineno

    # 4. Mutable default argument in def (`def f(x=[]):`, `def f(d={}):`, `def f(x=list()):`)
    for node in ast.walk(tree):
        if isinstance(node, ast.FunctionDef):
            all_defaults = list(node.args.defaults) + [d for d in node.args.kw_defaults if d is not None]
            for default_expr in all_defaults:
                is_mutable_lit = isinstance(default_expr, (ast.List, ast.Dict, ast.Set))
                is_mutable_call = (
                    isinstance(default_expr, ast.Call)
                    and isinstance(default_expr.func, ast.Name)
                    and default_expr.func.id in {"list", "dict", "set"}
                )
                if is_mutable_lit or is_mutable_call:
                    title, expl = DIAGNOSTIC_CATALOG["MUTABLE_DEFAULT_ARG"]
                    return "MUTABLE_DEFAULT_ARG", title, expl, getattr(default_expr, "lineno", node.lineno)

    # 5. Using return value of in-place list method (`xs = xs.append(x)`, `return xs.sort()`, `xs.sort()[:k]`)
    standalone_calls = {
        id(node.value)
        for node in ast.walk(tree)
        if isinstance(node, ast.Expr) and isinstance(node.value, ast.Call)
    }
    for node in ast.walk(tree):
        if (
            isinstance(node, ast.Call)
            and id(node) not in standalone_calls
            and isinstance(node.func, ast.Attribute)
            and node.func.attr in LIST_INPLACE_NONE_METHODS
        ):
            title, expl = DIAGNOSTIC_CATALOG["LIST_METHOD_RETURNS_NONE"]
            return "LIST_METHOD_RETURNS_NONE", title, f"Usaste el retorno de `.{node.func.attr}()` en la línea {node.lineno}. {expl}", node.lineno

    # 6. Unused string method statement (`text.strip()` without assignment)
    for node in ast.walk(tree):
        if isinstance(node, ast.Expr) and isinstance(node.value, ast.Call):
            func = node.value.func
            if isinstance(func, ast.Attribute) and func.attr in STRING_MUTATION_LIKE_METHODS:
                title, expl = DIAGNOSTIC_CATALOG["STRING_METHOD_NOT_ASSIGNED"]
                return "STRING_METHOD_NOT_ASSIGNED", title, f"Llamaste `.{func.attr}()` en la línea {node.lineno} sin guardar el valor devuelto. {expl}", node.lineno

    # 7. `x == 'a' or 'b'` truthy literal pitfall
    for node in ast.walk(tree):
        if isinstance(node, ast.BoolOp) and isinstance(node.op, ast.Or):
            has_compare = any(isinstance(v, ast.Compare) for v in node.values)
            literal_val = next((v for v in node.values if isinstance(v, ast.Constant) and isinstance(v.value, (str, int, float)) and bool(v.value)), None)
            if has_compare and literal_val is not None:
                title, expl = DIAGNOSTIC_CATALOG["OR_LITERAL_ALWAYS_TRUTHY"]
                return "OR_LITERAL_ALWAYS_TRUTHY", title, expl, getattr(node, "lineno", None)

    # 8. Explicit `== None` / `!= None` when rule is active
    if ast_rules.get("forbidEqualityNone") or ast_rules.get("requireIsNone"):
        for node in ast.walk(tree):
            if isinstance(node, ast.Compare):
                for op, comp in zip(node.ops, node.comparators):
                    if isinstance(op, (ast.Eq, ast.NotEq)) and isinstance(comp, ast.Constant) and comp.value is None:
                        title, expl = DIAGNOSTIC_CATALOG["EQUALITY_WITH_NONE"]
                        return "EQUALITY_WITH_NONE", title, expl, getattr(node, "lineno", None)

    # 9. Bare `except:` or overly broad `except Exception:` when rule is active
    if ast_rules.get("forbidBareExcept"):
        for node in ast.walk(tree):
            if isinstance(node, ast.ExceptHandler):
                is_bare = node.type is None
                is_broad = isinstance(node.type, ast.Name) and node.type.id in {"Exception", "BaseException"}
                if is_bare or is_broad:
                    title, expl = DIAGNOSTIC_CATALOG["BARE_OR_BROAD_EXCEPT"]
                    return "BARE_OR_BROAD_EXCEPT", title, expl, getattr(node, "lineno", None)

    forbidden = set(ast_rules.get("forbidden") or [])
    if forbidden:
        for n in ast.walk(tree):
            if type(n).__name__ in forbidden:
                title, expl = DIAGNOSTIC_CATALOG["AST_FORBIDDEN_CONSTRUCT"]
                return "AST_FORBIDDEN_CONSTRUCT", title, f"Evita usar `{type(n).__name__}` en este ejercicio.", getattr(n, "lineno", None)

    return None


def _has_call(tree: ast.AST, func_name: str) -> bool:
    return any(
        isinstance(n, ast.Call) and isinstance(n.func, ast.Name) and n.func.id == func_name
        for n in ast.walk(tree)
    )


def _check_ast_pedagogical(tree: ast.AST, ast_rules: dict[str, Any]) -> tuple[str, str, str, int | None] | None:
    if ast_rules.get("requireFString") and not any(isinstance(n, ast.JoinedStr) for n in ast.walk(tree)):
        title, expl = DIAGNOSTIC_CATALOG["AST_REQUIRED_FSTRING"]
        return "AST_REQUIRED_FSTRING", title, expl, None

    if ast_rules.get("requireSlice") and not any(isinstance(n, ast.Slice) for n in ast.walk(tree)):
        title, expl = DIAGNOSTIC_CATALOG["AST_REQUIRED_SLICE"]
        return "AST_REQUIRED_SLICE", title, expl, None

    if ast_rules.get("requireTernary") and not any(isinstance(n, ast.IfExp) for n in ast.walk(tree)):
        title, expl = DIAGNOSTIC_CATALOG["AST_REQUIRED_TERNARY"]
        return "AST_REQUIRED_TERNARY", title, expl, None

    if ast_rules.get("requireFor") and not any(isinstance(n, ast.For) for n in ast.walk(tree)):
        title, expl = DIAGNOSTIC_CATALOG["AST_REQUIRED_FOR"]
        return "AST_REQUIRED_FOR", title, expl, None

    if ast_rules.get("requireWhile") and not any(isinstance(n, ast.While) for n in ast.walk(tree)):
        title, expl = DIAGNOSTIC_CATALOG["AST_REQUIRED_WHILE"]
        return "AST_REQUIRED_WHILE", title, expl, None

    if ast_rules.get("requireRange") and not _has_call(tree, "range"):
        title, expl = DIAGNOSTIC_CATALOG["AST_REQUIRED_RANGE"]
        return "AST_REQUIRED_RANGE", title, expl, None

    if ast_rules.get("requireEnumerate") and not _has_call(tree, "enumerate"):
        title, expl = DIAGNOSTIC_CATALOG["AST_REQUIRED_ENUMERATE"]
        return "AST_REQUIRED_ENUMERATE", title, expl, None

    if ast_rules.get("requireZip") and not _has_call(tree, "zip"):
        title, expl = DIAGNOSTIC_CATALOG["AST_REQUIRED_ZIP"]
        return "AST_REQUIRED_ZIP", title, expl, None

    if ast_rules.get("requireSet"):
        has_set = any(isinstance(n, (ast.Set, ast.SetComp)) for n in ast.walk(tree)) or _has_call(tree, "set")
        if not has_set:
            title, expl = DIAGNOSTIC_CATALOG["AST_REQUIRED_SET"]
            return "AST_REQUIRED_SET", title, expl, None

    if ast_rules.get("requireListComp") and not any(isinstance(n, ast.ListComp) for n in ast.walk(tree)):
        title, expl = DIAGNOSTIC_CATALOG["AST_REQUIRED_LIST_COMP"]
        return "AST_REQUIRED_LIST_COMP", title, expl, None

    if ast_rules.get("requireDictComp") and not any(isinstance(n, ast.DictComp) for n in ast.walk(tree)):
        title, expl = DIAGNOSTIC_CATALOG["AST_REQUIRED_DICT_COMP"]
        return "AST_REQUIRED_DICT_COMP", title, expl, None

    if ast_rules.get("requireSetComp") and not any(isinstance(n, ast.SetComp) for n in ast.walk(tree)):
        title, expl = DIAGNOSTIC_CATALOG["AST_REQUIRED_SET_COMP"]
        return "AST_REQUIRED_SET_COMP", title, expl, None

    if ast_rules.get("requireLambda") and not any(isinstance(n, ast.Lambda) for n in ast.walk(tree)):
        title, expl = DIAGNOSTIC_CATALOG["AST_REQUIRED_LAMBDA"]
        return "AST_REQUIRED_LAMBDA", title, expl, None

    if ast_rules.get("requireTry") and not any(isinstance(n, ast.Try) for n in ast.walk(tree)):
        title, expl = DIAGNOSTIC_CATALOG["AST_REQUIRED_TRY"]
        return "AST_REQUIRED_TRY", title, expl, None

    if ast_rules.get("requireWith") and not any(isinstance(n, ast.With) for n in ast.walk(tree)):
        title, expl = DIAGNOSTIC_CATALOG["AST_REQUIRED_WITH"]
        return "AST_REQUIRED_WITH", title, expl, None

    if ast_rules.get("requireStarArgs"):
        has_star = any(
            isinstance(n, ast.FunctionDef) and (n.args.vararg is not None or n.args.kwarg is not None)
            for n in ast.walk(tree)
        )
        if not has_star:
            title, expl = DIAGNOSTIC_CATALOG["AST_REQUIRED_STAR_ARGS"]
            return "AST_REQUIRED_STAR_ARGS", title, expl, None

    if ast_rules.get("requireIsNone"):
        has_is = False
        for n in ast.walk(tree):
            if isinstance(n, ast.Compare):
                for op, comp in zip(n.ops, n.comparators):
                    if isinstance(op, (ast.Is, ast.IsNot)) and isinstance(comp, ast.Constant) and comp.value is None:
                        has_is = True
        if not has_is:
            title, expl = DIAGNOSTIC_CATALOG["EQUALITY_WITH_NONE"]
            return "EQUALITY_WITH_NONE", title, "Este ejercicio practica comprobaciones explícitas con `is None` o `is not None`.", None

    return None


def _diagnose_runtime_exception(exc: BaseException, namespace: dict[str, Any]) -> tuple[str, str, str, int | None]:
    tb = traceback.extract_tb(exc.__traceback__)
    user_frames = [f for f in tb if f.filename == "<user_code>"]
    lineno = user_frames[-1].lineno if user_frames else None
    exc_type = type(exc).__name__
    msg = str(exc)

    if isinstance(exc, UnboundLocalError):
        return (
            "UNBOUND_LOCAL_ERROR",
            "Variable local usada antes de asignarla (UnboundLocalError)",
            f"En la línea {lineno} intentaste leer una variable antes de asignarle valor dentro de la función ({msg}). Recuerda la regla de alcance LEGB: asignar a un nombre dentro de `def` lo vuelve local a toda la función.",
            lineno,
        )

    if isinstance(exc, KeyError):
        return (
            "KEY_ERROR_ACCESS",
            f"Clave inexistente en diccionario (KeyError: {msg})",
            f"En la línea {lineno} accediste con `d[{msg}]` a una clave que no existe en el diccionario. Usa `.get(clave, defecto)` o comprueba `if clave in d:` primero.",
            lineno,
        )

    if isinstance(exc, NameError):
        m = re.search(r"name '([^']+)' is not defined", msg)
        bad_name = m.group(1) if m else ""
        candidates = [k for k in namespace.keys() if not k.startswith("__")]
        close = difflib.get_close_matches(bad_name, candidates, n=2, cutoff=0.6)
        hint = f" ¿Quisiste escribir `{close[0]}`?" if close else " Revisa mayúsculas/minúsculas y asegúrate de definirla antes de usarla."
        return (
            "NAME_ERROR_TYPO",
            f"Variable no definida: '{bad_name}'",
            f"Python encontró el nombre `{bad_name}` en la línea {lineno}, pero no existe en este alcance.{hint}",
            lineno,
        )

    if isinstance(exc, ZeroDivisionError):
        return (
            "ZERO_DIVISION_ERROR",
            "División o módulo por cero",
            f"En la línea {lineno} intentaste dividir por 0. Comprueba el divisor antes de dividir.",
            lineno,
        )

    if isinstance(exc, IndexError):
        return (
            "INDEX_ERROR_BOUNDS",
            "Índice fuera de rango (IndexError)",
            f"En la línea {lineno} accediste a una posición que no existe. Los índices empiezan en `0` y el último válido es `len(seq) - 1` (o `-1`).",
            lineno,
        )

    if isinstance(exc, ValueError):
        return (
            "VALUE_ERROR_CONVERSION",
            "Valor inválido (ValueError)",
            f"En la línea {lineno}: {msg}. Verifica el formato, longitud o desempaquetado de los datos antes de operar.",
            lineno,
        )

    if isinstance(exc, TypeError):
        if "unhashable type" in msg:
            return (
                "UNHASHABLE_TYPE_ERROR",
                "Tipo no hashable en set o clave de dict (TypeError)",
                f"En la línea {lineno}: {msg}. Las listas y diccionarios son mutables y no pueden ser claves de `dict` ni elementos de un `set` (usa tuplas inmutables si necesitas agrupar valores).",
                lineno,
            )
        if "NoneType" in msg:
            return (
                "TYPE_ERROR_NONE_OP",
                "Operación inválida sobre None (TypeError)",
                f"En la línea {lineno} operaste sobre un valor que es `None` ({msg}). Comprueba `is None` antes de operar.",
                lineno,
            )
        if "concatenate str" in msg or "unsupported operand" in msg or "not supported between instances" in msg:
            return (
                "TYPE_ERROR_STR_INT",
                "Incompatibilidad de tipos (TypeError)",
                f"En la línea {lineno} mezclaste tipos incompatibles ({msg}). Verifica el tipo real de cada valor antes de operar.",
                lineno,
            )
        return (
            "TYPE_ERROR_GENERIC",
            "Error de tipo (TypeError)",
            f"En la línea {lineno}: {msg}.",
            lineno,
        )

    if isinstance(exc, AttributeError) and "NoneType" in msg:
        return (
            "TYPE_ERROR_NONE_OP",
            "Intentaste llamar un método sobre None",
            f"En la línea {lineno} la variable contenía `None` ({msg}). Valida `is not None` antes de llamar métodos.",
            lineno,
        )

    return (
        f"RUNTIME_{exc_type.upper()}",
        f"Error en ejecución: {exc_type}",
        f"Línea {lineno}: {msg}",
        lineno,
    )


def _post_failure_diagnostic(
    entry_point: str | None,
    output_var: str,
    return_type: str,
    case_results: list[dict[str, Any]],
    cases: list[dict[str, Any]],
    first_stdout: str,
    first_actual: Any,
    first_expected: Any,
    missing_var: bool,
    mutated_input: bool,
) -> tuple[str, str, str]:
    if mutated_input:
        title, expl = DIAGNOSTIC_CATALOG["UNEXPECTED_INPUT_MUTATION"]
        return "UNEXPECTED_INPUT_MUTATION", title, expl

    if entry_point:
        if first_actual is None and first_expected is not None and first_stdout.strip():
            title, expl = DIAGNOSTIC_CATALOG["PRINT_INSTEAD_OF_RETURN"]
            return "PRINT_INSTEAD_OF_RETURN", title, f"{expl} Tu función imprimió `{first_stdout.strip()}` en consola, pero retornó `None`."
    elif missing_var:
        expected_str = str(first_expected).strip()
        if first_stdout.strip() and (
            first_stdout.strip() == expected_str or first_stdout.strip() == repr(first_expected)
        ):
            title, expl = DIAGNOSTIC_CATALOG["PRINT_INSTEAD_OF_ASSIGNMENT"]
            return "PRINT_INSTEAD_OF_ASSIGNMENT", title, f"{expl} Tu código imprimió `{first_stdout.strip()}`, pero nunca asignó `{output_var}`."
        title, expl = DIAGNOSTIC_CATALOG["MISSING_OUTPUT_VARIABLE"]
        return "MISSING_OUTPUT_VARIABLE", title, f"No encontramos un valor válido en `{output_var}`. {expl}"

    # Strict collection type mismatches (tuple vs list, dict {} vs set, list vs set)
    if return_type == "set":
        if isinstance(first_actual, dict) and len(first_actual) == 0:
            title, expl = DIAGNOSTIC_CATALOG["EMPTY_CURLY_DICT_NOT_SET"]
            return "EMPTY_CURLY_DICT_NOT_SET", title, expl
        if isinstance(first_actual, list) and isinstance(first_expected, list) and set(first_actual) == set(first_expected):
            title, expl = DIAGNOSTIC_CATALOG["EXPECTED_SET_GOT_LIST"]
            return "EXPECTED_SET_GOT_LIST", title, expl

    if return_type == "tuple":
        if isinstance(first_actual, list) and isinstance(first_expected, list) and first_actual == first_expected:
            title, expl = DIAGNOSTIC_CATALOG["EXPECTED_TUPLE_GOT_LIST"]
            return "EXPECTED_TUPLE_GOT_LIST", title, expl

    # Missing f-string prefix
    if isinstance(first_actual, str) and isinstance(first_expected, str):
        if "{" in first_actual and "}" in first_actual and "{" not in first_expected:
            title, expl = DIAGNOSTIC_CATALOG["MISSING_FSTRING_PREFIX"]
            return "MISSING_FSTRING_PREFIX", title, expl

    # Float division `/` instead of `//`
    if isinstance(first_expected, int) and not isinstance(first_expected, bool) and isinstance(first_actual, float):
        if math.floor(first_actual) == first_expected or math.isclose(first_actual, float(first_expected), abs_tol=1e-9):
            title, expl = DIAGNOSTIC_CATALOG["FLOAT_DIVISION_INSTEAD_OF_FLOOR"]
            return "FLOAT_DIVISION_INSTEAD_OF_FLOOR", title, f"Obtuviste `{round(first_actual, 4)}` (`float`) pero se esperaba `{first_expected}` (`int`). {expl}"

    # Falsy zero trap
    failed_ids = {r["id"] for r in case_results if not r["passed"]}
    passed_ids = {r["id"] for r in case_results if r["passed"]}
    zero_ids = {c["id"] for c in cases if c.get("isZeroTrapCase")}
    if zero_ids and passed_ids and failed_ids.issubset(zero_ids):
        title, expl = DIAGNOSTIC_CATALOG["FALSY_ZERO_TRAP"]
        return "FALSY_ZERO_TRAP", title, expl

    if isinstance(first_expected, bool) and not isinstance(first_actual, bool):
        return (
            "EXPECTED_BOOLEAN",
            "Se esperaba un booleano (True o False)",
            f"Tu código devolvió `{_safe_repr(first_actual)}` (tipo `{type(first_actual).__name__}`), pero la salida debe ser estrictamente `True` o `False`."
        )

    if isinstance(first_expected, str) and isinstance(first_actual, str):
        if first_actual.strip() == first_expected.strip() and first_actual != first_expected:
            return (
                "STRING_WHITESPACE_MISMATCH",
                "Diferencia en espacios al inicio o al final",
                f"El contenido coincide, pero sobran o faltan espacios: obtuviste `{_safe_repr(first_actual)}` en lugar de `{_safe_repr(first_expected)}`."
            )
        if first_actual.lower() == first_expected.lower() and first_actual != first_expected:
            return (
                "STRING_CASE_MISMATCH",
                "Diferencia en mayúsculas o minúsculas",
                f"El texto casi coincide, pero difiere en mayúsculas/minúsculas: obtuviste `{_safe_repr(first_actual)}` y se esperaba `{_safe_repr(first_expected)}`."
            )

    failed_first = next((r for r in case_results if not r["passed"]), None)
    if failed_first and not failed_first["visible"]:
        return (
            "HIDDEN_EDGE_CASE_FAILED",
            "Aprobaste los ejemplos, pero falló un caso borde oculto",
            f"Tu lógica funciona en los casos visibles, pero falló en '{failed_first['label']}'. Piensa en casos extremos: listas vacías, `0`, negativos, duplicados, `None` o límites exactos."
        )
    target_label = f"`{entry_point}(...)`" if entry_point else f"`{output_var}`"
    return (
        "WRONG_OUTPUT",
        "El valor obtenido no coincide con el esperado",
        f"En el caso que falló, {target_label} produjo `{_safe_repr(first_actual)}` cuando se esperaba `{_format_expected_repr(first_expected, return_type)}`. Usa 'Paso a paso' para inspeccionar cómo cambia cada variable."
    )


def _format_expected_repr(expected: Any, return_type: str) -> str:
    if return_type == "tuple" and isinstance(expected, list):
        return _safe_repr(tuple(expected))
    if return_type == "set" and isinstance(expected, list):
        if not expected:
            return "set()"
        return "{" + ", ".join(_safe_repr(x, 35) for x in expected) + "}"
    return _safe_repr(expected)


def _format_case_inputs(case: dict[str, Any]) -> str:
    if case.get("callArgs") is not None or case.get("callKwargs") is not None:
        parts = [_safe_repr(a, 35) for a in (case.get("callArgs") or [])]
        for k, v in (case.get("callKwargs") or {}).items():
            parts.append(f"{k}={_safe_repr(v, 35)}")
        return ", ".join(parts)
    return ", ".join(f"{k}={_safe_repr(v, 35)}" for k, v in (case.get("inputs") or {}).items())


def grade_or_run(payload: dict[str, Any]) -> dict[str, Any]:
    mode = payload.get("mode", "grade")
    user_code = payload.get("user_code", "")
    output_var = payload.get("output_var", "result")
    entry_point = payload.get("entry_point")
    return_type = payload.get("return_type", "any")
    check_immutability = bool(payload.get("check_immutability", False))
    cases = payload.get("cases", [])
    ast_rules = payload.get("ast_rules") or {}

    input_names: set[str] = set()
    if cases:
        input_names = set((cases[0].get("inputs") or {}).keys())

    # Layer 1: Parse + blocking AST check
    try:
        tree = ast.parse(user_code, filename="<user_code>")
    except SyntaxError as err:
        code, title, expl, lineno = _diagnose_syntax_error(err, user_code)
        return {
            "passed": False,
            "mode": mode,
            "stdout": "",
            "diagnosticCode": code,
            "diagnosticTitle": title,
            "diagnosticExplanation": expl,
            "diagnosticLine": lineno,
            "caseResults": [],
        }

    ast_blocking = _check_ast_blocking(tree, input_names, ast_rules, is_function_mode=bool(entry_point))
    if ast_blocking and mode == "grade":
        code, title, expl, lineno = ast_blocking
        return {
            "passed": False,
            "mode": mode,
            "stdout": "",
            "diagnosticCode": code,
            "diagnosticTitle": title,
            "diagnosticExplanation": expl,
            "diagnosticLine": lineno,
            "caseResults": [],
        }

    ast_pedagogical = _check_ast_pedagogical(tree, ast_rules)
    compiled = compile(tree, "<user_code>", "exec")
    run_cases = cases[:1] if mode == "run" else cases

    case_results: list[dict[str, Any]] = []
    combined_stdout = ""
    first_fail_stdout = ""
    first_fail_actual: Any = None
    first_fail_expected: Any = None
    has_first_fail = False
    first_missing_var = False
    any_mutated_input = False
    runtime_diag: tuple[str, str, str, int | None] | None = None

    # --- FUNCTION MODE (Stage 2+) ---
    if entry_point:
        ns: dict[str, Any] = {"__builtins__": __builtins__}
        def_buf = io.StringIO()
        try:
            with redirect_stdout(def_buf):
                exec(compiled, ns, ns)
        except BaseException as exc:
            if isinstance(exc, KeyboardInterrupt):
                return {
                    "passed": False,
                    "mode": mode,
                    "stdout": def_buf.getvalue(),
                    "diagnosticCode": "TIMEOUT_INFINITE_LOOP",
                    "diagnosticTitle": "Tiempo límite excedido",
                    "diagnosticExplanation": "Tu código tardó más de 2 segundos en terminar. Revisa si hay un bucle infinito.",
                    "diagnosticLine": None,
                    "caseResults": [],
                    "timedOut": True,
                }
            code, title, expl, lineno = _diagnose_runtime_exception(exc, ns)
            return {
                "passed": False,
                "mode": mode,
                "stdout": def_buf.getvalue(),
                "diagnosticCode": code,
                "diagnosticTitle": title,
                "diagnosticExplanation": expl,
                "diagnosticLine": lineno,
                "caseResults": [],
            }

        fn = ns.get(entry_point)
        if not callable(fn):
            fn_names = [k for k, v in ns.items() if not k.startswith("__") and callable(v)]
            close = difflib.get_close_matches(entry_point, fn_names, n=1, cutoff=0.5)
            hint = f" Encontramos `{close[0]}`, pero se esperaba `def {entry_point}(...):`." if close else f" Define `def {entry_point}(...):`."
            title, expl = DIAGNOSTIC_CATALOG["MISSING_FUNCTION_DEF"]
            return {
                "passed": False,
                "mode": mode,
                "stdout": def_buf.getvalue(),
                "diagnosticCode": "MISSING_FUNCTION_DEF",
                "diagnosticTitle": title,
                "diagnosticExplanation": expl + hint,
                "diagnosticLine": 1,
                "caseResults": [],
            }

        for idx, case in enumerate(run_cases):
            use_explicit_call = (case.get("callArgs") is not None) or (case.get("callKwargs") is not None)
            if use_explicit_call:
                c_args = copy.deepcopy(case.get("callArgs") or [])
                c_kwargs = copy.deepcopy(case.get("callKwargs") or {})
            else:
                c_args = []
                c_kwargs = copy.deepcopy(case.get("inputs") or {})

            snap_args = copy.deepcopy(c_args)
            snap_kwargs = copy.deepcopy(c_kwargs)
            expected_raises = case.get("expectedRaises")

            buf = io.StringIO()
            raised_exc: BaseException | None = None
            actual: Any = None
            try:
                with redirect_stdout(buf):
                    actual = fn(*c_args, **c_kwargs)
            except BaseException as exc:
                if isinstance(exc, KeyboardInterrupt):
                    return {
                        "passed": False,
                        "mode": mode,
                        "stdout": buf.getvalue(),
                        "diagnosticCode": "TIMEOUT_INFINITE_LOOP",
                        "diagnosticTitle": "Tiempo límite excedido",
                        "diagnosticExplanation": "Tu función tardó más de 2 segundos en terminar. Revisa la condición de parada de tus bucles `while`.",
                        "diagnosticLine": None,
                        "caseResults": case_results,
                        "timedOut": True,
                    }
                if expected_raises:
                    raised_exc = exc
                else:
                    code, title, expl, lineno = _diagnose_runtime_exception(exc, ns)
                    runtime_diag = (code, title, expl, lineno)
                    case_results.append({
                        "id": case["id"],
                        "label": case["label"],
                        "visible": bool(case.get("visible", True)),
                        "passed": False,
                        "inputsRepr": _format_case_inputs(case),
                        "expectedRepr": _format_expected_repr(case.get("expected"), return_type),
                        "actualRepr": f"{type(exc).__name__}: {exc}",
                        "error": str(exc),
                    })
                    if idx == 0:
                        combined_stdout = def_buf.getvalue() + buf.getvalue()
                    break

            out_text = buf.getvalue()
            if idx == 0:
                combined_stdout = def_buf.getvalue() + out_text

            if expected_raises:
                if raised_exc is not None and type(raised_exc).__name__ == expected_raises:
                    case_results.append({
                        "id": case["id"],
                        "label": case["label"],
                        "visible": bool(case.get("visible", True)),
                        "passed": True,
                        "inputsRepr": _format_case_inputs(case),
                        "expectedRepr": f"raises {expected_raises}",
                        "actualRepr": f"raises {type(raised_exc).__name__}",
                    })
                elif raised_exc is not None:
                    title, expl = DIAGNOSTIC_CATALOG["WRONG_EXCEPTION_TYPE"]
                    runtime_diag = (
                        "WRONG_EXCEPTION_TYPE",
                        title,
                        f"Se esperaba `{expected_raises}`, pero tu función lanzó `{type(raised_exc).__name__}: {raised_exc}`.",
                        None,
                    )
                    case_results.append({
                        "id": case["id"],
                        "label": case["label"],
                        "visible": bool(case.get("visible", True)),
                        "passed": False,
                        "inputsRepr": _format_case_inputs(case),
                        "expectedRepr": f"raises {expected_raises}",
                        "actualRepr": f"raises {type(raised_exc).__name__}",
                    })
                    break
                else:
                    title, expl = DIAGNOSTIC_CATALOG["EXPECTED_EXCEPTION_NOT_RAISED"]
                    runtime_diag = (
                        "EXPECTED_EXCEPTION_NOT_RAISED",
                        title,
                        f"{expl} En '{case['label']}' se esperaba lanzar `{expected_raises}`, pero retornaste `{_safe_repr(actual)}`.",
                        None,
                    )
                    case_results.append({
                        "id": case["id"],
                        "label": case["label"],
                        "visible": bool(case.get("visible", True)),
                        "passed": False,
                        "inputsRepr": _format_case_inputs(case),
                        "expectedRepr": f"raises {expected_raises}",
                        "actualRepr": f"{_safe_repr(actual)} (no lanzó {expected_raises})",
                    })
                    break
                continue

            mutated = check_immutability and (c_args != snap_args or c_kwargs != snap_kwargs)
            if mutated:
                any_mutated_input = True

            expected = case.get("expected")
            approx = bool(case.get("approx", False))
            passed = (not mutated) and _values_equal(actual, expected, approx=approx, return_type=return_type)

            if not passed and not has_first_fail and runtime_diag is None:
                has_first_fail = True
                first_fail_stdout = out_text
                first_fail_actual = actual
                first_fail_expected = expected

            case_results.append({
                "id": case["id"],
                "label": case["label"],
                "visible": bool(case.get("visible", True)),
                "passed": passed,
                "inputsRepr": _format_case_inputs(case),
                "expectedRepr": _format_expected_repr(expected, return_type),
                "actualRepr": f"{_safe_repr(actual)} (mutó entrada!)" if mutated else _safe_repr(actual),
            })

    # --- SCRIPT / VARIABLE MODE (Stage 1) ---
    else:
        for idx, case in enumerate(run_cases):
            inputs = copy.deepcopy(case.get("inputs") or {})
            ns = {"__builtins__": __builtins__}
            ns.update(inputs)

            buf = io.StringIO()
            try:
                with redirect_stdout(buf):
                    exec(compiled, ns, ns)
            except BaseException as exc:
                if isinstance(exc, KeyboardInterrupt):
                    return {
                        "passed": False,
                        "mode": mode,
                        "stdout": buf.getvalue(),
                        "diagnosticCode": "TIMEOUT_INFINITE_LOOP",
                        "diagnosticTitle": "Tiempo límite excedido",
                        "diagnosticExplanation": "Tu código tardó más de 2 segundos en terminar. Revisa si hay un bucle infinito.",
                        "diagnosticLine": None,
                        "caseResults": case_results,
                        "timedOut": True,
                    }
                code, title, expl, lineno = _diagnose_runtime_exception(exc, ns)
                runtime_diag = (code, title, expl, lineno)
                case_results.append({
                    "id": case["id"],
                    "label": case["label"],
                    "visible": bool(case.get("visible", True)),
                    "passed": False,
                    "inputsRepr": _format_case_inputs(case),
                    "expectedRepr": _safe_repr(case.get("expected")),
                    "actualRepr": f"{type(exc).__name__}: {exc}",
                    "error": str(exc),
                })
                if idx == 0:
                    combined_stdout = buf.getvalue()
                break

            out_text = buf.getvalue()
            if idx == 0:
                combined_stdout = out_text

            missing = (output_var not in ns) or (ns[output_var] is Ellipsis)
            actual = None if missing else ns[output_var]
            expected = case.get("expected")
            approx = bool(case.get("approx", False))
            passed = (not missing) and _values_equal(actual, expected, approx=approx, return_type=return_type)

            if not passed and not has_first_fail and runtime_diag is None:
                has_first_fail = True
                first_fail_stdout = out_text
                first_fail_actual = actual
                first_fail_expected = expected
                first_missing_var = missing

            case_results.append({
                "id": case["id"],
                "label": case["label"],
                "visible": bool(case.get("visible", True)),
                "passed": passed,
                "inputsRepr": _format_case_inputs(case),
                "expectedRepr": _safe_repr(expected),
                "actualRepr": "<sin asignar>" if missing else _safe_repr(actual),
            })

    if runtime_diag is not None:
        code, title, expl, lineno = runtime_diag
        return {
            "passed": False,
            "mode": mode,
            "stdout": combined_stdout,
            "diagnosticCode": code,
            "diagnosticTitle": title,
            "diagnosticExplanation": expl,
            "diagnosticLine": lineno,
            "caseResults": case_results,
        }

    all_passed = bool(case_results) and all(r["passed"] for r in case_results)
    if all_passed:
        ped_or_block = ast_blocking or ast_pedagogical
        if ped_or_block and mode == "grade":
            code, title, expl, lineno = ped_or_block
            return {
                "passed": False,
                "mode": mode,
                "stdout": combined_stdout,
                "diagnosticCode": code,
                "diagnosticTitle": title,
                "diagnosticExplanation": expl,
                "diagnosticLine": lineno,
                "caseResults": case_results,
            }
        if ped_or_block and mode == "run":
            code, title, expl, lineno = ped_or_block
            return {
                "passed": True,
                "mode": mode,
                "stdout": combined_stdout,
                "diagnosticCode": code,
                "diagnosticTitle": f"Aviso pedagógico: {title}",
                "diagnosticExplanation": expl,
                "diagnosticLine": lineno,
                "caseResults": case_results,
            }
        return {
            "passed": True,
            "mode": mode,
            "stdout": combined_stdout,
            "diagnosticCode": None,
            "diagnosticTitle": None,
            "diagnosticExplanation": None,
            "diagnosticLine": None,
            "caseResults": case_results,
        }

    code, title, expl = _post_failure_diagnostic(
        entry_point=entry_point,
        output_var=output_var,
        return_type=return_type,
        case_results=case_results,
        cases=run_cases,
        first_stdout=first_fail_stdout,
        first_actual=first_fail_actual,
        first_expected=first_fail_expected,
        missing_var=first_missing_var,
        mutated_input=any_mutated_input,
    )
    return {
        "passed": False,
        "mode": mode,
        "stdout": combined_stdout,
        "diagnosticCode": code,
        "diagnosticTitle": title,
        "diagnosticExplanation": expl,
        "diagnosticLine": None,
        "caseResults": case_results,
    }


def trace_execution(payload: dict[str, Any]) -> dict[str, Any]:
    user_code = payload.get("user_code", "")
    inputs = copy.deepcopy(payload.get("inputs") or {})
    entry_point = payload.get("entry_point")
    call_args = copy.deepcopy(payload.get("call_args"))
    call_kwargs = copy.deepcopy(payload.get("call_kwargs"))
    max_steps = int(payload.get("max_steps", 250))

    try:
        tree = ast.parse(user_code, filename="<user_code>")
    except SyntaxError as err:
        _, title, expl, lineno = _diagnose_syntax_error(err, user_code)
        return {
            "ok": False,
            "steps": [],
            "errorTitle": title,
            "errorExplanation": expl,
            "errorLine": lineno,
        }

    compiled = compile(tree, "<user_code>", "exec")
    lines = user_code.splitlines()
    input_keys = set(inputs.keys())

    ns: dict[str, Any] = {"__builtins__": __builtins__}
    if not entry_point:
        ns.update(inputs)

    steps: list[dict[str, Any]] = []
    prev_snapshot: dict[str, tuple[str, str]] = {}
    buf = io.StringIO()
    truncated = False

    def snapshot_vars(frame_locals: dict[str, Any], return_val: Any = None, has_return: bool = False) -> list[dict[str, Any]]:
        nonlocal prev_snapshot
        result = []
        current_snap: dict[str, tuple[str, str]] = {}
        for k, v in frame_locals.items():
            if k.startswith("__") or callable(v) or isinstance(v, type(sys)):
                continue
            val_repr = _safe_repr(v, 70)
            obj_id = hex(id(v))[-6:]
            current_snap[k] = (val_repr, obj_id)
            changed = (k not in prev_snapshot) or (prev_snapshot[k] != (val_repr, obj_id))
            result.append({
                "name": k,
                "valueRepr": val_repr,
                "typeName": type(v).__name__,
                "objectId": f"0x{obj_id}",
                "changed": changed,
                "isInput": k in input_keys,
            })
        if has_return:
            val_repr = _safe_repr(return_val, 70)
            obj_id = hex(id(return_val))[-6:]
            result.append({
                "name": "return",
                "valueRepr": val_repr,
                "typeName": type(return_val).__name__,
                "objectId": f"0x{obj_id}",
                "changed": True,
                "isInput": False,
            })
        prev_snapshot = current_snap
        return result

    def tracer(frame: Any, event: str, arg: Any) -> Any:
        nonlocal truncated
        if frame.f_code.co_filename != "<user_code>":
            return tracer
        if event in ("line", "return"):
            if len(steps) >= max_steps:
                truncated = True
                return None
            lineno = frame.f_lineno
            code_line = lines[lineno - 1] if 1 <= lineno <= len(lines) else ""
            is_fn_return = event == "return" and frame.f_code.co_name != "<module>"
            steps.append({
                "step": len(steps) + 1,
                "line": lineno,
                "code": code_line,
                "variables": snapshot_vars(frame.f_locals, return_val=arg, has_return=is_fn_return),
                "stdout": buf.getvalue(),
            })
        return tracer

    try:
        if entry_point:
            with redirect_stdout(buf):
                exec(compiled, ns, ns)
            fn = ns.get(entry_point)
            if not callable(fn):
                return {
                    "ok": False,
                    "steps": [],
                    "errorTitle": "Función no encontrada",
                    "errorExplanation": f"Define `def {entry_point}(...):` para trazarla paso a paso.",
                    "errorLine": 1,
                }
            sys.settrace(tracer)
            with redirect_stdout(buf):
                if call_args is not None or call_kwargs is not None:
                    fn(*(call_args or []), **(call_kwargs or {}))
                else:
                    fn(**inputs)
        else:
            sys.settrace(tracer)
            with redirect_stdout(buf):
                exec(compiled, ns, ns)
    except BaseException as exc:
        sys.settrace(None)
        _, title, expl, lineno = _diagnose_runtime_exception(exc, ns)
        return {
            "ok": False,
            "steps": steps,
            "errorTitle": title,
            "errorExplanation": expl,
            "errorLine": lineno,
            "truncated": truncated,
        }
    finally:
        sys.settrace(None)

    if not entry_point:
        final_vars = snapshot_vars(ns)
        if not steps or any(v["changed"] for v in final_vars):
            steps.append({
                "step": len(steps) + 1,
                "line": len(lines),
                "code": "# Final state",
                "variables": final_vars,
                "stdout": buf.getvalue(),
            })

    return {
        "ok": True,
        "steps": steps,
        "truncated": truncated,
    }


def dispatch_json(payload_json: str) -> str:
    payload = json.loads(payload_json)
    mode = payload.get("mode", "grade")
    if mode == "trace":
        result = trace_execution(payload)
    else:
        result = grade_or_run(payload)
    return json.dumps(result, ensure_ascii=False)
