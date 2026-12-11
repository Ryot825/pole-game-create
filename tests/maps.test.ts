import { describe, expect, it } from 'vitest';
import { MAPS, START_POSITION, tileAt } from '../src/world/maps';
import { TILES } from '../src/world/tiles';
import { PERSON_KINDS, SPRITES } from '../src/gfx/pixelArt';

const walkable = (mapId: keyof typeof MAPS, x: number, y: number) => {
  const ch = tileAt(MAPS[mapId], x, y);
  // フラグで ひらく とびら（スイッチ など）は いつか とおれる
  if (MAPS[mapId].tileSwaps?.some((sw) => sw.x === x && sw.y === y && sw.tile && !TILES[sw.tile].blocking)) return true;
  return ch !== undefined && !TILES[ch].blocking;
};

describe('マップデータ', () => {
  for (const map of Object.values(MAPS)) {
    describe(map.id, () => {
      it('全行が同じ幅で、使っている記号がすべて定義済み', () => {
        const width = map.rows[0].length;
        map.rows.forEach((row, y) => {
          expect(row.length, `${y} 行目の幅`).toBe(width);
          for (const ch of row) expect(TILES[ch], `記号 "${ch}"（${y} 行目）`).toBeDefined();
        });
      });

      it('タイルの絵がすべて存在する', () => {
        for (const ch of new Set(map.rows.join(''))) expect(SPRITES[TILES[ch].texture]).toBeDefined();
      });

      it('移動先が存在し、着地点は歩けて、別の移動マスではない', () => {
        for (const w of map.warps) {
          const target = MAPS[w.to];
          expect(target, `${map.id} → ${w.to}`).toBeDefined();
          expect(walkable(w.to, w.tx, w.ty), `${w.to} (${w.tx},${w.ty}) に着地できない`).toBe(true);
          expect(target.warps.some((t) => t.x === w.tx && t.y === w.ty)).toBe(false);
        }
      });

      it('ドアとマットにはすべて移動先がある', () => {
        map.rows.forEach((row, y) =>
          [...row].forEach((ch, x) => {
            if (ch === 'D' || ch === 'm') {
              expect(map.warps.some((w) => w.x === x && w.y === y), `(${x},${y}) の ${ch}`).toBe(true);
            }
          }),
        );
      });

      it('人は歩けるマスに立っていて、看板は看板マスにある', () => {
        for (const npc of map.npcs) {
          expect(walkable(map.id, npc.x, npc.y), npc.id).toBe(true);
          if (npc.symbol) expect(npc.sprite).toBe(`takemon-${npc.symbol.species}`);
          else expect(PERSON_KINDS).toContain(npc.sprite);
          expect(npc.lines.length).toBeGreaterThan(0);
        }
        for (const sign of map.signs) expect(tileAt(map, sign.x, sign.y)).toBe('S');
        map.rows.forEach((row, y) =>
          [...row].forEach((ch, x) => {
            if (ch === 'S') expect(map.signs.some((s) => s.x === x && s.y === y), `(${x},${y}) の看板`).toBe(true);
          }),
        );
      });
    });
  }

  it('ドアから入って出ると元の場所の前に戻る', () => {
    for (const map of Object.values(MAPS)) {
      for (const w of map.warps) {
        // タケモンリーグの うえの へやは のぼったら もどれない（かつまで すすむ）
        const up = ['league1', 'league2', 'league3', 'league4', 'champroom', 'leaguehall'];
        if (up.includes(w.to) || up.includes(map.id)) continue;
        const back = MAPS[w.to].warps.find((b) => b.to === map.id);
        expect(back, `${w.to} から ${map.id} へ戻る道`).toBeDefined();
      }
    }
  });

  it('スタート地点は歩ける', () => {
    expect(walkable(START_POSITION.mapId, START_POSITION.x, START_POSITION.y)).toBe(true);
  });

  it('すべてのマップにスタート地点からたどり着ける', () => {
    const seen = new Set<string>([START_POSITION.mapId]);
    const queue = [START_POSITION.mapId];
    while (queue.length) {
      const id = queue.shift()!;
      for (const w of MAPS[id].warps) {
        if (!seen.has(w.to)) {
          seen.add(w.to);
          queue.push(w.to);
        }
      }
    }
    expect([...seen].sort()).toEqual(Object.keys(MAPS).sort());
  });
});

describe('歩いてたどり着けるか', () => {
  for (const map of Object.values(MAPS)) {
    it(`${map.id}: 入口から全ての出口へ歩けて、全員・全看板に話しかけられる`, () => {
      // hideIf の ある 人（もんばん など）は いつか どくので、みちを ふさいで いても よい
      const occupied = new Set(map.npcs.filter((n) => !n.hideIf).map((n) => `${n.x},${n.y}`));
      const ok = (x: number, y: number) => walkable(map.id, x, y) && !occupied.has(`${x},${y}`);
      // このマップへ入ってくる着地点から探索する
      const starts = Object.values(MAPS).flatMap((m) => m.warps.filter((w) => w.to === map.id).map((w) => [w.tx, w.ty]));
      const seen = new Set<string>();
      const queue = [...starts];
      for (const [x, y] of starts) seen.add(`${x},${y}`);
      while (queue.length) {
        const [x, y] = queue.shift()!;
        // 移動マスに乗ったら別マップへ行くので、その先へは進まない
        if (map.warps.some((w) => w.x === x && w.y === y)) continue;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const k = `${x + dx},${y + dy}`;
          if (!seen.has(k) && ok(x + dx, y + dy)) {
            seen.add(k);
            queue.push([x + dx, y + dy]);
          }
        }
      }
      for (const w of map.warps) expect(seen.has(`${w.x},${w.y}`), `出口 (${w.x},${w.y})`).toBe(true);

      // その出口の 先から もどってきた ばあいを のぞいても、出口に たどりつける
      // （例：アジトの かいだんに、ちかから もどらないと いけない、では こまる）
      for (const w of map.warps) {
        const others = Object.values(MAPS).flatMap((m) => m.warps.filter((v) => v.to === map.id && m.id !== w.to).map((v) => [v.tx, v.ty]));
        if (others.length === 0) continue;
        const seen2 = new Set(others.map(([x, y]) => `${x},${y}`));
        const q2 = [...others];
        while (q2.length) {
          const [x, y] = q2.shift()!;
          if (map.warps.some((v) => v.x === x && v.y === y)) continue;
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const k = `${x + dx},${y + dy}`;
            if (!seen2.has(k) && ok(x + dx, y + dy)) {
              seen2.add(k);
              q2.push([x + dx, y + dy]);
            }
          }
        }
        expect(seen2.has(`${w.x},${w.y}`), `${w.to} への 出口 (${w.x},${w.y}) に ほかの 入口から いける`).toBe(true);
      }

      // 話しかけられる：隣のマスか、カウンター越しのマスに立てる
      const talkable = (tx: number, ty: number) =>
        [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => {
          if (seen.has(`${tx + dx},${ty + dy}`)) return true;
          const mid = tileAt(map, tx + dx, ty + dy);
          return mid !== undefined && TILES[mid].counter === true && seen.has(`${tx + 2 * dx},${ty + 2 * dy}`);
        });
      for (const n of map.npcs) expect(talkable(n.x, n.y), n.id).toBe(true);
      for (const s of map.signs) expect(talkable(s.x, s.y), `看板 (${s.x},${s.y})`).toBe(true);
    });
  }
});

describe('コタローの いずみへの よりみち', () => {
  const map = MAPS.route2;
  const open = (x: number, y: number) =>
    y >= 0 && y < map.rows.length && x >= 0 && x < map.rows[0].length &&
    !TILES[map.rows[y][x]].blocking && !map.npcs.some((n) => n.x === x && n.y === y);
  const dist = () => {
    const d = new Map<string, number>([['1,10', 0]]);
    const q: [number, number][] = [[1, 10]];
    while (q.length) {
      const [x, y] = q.shift()!;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const k = `${x + dx},${y + dy}`;
        if (!d.has(k) && open(x + dx, y + dy)) { d.set(k, d.get(`${x},${y}`)! + 1); q.push([x + dx, y + dy]); }
      }
    }
    return d;
  };

  it('いずみの いりぐちには 歩いて いける', () => {
    const d = dist();
    for (const w of map.warps.filter((w) => w.to === 'izumi')) expect(d.has(`${w.x},${w.y}`)).toBe(true);
  });

  it('いりぐちは みちから はなれていて、よりみちが ひつよう', () => {
    const d = dist();
    const izumi = Math.min(...map.warps.filter((w) => w.to === 'izumi').map((w) => d.get(`${w.x},${w.y}`)!));
    const town3 = map.warps.find((w) => w.to === 'town3')!;
    // まっすぐ すみやきタウンへ むかうより ずっと とおい
    expect(izumi).toBeGreaterThan(d.get(`${town3.x},${town3.y}`)! + 10);
    // みち（すみやきタウンへの '=' ）の どこに たっても、いりぐちと その てまえ 3 マスは 画面（よこ ±6・たて ±7）に うつらない
    const goal = map.warps.find((w) => w.to === 'izumi')!;
    map.rows.forEach((r, y) => [...r].forEach((ch, x) => {
      if (ch !== '=' || (x >= goal.x - 1 && y === goal.y)) return;
      for (let k = 0; k <= 3; k++) {
        const far = Math.abs(goal.x - k - x) > 6 || Math.abs(goal.y - y) > 7;
        expect(far, `みち (${x},${y}) から 見える`).toBe(true);
      }
    }));
  });

  it('かんばんに いずみの ばしょは かかない', () => {
    expect(map.signs.flatMap((s) => s.lines).join('')).not.toContain('いずみ');
  });
});
