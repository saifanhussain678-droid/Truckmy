// Shared pure logic; authorization and transaction isolation are enforced by callable functions.
export const PRICES=Object.freeze([0,2000,5000,7000,9000,11000,13000,15000,17000,19000]);
export function purchasePlan(player,id) {
  if(!Number.isInteger(id)||id<2||id>10) return {error:'invalid'};
  if(!player || !Array.isArray(player.ownedTrucks)) return {error:'uninitialized'};
  if(player.ownedTrucks.includes(id)) return {error:'owned'};
  if(!Number.isSafeInteger(player.coins)||player.coins<PRICES[id-1]) return {error:'funds'};
  return {coins:player.coins-PRICES[id-1],ownedTrucks:[...player.ownedTrucks,id]};
}
export function canSelect(player,id) {
  return Number.isInteger(id) && id>=1 && id<=10 && Array.isArray(player?.ownedTrucks) && player.ownedTrucks.includes(id);
}
