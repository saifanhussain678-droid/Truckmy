// Arcade-style heavy-truck simulation. Values are tunable approximations, not certified vehicle physics.
export function createSimulation() {
  return {speed:0,progress:0,fuel:100,damage:0,energy:100,brakePressure:0};
}

export function stepSimulation(state, input, assist, dt) {
  dt = Math.max(0, Math.min(.05, dt));
  const direction = input.gear === -1 ? -1 : 1;
  const cargoTonnes = Math.max(0, Math.min(40, input.cargoTonnes || 0));
  const braking = !!input.brake;
  const canDrive = input.engine && !assist.parking && state.fuel > 0;
  const cruiseGas = assist.cruise && direction === 1 && state.speed < assist.target - 1;
  const throttle = canDrive && !braking && (!!input.throttle || cruiseGas);
  // Air brakes build pressure over time; cargo weight affects acceleration and stopping.
  const targetPressure = braking ? 1 : 0;
  const brakeResponse = Math.min(1, dt * (braking ? 3 : 5));
  state.brakePressure += (targetPressure - state.brakePressure) * brakeResponse;
  const massFactor = 1 + cargoTonnes / 35;
  const traction = throttle ? 13 / massFactor : 0;
  const wheelBrake = state.brakePressure * 32 / massFactor;
  const retarding = Math.max(0, Math.min(5, assist.retarder)) * 1.5;
  const cruiseBrake = assist.cruise && state.speed > assist.target + 1 ? 5 : 0;
  const parkingBrake = assist.parking ? 50 : 0;
  const rollingResistance = state.speed > 0 ? 2.5 : 0;
  state.speed = Math.max(0, Math.min(direction === 1 ? 90 : 18, state.speed + (traction-wheelBrake-retarding-cruiseBrake-parkingBrake-rollingResistance)*dt));
  state.progress = Math.min(100, state.progress + (direction === 1 ? state.speed * dt / 70 : 0));
  if (input.engine) state.fuel = Math.max(0, state.fuel - (0.0008 + state.speed / 1900 + (throttle ? .012 : 0)) * dt);
  if (state.speed > 1) state.energy = Math.max(0, state.energy - (.012 + state.speed / 6000) * dt);
  return {throttle, braking};
}
