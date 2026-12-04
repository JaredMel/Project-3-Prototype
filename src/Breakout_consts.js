// Central place for tunable values so game objects don't hardcode numbers.
export const GAME = {
  width: 600,
  height: 900,
};

export const PADDLE = {
  width: 110,
  height: 16,
  bottomMargin: 40,
  color: 0x4fc3f7,
};

export const BALL = {
  radius: 8,
  speed: 360,
  color: 0xffffff,
  maxBounceAngle: 60, // max + or - degrees from vertical when hitting paddle edge
  startDelayMs: 1000,
  minVertical: 0.4,
  count: 1,            // number of balls in play at once
};

export const CENTIPEDE = {
  size: 20,        // segment size in px
  length: 12,      // segments in the first centipede
  speed: 220,      // pixels per second along the path
  color: 0xff00b0, // this is easily replacible with sprites
  points: 10,       // points per segment hit
};

export const MUSHROOM = {
  size: 20,// mushroom size in px
  points: 1, // points per mushroom hit
  spawnMs: 1000,  // ava increased  
  maxCount: 100, // ava increased too
  texture: 'mushrooms', // spritesheet key
  frames: [0, 1, 2], // spritesheet frames for mushrooms
  hitCooldownMs: 100,
};  

// How the player's centipede is drawn.
export const SKIN = {
  headKey: 'centipede_head',
  bodyKey: 'centipede_body',
  facing: 0,      
  turnRate: 14,   
  depth: 1,       
};

export const PLAYER = {
  length: 6,          
  speed: 260,         
  bottomMargin: 40,   
  color: 0x00FFFF,
  graceMs: 1000,
};

export const POWER = {
  purpleChance: 0.10,
  purpleColor: 0xb04dff,
  durationMs: 5000,
  flashMs: 150,
  extraBalls: 2,
  maxBalls: 12,
};

export const SCORE = {
  mushroom: 10,
  purple: 25,
  ball: 50,
};

export const MUSIC_CONFIG = {
    mute: false,
    volume: 0.5,
    rate: 1,
    detune: 0,
    seek: 0,
    delay: 0
}