import type { EvalStep, SubstNote } from './eval'
import type { ParseError } from './parse-error'
import type { Expr, Kind } from './parser'
import { isRight, Left, Right, type Either } from './pure/either'

const punct: Readonly<Record<Kind, string>> = {
  'lparen': `'('`, 'rparen': `')'`,
  'lambda': `'λ'`, 'dot':    `'.'`,
  'var': 'an identifier',
} as const

export function renderError(e: ParseError): string {
  switch (e.reason) {
    case 'eof':      return 'Unexpected end of input'
    case 'expected': return `Expected ${punct[e.expected]}, got ${punct[e.got]}`
    case 'unknown':  return `Unknown token '${punct[e.kind]}'`
    case 'todo':     return `TODO: ${e.message}`
  }
}

export function renderExpr(expr: Expr): string {
  switch (expr.kind) {
    case 'var': return expr.name
    case 'fun': return `λ${expr.param}. ${renderExpr(expr.body)}`
    case 'app': {
      const lhs = expr.lhs.kind === 'fun'
        ? `(${renderExpr(expr.lhs)})`
        : renderExpr(expr.lhs)
      const rhs = expr.rhs.kind === 'var'
        ? renderExpr(expr.rhs)
        : `(${renderExpr(expr.rhs)})`
      return `${lhs} ${rhs}`
    }
  }
}

export function renderNote({ param, value, alphas }: SubstNote): string {
  const subst = `${param} := ${renderExpr(value)}`
  if (!alphas || alphas.length === 0) return `[${subst}]`
  const renamed = alphas.map(a => `${a.from} -> ${a.to}`).join(', ')
  return `[${subst}, α: ${renamed}]`
}

export type TraceFailure = { partial: string; error: string }

export function formatSteps(
  initial: Expr,
  steps: Generator<Either<string, EvalStep>, void, unknown>,
): Either<TraceFailure, string> {
  const lines = [`= ${renderExpr(initial)}`]
  let next = steps.next()

  while (!next.done) {
    const step = next.value
    if (!isRight (step)) {
      return Left ({ partial: lines.join('\n'), error: step.left })
    }
    const { expr, note } = step.right
    lines.push(`-> ${renderExpr(expr)} ${renderNote(note)}`)
    next = steps.next()
  }
  return Right (lines.join('\n'))
}
