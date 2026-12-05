const player = (text: string) => ({ audience: 'player', text }) as const;
const developer = (text: string) => ({ audience: 'developer', text }) as const;
const base = {
  bad_input: developer(
    'Give {robot} a ForgeScript program and valid settings.',
  ),
  unsupported: player('{thing} is not in ForgeScript yet. Try a simpler line.'),
  syntax: player("Something on this line doesn't look right near {snippet}."),
  comparison: player('Compare two things at a time'),
  tabs: player('Use spaces to indent'),
  unexpected_indent: player('Line this up with the other lines in its block.'),
  missing_indent: player(
    'Move this line to the right, under the line ending in :',
  ),
  missing_colon: player('Add a : at the end of this line'),
  brackets: player('Commands need brackets. Try {name}()'),
  capital: player('Commands use small letters. Try {name}()'),
  repeat: player('In Python we write: for i in range({count}):'),
  unclosed: player('This ( needs a ) to close it'),
  reserved: player('Choose another name. {name} already has a job.'),
  range_only: player('After in, use range, like range(3).'),
  unknown_command: player("I don't know {name}()."),
  arity: player('Put {count} numbers in the brackets of {name}().'),
  command_use: player('{name}() is an action. Give it its own line.'),
  command_locked: player('{robot} needs the {module} to use {name}().'),
  locked: player("Loops aren't unlocked yet"),
  misplaced: player('Use {word} inside a loop.'),
  undefined_name: player('Give {name} a value before using it.'),
  number_limit: player('That number is too big for {robot}'),
  zero_step: player("A loop can't step by 0"),
  zero_division: player("You can't divide by 0. Try another number."),
  value_type: player('Use a number or True or False here.'),
  call_depth: player('Give your function a way to stop calling itself.'),
  too_many_steps: player('{robot} is stuck in a loop that never ends'),
  query_reply: developer('This question needs a True or False answer.'),
} as const;
export type ErrorCode = keyof typeof base;
export const en = {
  ...base,
  arity_zero: player("{name}() doesn't need anything in its brackets."),
  arity_one: player('Put 1 number in the brackets of {name}().'),
  action_condition: player(
    '{name}() is an action. Use a question like path_clear() here.',
  ),
  unsupported_command: player(
    "{robot} doesn't know {thing}() yet. Try one of {robot}'s commands.",
  ),
  string_literal: player(
    'Use a number or a command here. Text in quotes comes later.',
  ),
  float_literal: player('Use a whole number here, like 3.'),
  list_literal: player('Use one value at a time. Lists come later.'),
  dict_literal: player(
    'Give each value its own name. Dictionaries come later.',
  ),
  unknown_hint: player("I don't know {name}(). Did you mean {suggestion}()?"),
  query_statement: player('{name}() is a question. Use it after if or while.'),
  misplaced_return: player('Use return inside a function.'),
  locked_if: player("Choices aren't unlocked yet"),
  locked_def: player("Functions aren't unlocked yet"),
  locked_variables: player("Variables aren't unlocked yet"),
  locked_arithmetic: player("Number tools aren't unlocked yet"),
  locked_boolean: player("Logic tools aren't unlocked yet"),
  range_arity: player('Put one to three numbers in the brackets of range().'),
  end_of_line: player('This line needs another part.'),
  call_statement: player('Put a command or function call on this line.'),
  nesting: player('Try using fewer layers here.'),
} as const;
export type MessageKey = keyof typeof en;
