"""Run the checked-in ForgeScript examples in CPython and compare host calls."""
import ast
import json
from pathlib import Path

TESTS = Path(__file__).resolve().parents[1] / "packages/lang/test"


def verify(path, commands):
    trace = []
    queries = 0

    def stub(name, spec):
        def call(*args):
            nonlocal queries
            if len(args) != spec["params"]:
                raise ValueError(f"{name}: wrong argument count")
            trace.append([name, *args])
            if spec["kind"] == "query":
                queries += 1
                return queries <= 2
        return call

    namespace = {name: stub(name, spec) for name, spec in commands.items()}
    namespace["__builtins__"] = {"range": range}
    tree = ast.parse(path.read_text(encoding="utf-8"), filename=str(path))
    exec(compile(tree, str(path), "exec"), namespace)
    expected = json.loads(path.with_suffix(".json").read_text())
    # JSON comparison distinguishes True from 1, unlike Python list equality.
    if json.dumps(trace) != json.dumps(expected):
        raise ValueError(f"{path.name}: expected {expected!r}, got {trace!r}")


if __name__ == "__main__":
    table = json.loads((TESTS / "host.json").read_text())
    paths = sorted((TESTS / "corpus").glob("*.py"))
    if len(paths) < 40:
        raise ValueError("Expected at least 40 compatibility examples")
    for path in paths:
        verify(path, table)
    print(f"CPython parsed, compiled and matched all {len(paths)} traces.")
