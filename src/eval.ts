import { createApp, createFun, createVar, type Expr } from './parser'
import { Left, Right, type Either } from './pure/either'
import { fmap, isJust, Just, Nothing, orElse, type Maybe } from './pure/maybe'

export type AlphaRename = { from: string; to: string }
export type SubstNote = { param: string; value: Expr; alphas?: AlphaRename[] }
export type EvalStep = { expr: Expr; note: SubstNote }

export class EvalExpr {
  private readonly expr: Expr
  private readonly maxSteps: number

  constructor(expr: Expr, maxSteps = 10_000) {
    this.expr = expr
    this.maxSteps = maxSteps
  }

  private freeVars(expr: Expr): Set<string> {
    switch (expr.kind) {
      case 'var': return new Set([expr.name])
      case 'fun': {
        const fv = this.freeVars(expr.body)
        fv.delete(expr.param)
        return fv
      }
      case 'app':
        return new Set([...this.freeVars(expr.lhs), ...this.freeVars(expr.rhs)])
    }
  }

  private freshName(base: string, forbidden: Set<string>): string {
    let candidate = `${base}'`
    while (forbidden.has(candidate)) candidate += `'`
    return candidate
  }

  private subst(expr: Expr, target: string, value: Expr, alphas?: AlphaRename[]): Expr {
    switch (expr.kind) {
      case 'var':
        return expr.name === target ? value : expr
      case 'app':
        return createApp(
          this.subst(expr.lhs, target, value, alphas),
          this.subst(expr.rhs, target, value, alphas),
        )
      case 'fun': {
        if (expr.param === target) return expr
        const valueFv = this.freeVars(value)
        if (!valueFv.has(expr.param)) {
          return createFun(expr.param, this.subst(expr.body, target, value, alphas))
        }
        const forbidden = new Set([...this.freeVars(expr.body), ...valueFv, target])
        const fresh = this.freshName(expr.param, forbidden)
        alphas?.push({ from: expr.param, to: fresh })
        const renamed = this.subst(expr.body, expr.param, createVar(fresh), alphas)
        return createFun(fresh, this.subst(renamed, target, value, alphas))
      }
    }
  }

  step(expr: Expr = this.expr): Maybe<EvalStep> {
    switch (expr.kind) {
      case 'var':
        return Nothing
      case 'fun':
        return fmap (this.step(expr.body), ({ expr: body, note }) => ({
          expr: createFun(expr.param, body),
          note,
        }))
      case 'app': {
        if (expr.lhs.kind === 'fun') {
          const alphas: AlphaRename[] = []
          const next = this.subst(expr.lhs.body, expr.lhs.param, expr.rhs, alphas)
          const note: SubstNote = alphas.length > 0
            ? { param: expr.lhs.param, value: expr.rhs, alphas }
            : { param: expr.lhs.param, value: expr.rhs }
          return Just ({ expr: next, note })
        }
        return orElse(
          fmap (this.step(expr.lhs), ({ expr: lhs, note }) => ({
            expr: createApp(lhs, expr.rhs),
            note,
          })),
          () => fmap (this.step(expr.rhs), ({ expr: rhs, note }) => ({
            expr: createApp(expr.lhs, rhs),
            note,
          })),
        )
      }
    }
  }

  *steps(): Generator<Either<string, EvalStep>, void, unknown> {
    let current = this.expr
    for (let i = 0; i < this.maxSteps; i++) {
      const next = this.step(current)
      if (!isJust (next)) return
      yield Right (next.value)
      current = next.value.expr
    }
    if (isJust (this.step(current))) {
      yield Left (`Evaluation exceeded max steps (${this.maxSteps})`)
    }
  }

  eval(): Either<string, Expr> {
    let result: Either<string, Expr> = Right (this.expr)
    for (const step of this.steps()) {
      if (!step.ok) return step
      result = Right (step.right.expr)
    }
    return result
  }
}
