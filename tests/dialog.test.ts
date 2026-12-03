import { describe, expect, it, vi } from 'vitest';
import { DialogController, wrapText } from '../src/ui/dialog';

describe('DialogController', () => {
  it('ページを順に進め、最後で閉じて onClose を呼ぶ', () => {
    const d = new DialogController();
    const pages: string[] = [];
    d.subscribe((s) => s.open && pages.push(s.page));
    const onClose = vi.fn();
    d.open({ pages: ['1', '2'], onClose });
    expect(d.isOpen).toBe(true);
    d.next();
    expect(pages).toEqual(['1', '2']);
    expect(onClose).not.toHaveBeenCalled();
    d.next();
    expect(d.isOpen).toBe(false);
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('空の会話はすぐに閉じる', () => {
    const d = new DialogController();
    const onClose = vi.fn();
    d.open({ pages: [], onClose });
    expect(d.isOpen).toBe(false);
    expect(onClose).toHaveBeenCalledOnce();
  });
});

describe('wrapText（日本語の折り返し）', () => {
  it('指定の文字数で折り返す', () => {
    expect(wrapText('あいうえおかきくけこ', 4)).toBe('あいうえ\nおかきく\nけこ');
  });
  it('半角は 0.5 文字として数える', () => {
    expect(wrapText('ABCDEFGH', 2)).toBe('ABCD\nEFGH');
  });
  it('元の改行は残す', () => {
    expect(wrapText('あい\nう', 4)).toBe('あい\nう');
  });
  it('句読点は行頭に置かない', () => {
    expect(wrapText('あいうえ。お', 4)).toBe('あいうえ。\nお');
  });
});
