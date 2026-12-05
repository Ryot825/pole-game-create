/**
 * つうしん たいせんの つうしん。
 * ふたりの スマホを WebRTC で ちょくせつ つなぐ（PeerJS）。
 * つなぐ まえの あいさつ だけ PeerJS の サーバーを つかう。
 */

export const PROTOCOL = 'takemon-pvp-1';
const ID_PREFIX = 'takemon-pvp1-room-';

export type NetMessage =
  | { t: 'hello'; v: string; party: unknown }
  | { t: 'start'; seed: number }
  | { t: 'act'; n: number; action: unknown }
  | { t: 'rep'; n: number; idx: number }
  | { t: 'record'; v: string; rec: unknown }
  | { t: 'bye' };

/** ふたりを つなぐ みち（テストでは メモリの なかで つなぐ） */
export interface Link {
  send(msg: NetMessage): void;
  close(): void;
  onMessage(cb: (msg: NetMessage) => void): void;
  onClose(cb: () => void): void;
}

/** とどいた メッセージを じゅんばんに うけとる */
export class Mailbox {
  private queue: NetMessage[] = [];
  private waiters: { match: (m: NetMessage) => boolean; resolve: (m: NetMessage) => void; reject: (e: Error) => void }[] = [];
  closed = false;

  constructor(link: Link) {
    link.onMessage((m) => {
      const i = this.waiters.findIndex((w) => w.match(m));
      if (i >= 0) this.waiters.splice(i, 1)[0].resolve(m);
      else this.queue.push(m);
    });
    link.onClose(() => {
      this.closed = true;
      for (const w of this.waiters.splice(0)) w.reject(new Error('closed'));
    });
  }

  /** あいてが「こうさん」したか（bye が とどいて いる） */
  get gaveUp(): boolean {
    return this.queue.some((m) => m.t === 'bye');
  }

  next<T extends NetMessage>(match: (m: NetMessage) => m is T): Promise<T>;
  next(match: (m: NetMessage) => boolean): Promise<NetMessage>;
  next(match: (m: NetMessage) => boolean): Promise<NetMessage> {
    const i = this.queue.findIndex(match);
    if (i >= 0) return Promise.resolve(this.queue.splice(i, 1)[0]);
    if (this.closed) return Promise.reject(new Error('closed'));
    return new Promise((resolve, reject) => this.waiters.push({ match, resolve, reject }));
  }

  /** あいてが こうさん したら そこで おわる */
  nextOrBye(match: (m: NetMessage) => boolean): Promise<NetMessage> {
    return this.next((m) => m.t === 'bye' || match(m));
  }
}

/** メモリの なかで つながった 2 ほんの みち（テスト用） */
export function memoryLinkPair(): [Link, Link] {
  const make = () => ({ msg: [] as ((m: NetMessage) => void)[], close: [] as (() => void)[], open: true });
  const sa = make();
  const sb = make();
  const link = (me: typeof sa, peer: typeof sa): Link => ({
    send: (m) => {
      if (!me.open) return;
      const copy = JSON.parse(JSON.stringify(m)) as NetMessage;
      queueMicrotask(() => peer.msg.forEach((f) => f(copy)));
    },
    close: () => {
      if (!me.open) return;
      me.open = peer.open = false;
      queueMicrotask(() => [...me.close, ...peer.close].forEach((f) => f()));
    },
    onMessage: (cb) => void me.msg.push(cb),
    onClose: (cb) => void me.close.push(cb),
  });
  return [link(sa, sb), link(sb, sa)];
}

export function randomRoomCode(): string {
  return String(Math.floor(1000 + Math.random() * 9000));
}

/** テストの ときだけ ?peer=localhost:9000 で じぶんの サーバーを つかう */
function peerOptions(): Record<string, unknown> {
  const q = new URLSearchParams(location.search).get('peer');
  if (!q) return { debug: 0 };
  const [host, port] = q.split(':');
  return { host, port: Number(port) || 9000, path: '/', secure: false, debug: 0 };
}

type PeerCtor = typeof import('peerjs').Peer;
type DataConnection = import('peerjs').DataConnection;

async function loadPeer(): Promise<PeerCtor> {
  return (await import('peerjs')).Peer;
}

function wrap(conn: DataConnection, onDone: () => void): Link {
  const closeCbs: (() => void)[] = [];
  let closed = false;
  const fireClose = () => {
    if (closed) return;
    closed = true;
    closeCbs.forEach((f) => f());
    onDone();
  };
  conn.on('close', fireClose);
  conn.on('error', fireClose);
  return {
    send: (m) => {
      if (!closed) conn.send(m);
    },
    close: () => {
      try {
        conn.close();
      } finally {
        fireClose();
      }
    },
    onMessage: (cb) => conn.on('data', (d) => cb(d as NetMessage)),
    onClose: (cb) => void closeCbs.push(cb),
  };
}

export interface PendingRoom {
  code: string;
  /** ともだちが はいって くるのを まつ */
  link: Promise<Link>;
  cancel(): void;
}

/** へやを つくる（あいことばが きまったら かえす） */
export async function hostRoom(): Promise<PendingRoom> {
  const Peer = await loadPeer();
  for (let tries = 0; tries < 5; tries++) {
    const code = randomRoomCode();
    const peer = new Peer(ID_PREFIX + code, peerOptions());
    const ok = await new Promise<boolean>((resolve) => {
      peer.on('open', () => resolve(true));
      peer.on('error', (e) => {
        if ((e as { type?: string }).type === 'unavailable-id') resolve(false);
        else resolve(false);
      });
    });
    if (!ok) {
      peer.destroy();
      continue;
    }
    let cancel = () => peer.destroy();
    const link = new Promise<Link>((resolve, reject) => {
      cancel = () => {
        peer.destroy();
        reject(new Error('cancel'));
      };
      peer.on('connection', (conn) => {
        conn.on('open', () => {
          // ひとり はいったら ほかの ひとは はいれない
          peer.disconnect();
          resolve(wrap(conn, () => peer.destroy()));
        });
      });
      peer.on('error', (e) => reject(e));
    });
    return { code, link, cancel: () => cancel() };
  }
  throw new Error('つうしんサーバーに つながりません');
}

/** あいことばの へやに はいる */
export async function joinRoom(code: string, timeoutMs = 15000): Promise<Link> {
  const Peer = await loadPeer();
  const peer = new Peer(peerOptions());
  return new Promise<Link>((resolve, reject) => {
    const timer = setTimeout(() => {
      peer.destroy();
      reject(new Error('timeout'));
    }, timeoutMs);
    peer.on('error', (e) => {
      clearTimeout(timer);
      peer.destroy();
      reject(e);
    });
    peer.on('open', () => {
      const conn = peer.connect(ID_PREFIX + code, { reliable: true });
      conn.on('open', () => {
        clearTimeout(timer);
        resolve(wrap(conn, () => peer.destroy()));
      });
    });
  });
}
