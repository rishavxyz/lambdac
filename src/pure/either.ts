export type Either<L,R>
  = { ok: true, right: R }
  | { ok: false, left: L }

export const Left  = <L>(left:  L): Either<L,never> => ({ ok: false, left }) 
export const Right = <R>(right: R): Either<never,R> => ({ ok: true,  right })

export const bind = <E,A,B>(e: Either<E,A>, f: (a: A) => Either<E,B>): Either<E,B> => 
  e.ok ? f(e.right) : e

export const fmap = <E,A,B>(e: Either<E,A>, f: (a: A) => B): Either<E,B> => 
  e.ok ? Right (f(e.right)) : e

export const isRight = <E,A>(e: Either<E,A>): e is { ok: true, right: A } => e.ok
export const isLeft  = <E,A>(e: Either<E,A>): e is { ok: false, left: E } => !e.ok

export const either = <L,R,T>(lf: (a: L) => T, rf: (a: R) => T, e: Either<L,R>): T =>
  e.ok ? rf(e.right) : lf(e.left)

export const fromRight = <L,R>(e: Either<L,R>): R => {
  if (e.ok) return e.right
  throw Error(`got Left value: '${e.left}'`)
}

export const any = <L,R>(p: (a:R) => boolean, e: Either<L,R>): boolean =>
  either (_ => false, p, e)

export const swap = <L,R>(e: Either<L,R>): Either<R,L> =>
  either<L, R, Either<R,L>>(Right, Left, e)