// First-pass mechanical opening animation controller for Infinity Dragonoid V2.
// This module deliberately separates animation timing from mesh geometry.
// Pivot positions/axes must be calibrated against the source assembly before use.
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;

const CLOSED = {
  leftWing:  { angle: 0, lift: 0 },
  rightWing: { angle: 0, lift: 0 },
  leftHead:  { angle: 0, slide: 0 },
  rightHead: { angle: 0, slide: 0 },
  leftFoot:  { angle: 0, drop: 0 },
  rightFoot: { angle: 0, drop: 0 },
  neck:      { lift: 0 },
  horn:      { lift: 0 }
};

// Angles are intentionally conservative starter values, not measured hinge limits.
// Positive/negative signs mirror left and right components.
const OPEN = {
  leftWing:  { angle: -1.12, lift: 1.8 },
  rightWing: { angle: 1.12, lift: 1.8 },
  leftHead:  { angle: -0.82, slide: 1.2 },
  rightHead: { angle: 0.82, slide: 1.2 },
  leftFoot:  { angle: -0.95, drop: 1.0 },
  rightFoot: { angle: 0.95, drop: 1.0 },
  neck:      { lift: 2.2 },
  horn:      { lift: 0.5 }
};

export class BakuganOpeningAnimation {
  constructor({ duration = 1.35 } = {}) {
    this.duration = duration;
    this.time = 0;
    this.playing = false;
    this.direction = 1;
    this.progress = 0;
  }

  open() { this.direction = 1; this.playing = true; }
  close() { this.direction = -1; this.playing = true; }
  toggle() { this.direction = this.progress >= 0.5 ? -1 : 1; this.playing = true; }
  reset() { this.time = 0; this.progress = 0; this.playing = false; }

  update(deltaSeconds) {
    if (this.playing) {
      this.time += Math.max(0, deltaSeconds) * this.direction;
      this.time = clamp(this.time, 0, this.duration);
      if (this.time === 0 || this.time === this.duration) this.playing = false;
      this.progress = smooth(this.time / this.duration);
    }
    return this.pose;
  }

  get pose() {
    const pose = {};
    for (const part of Object.keys(CLOSED)) {
      pose[part] = {};
      for (const key of Object.keys(CLOSED[part])) {
        pose[part][key] = mix(CLOSED[part][key], OPEN[part][key], this.progress);
      }
    }
    return pose;
  }

  get isOpen() { return this.progress >= 0.999; }
  get isClosed() { return this.progress <= 0.001; }
}
