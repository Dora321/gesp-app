export function isIntegerInRange(value, min, max) {
  return /^-?\d+$/.test(value) && Number(value) >= min && Number(value) <= max;
}
