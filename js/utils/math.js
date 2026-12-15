/* Math Utilities */

export function lerp(start, end, t) {
  return start + (end - start) * t;
}

export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function mapRange(value, inMin, inMax, outMin, outMax) {
  return outMin + ((value - inMin) / (inMax - inMin)) * (outMax - outMin);
}

export function distance(x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  return Math.sqrt(dx * dx + dy * dy);
}

export function angle(x1, y1, x2, y2) {
  return Math.atan2(y2 - y1, x2 - x1);
}

export function pointOnCircle(cx, cy, radius, angleRad) {
  return {
    x: cx + Math.cos(angleRad) * radius,
    y: cy + Math.sin(angleRad) * radius,
  };
}

export function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

export function easeOutQuart(t) {
  return 1 - Math.pow(1 - t, 4);
}

export function easeOutExpo(t) {
  return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

export function spring(current, target, velocity, stiffness, damping, dt) {
  const force = -stiffness * (current - target) - damping * velocity;
  const newVelocity = velocity + force * dt;
  const newCurrent = current + newVelocity * dt;
  return { current: newCurrent, velocity: newVelocity };
}

export function mod(n, m) {
  return ((n % m) + m) % m;
}

export function wrap(value, min, max) {
  const range = max - min;
  return mod(value - min, range) + min;
}

export function randomInRange(min, max) {
  return Math.random() * (max - min) + min;
}

export function degToRad(deg) {
  return deg * (Math.PI / 180);
}

export function radToDeg(rad) {
  return rad * (180 / Math.PI);
}
