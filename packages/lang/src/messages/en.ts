const player = (text: string) => ({ audience: 'player', text }) as const;
const developer = (text: string) => ({ audience: 'developer', text }) as const;
const base = {
  bad_input: developer('Give Bolt a ForgeScript program and valid settings.'),
  unsupported: player('{thing} is not in ForgeScript yet. Try a simpler line.'),
  syntax: player('Check this part of the line: {thing}.'),
  comparison: player('Compare two things at a time'),
  tabs: player('Use spaces to indent'),
  unexpected_indent: player(
    'This line is too far in. Line it up with its block.',
  ),
  missing_indent: player(
    'Move this line to the right, under the line ending in :',
  ),
  missing_colon: player('Add a : at the end of this line'),
  brackets: player('Commands need brackets. Try {name}()'),
  capital: player('Commands use small letters. Try {name}()'),
  repeat: player('In Python we write: for i in range({count}):'),
  unclosed: player('This ( needs a ) to close it'),
  reserved: player('Choose another name. {name} already has a job.'),
  range_only: player('Use range(...) after in.'),
  unknown_command: player('I do not know {name}().'),
  arity: player('Give {name}() {count} inputs.'),
  command_use: player('Put this action on its own line.'),
  locked: player("Loops aren't unlocked yet"),
  misplaced: player('Use {word} inside a loop.'),
  undefined_name: player('Give {name} a value before using it.'),
  number_limit: player('That number is too big for Bolt'),
  zero_step: player("A loop can't step by 0"),
  zero_division: player('Use a number other than 0 on the right.'),
  value_type: player('Use a number or True or False here.'),
  call_depth: player(
    'Too many calls inside calls. Give your function a way to stop.',
  ),
  too_many_steps: player('Bolt is stuck in a loop that never ends'),
  query_reply: developer('This question needs a True or False answer.'),
} as const;
export type ErrorCode = keyof typeof base;
export const en = {
  ...base,
  string_literal: player(
    'Use a number or a command here. Text in quotes comes later.',
  ),
  float_literal: player('Use a whole number here, like 3.'),
  list_literal: player('Use one value at a time. Lists come later.'),
  dict_literal: player(
    'Give each value its own name. Dictionaries come later.',
  ),
  unknown_hint: player('I do not know {name}(). Did you mean {suggestion}()?'),
  query_statement: player('Use this question in a value or a condition.'),
  misplaced_return: player('Use return inside a function.'),
  locked_if: player("Choices aren't unlocked yet"),
  locked_def: player("Functions aren't unlocked yet"),
  locked_variables: player("Variables aren't unlocked yet"),
  locked_arithmetic: player("Number tools aren't unlocked yet"),
  locked_boolean: player("Logic tools aren't unlocked yet"),
  range_arity: player('Give range() 1 to 3 inputs.'),
  end_of_line: player('This line needs another part.'),
  call_statement: player('Put a command or function call on this line.'),
  nesting: player('Try using fewer layers here.'),
} as const;
export type MessageKey = keyof typeof en;
