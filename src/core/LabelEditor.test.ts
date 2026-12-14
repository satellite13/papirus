import { afterEach, describe, expect, it } from 'vitest';
import { LabelEditor } from './LabelEditor';

describe('LabelEditor', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('opens a long label at the text width instead of the minimum box', () => {
    const editor = new LabelEditor();
    const text = 'Очень длинная подпись фигуры, которая не помещается в одну короткую строку';

    editor.start(
      'node',
      'n1',
      text,
      { x: 0, y: 0 },
      (x, y) => ({ x, y }),
      () => undefined
    );

    const textarea = document.querySelector('textarea');
    expect(textarea).not.toBeNull();
    const width = parseFloat(textarea!.style.width);
    expect(width).toBeGreaterThan(200);
    expect(width).toBeLessThanOrEqual(420);
    expect(parseFloat(textarea!.style.height)).toBeGreaterThanOrEqual(30);
    editor.finish(false);
  });

  it('places caret at end when selectAll is false', () => {
    const editor = new LabelEditor();
    editor.start(
      'node',
      'n1',
      'Hi',
      { x: 0, y: 0 },
      (x, y) => ({ x, y }),
      () => undefined,
      { selectAll: false }
    );

    const textarea = document.querySelector('textarea')!;
    expect(textarea.selectionStart).toBe(2);
    expect(textarea.selectionEnd).toBe(2);
    editor.finish(false);
  });

  it('keeps a short label at the compact width', () => {
    const editor = new LabelEditor();
    editor.start(
      'node',
      'n1',
      'Имя',
      { x: 0, y: 0 },
      (x, y) => ({ x, y }),
      () => undefined
    );

    const textarea = document.querySelector('textarea')!;
    expect(parseFloat(textarea.style.width)).toBe(120);
    editor.finish(false);
  });

  it('opens a multi-line label tall enough for every line', () => {
    const editor = new LabelEditor();
    editor.start(
      'node',
      'n1',
      'первая\nвторая\nтретья\nчетвёртая',
      { x: 0, y: 0 },
      (x, y) => ({ x, y }),
      () => undefined
    );

    const textarea = document.querySelector('textarea')!;
    expect(parseFloat(textarea.style.height)).toBeGreaterThan(14 * 1.4 * 3);
    editor.finish(false);
  });
});
