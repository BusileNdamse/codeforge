import { expect, it } from 'vitest';
import ts from 'typescript';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { available, message, pseudo } from '../src/i18n/messages';
function files(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory()
      ? files(join(dir, entry.name))
      : [join(dir, entry.name)],
  );
}
it('requires catalogue messages for text and accessible labels in React components', () => {
  const source = fileURLToPath(new URL('../src/', import.meta.url));
  const errors: string[] = [];
  for (const file of files(source).filter((path) => path.endsWith('.tsx'))) {
    const ast = ts.createSourceFile(
      file,
      readFileSync(file, 'utf8'),
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TSX,
    );
    function check(node: ts.Node) {
      const parent = node.parent;
      if (
        ts.isJsxElement(node) &&
        ['pre', 'code'].includes(node.openingElement.tagName.getText(ast))
      )
        return;
      function rendered(value: ts.Node): void {
        if (
          ts.isStringLiteralLike(value) ||
          ts.isJsxText(value) ||
          ts.isTemplateHead(value) ||
          ts.isTemplateMiddle(value) ||
          ts.isTemplateTail(value)
        ) {
          if (/[a-zA-Z]/.test(value.text))
            errors.push(file.slice(source.length) + ': ' + value.text.trim());
        } else if (ts.isConditionalExpression(value)) {
          rendered(value.whenTrue);
          rendered(value.whenFalse);
        } else if (ts.isParenthesizedExpression(value))
          rendered(value.expression);
        else if (ts.isBinaryExpression(value)) {
          if (value.operatorToken.kind === ts.SyntaxKind.PlusToken)
            rendered(value.left);
          rendered(value.right);
        } else if (ts.isTemplateExpression(value)) {
          rendered(value.head);
          for (const span of value.templateSpans) rendered(span.literal);
        }
      }
      const label =
        ts.isJsxAttribute(node) &&
        ['aria-label', 'alt', 'title', 'placeholder'].includes(
          node.name.getText(ast),
        );
      if (ts.isJsxText(node)) rendered(node);
      else if (label && node.initializer) {
        if (ts.isJsxExpression(node.initializer)) {
          if (node.initializer.expression)
            rendered(node.initializer.expression);
        } else rendered(node.initializer);
      } else if (
        ts.isJsxExpression(node) &&
        !ts.isJsxAttribute(parent) &&
        node.expression
      )
        rendered(node.expression);
      ts.forEachChild(node, check);
    }
    check(ast);
  }
  expect(errors).toEqual([]);
});
it('preserves named values and Python commands while exercising long accented text', () => {
  expect(pseudo('Move {count} times with move().')).toContain('{count}');
  expect(pseudo('Move {count} times with move().')).toContain('move()');
  expect(pseudo('Instruction').length).toBeGreaterThanOrEqual(16);
  expect(message('Help {robot} collect {count}.', { count: 2 })).toBe(
    'Help Bolt collect 2.',
  );
  expect(available('en')).toBe(true);
  expect(available('xh')).toBe(false);
  expect(available('af')).toBe(false);
});
