# ForgeScript v1 for level designers

Give a level a table of commands and a set of unlocked features. For example, define `move` as an action with zero parameters and `path_clear` as a query with zero parameters. A host supplies these names. The following examples also assume an action `emit(value)` that records its argument.

## Bolt’s command modules

Motor Core actions move Bolt or change the world. Eye Sensor questions read the current tile, the tile ahead or Bolt’s cargo. Each command takes empty brackets. Levels unlock individual names from the runner catalogue. An unavailable name tells the player which module Bolt needs.

| Command            | Module     | Player description                              |
| ------------------ | ---------- | ----------------------------------------------- |
| `move()`           | Motor Core | Move one tile forward.                          |
| `turn_left()`      | Motor Core | Turn left without moving.                       |
| `turn_right()`     | Motor Core | Turn right without moving.                      |
| `pick_up()`        | Motor Core | Collect a battery or lift a crate on this tile. |
| `drop()`           | Motor Core | Put the crate down on this tile.                |
| `wave()`           | Motor Core | Wave from this tile.                            |
| `path_clear()`     | Eye Sensor | Is the tile ahead safe to enter?                |
| `on_battery()`     | Eye Sensor | Is there a battery on this tile?                |
| `on_crate()`       | Eye Sensor | Is there a crate on this tile?                  |
| `carrying_crate()` | Eye Sensor | Is Bolt holding a crate?                        |
| `at_goal()`        | Eye Sensor | Is Bolt on a marked reach or wave tile?         |

## Writing programs

Write one statement per physical line. Use spaces for indentation, consistently within each block. The formatter uses four spaces. A `#` starts a comment. Identifiers use ASCII letters, digits and underscores and cannot start with a digit. Names are case-sensitive. Python keywords, built-ins and host commands have reserved roles.

```python
steps = 3
steps += 1
steps -= 2
for i in range(steps):
    move()  # an action on its own line
```

`range(stop)` starts at zero. `range(start, stop)` starts at the first argument. Both use step 1. `range(start, stop, step)` can count down. The stop is exclusive, the arguments are evaluated once in order, and an empty range leaves the loop variable alone. For example, `range(5, 0, -2)` visits 5, 3, 1. Moving the wrong way produces no iterations. A zero step is an error.

```python
while path_clear():
    if steps == 0:
        break
    elif steps == 2:
        steps -= 1
        continue
    else:
        move()
        steps -= 1
```

`if` tests branches in order and executes the first true branch, or the optional `else`. `while` retests before each iteration. `break` exits the nearest loop and `continue` starts its next iteration. `pass` fills a block without performing an action.

```python
def twice(n):
    return n + n

def greet():
    if path_clear():
        move()
        return
    pass

emit(twice(3))
greet()
```

Functions take positional arguments and can call themselves. A definition becomes callable when execution reaches it. Parameters and names assigned anywhere in a function belong to that function. Reading a local before its first assignment is an error, even when a global has the same name. Names can otherwise be read from enclosing scopes. Nested definitions capture their enclosing frame. Returning without a value or reaching the end produces Python’s `None`, represented by `null` at the host boundary.

## Expressions

| Construct                    | Example                                                  | Meaning                                                                             |
| ---------------------------- | -------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Integer, boolean and name    | `0`, `False`, `steps`                                    | Safe decimal integers, booleans or a bound value                                    |
| Call and grouping            | `twice((1 + 2) * 3)`                                     | Evaluate positional inputs from left to right                                       |
| Arithmetic                   | `-x + 2 * 3 - 1`                                         | Unary minus, multiplication, addition and subtraction                               |
| Floor division and remainder | `-7 // 2`, `-7 % 2`                                      | Results are −4 and 1. A nonzero remainder has the divisor’s sign.                   |
| Comparison                   | `x == y`, `x != y`, `x < y`, `x <= y`, `x > y`, `x >= y` | Compare two values. Group comparisons explicitly to compare a result again.         |
| Boolean operations           | `not x`, `x and y`, `x or y`                             | `not` returns a boolean. `and` and `or` stop early and return the selected operand. |

From tightest to loosest, precedence is grouping/calls, unary minus, multiplication/floor division/remainder, addition/subtraction, comparison, `not`, `and`, `or`. Zero, `False` and an empty return value are false in conditions. `True == 1` and `True + 1 == 2`. Integers must stay between −9007199254740991 and 9007199254740991, inclusive.

V1 excludes strings, floats, containers, chained comparisons, general iterables, arbitrary Python built-ins, first-class function values, imports, classes, exceptions and asynchronous code. Use a separate indented line for a suite. V1 permits up to 20 nested suites and 200 nested parentheses on a line.

## Unlocking features

| Flag         | Enables                                                                                         |
| ------------ | ----------------------------------------------------------------------------------------------- |
| `for`        | Counted loops and their range header                                                            |
| `while`      | Condition-controlled loops                                                                      |
| `if`         | Conditional branches, including elif and else                                                   |
| `def`        | Function definitions and parameters                                                             |
| `variables`  | Assignment, augmented assignment and reading named values, including parameters or loop indices |
| `arithmetic` | Numeric operations, including unary minus and augmented assignment                              |
| `boolean`    | Boolean literals, comparisons and logical operations                                            |

Integer literals, available command calls and `pass` have no unlock requirement. Features combine: reading `i` in a counted loop needs `variables`; a loop that just moves can use `for` alone. Check every level with its feature set before running it. Omitting the set enables the whole subset.

## Highlighting, budgets and scoring

`parse` reports up to three syntax errors. `check` returns semantic diagnostics. Each diagnostic includes a stable code, a message key, interpolation parameters, severity and a one-based span with an exclusive end. Call `message(error)` for the English text.

Call `run.next()` until it yields a terminal step. A `statement` step highlights a header or simple statement before it runs. A `command` step hands the evaluated name and arguments to the host. After an action, continue with `next()`. After a query, pass its boolean result to `next(result)`. A terminal `done` or `error` step is stable across further calls.

The default limits are 10,000 highlighted statements and 50 active function calls. A loop header uses a step each time it checks for another iteration, including the final check. Host command steps do not spend an extra statement step. `programSize` is a static count: each simple statement and each `for`, `while`, `if`, `elif`, `else` or `def` header counts once.

## Writing player feedback

Aim for 12 words or fewer. Name the command or word and give one thing to try. Use contractions and speak without blame. Keep developer vocabulary (input, argument, expression, token and operand) out of player messages, except when quoting the child’s source. Only player-audience entries belong on a child's screen. Developer entries describe host or configuration problems.

## English diagnostics

The table lists every English catalogue entry. Braces mark values supplied with the diagnostic.

| Error code          | Message key           | Audience  | English text                                                  |
| ------------------- | --------------------- | --------- | ------------------------------------------------------------- |
| `bad_input`         | `bad_input`           | developer | Give Bolt a ForgeScript program and valid settings.           |
| `unsupported`       | `unsupported`         | player    | {thing} is not in ForgeScript yet. Try a simpler line.        |
| `syntax`            | `syntax`              | player    | Something on this line doesn't look right near {snippet}.     |
| `comparison`        | `comparison`          | player    | Compare two things at a time                                  |
| `tabs`              | `tabs`                | player    | Use spaces to indent                                          |
| `unexpected_indent` | `unexpected_indent`   | player    | Line this up with the other lines in its block.               |
| `missing_indent`    | `missing_indent`      | player    | Move this line to the right, under the line ending in :       |
| `missing_colon`     | `missing_colon`       | player    | Add a : at the end of this line                               |
| `brackets`          | `brackets`            | player    | Commands need brackets. Try {name}()                          |
| `capital`           | `capital`             | player    | Commands use small letters. Try {name}()                      |
| `repeat`            | `repeat`              | player    | In Python we write: for i in range({count}):                  |
| `unclosed`          | `unclosed`            | player    | This ( needs a ) to close it                                  |
| `reserved`          | `reserved`            | player    | Choose another name. {name} already has a job.                |
| `range_only`        | `range_only`          | player    | After in, use range, like range(3).                           |
| `unknown_command`   | `unknown_command`     | player    | I don't know {name}().                                        |
| `arity`             | `arity`               | player    | Put {count} numbers in the brackets of {name}().              |
| `command_use`       | `command_use`         | player    | {name}() is an action. Give it its own line.                  |
| `command_locked`    | `command_locked`      | player    | Bolt needs the {module} to use {name}().                      |
| `locked`            | `locked`              | player    | Loops aren't unlocked yet                                     |
| `misplaced`         | `misplaced`           | player    | Use {word} inside a loop.                                     |
| `undefined_name`    | `undefined_name`      | player    | Give {name} a value before using it.                          |
| `number_limit`      | `number_limit`        | player    | That number is too big for Bolt                               |
| `zero_step`         | `zero_step`           | player    | A loop can't step by 0                                        |
| `zero_division`     | `zero_division`       | player    | You can't divide by 0. Try another number.                    |
| `value_type`        | `value_type`          | player    | Use a number or True or False here.                           |
| `call_depth`        | `call_depth`          | player    | Give your function a way to stop calling itself.              |
| `too_many_steps`    | `too_many_steps`      | player    | Bolt is stuck in a loop that never ends                       |
| `query_reply`       | `query_reply`         | developer | This question needs a True or False answer.                   |
| `arity`             | `arity_zero`          | player    | {name}() doesn't need anything in its brackets.               |
| `arity`             | `arity_one`           | player    | Put 1 number in the brackets of {name}().                     |
| `command_use`       | `action_condition`    | player    | {name}() is an action. Use a question like path_clear() here. |
| `unsupported`       | `unsupported_command` | player    | Bolt doesn't know {thing}() yet. Try one of Bolt's commands.  |
| `unsupported`       | `string_literal`      | player    | Use a number or a command here. Text in quotes comes later.   |
| `unsupported`       | `float_literal`       | player    | Use a whole number here, like 3.                              |
| `unsupported`       | `list_literal`        | player    | Use one value at a time. Lists come later.                    |
| `unsupported`       | `dict_literal`        | player    | Give each value its own name. Dictionaries come later.        |
| `unknown_command`   | `unknown_hint`        | player    | I don't know {name}(). Did you mean {suggestion}()?           |
| `command_use`       | `query_statement`     | player    | {name}() is a question. Use it after if or while.             |
| `misplaced`         | `misplaced_return`    | player    | Use return inside a function.                                 |
| `locked`            | `locked_if`           | player    | Choices aren't unlocked yet                                   |
| `locked`            | `locked_def`          | player    | Functions aren't unlocked yet                                 |
| `locked`            | `locked_variables`    | player    | Variables aren't unlocked yet                                 |
| `locked`            | `locked_arithmetic`   | player    | Number tools aren't unlocked yet                              |
| `locked`            | `locked_boolean`      | player    | Logic tools aren't unlocked yet                               |
| `arity`             | `range_arity`         | player    | Put one to three numbers in the brackets of range().          |
| `syntax`            | `end_of_line`         | player    | This line needs another part.                                 |
| `syntax`            | `call_statement`      | player    | Put a command or function call on this line.                  |
| `syntax`            | `nesting`             | player    | Try using fewer layers here.                                  |
