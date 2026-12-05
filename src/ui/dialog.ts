/**
 * 会話ウィンドウの状態（表示は DialogBox.ts）。
 * マップ画面は「会話中かどうか」をここで確認し、会話中は主人公を動かさない。
 */
export interface DialogRequest {
  pages: string[];
  speaker?: string;
  /** 最後のページで出す選択肢（「はい／いいえ」など） */
  choices?: string[];
  onClose?: (choice: number) => void;
}

export interface DialogState {
  open: boolean;
  page: string;
  speaker?: string;
  isLast: boolean;
  /** 最後のページで選択肢を表示中なら、その中身とカーソル位置 */
  choices?: string[];
  cursor: number;
}

type Listener = (state: DialogState) => void;

export class DialogController {
  private request: DialogRequest | null = null;
  private index = 0;
  private cursor = 0;
  private listeners: Listener[] = [];

  get isOpen(): boolean {
    return this.request !== null;
  }

  /** 選択肢を出している最中か */
  get isChoosing(): boolean {
    return this.request !== null && this.isLastPage && (this.request.choices?.length ?? 0) > 0;
  }

  private get isLastPage(): boolean {
    return this.request !== null && this.index === this.request.pages.length - 1;
  }

  open(request: DialogRequest): void {
    if (request.pages.length === 0) {
      request.onClose?.(0);
      return;
    }
    this.request = request;
    this.index = 0;
    this.cursor = 0;
    this.emit();
  }

  /** 次のページへ。最後のページなら閉じる（選択肢があるときは choose() を使う） */
  next(): void {
    if (!this.request) return;
    if (!this.isLastPage) {
      this.index++;
      this.emit();
      return;
    }
    if (this.isChoosing) return;
    this.close(0);
  }

  moveCursor(delta: number): void {
    if (!this.isChoosing) return;
    const n = this.request!.choices!.length;
    this.cursor = (this.cursor + delta + n) % n;
    this.emit();
  }

  /** 選択肢を決定する（index 省略時はカーソル位置） */
  choose(index = this.cursor): void {
    if (!this.isChoosing) return;
    this.close(index);
  }

  /** キャンセル：選択肢なら最後の項目（「いいえ」）を選ぶ */
  cancel(): void {
    if (this.isChoosing) this.close(this.request!.choices!.length - 1);
    else this.next();
  }

  subscribe(listener: Listener): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private close(choice: number): void {
    const onClose = this.request?.onClose;
    this.request = null;
    this.emit();
    onClose?.(choice);
  }

  private emit(): void {
    const r = this.request;
    const state: DialogState = r
      ? {
          open: true,
          page: r.pages[this.index],
          speaker: r.speaker,
          isLast: this.isLastPage,
          choices: this.isChoosing ? r.choices : undefined,
          cursor: this.cursor,
        }
      : { open: false, page: '', isLast: true, cursor: 0 };
    for (const l of this.listeners) l(state);
  }
}

export const dialog = new DialogController();

/** 会話を表示し、閉じるまで待つ */
export function say(pages: string[], speaker?: string): Promise<void> {
  return new Promise((resolve) => dialog.open({ pages, speaker, onClose: () => resolve() }));
}

/** 会話の最後に選択肢を出し、選ばれた番号を返す */
export function ask(pages: string[], choices: string[], speaker?: string): Promise<number> {
  return new Promise((resolve) => dialog.open({ pages, speaker, choices, onClose: resolve }));
}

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

/**
 * ながい いちらんから 1 つ えらぶ（per こずつ ページを めくる）。やめたら -1。
 * question の うしろに （1/3）のように ページを つける
 */
export async function pickFromList(question: string, labels: string[], speaker?: string, per = 4): Promise<number> {
  let page = 0;
  const pages = Math.max(1, Math.ceil(labels.length / per));
  for (;;) {
    const start = page * per;
    const shown = labels.slice(start, start + per);
    const more = labels.length > per;
    const choices = [...shown, ...(more ? ['つぎへ'] : []), 'やめる'];
    const pageNote = more ? `（${page + 1}/${pages}）` : '';
    const c = await ask([question + pageNote], choices, speaker);
    if (c >= 0 && c < shown.length) return start + c;
    if (more && c === shown.length) {
      page = (page + 1) % pages;
      continue;
    }
    return -1;
  }
}
