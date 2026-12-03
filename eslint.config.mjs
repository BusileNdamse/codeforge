import js from '@eslint/js';
import globals from 'globals';
import ts from 'typescript-eslint';
import hooks from 'eslint-plugin-react-hooks';
import a11y from 'eslint-plugin-jsx-a11y';
import { defineConfig, globalIgnores } from 'eslint/config';

const pure =
  'packages/{blocks,engine,lang,runner,content,learning}/**/*.{ts,tsx}';
const blocked = [
  'react',
  'react-dom',
  'phaser',
  'blockly',
  '@codeforge/ui',
  '@codeforge/game',
];
// esquery uses slashes to delimit regex literals, including scoped package names.
const forbiddenModule = `^(${blocked.join('|').replaceAll('/', '\\u002f')})(\\u002f|$)`;
const reason = 'Pure packages must stay independent of the browser and UI.';

export default defineConfig(
  globalIgnores([
    '**/dist/**',
    '**/.turbo/**',
    '**/coverage/**',
    '**/playwright-report/**',
    '**/test-results/**',
  ]),
  js.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    extends: [ts.configs.recommendedTypeChecked],
    languageOptions: {
      parserOptions: {
        tsconfigRootDir: import.meta.dirname,
        project: [
          './packages/*/tsconfig.json',
          './apps/game/tsconfig.json',
          './apps/game/worker/tsconfig.json',
          './apps/game/tsconfig.tools.json',
          './tsconfig.tools.json',
        ],
      },
    },
  },
  {
    files: ['packages/ui/**/*.{ts,tsx}', 'apps/game/**/*.{ts,tsx}'],
    plugins: { 'react-hooks': hooks, 'jsx-a11y': a11y },
    rules: {
      ...hooks.configs.recommended.rules,
      ...a11y.flatConfigs.recommended.rules,
    },
  },
  {
    files: [pure],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: blocked.map((name) => ({ name, message: reason })),
          patterns: [
            { group: blocked.map((name) => name + '/*'), message: reason },
          ],
        },
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector: `ImportExpression[source.value=/${forbiddenModule}/]`,
          message: reason,
        },
      ],
      'no-restricted-globals': [
        'error',
        {
          globals: Object.keys(globals.browser).filter(
            (name) => !(name in globals.builtin),
          ),
          checkGlobalObject: true,
        },
      ],
    },
  },
);
