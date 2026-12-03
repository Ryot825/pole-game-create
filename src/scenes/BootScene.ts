import Phaser from 'phaser';
import { createPixelTextures } from '../gfx/textures';

/** 起動直後に素材を用意する */
export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  create(): void {
    createPixelTextures(this);
    this.scene.launch('UIScene');
    this.scene.start('TitleScene');
  }
}
