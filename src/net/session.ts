import { PvpAction, PvpBattle, PvpSide, other, partyForWire, sanitizeParty } from '../battle/pvp';
import type { TakemonInstance } from '../state/takemon';
import { Link, Mailbox, NetMessage, PROTOCOL } from './link';

/** つうしん たいせんの すすめかた（がめんとは べつ） */
export class PvpSession {
  readonly mailbox: Mailbox;
  battle!: PvpBattle;
  private n = 0;

  constructor(
    readonly link: Link,
    readonly me: PvpSide,
  ) {
    this.mailbox = new Mailbox(link);
  }

  get opp(): PvpSide {
    return other(this.me);
  }

  /** てもちを みせあって、おなじ たねを きめる */
  async start(myParty: TakemonInstance[]): Promise<void> {
    this.link.send({ t: 'hello', v: PROTOCOL, party: partyForWire(myParty) });
    const got = await this.mailbox.next((m) => m.t === 'hello' || m.t === 'record');
    // あいてが「きろくを みる」を えらんで いた
    if (got.t === 'record') throw new Error('mode');
    const hello = got as Extract<NetMessage, { t: 'hello' }>;
    if (hello.v !== PROTOCOL) throw new Error('version');
    const oppParty = sanitizeParty(hello.party);
    if (oppParty.length === 0) throw new Error('party');
    let seed: number;
    if (this.me === 'a') {
      seed = Math.floor(Math.random() * 2 ** 31);
      this.link.send({ t: 'start', seed });
    } else {
      seed = ((await this.mailbox.next((m) => m.t === 'start')) as Extract<NetMessage, { t: 'start' }>).seed | 0;
    }
    const mine = sanitizeParty(partyForWire(myParty));
    this.battle = this.me === 'a' ? new PvpBattle(mine, oppParty, seed, 'a') : new PvpBattle(oppParty, mine, seed, 'b');
  }

  /** じぶんの こうどうを おくって、あいての こうどうを まつ。こうさん なら null */
  async exchange(action: PvpAction): Promise<Record<PvpSide, PvpAction> | null> {
    const n = ++this.n;
    action = this.validate(this.me, action);
    this.link.send({ t: 'act', n, action });
    const m = await this.mailbox.nextOrBye((x) => x.t === 'act' && x.n === n);
    if (m.t === 'bye') return null;
    const theirs = this.validate(this.opp, (m as Extract<NetMessage, { t: 'act' }>).action);
    return { [this.me]: action, [this.opp]: theirs } as Record<PvpSide, PvpAction>;
  }

  /** たおれた あとの こうたいを そろえる。こうさん なら null */
  async exchangeReplace(myIdx: number): Promise<Partial<Record<PvpSide, number>> | null> {
    const b = this.battle;
    const n = this.n;
    const out: Partial<Record<PvpSide, number>> = {};
    if (b.needReplace[this.me]) {
      this.link.send({ t: 'rep', n, idx: myIdx });
      out[this.me] = myIdx;
    }
    if (b.needReplace[this.opp]) {
      const m = await this.mailbox.nextOrBye((x) => x.t === 'rep' && x.n === n);
      if (m.t === 'bye') return null;
      out[this.opp] = Number((m as Extract<NetMessage, { t: 'rep' }>).idx) | 0;
    }
    return out;
  }

  giveUp(): void {
    this.link.send({ t: 'bye' });
  }

  close(): void {
    this.link.close();
  }

  /** あいての こうどうが へんなら「1 ばんめの わざ」に する */
  private validate(opp: PvpSide, raw: unknown): PvpAction {
    const a = raw as { type?: unknown; index?: unknown; partyIndex?: unknown } | null;
    if (a?.type === 'switch' && this.battle.canSwitchTo(opp, Number(a.partyIndex))) return { type: 'switch', partyIndex: Number(a.partyIndex) };
    const i = Number(a?.index);
    if (a?.type === 'move' && Number.isInteger(i) && i >= 0 && i < this.battle.active[opp].mon.moves.length) return { type: 'move', index: i };
    return { type: 'move', index: 0 };
  }
}
