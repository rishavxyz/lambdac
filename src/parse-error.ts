import type { Kind } from "./parser"

export type ParseError
  = { reason: 'eof' }
  | { reason: 'expected', expected: Kind, got: Kind }
  | { reason: 'unknown', kind: Kind }
  | { reason: 'todo', message: string }
type Reason = ParseError['reason']
type ErrorOf<R extends Reason> = Extract<ParseError, { reason: R }>

export function ParseError(reason: 'eof'): ErrorOf<'eof'>
export function ParseError(reason: 'expected', expected: Kind, got: Kind): ErrorOf<'expected'>
export function ParseError(reason: 'unknown', kind: Kind): ErrorOf<'unknown'>
export function ParseError(reason: 'todo', message: string): ErrorOf<'todo'>
export function ParseError(reason: Reason, a?: Kind | string, b?: Kind): ParseError {
  switch (reason) {
    case 'eof':
      return { reason: 'eof' }
    case 'expected':
      return { reason: 'expected', expected: a as Kind, got: b as Kind }
    case 'unknown':
      return { reason: 'unknown', kind: a as Kind }
    case 'todo':
      return { reason: 'todo', message: a as string }
  }
}