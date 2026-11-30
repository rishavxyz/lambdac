export function isspace(char: string) {
  return /^\p{White_Space}$/u.test(char)
}
export function isalnum(char: string) {
  return /^[\p{L}\p{N}]$/u.test(char)
}
export function isvar(char: string) {
  return isalnum(char) || char === '_' || char === "'"
}
