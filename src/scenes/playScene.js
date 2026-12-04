import { CENTIPEDE, GAME, PLAYER, MUSHROOM, BALL, POWER, SCORE, MUSIC_CONFIG } from '../Breakout_consts.js';
import Player from '../source/Player.js';
import Ball from '../source/Ball.js';
import Centipede from '../source/Centipede.js';
import Mushroom from '../source/Mushroom.js';

let winLoseConfig = {
  fontFamily: "Courier",
  fontSize: "38px",
  fill: " #ff0000",
  align: "center",
};

const FIELD_TOP = 20;
const TIME_AMOUNT = 120000; // 2 minutes in milliseconds
const GAME_AUTO_CORRECT_CHANCE = 0.5; // 50% chance of auto-correcting the ball's path each collision
const MUSHROOM_SPAWN_CHANCE = 0.0375; // ava increased

export default class Play extends Phaser.Scene {
  constructor() {
    super('playScene');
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
    const uiHeight = 55;

    this.playerGroup = this.physics.add.staticGroup();
    this.player = new Player(
      this,
      this.playerGroup,
      { x: GAME.width / 2, y: GAME.height - PLAYER.bottomMargin },
      {
        minX: half, maxX: GAME.width - half,
        minY: uiHeight + half, maxY: GAME.height - half
      },
      null
    );

    // Enemy
    this.balls = this.add.group();
    this.spawnBall(GAME.width / 3, GAME.height / 4);
    this.spawnBall((GAME.width * 2) / 3, GAME.height / 4);

    this.physics.add.collider(this.balls, this.playerGroup, (ball, segment) => {
      this.ballHitPlayer(ball, segment);
    });


    // ========================
    // PHYSICS COLLISIONS
    // ========================
    this.segmentGroup = this.physics.add.staticGroup();
    const uiBox = this.add.rectangle(0, 0, GAME.width, 55, 0x000000, 0.5)
      .setOrigin(0, 0).setVisible(true);
    this.physics.add.existing(uiBox, false);
    uiBox.body.setImmovable(true);
    uiBox.body.allowGravity = false;

    this.physics.add.collider(this.balls, this.segmentGroup, (ball, segment) => {
      this.hitSegment(segment);
    });
    this.physics.add.collider(this.balls, this.mushroomGroup, (ball, mushroom) => {
      this.hitMushroom(mushroom);
      if (Math.random() < GAME_AUTO_CORRECT_CHANCE) {
        this.physics.moveToObject(ball, this.player.head, BALL.speed);
      }
    });

    this.physics.add.collider(this.balls, uiBox, (ball, box) => {
      ball.bounceOff(box);
    });

    // Create the Map of Mushrooms
    this.createMap();

    // ========================
    // UI
    // ========================
    this.scoreHeader = this.add.text(centerwidth + 225, 15, 'Score', winLoseConfig)
      .setOrigin(0.5, 0);
    this.scoreTxt = this.add.text(centerwidth + 100, 15, '00000', winLoseConfig)
      .setOrigin(0.5, 0);
    this.score = 0;

    this.timerHeader = this.add.text(centerwidth - 275, 15, 'Time', winLoseConfig)
    this.timerText = this.add.text(centerwidth - 125, 15, '00000', winLoseConfig)
      .setOrigin(0.5, 0);

    // Win/Lose screen overlay and text
    this.winloseScreen = this.add.rectangle(centerwidth, centerheight, centerwidth, centerheight, 0x00ff22, 0.5).setOrigin(0.5, 0.5).setVisible(false).setDepth(10);
    this.winText = this.add.text(centerwidth, centerheight, 'You Win!', winLoseConfig).setOrigin(0.5, 0.5).setVisible(false).setDepth(10);
    this.loseText = this.add.text(centerwidth, centerheight, 'You Lose!', winLoseConfig).setOrigin(0.5, 0.5).setVisible(false).setDepth(10);
    this.finalScoreText = this.add.text(centerwidth, centerheight - 60, '', { fontSize: '32px', fill: '#ffffff', align: 'center' }).setOrigin(0.5, 0.5).setVisible(false).setDepth(10); //ava added for final score display
    this.resetButton = this.makeButton(centerwidth, centerheight + 60, 'Reset', () => { this.scene.restart() }).setVisible(false).setDepth(10);

    this.mushroomSpawner = new Mushroom(this, {
      cell: CENTIPEDE.size,
      origin: { x: CENTIPEDE.size / 2, y: FIELD_TOP + CENTIPEDE.size / 2 + 40 }, // top-left corner of the grid
      cols: Math.floor(GAME.width / CENTIPEDE.size),                            // number of columns in the grid
      rows: Math.floor(((GAME.height - FIELD_TOP) / CENTIPEDE.size) - 2),       // number of rows in the grid
      intervalMs: MUSHROOM.spawnMs,
      maxCount: MUSHROOM.maxCount,
      count: () => this.mushroomGroup.getLength(),      // current number of mushrooms
      isFree: (x, y) => this.isMushroomSpotFree(x, y),  // check if a spot is free for a new mushroom
      create: (x, y) => this.createMushroom(x, y),      // create a new mushroom at the specified position
    });
    this.mushroomSpawner.start();


    // ========================
    // TIMER / GAME OVER STATE
    // ========================
    this.clock = this.time.delayedCall(TIME_AMOUNT, () => {
      this.physics.pause(); // time's up

      this.sound.play('ball_Loss', MUSIC_CONFIG);
      this.winloseScreen.setVisible(true);
      this.loseText.setVisible(true);
      this.finalScoreText.setText('Score: ' + this.score).setVisible(true);
      this.resetButton.setVisible(true);
    }, null, this);

    // ========================
    // PAUSE
    // ========================
    this.keySPACE = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.keySPACE.on('down', () => {
      this.sound.play('click', MUSIC_CONFIG);
      this.scene.setVisible(false);
      this.scene.pause();
      this.scene.launch('controlsScene', { fromPause: 'true'});
    });
  }

  update(time, delta) {
    if (this.gameOver) return;
    this.player.update(delta);
    this.eatMushrooms();

    this.timerText.setText(Phaser.Math.CeilTo(this.clock.getRemainingSeconds()));
    this.scoreTxt.setText(this.score.toString().padStart(5, '0'));
  }

  // Standard Button
  makeButton(x, y, label, onClick) {
    const button = this.add.text(x, y, label, { fill: 'rgb(255, 0, 0)' })
      .setFontSize(28)
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true })
    button.on('pointerover', () => button.setColor('#666666')) // when not hovering
    button.on('pointerout', () => button.setColor('#ff0000')) // when hovering
    button.on('pointerdown', () => { this.sound.play('click', MUSIC_CONFIG); }) // when clicking, play sound
    button.on('pointerdown', onClick)
    return button
  }

  //========================
  // GAME FUNCTIONS
  //======================== 
  hitSegment(segment) {
    const centipede = segment.centipede;
    const spawned = centipede.hit(segment);

    if (spawned) this.centipedes.push(spawned);
    if (centipede.isDead) {
      this.centipedes = this.centipedes.filter((c) => c !== centipede);
    }

    if (this.centipedes.length === 0) {
      this.physics.pause(); // all centipedes destroyed

      this.sound.play('ball_Loss', MUSIC_CONFIG);
      this.mushroomSpawner.stop();
      this.winloseScreen.setVisible(true);
      this.winText.setVisible(true);
      this.resetButton.setVisible(true);
      this.score += 100; // bonus for clearing all centipedes
    }
    this.playHit();
    this.score += CENTIPEDE.points;
    this.timerText.setText(this.score.toString().padStart(5, '0'));
  }

  createMushroom(x, y) {
    // default mushroom
    const mushroom = this.add.sprite(x, y, MUSHROOM.texture, MUSHROOM.frames[0])
      .setTint(0x00FFFF).setScale(1.15);
    mushroom.hits = 0;
    mushroom.lastHit = -Infinity;

    // power-up mushroom randomizer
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
    } else if (mushroom.hits < MUSHROOM.frames.length) {
      // Damaged but still standing: show the next, more broken sprite.
      mushroom.setFrame(MUSHROOM.frames[mushroom.hits]);
      mushroom.body.updateFromGameObject();
    } else {
      mushroom.destroy();
      this.mushroomGroup.remove(mushroom);
    }
    this.playRandomBounce();
    // this.score += MUSHROOM.points;
    this.timerText.setText(this.score.toString().padStart(5, '0'));
  }

  createMap() {
    // Create a grid of mushrooms with random placement
    const rows = 38;
    const cols = 29;
    let x = 10;
    let y = 70;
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
    this.sound.play(randomBounce, MUSIC_CONFIG);
  }

  playHit() {
    this.sound.play('hit', MUSIC_CONFIG);
  }
}