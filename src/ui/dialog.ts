/**
 * 会話ウィンドウの状態（表示は DialogBox.ts）。
 * マップ画面は「会話中かどうか」をここで確認し、会話中は主人公を動かさない。
 */
export interface DialogRequest {
  pages: string[];
  speaker?: string;
  onClose?: () => void;
}

type Listener = (state: { open: boolean; page: string; speaker?: string; isLast: boolean }) => void;

export class DialogController {
  private request: DialogRequest | null = null;
  private index = 0;
  private listeners: Listener[] = [];

  get isOpen(): boolean {
    return this.request !== null;
  }

  open(request: DialogRequest): void {
    if (request.pages.length === 0) {
      request.onClose?.();
      return;
    }
    this.request = request;
    this.index = 0;
    this.emit();
  }

  /** 次のページへ。最後のページなら閉じる */
  next(): void {
    if (!this.request) return;
    if (this.index < this.request.pages.length - 1) {
      this.index++;
      this.emit();
      return;
    }
    const { onClose } = this.request;
    this.request = null;
    this.emit();
    onClose?.();
  }

  subscribe(listener: Listener): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private emit(): void {
    const r = this.request;
    const state = r
      ? { open: true, page: r.pages[this.index], speaker: r.speaker, isLast: this.index === r.pages.length - 1 }
      : { open: false, page: '', isLast: true };
    for (const l of this.listeners) l(state);
  }
}

export const dialog = new DialogController();

/**
 * 日本語の文章を 1 行あたり maxCols 文字（全角 = 1、半角 = 0.5）で折り返す。
 * もともとの改行はそのまま残す。句読点が行頭に来ないよう前の行に入れる。
 */
export function wrapText(text: string, maxCols: number): string {
  const NO_LINE_START = '、。，．！？」』）ー…っゃゅょァィゥェォッャュョ';
  const out: string[] = [];
  for (const line of text.split('\n')) {
    let current = '';
    let cols = 0;
    for (const ch of line) {
      const w = /[\x20-\x7e]/.test(ch) ? 0.5 : 1;
      if (cols + w > maxCols && current !== '' && !NO_LINE_START.includes(ch)) {
        out.push(current);
        current = '';
        cols = 0;
      }
      current += ch;
      cols += w;
    }
    out.push(current);
  }
  return out.join('\n');
}
