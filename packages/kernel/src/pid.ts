export interface PIDConfig {
  kp: number;
  ki: number;
  kd: number;
  dt: number;
}

export const DEFAULT_PID: PIDConfig = {
  kp: 0.6,
  ki: 0.05,
  kd: 0.3,
  dt: 1,
};

export interface PIDState {
  integral: number;
  prevError: number;
  value: number;
}

export function pidInit(start: number): PIDState {
  return { integral: 0, prevError: 0, value: start };
}

export function pidStep(state: PIDState, target: number, config: PIDConfig = DEFAULT_PID): PIDState {
  const error = target - state.value;
  const integral = state.integral + error * config.dt;
  const derivative = (error - state.prevError) / config.dt;

  const output = config.kp * error + config.ki * integral + config.kd * derivative;
  const next = state.value + output * config.dt;

  return {
    integral,
    prevError: error,
    value: next,
  };
}

export function pidToward(state: PIDState, target: number, config: PIDConfig = DEFAULT_PID): number {
  return pidStep(state, target, config).value;
}

export interface Tween {
  from: number;
  to: number;
  duration: number;
  elapsed: number;
  state: PIDState;
}

export function tweenInit(from: number, to: number, duration: number): Tween {
  return { from, to, duration, elapsed: 0, state: pidInit(from) };
}

export function tweenStep(tween: Tween, dt: number, config: PIDConfig = DEFAULT_PID): Tween {
  const elapsed = Math.min(tween.elapsed + dt, tween.duration);
  const state = pidStep(tween.state, tween.to, { ...config, dt });
  return { ...tween, elapsed, state };
}

export function tweenValue(tween: Tween): number {
  return tween.state.value;
}

export function tweenDone(tween: Tween): boolean {
  return tween.elapsed >= tween.duration;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * Math.max(0, Math.min(1, t));
}

export function ease(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}
