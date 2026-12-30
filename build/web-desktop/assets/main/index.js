System.register("chunks:///_virtual/GameRoot.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc'], function (exports) {
  var _inheritsLoose, _createForOfIteratorHelperLoose, cclegacy, _decorator, profiler, input, Input, Node, Layers, UITransform, Graphics, Label, Color, KeyCode, Component;
  return {
    setters: [function (module) {
      _inheritsLoose = module.inheritsLoose;
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
    }, function (module) {
      cclegacy = module.cclegacy;
      _decorator = module._decorator;
      profiler = module.profiler;
      input = module.input;
      Input = module.Input;
      Node = module.Node;
      Layers = module.Layers;
      UITransform = module.UITransform;
      Graphics = module.Graphics;
      Label = module.Label;
      Color = module.Color;
      KeyCode = module.KeyCode;
      Component = module.Component;
    }],
    execute: function () {
      var _dec, _class;
      cclegacy._RF.push({}, "0400dZVo0JKybZ/Xmsrn2ed", "GameRoot", undefined);
      var ccclass = _decorator.ccclass;
      var COLS = 11;
      var ROWS = 7;
      var TILE = 48;
      var MAP_Y = 8;
      var DAY_SECONDS = 14;
      var NIGHT_SECONDS = 9;
      var FIRE_COST = {
        wood: 3,
        stone: 2
      };
      var SHELTER_COST = {
        wood: 6,
        fiber: 3
      };
      var GameRoot = exports('GameRoot', (_dec = ccclass('GameRoot'), _dec(_class = /*#__PURE__*/function (_Component) {
        _inheritsLoose(GameRoot, _Component);
        function GameRoot() {
          var _this;
          for (var _len = arguments.length, args = new Array(_len), _key = 0; _key < _len; _key++) {
            args[_key] = arguments[_key];
          }
          _this = _Component.call.apply(_Component, [this].concat(args)) || this;
          _this.g = void 0;
          _this.hudDay = void 0;
          _this.hudStats = void 0;
          _this.hudInventory = void 0;
          _this.hudHint = void 0;
          _this.hudMessage = void 0;
          _this.keys = new Set();
          _this.px = 0;
          _this.py = MAP_Y;
          _this.wood = 0;
          _this.stone = 0;
          _this.fiber = 0;
          _this.food = 0;
          _this.warmth = 100;
          _this.hunger = 100;
          _this.health = 100;
          _this.day = 1;
          _this.phaseElapsed = 0;
          _this.isNight = false;
          _this.won = false;
          _this.lost = false;
          _this.message = '';
          _this.messageLeft = 0;
          _this.fire = [];
          _this.shelters = [];
          _this.resources = [{
            c: 1,
            r: 1,
            kind: 'tree',
            amount: 3
          }, {
            c: 2,
            r: 4,
            kind: 'tree',
            amount: 3
          }, {
            c: 3,
            r: 0,
            kind: 'tree',
            amount: 3
          }, {
            c: 6,
            r: 1,
            kind: 'tree',
            amount: 3
          }, {
            c: 8,
            r: 0,
            kind: 'tree',
            amount: 3
          }, {
            c: 9,
            r: 3,
            kind: 'tree',
            amount: 3
          }, {
            c: 0,
            r: 5,
            kind: 'tree',
            amount: 3
          }, {
            c: 7,
            r: 5,
            kind: 'tree',
            amount: 3
          }, {
            c: 1,
            r: 3,
            kind: 'rock',
            amount: 2
          }, {
            c: 4,
            r: 2,
            kind: 'rock',
            amount: 2
          }, {
            c: 6,
            r: 4,
            kind: 'rock',
            amount: 2
          }, {
            c: 9,
            r: 1,
            kind: 'rock',
            amount: 2
          }, {
            c: 3,
            r: 5,
            kind: 'rock',
            amount: 2
          }, {
            c: 0,
            r: 2,
            kind: 'fiber',
            amount: 2
          }, {
            c: 5,
            r: 1,
            kind: 'fiber',
            amount: 2
          }, {
            c: 8,
            r: 4,
            kind: 'fiber',
            amount: 2
          }, {
            c: 2,
            r: 2,
            kind: 'fiber',
            amount: 2
          }, {
            c: 5,
            r: 4,
            kind: 'berry',
            amount: 2
          }, {
            c: 8,
            r: 2,
            kind: 'berry',
            amount: 2
          }, {
            c: 1,
            r: 5,
            kind: 'berry',
            amount: 2
          }];
          return _this;
        }
        var _proto = GameRoot.prototype;
        _proto.onLoad = function onLoad() {
          var _this2 = this;
          profiler.hideStats();
          this.buildScene();
          input.on(Input.EventType.KEY_DOWN, this.onKeyDown, this);
          input.on(Input.EventType.KEY_UP, this.onKeyUp, this);
          globalThis.__FROSTBOUND__ = {
            version: '0.1.0-proof',
            getState: function getState() {
              return {
                x: _this2.px,
                y: _this2.py,
                wood: _this2.wood,
                stone: _this2.stone,
                fiber: _this2.fiber,
                food: _this2.food,
                warmth: _this2.warmth,
                hunger: _this2.hunger,
                health: _this2.health,
                day: _this2.day,
                night: _this2.isNight,
                fires: _this2.fire.length,
                shelters: _this2.shelters.length,
                won: _this2.won,
                lost: _this2.lost
              };
            }
          };
        };
        _proto.onDestroy = function onDestroy() {
          input.off(Input.EventType.KEY_DOWN, this.onKeyDown, this);
          input.off(Input.EventType.KEY_UP, this.onKeyUp, this);
        };
        _proto.buildScene = function buildScene() {
          var world = new Node('World');
          world.layer = Layers.Enum.UI_2D;
          this.node.addChild(world);
          var transform = world.addComponent(UITransform);
          transform.setContentSize(960, 640);
          this.g = world.addComponent(Graphics);
          this.hudDay = this.makeLabel('Day 1  |  Daylight', 0, 294, 28);
          this.hudStats = this.makeLabel('', 0, 258, 20);
          this.hudInventory = this.makeLabel('', 0, 228, 20);
          this.hudHint = this.makeLabel('WASD / arrows move   E gather   Q eat berry   1 campfire (3 wood + 2 stone)   2 shelter (6 wood + 3 fiber)', 0, -300, 16);
          this.hudMessage = this.makeLabel('', 0, -268, 18);
        };
        _proto.makeLabel = function makeLabel(text, x, y, size) {
          var node = new Node('Hud');
          node.layer = Layers.Enum.UI_2D;
          this.node.addChild(node);
          node.setPosition(x, y);
          var transform = node.addComponent(UITransform);
          transform.setContentSize(940, size + 14);
          transform.setAnchorPoint(0.5, 0.5);
          var label = node.addComponent(Label);
          label.string = text;
          label.fontSize = size;
          label.lineHeight = size + 4;
          label.horizontalAlign = Label.HorizontalAlign.CENTER;
          label.verticalAlign = Label.VerticalAlign.CENTER;
          label.color = new Color(232, 241, 248, 255);
          return label;
        };
        _proto.cellToWorld = function cellToWorld(c, r) {
          return {
            x: (c - (COLS - 1) / 2) * TILE,
            y: ((ROWS - 1) / 2 - r) * TILE + MAP_Y
          };
        };
        _proto.worldToCell = function worldToCell(x, y) {
          return {
            c: Math.round(x / TILE + (COLS - 1) / 2),
            r: Math.round((ROWS - 1) / 2 - (y - MAP_Y) / TILE)
          };
        };
        _proto.onKeyDown = function onKeyDown(event) {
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
        };
        _proto.onKeyUp = function onKeyUp(event) {
          this.keys["delete"](event.keyCode);
        };
        _proto.say = function say(text) {
          this.message = text;
          this.messageLeft = 2.4;
        };
        _proto.gather = function gather() {
          if (this.won || this.lost) {
            return;
          }
          var nearest = null;
          var best = 60;
          for (var _iterator = _createForOfIteratorHelperLoose(this.resources), _step; !(_step = _iterator()).done;) {
            var resource = _step.value;
            var pos = this.cellToWorld(resource.c, resource.r);
            var distance = Math.hypot(pos.x - this.px, pos.y - this.py);
            if (distance < best) {
              best = distance;
              nearest = resource;
            }
          }
          if (!nearest) {
            this.say('Nothing within reach');
            return;
          }
          var names = {
            tree: 'wood',
            rock: 'stone',
            fiber: 'fiber',
            berry: 'food'
          };
          if (nearest.kind === 'tree') this.wood += 1;
          if (nearest.kind === 'rock') this.stone += 1;
          if (nearest.kind === 'fiber') this.fiber += 1;
          if (nearest.kind === 'berry') this.food += 1;
          nearest.amount -= 1;
          this.say("+1 " + names[nearest.kind]);
          if (nearest.amount <= 0) {
            this.resources = this.resources.filter(function (item) {
              return item !== nearest;
            });
          }
        };
        _proto.eat = function eat() {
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
        };
        _proto.build = function build(kind) {
          if (this.won || this.lost) {
            return;
          }
          var cost = kind === 'fire' ? FIRE_COST : SHELTER_COST;
          if (this.wood < cost.wood || (kind === 'fire' ? this.stone : this.fiber) < (kind === 'fire' ? cost.stone : cost.fiber)) {
            this.say(kind === 'fire' ? 'Need 3 wood + 2 stone' : 'Need 6 wood + 3 fiber');
            return;
          }
          this.wood -= cost.wood;
          if (kind === 'fire') {
            this.stone -= FIRE_COST.stone;
            this.fire.push({
              x: this.px,
              y: this.py
            });
            this.say('Campfire built');
          } else {
            this.fiber -= SHELTER_COST.fiber;
            this.shelters.push({
              x: this.px,
              y: this.py
            });
            this.say('Shelter built');
          }
        };
        _proto.update = function update(deltaTime) {
          var _this3 = this;
          if (this.won || this.lost) {
            this.render();
            this.updateHud();
            return;
          }
          var dx = 0;
          var dy = 0;
          if (this.keys.has(KeyCode.KEY_A) || this.keys.has(KeyCode.ARROW_LEFT)) dx -= 1;
          if (this.keys.has(KeyCode.KEY_D) || this.keys.has(KeyCode.ARROW_RIGHT)) dx += 1;
          if (this.keys.has(KeyCode.KEY_W) || this.keys.has(KeyCode.ARROW_UP)) dy += 1;
          if (this.keys.has(KeyCode.KEY_S) || this.keys.has(KeyCode.ARROW_DOWN)) dy -= 1;
          if (dx !== 0 || dy !== 0) {
            var length = Math.hypot(dx, dy);
            this.px += dx / length * 210 * deltaTime;
            this.py += dy / length * 210 * deltaTime;
          }
          this.px = Math.max(-264, Math.min(264, this.px));
          this.py = Math.max(-128, Math.min(152, this.py));
          this.hunger = Math.max(0, this.hunger - 0.45 * deltaTime);
          var nearFire = this.fire.some(function (item) {
            return Math.hypot(item.x - _this3.px, item.y - _this3.py) <= 112;
          });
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
        };
        _proto.updateHud = function updateHud() {
          var remaining = this.isNight ? NIGHT_SECONDS - this.phaseElapsed : DAY_SECONDS - this.phaseElapsed;
          this.hudDay.string = "Day " + this.day + "  |  " + (this.isNight ? 'Night' : 'Daylight') + "  " + Math.max(0, remaining).toFixed(1) + "s";
          this.hudStats.string = "Warmth " + Math.round(this.warmth) + "   Hunger " + Math.round(this.hunger) + "   Health " + Math.round(this.health) + "   Fires " + this.fire.length + "   Shelters " + this.shelters.length;
          this.hudInventory.string = "Wood " + this.wood + "   Stone " + this.stone + "   Fiber " + this.fiber + "   Berries " + this.food;
          this.hudMessage.string = this.message;
          if (this.won || this.lost) {
            this.hudHint.string = this.won ? 'Victory: three nights survived.' : 'Defeat: warmth or hunger reached zero.';
            this.hudHint.fontSize = 22;
          }
        };
        _proto.render = function render() {
          var g = this.g;
          g.clear();
          g.fillColor = new Color(10, 18, 31, 255);
          g.rect(-480, -320, 960, 640);
          g.fill();
          g.fillColor = new Color(20, 34, 52, 255);
          for (var r = 0; r < ROWS; r++) {
            for (var c = 0; c < COLS; c++) {
              var pos = this.cellToWorld(c, r);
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
          for (var _iterator2 = _createForOfIteratorHelperLoose(this.fire), _step2; !(_step2 = _iterator2()).done;) {
            var structure = _step2.value;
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
          for (var _iterator3 = _createForOfIteratorHelperLoose(this.shelters), _step3; !(_step3 = _iterator3()).done;) {
            var _structure = _step3.value;
            g.fillColor = new Color(118, 78, 47, 255);
            g.rect(_structure.x - 20, _structure.y - 14, 40, 28);
            g.fill();
            g.fillColor = new Color(172, 72, 58, 255);
            g.moveTo(_structure.x - 26, _structure.y + 10);
            g.lineTo(_structure.x, _structure.y + 34);
            g.lineTo(_structure.x + 26, _structure.y + 10);
            g.close();
            g.fill();
            g.fillColor = new Color(43, 28, 20, 255);
            g.rect(_structure.x - 5, _structure.y - 14, 10, 18);
            g.fill();
          }
          for (var _iterator4 = _createForOfIteratorHelperLoose(this.resources), _step4; !(_step4 = _iterator4()).done;) {
            var resource = _step4.value;
            var _pos = this.cellToWorld(resource.c, resource.r);
            if (resource.kind === 'tree') {
              g.fillColor = new Color(79, 49, 32, 255);
              g.rect(_pos.x - 3, _pos.y - 14, 6, 16);
              g.fill();
              g.fillColor = new Color(53, 104, 79, 255);
              g.moveTo(_pos.x - 15, _pos.y);
              g.lineTo(_pos.x, _pos.y + 26);
              g.lineTo(_pos.x + 15, _pos.y);
              g.close();
              g.fill();
              g.fillColor = new Color(72, 128, 96, 255);
              g.moveTo(_pos.x - 11, _pos.y + 10);
              g.lineTo(_pos.x, _pos.y + 32);
              g.lineTo(_pos.x + 11, _pos.y + 10);
              g.close();
              g.fill();
            } else if (resource.kind === 'rock') {
              g.fillColor = new Color(112, 126, 140, 255);
              g.circle(_pos.x, _pos.y, 14);
              g.fill();
              g.fillColor = new Color(146, 160, 173, 255);
              g.circle(_pos.x - 4, _pos.y + 5, 6);
              g.fill();
            } else if (resource.kind === 'fiber') {
              g.strokeColor = new Color(124, 170, 111, 255);
              g.lineWidth = 3;
              for (var _i = 0, _arr = [-0.5, 0, 0.5]; _i < _arr.length; _i++) {
                var angle = _arr[_i];
                g.moveTo(_pos.x, _pos.y - 14);
                g.lineTo(_pos.x + Math.sin(angle) * 18, _pos.y + 16);
                g.stroke();
              }
            } else {
              g.fillColor = new Color(180, 61, 79, 255);
              g.circle(_pos.x - 6, _pos.y - 2, 7);
              g.fill();
              g.circle(_pos.x + 6, _pos.y + 6, 6);
              g.fill();
              g.fillColor = new Color(83, 121, 73, 255);
              g.circle(_pos.x, _pos.y + 13, 5);
              g.fill();
            }
          }
          g.fillColor = new Color(225, 235, 242, 255);
          g.circle(this.px, this.py, 12);
          g.fill();
          g.fillColor = new Color(52, 133, 177, 255);
          g.circle(this.px, this.py, 8);
          g.fill();
        };
        return GameRoot;
      }(Component)) || _class));
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/main", ['./GameRoot.ts'], function () {
  return {
    setters: [null],
    execute: function () {}
  };
});

(function(r) {
  r('virtual:///prerequisite-imports/main', 'chunks:///_virtual/main'); 
})(function(mid, cid) {
    System.register(mid, [cid], function (_export, _context) {
    return {
        setters: [function(_m) {
            var _exportObj = {};

            for (var _key in _m) {
              if (_key !== "default" && _key !== "__esModule") _exportObj[_key] = _m[_key];
            }
      
            _export(_exportObj);
        }],
        execute: function () { }
    };
    });
});