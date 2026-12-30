import {
  _decorator,
  Component,
  Node,
  Graphics,
  Color,
  UITransform,
  Label,
  input,
  Input,
  EventKeyboard,
  KeyCode,
  Layers,
  profiler,
} from 'cc';

const { ccclass } = _decorator;

type ResourceKind = 'tree' | 'rock' | 'fiber' | 'berry';

interface Resource {
  c: number;
  r: number;
  kind: ResourceKind;
  amount: number;
}

interface Structure {
  x: number;
  y: number;
}

const COLS = 11;
const ROWS = 7;
const TILE = 48;
const MAP_Y = 8;
const DAY_SECONDS = 14;
const NIGHT_SECONDS = 9;
const FIRE_COST = { wood: 3, stone: 2 };
const SHELTER_COST = { wood: 6, fiber: 3 };

@ccclass('GameRoot')
export class GameRoot extends Component {
  private g!: Graphics;
  private hudDay!: Label;
  private hudStats!: Label;
  private hudInventory!: Label;
  private hudHint!: Label;
  private hudMessage!: Label;

  private keys = new Set<number>();
  private px = 0;
  private py = MAP_Y;
  private wood = 0;
  private stone = 0;
  private fiber = 0;
  private food = 0;
  private warmth = 100;
  private hunger = 100;
  private health = 100;
  private day = 1;
  private phaseElapsed = 0;
  private isNight = false;
  private won = false;
  private lost = false;
  private message = '';
  private messageLeft = 0;
  private fire: Structure[] = [];
  private shelters: Structure[] = [];
  private resources: Resource[] = [
    { c: 1, r: 1, kind: 'tree', amount: 3 },
    { c: 2, r: 4, kind: 'tree', amount: 3 },
    { c: 3, r: 0, kind: 'tree', amount: 3 },
    { c: 6, r: 1, kind: 'tree', amount: 3 },
    { c: 8, r: 0, kind: 'tree', amount: 3 },
    { c: 9, r: 3, kind: 'tree', amount: 3 },
    { c: 0, r: 5, kind: 'tree', amount: 3 },
    { c: 7, r: 5, kind: 'tree', amount: 3 },
    { c: 1, r: 3, kind: 'rock', amount: 2 },
    { c: 4, r: 2, kind: 'rock', amount: 2 },
    { c: 6, r: 4, kind: 'rock', amount: 2 },
    { c: 9, r: 1, kind: 'rock', amount: 2 },
    { c: 3, r: 5, kind: 'rock', amount: 2 },
    { c: 0, r: 2, kind: 'fiber', amount: 2 },
    { c: 5, r: 1, kind: 'fiber', amount: 2 },
    { c: 8, r: 4, kind: 'fiber', amount: 2 },
    { c: 2, r: 2, kind: 'fiber', amount: 2 },
    { c: 5, r: 4, kind: 'berry', amount: 2 },
    { c: 8, r: 2, kind: 'berry', amount: 2 },
    { c: 1, r: 5, kind: 'berry', amount: 2 },
  ];

  onLoad(): void {
    profiler.hideStats();
    this.buildScene();
    input.on(Input.EventType.KEY_DOWN, this.onKeyDown, this);
    input.on(Input.EventType.KEY_UP, this.onKeyUp, this);

    (globalThis as any).__FROSTBOUND__ = {
      version: '0.1.0-proof',
      getState: () => ({
        x: this.px,
        y: this.py,
        wood: this.wood,
        stone: this.stone,
        fiber: this.fiber,
        food: this.food,
        warmth: this.warmth,
        hunger: this.hunger,
        health: this.health,
        day: this.day,
        night: this.isNight,
        fires: this.fire.length,
        shelters: this.shelters.length,
        won: this.won,
        lost: this.lost,
      }),
    };
  }

  onDestroy(): void {
    input.off(Input.EventType.KEY_DOWN, this.onKeyDown, this);
    input.off(Input.EventType.KEY_UP, this.onKeyUp, this);
  }

  private buildScene(): void {
    const world = new Node('World');
    world.layer = Layers.Enum.UI_2D;
    this.node.addChild(world);
    const transform = world.addComponent(UITransform);
    transform.setContentSize(960, 640);
    this.g = world.addComponent(Graphics);

    this.hudDay = this.makeLabel('Day 1  |  Daylight', 0, 294, 28);
    this.hudStats = this.makeLabel('', 0, 258, 20);
    this.hudInventory = this.makeLabel('', 0, 228, 20);
    this.hudHint = this.makeLabel(
      'WASD / arrows move   E gather   Q eat berry   1 campfire (3 wood + 2 stone)   2 shelter (6 wood + 3 fiber)',
      0,
      -300,
      16,
    );
    this.hudMessage = this.makeLabel('', 0, -268, 18);
  }

  private makeLabel(text: string, x: number, y: number, size: number): Label {
    const node = new Node('Hud');
    node.layer = Layers.Enum.UI_2D;
    this.node.addChild(node);
    node.setPosition(x, y);
    const transform = node.addComponent(UITransform);
    transform.setContentSize(940, size + 14);
    transform.setAnchorPoint(0.5, 0.5);
    const label = node.addComponent(Label);
    label.string = text;
    label.fontSize = size;
    label.lineHeight = size + 4;
    label.horizontalAlign = Label.HorizontalAlign.CENTER;
    label.verticalAlign = Label.VerticalAlign.CENTER;
    label.color = new Color(232, 241, 248, 255);
    return label;
  }

  private cellToWorld(c: number, r: number): { x: number; y: number } {
    return {
      x: (c - (COLS - 1) / 2) * TILE,
      y: ((ROWS - 1) / 2 - r) * TILE + MAP_Y,
    };
  }

  private worldToCell(x: number, y: number): { c: number; r: number } {
    return {
      c: Math.round(x / TILE + (COLS - 1) / 2),
      r: Math.round((ROWS - 1) / 2 - (y - MAP_Y) / TILE),
    };
  }

  private onKeyDown(event: EventKeyboard): void {
    this.keys.add(event.keyCode);
    switch (event.keyCode) {
      case KeyCode.KEY_E:
        this.gather();
        break;
      case KeyCode.KEY_Q:
        this.eat();
        break;
      case KeyCode.DIGIT_1:
        this.build('fire');
        break;
      case KeyCode.DIGIT_2:
        this.build('shelter');
        break;
    }
  }

  private onKeyUp(event: EventKeyboard): void {
    this.keys.delete(event.keyCode);
  }

  private say(text: string): void {
    this.message = text;
    this.messageLeft = 2.4;
  }

  private gather(): void {
    if (this.won || this.lost) {
      return;
    }
    let nearest: Resource | null = null;
    let best = 60;
    for (const resource of this.resources) {
      const pos = this.cellToWorld(resource.c, resource.r);
      const distance = Math.hypot(pos.x - this.px, pos.y - this.py);
      if (distance < best) {
        best = distance;
        nearest = resource;
      }
    }
    if (!nearest) {
      this.say('Nothing within reach');
      return;
    }
    const names: Record<ResourceKind, string> = {
      tree: 'wood',
      rock: 'stone',
      fiber: 'fiber',
      berry: 'food',
    };
    if (nearest.kind === 'tree') this.wood += 1;
    if (nearest.kind === 'rock') this.stone += 1;
    if (nearest.kind === 'fiber') this.fiber += 1;
    if (nearest.kind === 'berry') this.food += 1;
    nearest.amount -= 1;
    this.say(`+1 ${names[nearest.kind]}`);
    if (nearest.amount <= 0) {
      this.resources = this.resources.filter((item) => item !== nearest);
    }
  }

  private eat(): void {
    if (this.won || this.lost) {
      return;
    }
    if (this.food <= 0) {
      this.say('No berries');
      return;
    }
    this.food -= 1;
    this.hunger = Math.min(100, this.hunger + 18);
    this.say('Ate a berry');
  }

  private build(kind: 'fire' | 'shelter'): void {
    if (this.won || this.lost) {
      return;
    }
    const cost = kind === 'fire' ? FIRE_COST : SHELTER_COST;
    if (this.wood < cost.wood || (kind === 'fire' ? this.stone : this.fiber) < (kind === 'fire' ? cost.stone : cost.fiber)) {
      this.say(kind === 'fire' ? 'Need 3 wood + 2 stone' : 'Need 6 wood + 3 fiber');
      return;
    }
    this.wood -= cost.wood;
    if (kind === 'fire') {
      this.stone -= FIRE_COST.stone;
      this.fire.push({ x: this.px, y: this.py });
      this.say('Campfire built');
    } else {
      this.fiber -= SHELTER_COST.fiber;
      this.shelters.push({ x: this.px, y: this.py });
      this.say('Shelter built');
    }
  }

  update(deltaTime: number): void {
    if (this.won || this.lost) {
      this.render();
      this.updateHud();
      return;
    }

    let dx = 0;
    let dy = 0;
    if (this.keys.has(KeyCode.KEY_A) || this.keys.has(KeyCode.ARROW_LEFT)) dx -= 1;
    if (this.keys.has(KeyCode.KEY_D) || this.keys.has(KeyCode.ARROW_RIGHT)) dx += 1;
    if (this.keys.has(KeyCode.KEY_W) || this.keys.has(KeyCode.ARROW_UP)) dy += 1;
    if (this.keys.has(KeyCode.KEY_S) || this.keys.has(KeyCode.ARROW_DOWN)) dy -= 1;
    if (dx !== 0 || dy !== 0) {
      const length = Math.hypot(dx, dy);
      this.px += (dx / length) * 210 * deltaTime;
      this.py += (dy / length) * 210 * deltaTime;
    }
    this.px = Math.max(-264, Math.min(264, this.px));
    this.py = Math.max(-128, Math.min(152, this.py));

    this.hunger = Math.max(0, this.hunger - 0.45 * deltaTime);
    const nearFire = this.fire.some((item) => Math.hypot(item.x - this.px, item.y - this.py) <= 112);
    if (this.isNight && !nearFire) {
      this.warmth = Math.max(0, this.warmth - 12 * deltaTime);
    } else {
      this.warmth = Math.min(100, this.warmth + 4 * deltaTime);
    }
    if (this.warmth <= 0 || this.hunger <= 0) {
      this.health = Math.max(0, this.health - 6 * deltaTime);
    } else {
      this.health = Math.min(100, this.health + 0.6 * deltaTime);
    }
    if (this.health <= 0) {
      this.lost = true;
      this.say('You froze. Press F5 to retry.');
    }

    this.phaseElapsed += deltaTime;
    if (this.messageLeft > 0) {
      this.messageLeft -= deltaTime;
      if (this.messageLeft <= 0) {
        this.message = '';
      }
    }
    if (!this.isNight && this.phaseElapsed >= DAY_SECONDS) {
      this.isNight = true;
      this.phaseElapsed = 0;
      this.say('Night falls. Stay near the fire.');
    } else if (this.isNight && this.phaseElapsed >= NIGHT_SECONDS) {
      if (this.day >= 3) {
        this.won = true;
        this.say('You survived three nights.');
      } else {
        this.day += 1;
        this.isNight = false;
        this.phaseElapsed = 0;
        this.say('Dawn breaks.');
      }
    }

    this.render();
    this.updateHud();
  }

  private updateHud(): void {
    const remaining = this.isNight ? NIGHT_SECONDS - this.phaseElapsed : DAY_SECONDS - this.phaseElapsed;
    this.hudDay.string = `Day ${this.day}  |  ${this.isNight ? 'Night' : 'Daylight'}  ${Math.max(0, remaining).toFixed(1)}s`;
    this.hudStats.string = `Warmth ${Math.round(this.warmth)}   Hunger ${Math.round(this.hunger)}   Health ${Math.round(this.health)}   Fires ${this.fire.length}   Shelters ${this.shelters.length}`;
    this.hudInventory.string = `Wood ${this.wood}   Stone ${this.stone}   Fiber ${this.fiber}   Berries ${this.food}`;
    this.hudMessage.string = this.message;
    if (this.won || this.lost) {
      this.hudHint.string = this.won
        ? 'Victory: three nights survived.'
        : 'Defeat: warmth or hunger reached zero.';
      this.hudHint.fontSize = 22;
    }
  }

  private render(): void {
    const g = this.g;
    g.clear();

    g.fillColor = new Color(10, 18, 31, 255);
    g.rect(-480, -320, 960, 640);
    g.fill();

    g.fillColor = new Color(20, 34, 52, 255);
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const pos = this.cellToWorld(c, r);
        g.fillColor = (c + r) % 2 === 0 ? new Color(31, 51, 74, 255) : new Color(27, 45, 67, 255);
        g.rect(pos.x - TILE / 2, pos.y - TILE / 2, TILE, TILE);
        g.fill();
      }
    }

    g.fillColor = new Color(8, 13, 23, 235);
    g.rect(-480, 244, 960, 76);
    g.fill();
    g.rect(-480, -320, 960, 104);
    g.fill();

    for (const structure of this.fire) {
      g.fillColor = new Color(255, 150, 60, 22);
      g.circle(structure.x, structure.y, 112);
      g.fill();
      g.fillColor = new Color(100, 55, 26, 255);
      g.rect(structure.x - 15, structure.y - 4, 30, 8);
      g.fill();
      g.fillColor = new Color(255, 120, 40, 255);
      g.circle(structure.x, structure.y + 4, 12);
      g.fill();
      g.fillColor = new Color(255, 220, 110, 255);
      g.circle(structure.x, structure.y + 8, 6);
      g.fill();
    }

    for (const structure of this.shelters) {
      g.fillColor = new Color(118, 78, 47, 255);
      g.rect(structure.x - 20, structure.y - 14, 40, 28);
      g.fill();
      g.fillColor = new Color(172, 72, 58, 255);
      g.moveTo(structure.x - 26, structure.y + 10);
      g.lineTo(structure.x, structure.y + 34);
      g.lineTo(structure.x + 26, structure.y + 10);
      g.close();
      g.fill();
      g.fillColor = new Color(43, 28, 20, 255);
      g.rect(structure.x - 5, structure.y - 14, 10, 18);
      g.fill();
    }

    for (const resource of this.resources) {
      const pos = this.cellToWorld(resource.c, resource.r);
      if (resource.kind === 'tree') {
        g.fillColor = new Color(79, 49, 32, 255);
        g.rect(pos.x - 3, pos.y - 14, 6, 16);
        g.fill();
        g.fillColor = new Color(53, 104, 79, 255);
        g.moveTo(pos.x - 15, pos.y);
        g.lineTo(pos.x, pos.y + 26);
        g.lineTo(pos.x + 15, pos.y);
        g.close();
        g.fill();
        g.fillColor = new Color(72, 128, 96, 255);
        g.moveTo(pos.x - 11, pos.y + 10);
        g.lineTo(pos.x, pos.y + 32);
        g.lineTo(pos.x + 11, pos.y + 10);
        g.close();
        g.fill();
      } else if (resource.kind === 'rock') {
        g.fillColor = new Color(112, 126, 140, 255);
        g.circle(pos.x, pos.y, 14);
        g.fill();
        g.fillColor = new Color(146, 160, 173, 255);
        g.circle(pos.x - 4, pos.y + 5, 6);
        g.fill();
      } else if (resource.kind === 'fiber') {
        g.strokeColor = new Color(124, 170, 111, 255);
        g.lineWidth = 3;
        for (const angle of [-0.5, 0, 0.5]) {
          g.moveTo(pos.x, pos.y - 14);
          g.lineTo(pos.x + Math.sin(angle) * 18, pos.y + 16);
          g.stroke();
        }
      } else {
        g.fillColor = new Color(180, 61, 79, 255);
        g.circle(pos.x - 6, pos.y - 2, 7);
        g.fill();
        g.circle(pos.x + 6, pos.y + 6, 6);
        g.fill();
        g.fillColor = new Color(83, 121, 73, 255);
        g.circle(pos.x, pos.y + 13, 5);
        g.fill();
      }
    }

    g.fillColor = new Color(225, 235, 242, 255);
    g.circle(this.px, this.py, 12);
    g.fill();
    g.fillColor = new Color(52, 133, 177, 255);
    g.circle(this.px, this.py, 8);
    g.fill();
  }
}
