"""
PyMaxx — Curriculum Quality Gate (CI) for Stage 1 & Stage 2.
Validates against the real CPython harness:
1. All solutionCode implementations pass 100% of visible + hidden test cases (<200ms).
2. Zero starterCode spoilers (# BUG, # Ceiling, # Tip:, etc.).
3. All antiSolutions fail with the exact expected diagnosticCode.
4. All workedExamples execute cleanly in trace_execution().
5. Zero forward leaks per stage:
   - Stage 1 forbids Stage 2+ constructs (For, While, FunctionDef, ClassDef, Import, Comprehensions, Try).
   - Stage 2 forbids Stage 3+ constructs (Comprehensions, ClassDef, Lambda, Try).
"""
from __future__ import annotations

import ast
import json
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "python"))

import harness  # noqa: E402

FORBIDDEN_STAGE1_NODES = {
    "For", "AsyncFor", "While", "FunctionDef", "AsyncFunctionDef",
    "ClassDef", "Import", "ImportFrom", "ListComp", "SetComp", "DictComp", "GeneratorExp", "Try", "Lambda",
}

FORBIDDEN_STAGE2_NODES = {
    "ClassDef", "ListComp", "SetComp", "DictComp", "GeneratorExp", "Try", "Lambda",
}

FORBIDDEN_STAGE3_NODES = {
    "ClassDef", "AsyncFunctionDef", "AsyncFor", "Yield", "YieldFrom",
}


def main() -> int:
    raw = sys.stdin.read()
    data = json.loads(raw)

    lessons = data["lessons"]
    synthesis = data["synthesis"]
    stage_by_concept = data.get("stageByConcept") or {}
    all_problems = [p for lesson in lessons for p in lesson["problems"]] + synthesis

    failures: list[str] = []
    passed_solutions = 0
    passed_anti = 0
    passed_examples = 0

    # 1. Validate worked examples via tracer
    for lesson in lessons:
        ex = lesson["workedExample"]
        res = harness.trace_execution({
            "mode": "trace",
            "user_code": ex["code"],
            "inputs": ex.get("inputs") or {},
        })
        if not res.get("ok") or not res.get("steps"):
            failures.append(f"[WorkedExample {lesson['conceptId']}] failed: {res.get('errorTitle')} - {res.get('errorExplanation')}")
        else:
            passed_examples += 1

    # 2. Validate every problem's solutionCode, anti-spoiler check, AST leak check, and antiSolutions
    for prob in all_problems:
        pid = prob["id"]
        sol = prob["solutionCode"]
        starter = prob.get("starterCode") or ""
        concept_id = prob["conceptId"]
        if concept_id.startswith("s3-") or concept_id == "stage3-synthesis" or stage_by_concept.get(concept_id) == 3:
            stage = 3
        elif concept_id.startswith("s2-") or concept_id == "stage2-synthesis" or stage_by_concept.get(concept_id) == 2:
            stage = 2
        else:
            stage = 1

        for bad_marker in ("# BUG", "# Ceiling", "# Tip:", "# Store the result"):
            if bad_marker in starter:
                failures.append(f"[Starter Spoiler {pid}] starterCode leaks spoiler comment '{bad_marker}'")

        forbidden_nodes = (
            FORBIDDEN_STAGE1_NODES
            if stage == 1
            else FORBIDDEN_STAGE2_NODES
            if stage == 2
            else FORBIDDEN_STAGE3_NODES
        )
        try:
            tree = ast.parse(sol)
            leaked = [type(n).__name__ for n in ast.walk(tree) if type(n).__name__ in forbidden_nodes]
            if leaked:
                failures.append(f"[AST Leak Stage {stage} {pid}] solution uses future construct(s): {sorted(set(leaked))}")
        except SyntaxError as e:
            failures.append(f"[SyntaxError {pid}] solutionCode failed to parse: {e}")
            continue

        payload_base = {
            "mode": "grade",
            "output_var": prob["outputVar"],
            "entry_point": prob.get("entryPoint"),
            "return_type": prob.get("returnType", "any"),
            "check_immutability": bool(prob.get("checkImmutability", False)),
            "cases": prob["cases"],
            "ast_rules": prob.get("astRules") or {},
        }

        t0 = time.perf_counter()
        grade = harness.grade_or_run({**payload_base, "user_code": sol})
        elapsed_ms = (time.perf_counter() - t0) * 1000
        if not grade["passed"]:
            failures.append(
                f"[Solution FAIL {pid}] code={grade.get('diagnosticCode')} title={grade.get('diagnosticTitle')} expl={grade.get('diagnosticExplanation')}"
            )
        elif elapsed_ms > 250:
            failures.append(f"[Slow Solution {pid}] took {elapsed_ms:.1f}ms (>250ms)")
        else:
            passed_solutions += 1

        for anti in prob.get("antiSolutions") or []:
            anti_grade = harness.grade_or_run({**payload_base, "user_code": anti["code"]})
            if anti_grade["passed"]:
                failures.append(f"[AntiSolution PASS {pid}/{anti['name']}] unexpectedly passed!")
            elif anti_grade.get("diagnosticCode") != anti["expectedDiagnostic"]:
                failures.append(
                    f"[AntiSolution WRONG DIAG {pid}/{anti['name']}] expected={anti['expectedDiagnostic']} got={anti_grade.get('diagnosticCode')} ({anti_grade.get('diagnosticTitle')})"
                )
            else:
                passed_anti += 1

    summary = {
        "ok": len(failures) == 0,
        "lessons": len(lessons),
        "problems": len(all_problems),
        "passedSolutions": passed_solutions,
        "passedAntiSolutions": passed_anti,
        "passedWorkedExamples": passed_examples,
        "failures": failures,
    }
    print(json.dumps(summary, ensure_ascii=False, indent=2))
    return 0 if not failures else 1


if __name__ == "__main__":
    raise SystemExit(main())
