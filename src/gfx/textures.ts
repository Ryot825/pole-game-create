import Phaser from 'phaser';
import { SPRITES, validatePixelArt } from './pixelArt';

/** 文字ドット絵から Phaser のテクスチャを作る（拡大してもぼやけないよう最近傍補間にする） */
export function createPixelTextures(scene: Phaser.Scene): void {
  for (const [key, art] of Object.entries(SPRITES)) {
    const error = validatePixelArt(art);
    if (error) throw new Error(`ドット絵 "${key}" が不正です: ${error}`);
    if (scene.textures.exists(key)) continue;

    const width = art.rows[0].length;
    const height = art.rows.length;
    const texture = scene.textures.createCanvas(key, width, height);
    if (!texture) throw new Error(`テクスチャ "${key}" を作れませんでした`);
    const ctx = texture.context;
    art.rows.forEach((row, y) => {
      [...row].forEach((ch, x) => {
        if (ch === '.') return;
        ctx.fillStyle = art.palette[ch];
        ctx.fillRect(x, y, 1, 1);
      });
    });
    texture.refresh();
    texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
  }
}
