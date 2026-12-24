

// Key is the mission. The value is whose plan it was, or -1 for nobody's.
export type Plans = Record<string, number>
export function validPlans(p: Plans) {
  return !!p && typeof p === 'object' && !Array.isArray(p) && !Object.keys(p).length
}
