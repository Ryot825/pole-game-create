import type { GameState } from '../state/gameState';
import type { MapId } from './maps';
import type { SavePosition } from '../state/save';

/** ワープのはねで とべる まち（かいふくセンターの まえに つく） */
export interface TeleportSpot {
  town: MapId;
  name: string;
  to: SavePosition;
  /** まえの セーブ（いった まちを きろく して いない）でも この かずの バッジが あれば いった ことが ある */
  badges?: number;
}

export const TELEPORT_SPOTS: TeleportSpot[] = [
  { town: 'town1', name: 'たけりょう村', to: { mapId: 'center1', x: 5, y: 4, facing: 'up' }, badges: 0 },
  { town: 'town2', name: 'たけのこシティ', to: { mapId: 'center2', x: 5, y: 4, facing: 'up' }, badges: 1 },
  { town: 'town3', name: 'すみやきタウン', to: { mapId: 'center3', x: 5, y: 4, facing: 'up' }, badges: 2 },
  { town: 'town4', name: 'しおさいタウン', to: { mapId: 'center4', x: 5, y: 4, facing: 'up' }, badges: 3 },
  { town: 'town5', name: 'いかずちシティ', to: { mapId: 'center5', x: 5, y: 4, facing: 'up' }, badges: 4 },
  { town: 'island', name: 'うずしおじま', to: { mapId: 'center6', x: 5, y: 4, facing: 'up' }, badges: 5 },
  { town: 'town6', name: 'ごつごつタウン', to: { mapId: 'center7', x: 5, y: 4, facing: 'up' }, badges: 6 },
  { town: 'town7', name: 'ゆきみタウン', to: { mapId: 'center8', x: 5, y: 4, facing: 'up' }, badges: 7 },
  { town: 'town8', name: 'たけのみやこ', to: { mapId: 'center9', x: 5, y: 4, facing: 'up' }, badges: 8 },
  { town: 'leagueyard', name: 'チャンピオンタウン', to: { mapId: 'leaguetower', x: 3, y: 4, facing: 'up' } },
  { town: 'bambooport', name: 'バンブーポート', to: { mapId: 'center10', x: 5, y: 4, facing: 'up' } },
  { town: 'sunakaze', name: 'すなかぜタウン', to: { mapId: 'center11', x: 5, y: 4, facing: 'up' } },
  { town: 'laketown', name: 'みずうみの まち', to: { mapId: 'center13', x: 5, y: 4, facing: 'up' } },
  { town: 'bamboomiyako', name: 'バンブーみやこ', to: { mapId: 'center14', x: 5, y: 4, facing: 'up' } },
  { town: 'kazantown', name: 'かざんの ふもと まち', to: { mapId: 'center12', x: 5, y: 4, facing: 'up' } },
];

/** タケモンリーグの うえの へやでは つかえない（かつまで すすむ） */
export const NO_TELEPORT: MapId[] = ['league1', 'league2', 'league3', 'league4', 'champroom', 'leaguehall'];

/** いま とべる まち */
export function teleportSpots(state: GameState): TeleportSpot[] {
  return TELEPORT_SPOTS.filter(
    (s) =>
      state.visited.includes(s.town) ||
      state.visited.includes(s.to.mapId) ||
      (s.badges !== undefined && state.badges.length >= s.badges),
  );
}
