import { CENTIPEDE, GAME, PLAYER, MUSHROOM, BALL, POWER, SCORE} from '../Breakout_consts.js';
import Player from '../source/Player.js';
import Ball from '../source/Ball.js';
import Centipede from '../source/Centipede.js';
import Mushroom from '../source/Mushroom.js';

let winLoseConfig = {
    //fontFamily: "arcade",
    fontSize: "48px",
    fill: " #ff0000",
    align: "center",
};

const FIELD_TOP = 20;
const TIME_AMOUNT = 120000; // 2 minutes in milliseconds
const GAME_AUTO_CORRECT_CHANCE = 0.5; // 50% chance of auto-correcting the ball's path each collision
const MUSHROOM_SPAWN_CHANCE = 0.0375; // ava increased

export default class SampleScene extends Phaser.Scene {
  constructor() {
    super('Game');
  }

  preload() {
    //sprites
    // this.load.image('mushroom', './assets/mushroom.png');
    // this.load.image('centipede', './assets/centipede.png');

    this.load.image('mushroom1', './assets/Mushroom1.png');
    this.load.image('mushroom2', './assets/Mushroom2.png');
    this.load.image('mushroom3', './assets/Mushroom3.png');

    this.load.image('centipede_head', './assets/Centipede_head.png');
    this.load.image('centipede_body', './assets/Centipede_body.png');

    //audio assets
    this.load.audio('click', './assets/sfx/click.wav');
    this.load.audio('hit', './assets/sfx/hit.wav');
    this.load.audio('ball_Loss', './assets/sfx/Loss.wav');
    this.load.audio('bounce1', './assets/sfx/bounce.wav');
    this.load.audio('bounce2', './assets/sfx/bounce2.wav');
    this.load.audio('bounce3', './assets/sfx/bounce3.wav');
    this.load.audio('bounce4', './assets/sfx/bounce4.wav');
  }

  create() {
    // Repeatedly used values
    let centerwidth = GAME.width / 2;
    let centerheight = GAME.height / 2;
    this.gameOver = false;
    
    // Let the ball leave through the bottom; every other edge bounces.
    this.physics.world.setBoundsCollision(true, true, true, true);

    this.mushroomGroup = this.physics.add.staticGroup();

    // Player
    const half = CENTIPEDE.size / 2;
    this.playerGroup = this.physics.add.staticGroup();
    this.player = new Player(
      this,
      this.playerGroup,
      { x: GAME.width / 2, y: GAME.height - PLAYER.bottomMargin },
      { minX: half, maxX: GAME.width - half, minY: half, maxY: GAME.height - half },
      null
    );

    // Enemy
    this.balls = this.add.group();
    this.spawnBall(GAME.width / 3, GAME.height / 4);
    this.spawnBall((GAME.width * 2) / 3, GAME.height / 4);

    this.physics.add.collider(this.balls, this.playerGroup, (ball, segment) => {
      this.ballHitPlayer(ball, segment);
    });

    // this.path = this.createPath();
    this.segmentGroup = this.physics.add.staticGroup();

    this.physics.add.collider(this.balls, this.segmentGroup, (ball, segment) => {
      this.hitSegment(segment);
    });
    this.physics.add.collider(this.balls, this.mushroomGroup, (ball, mushroom) => {
      this.hitMushroom(mushroom);
      if (Math.random() < GAME_AUTO_CORRECT_CHANCE) {
        this.physics.moveToObject(ball, this.player.head, BALL.speed);
      }
    });

    this.createMap();
    this.score = 0;
    this.scoreText = this.add.text(centerwidth - 10, 10, '00000', { fontSize: '28px', fill: '#ff0000', Align: 'center' }).setOrigin(0.5, 0);

    // Win/Lose screen overlay and text
    this.winloseScreen = this.add.rectangle(centerwidth, centerheight, centerwidth, centerheight, 0x00ff22, 0.5).setOrigin(0.5, 0.5).setVisible(false).setDepth(10);
    this.winText = this.add.text(centerwidth, centerheight, 'You Win!', winLoseConfig).setOrigin(0.5, 0.5).setVisible(false).setDepth(10);
    this.loseText = this.add.text(centerwidth, centerheight, 'You Lose!', winLoseConfig).setOrigin(0.5, 0.5).setVisible(false).setDepth(10);
        this.finalScoreText = this.add.text(centerwidth, centerheight - 60, '', { fontSize: '32px', fill: '#ffffff', align: 'center' }).setOrigin(0.5, 0.5).setVisible(false).setDepth(10); //ava added for final score display
    this.resetButton = this.makeButton(centerwidth, centerheight + 60, 'Reset', () => { this.scene.restart() }).setVisible(false).setDepth(10);

    this.mushroomSpawner = new Mushroom(this, {
      cell: CENTIPEDE.size,
      origin: { x: CENTIPEDE.size / 2, y: FIELD_TOP + CENTIPEDE.size / 2 },
      cols: Math.floor(GAME.width / CENTIPEDE.size),
      rows: Math.floor((GAME.height - FIELD_TOP) / CENTIPEDE.size),
      intervalMs: MUSHROOM.spawnMs,
      maxCount: MUSHROOM.maxCount,
      count: () => this.mushroomGroup.getLength(),
      isFree: (x, y) => this.isMushroomSpotFree(x, y),
      create: (x, y) => this.createMushroom(x, y),
    });
    this.mushroomSpawner.start();

    this.clock = this.time.delayedCall(TIME_AMOUNT, () => {
            this.physics.pause(); // time's up
            this.winloseScreen.setVisible(true);
            this.winText.setVisible(true);
            this.resetButton.setVisible(true);
        }, null, this);
  }

  update(time, delta) {
    if (this.gameOver) return;
    this.player.update(delta);
    this.eatMushrooms();

    this.scoreText.setText(Phaser.Math.CeilTo(this.clock.getRemainingSeconds()));

    // this.paddle.update();
    // this.ball.follow(this.paddle);

    // if (this.ball.isOutOfBounds()) {
    //   this.ball.attachTo(this.paddle);
    //   this.sound.play('ball_Loss', { volume: 0.5 });
    // }

    // for (const centipede of this.centipedes) {
    //   centipede.update(delta);
    // }

    // Lose when a head reaches the last row of the path.
    // if (this.centipedes.some((c) => c.headDistance >= this.path.dangerDistance)) {
    //   this.physics.pause(); // game over
    //   this.winloseScreen.setVisible(true);
    //   this.loseText.setVisible(true);
    //   this.resetButton.setVisible(true);
    // }
  }

  // changed to make a standard button
    makeButton(x, y, label, onClick) {
        const button = this.add.text(x, y, label, { fill: 'rgb(255, 0, 0)' })
            .setFontSize(28)
            .setOrigin(0.5)
            .setInteractive({ useHandCursor: true })
        button.on('pointerover', () => button.setColor('#666666')) // when not hovering
        button.on('pointerout', () => button.setColor('#ff0000')) // when hovering
        button.on('pointerdown', () => {this.sound.play('click', { volume: 0.5 });}) // when clicking, play sound
        button.on('pointerdown', onClick)
        return button
    }

  // Path the centipede will follow
  // createPath() {
  //   const size = CENTIPEDE.size;
  //   const paddleTop = GAME.height - PADDLE.bottomMargin - PADDLE.height / 2;
  //   const rows = Math.max(2, Math.floor((paddleTop - FIELD_TOP) / size));
  //   const xMin = size / 2;
  //   const xMax = GAME.width - size / 2;

  //   const points = [];
  //   for (let r = 0; r < rows; r++) {
  //     const y = FIELD_TOP + r * size + size / 2;
  //     const [from, to] = r % 2 === 0 ? [xMin, xMax] : [xMax, xMin];
  //     points.push({ x: from, y }, { x: to, y });
  //   }

  //   const cumulative = [0];
  //   for (let i = 1; i < points.length; i++) {
  //     const a = points[i - 1];
  //     const b = points[i];
  //     cumulative.push(cumulative[i - 1] + Math.hypot(b.x - a.x, b.y - a.y));
  //   }
  //   const length = cumulative[cumulative.length - 1];
  //   const dangerDistance = cumulative[(rows - 1) * 2]; // start of the last row

  //   const first = points[0];
  //   const second = points[1];
  //   const firstLen = cumulative[1];
  //   const ux = (second.x - first.x) / firstLen;
  //   const uy = (second.y - first.y) / firstLen;

  //   return {
  //     length,
  //     dangerDistance,
  //     pointAt(distance) {
  //       if (distance <= 0) {
  //         return { x: first.x + ux * distance, y: first.y + uy * distance };
  //       }
  //       if (distance >= length) {
  //         return { ...points[points.length - 1] };
  //       }
  //       let i = 1;
  //       while (cumulative[i] < distance) i++;
  //       const a = points[i - 1];
  //       const b = points[i];
  //       const t = (distance - cumulative[i - 1]) / (cumulative[i] - cumulative[i - 1]);
  //       return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
  //     },
  //   };
  // }

  hitSegment(segment) {
    const centipede = segment.centipede;
    const spawned = centipede.hit(segment);

    if (spawned) this.centipedes.push(spawned);
    if (centipede.isDead) {
      this.centipedes = this.centipedes.filter((c) => c !== centipede);
    }

    if (this.centipedes.length === 0) {
      this.physics.pause(); // all centipedes destroyed
      this.winloseScreen.setVisible(true);
      this.winText.setVisible(true);
      this.resetButton.setVisible(true);
      this.score += 100; // bonus for clearing all centipedes
    }
    this.playHit();
    this.score += CENTIPEDE.points;
    this.scoreText.setText(this.score.toString().padStart(5, '0'));
  }

  createMushroom(x, y) {
    const mushroom = this.add.sprite(x, y, MUSHROOM.textures[0]).setTint(0x00FFFF).setScale(1.15);
    mushroom.hits = 0;
    mushroom.lastHit = -Infinity;
    mushroom.isPurple = Math.random() < POWER.purpleChance;
    if (mushroom.isPurple) mushroom.setTint(POWER.purpleColor);
    this.mushroomGroup.add(mushroom);
  }

  isMushroomSpotFree(x, y) {
    const clear = CENTIPEDE.size * 1.5;
    const near = (o) => Math.abs(o.x - x) < clear && Math.abs(o.y - y) < clear;
    return !this.mushroomGroup.getChildren().some((m) => Math.abs(m.x - x) < 1 && Math.abs(m.y - y) < 1)
      && !this.player.segments.some(near)
      && !this.balls.getChildren().some(near);
  }

  hitMushroom(mushroom) {
    if (this.time.now - mushroom.lastHit < MUSHROOM.hitCooldownMs) return;
    mushroom.lastHit = this.time.now;

    mushroom.hits++;
    if (mushroom.isPurple) {
      const { x, y } = mushroom;
        this.time.delayedCall(0, () => {
          for (let i = 0; i < POWER.extraBalls; i++) this.spawnBall(x, y);
        });
      mushroom.destroy();
      this.mushroomGroup.remove(mushroom);
    } else if (mushroom.hits < MUSHROOM.textures.length) {
      // Damaged but still standing: show the next, more broken sprite.
      mushroom.setTexture(MUSHROOM.textures[mushroom.hits]);
      mushroom.body.updateFromGameObject();
    } else {
      mushroom.destroy();
      this.mushroomGroup.remove(mushroom);
    }
    this.playRandomBounce();
    // this.score += MUSHROOM.points;
    this.scoreText.setText(this.score.toString().padStart(5, '0'));
  }

  createMap() {
    // Create a grid of mushrooms with random placement
    const rows = 40;
    const cols = 29;
    let x = 10;
    let y = 30;
    let map = Array.from({ length: rows }, () => Array.from({ length: cols }, () => false));
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (Math.random() < MUSHROOM_SPAWN_CHANCE) {
          map[r][c] = true;
          this.createMushroom(x, y);
        }
        x += 20;
      }
      y += 20;
      x = 10;
    }
  }

  playerHit() {
    if (this.player.invulnerable) return;
    this.player.startGrace();
    if (!this.player.loseBlock()) {
      this.endGame(false);
    }
  }
  
  spawnBall(x, y) {
    if (this.balls.getLength() >= POWER.maxBalls) return null;
    const ball = new Ball(this, x, y);
    this.balls.add(ball);
    this.time.delayedCall(BALL.startDelayMs, () => {
      if (ball.active) ball.launch();
    });
    return ball;
  }

  ballHitPlayer(ball, segment) {
    if (this.player.powered) {
      this.eatBall(ball);
      return;
    }
    ball.bounceOff(segment);
    this.playerHit();
  }

  eatBall(ball) {
    ball.destroy();
    this.addScore(SCORE.ball);
    this.playHit();
    if (this.balls.getLength() === 0) {
      this.endGame(true);
    }
  }

  eatMushrooms() {
    const head = this.player.head;
    const reach = CENTIPEDE.size * 0.75;
    for (const mushroom of this.mushroomGroup.getChildren().slice()) {
      if (Math.abs(mushroom.x - head.x) < reach && Math.abs(mushroom.y - head.y) < reach) {
        if (mushroom.isPurple) {
          this.player.startPower();
          this.addScore(SCORE.purple);
        } else {
          this.addScore(SCORE.mushroom);
        }
        mushroom.destroy();
        this.playHit();
      }
    }
  }

  addScore(points) {
    this.score += points;
    this.scoreText.setText(this.score.toString().padStart(5, '0'));
  }

  endGame(won) {
    if (this.gameOver) return;
    this.gameOver = true;
    this.physics.pause();
    this.mushroomSpawner.stop();
    this.winloseScreen.setVisible(true);
    (won ? this.winText : this.loseText).setVisible(true);
    this.finalScoreText.setText('Score: ' + this.score).setVisible(true);
    this.resetButton.setVisible(true);
  }

  playRandomBounce() {
    const bounceSounds = ['bounce1', 'bounce2', 'bounce3', 'bounce4'];
    const randomBounce = bounceSounds[Math.floor(Math.random() * bounceSounds.length)];
    this.sound.play(randomBounce, { volume: 0.5 });
  }
  
  playHit() {
    this.sound.play('hit', { volume: 0.5 });
  }
}