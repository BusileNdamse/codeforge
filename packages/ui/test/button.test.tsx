import { expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Button } from '../src';
it('renders a native, non-submitting button with the supplied label', () => {
  const html = renderToStaticMarkup(<Button>Play</Button>);
  expect(html).toContain('type="button"');
  expect(html).toContain('class="forge-button"');
  expect(html).toContain('>Play</button>');
});
it('forwards native button attributes', () => {
  const html = renderToStaticMarkup(
    <Button disabled type="submit">
      Save
    </Button>,
  );
  expect(html).toContain('disabled');
  expect(html).toContain('type="submit"');
});
