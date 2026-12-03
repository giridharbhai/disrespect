import Phaser from 'phaser';
import { sfx } from '../fx/sound.js';

// ---- Tuning knobs ----
const LAUNCH = { x: 360, y: 1080 }; // where the ready item waits
const MIN_SWIPE = 40; // shorter swipes are ignored (px)
const SPEED_WINDOW = 120; // speed is measured over the last N ms of the swipe
// How far a throw travels for a given flick speed (px per ms).
// Grows quickly at first, then levels off, so it never flies over his head:
// slow swipe -> body, normal swipe -> face/eyes, hard swipe -> top of the head.
// Misses only happen by swiping to the side.
const MIN_TRAVEL = 220;
const TRAVEL_RANGE = 430; // MIN + RANGE = the furthest a throw can go (top of the head)
const SPEED_SOFTNESS = 2.5; // bigger = you need to flick faster to reach the head

function travelFor(speed) {
  return MIN_TRAVEL + TRAVEL_RANGE * (1 - Math.exp(-speed / SPEED_SOFTNESS));
}

/**
 * Turns swipes into throws.
 * The ready item waits at the bottom; swipe up and it flies in the swipe's direction.
 * A faster flick throws it further (higher up the avatar).
 */
export class Thrower {
  constructor(scene, avatar, item) {
    this.scene = scene;
    this.avatar = avatar;
    this.item = item;
    this.trail = [];
    this.ready = null;
    this.enabled = true; // false while a menu screen is showing
    this.ignoreBelow = Infinity; // touches starting below this y belong to the item row


    this.spawnReady();

    scene.input.on('pointerdown', (p) => {
      if (!this.enabled || p.y > this.ignoreBelow) return;
      this.trail = [{ x: p.x, y: p.y, t: performance.now() }];
    });
    scene.input.on('pointermove', (p) => {
      if (p.isDown && this.trail.length) this.trail.push({ x: p.x, y: p.y, t: performance.now() });
    });
    scene.input.on('pointerup', (p) => {
      if (!this.trail.length) return;
      this.trail.push({ x: p.x, y: p.y, t: performance.now() });
      this.handleSwipe(this.trail);
      this.trail = [];
    });
  }

  /** Turn throwing on or off (off also hides the waiting item). */
  setActive(on) {
    this.enabled = on;
    if (this.ready) this.ready.setVisible(on);
  }

  /** Switch to another throwable. */
  setItem(item) {
    if (item === this.item) return;
    this.item = item;
    if (this.spawnTimer) this.spawnTimer.remove();
    if (this.ready) this.ready.destroy();
    this.spawnReady();
  }

  spawnReady() {
    this.spawnTimer = null;
    const obj = this.item.create(this.scene);
    obj.setPosition(LAUNCH.x, LAUNCH.y);
    obj.setRotation(this.item.spin ? 0 : -Math.PI / 2);
    obj.setDepth(5);
    obj.setScale(0);
    this.scene.tweens.add({ targets: obj, scale: 1.2, duration: 180, ease: 'Back.easeOut' });
    this.ready = obj;
  }

  handleSwipe(trail) {
    const first = trail[0];
    const last = trail[trail.length - 1];
    const totalDx = last.x - first.x;
    const totalDy = last.y - first.y;
    if (Math.hypot(totalDx, totalDy) < MIN_SWIPE || totalDy > -20) return; // too short, or not upward

    // Direction and speed from the final flick, not the whole drag.
    const start = trail.find((pt) => pt.t >= last.t - SPEED_WINDOW) || first;
    let dx = last.x - start.x;
    let dy = last.y - start.y;
    if (Math.hypot(dx, dy) < 10) {
      dx = totalDx;
      dy = totalDy;
    }
    const len = Math.hypot(dx, dy);
    const dt = Math.max(last.t - start.t, 16);
    const speed = len / dt;
    const dir = { x: dx / len, y: dy / len };
    if (dir.y > -0.2) return; // basically sideways

    this.throwItem(dir, speed);
  }

  /** Throw so that it lands on world point (x, y). Used by the dev test shortcut. */
  throwAt(x, y) {
    const dx = x - LAUNCH.x;
    const dy = y - LAUNCH.y;
    const dist = Math.hypot(dx, dy);
    const travel = Phaser.Math.Clamp(dist, MIN_TRAVEL, MIN_TRAVEL + TRAVEL_RANGE - 1);
    const speed = -SPEED_SOFTNESS * Math.log(1 - (travel - MIN_TRAVEL) / TRAVEL_RANGE); // inverse of travelFor
    this.throwItem({ x: dx / dist, y: dy / dist }, speed);
  }

  throwItem(dir, speed) {
    if (!this.ready) return;
    const obj = this.ready;
    const item = this.item; // the item in flight, even if the player switches meanwhile
    this.ready = null;
    this.scene.tweens.killTweensOf(obj);
    obj.setScale(1.2);


    const travel = travelFor(speed);
    const aim = { x: LAUNCH.x + dir.x * travel, y: LAUNCH.y + dir.y * travel };
    const arc = travel * 0.12;
    const duration = Phaser.Math.Clamp(700 - speed * 70, 280, 600);
    const power = Phaser.Math.Clamp(speed / 2, 0.5, 4); // for bigger reactions on hard throws
    const heading = Math.atan2(dir.y, dir.x);
    this.scene.events.emit('throw'); // e.g. starts the round clock
    // The person may fight back (dodge, block, catch) if this one is going to hit.
    const plan = this.fight ? this.fight.planThrow({ aim, duration, willHit: !!this.avatar.hitTest(aim.x, aim.y) }) : null;
    // Each item can have its own throw sound; the rest get the plain whoosh.
    if (this.item.throwSound) this.item.throwSound(duration / 1000);
    else sfx.whoosh();

    this.scene.tweens.addCounter({
      from: 0,
      to: 1,
      duration,
      onUpdate: (tw) => {
        const t = tw.getValue();
        obj.x = Phaser.Math.Linear(LAUNCH.x, aim.x, t);
        obj.y = Phaser.Math.Linear(LAUNCH.y, aim.y, t) - Math.sin(Math.PI * t) * arc;
        obj.setScale(Phaser.Math.Linear(1.2, 0.75, t)); // shrinks as it flies "into" the room
        obj.rotation = item.spin ? t * 12 : heading + Math.sin(t * 18) * 0.08; // spin, or nose-first with a wobble
      },
      onComplete: () => {
        // MAYHEM: several people; pickTarget says who (if anyone) is at the landing spot.
        if (this.pickTarget) {
          const target = this.pickTarget(aim.x, aim.y);
          if (!target) return item.onMiss(this.scene, obj, { dir, speed, power });
          this.avatar = target;
        }
        if (plan === 'catch' && !this.avatar.ko) return this.fight.caught(obj, item);
        const hit = this.avatar.dodging ? null : this.avatar.hitTest(aim.x, aim.y);
        if (hit && this.avatar.shield) return this.fight.blocked(obj, item);
        const info = { dir, speed, power };
        if (hit) {
          item.onHit(this.scene, this.avatar, obj, hit, info);
          this.scene.events.emit('hit', hit);
        }
        else {
          item.onMiss(this.scene, obj, info);
          // Sometimes he mocks you for missing.
          if (this.fight) this.fight.missed();
          else if (Math.random() < 0.5) this.scene.time.delayedCall(250, () => this.avatar.say('miss'));
        }
      },
    });

    this.spawnTimer = this.scene.time.delayedCall(200, () => this.spawnReady());
  }
}
