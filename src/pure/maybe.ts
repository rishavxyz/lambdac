export type Maybe<A> = { ok: true; value: A } | { ok: false }

export const Just = <A>(value: A): Maybe<A> => ({ ok: true, value })
export const Nothing: Maybe<never> = { ok: false }

export const fromMaybe = <A>(b: A, m: Maybe<A>): A => m.ok ? m.value : b

export const maybe = <A, B>(b: B, f: (a: A) => B, m: Maybe<A>): B => m.ok ? f(m.value) : b

export const bind = <A, B>(m: Maybe<A>, f: (a: A) => Maybe<B>): Maybe<B> =>
  m.ok ? f(m.value) : Nothing

export const fmap = <A, B>(m: Maybe<A>, f: (a: A) => B): Maybe<B> =>
  m.ok ? Just (f(m.value)) : Nothing

export const orElse = <A>(m: Maybe<A>, alt: () => Maybe<A>): Maybe<A> =>
  m.ok ? m : alt()

export const fromJust = <A>(m: Maybe<A>): A => {
  if (m.ok) return m.value
  throw Error('Expected Just a value, got Nothing')
}
export const isJust = <A>(m: Maybe<A>): m is { ok: true; value: A } => m.ok
export const isNothing = <A>(m: Maybe<A>): m is { ok: false } => !m.ok
