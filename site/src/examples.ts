export type ExampleGroup = {
  group: string
  items: ReadonlyArray<{ label: string; expr: string }>
}

export const EXAMPLE_GROUPS: readonly ExampleGroup[] = [
  {
    group: 'Examples',
    items: [
      { label: 'Identity: (λx. x) y', expr: '(λx. x) y' },
      { label: 'K combinator: (λx. λy. x) M N', expr: '(λx. λy. x) M N' },
      { label: 'Capture avoidance: (λx. λy. x) y', expr: '(λx. λy. x) y' },
    ],
  },
  {
    group: 'Logic Gates',
    items: [
      { label: 'NOT TRUE', expr: '(λp. λa. λb. p b a) (λx. λy. x)' },
      { label: 'AND TRUE FALSE', expr: '(λp. λq. p q p) (λx. λy. x) (λx. λy. y)' },
      { label: 'OR FALSE TRUE', expr: '(λp. λq. p p q) (λx. λy. y) (λx. λy. x)' },
      {
        label: 'XOR TRUE FALSE',
        expr: '(λp. λq. p (q (λa. λb. b) (λa. λb. a)) q) (λx. λy. x) (λx. λy. y)',
      },
      {
        label: 'NAND TRUE TRUE',
        expr: '(λp. λq. p (q (λa. λb. b) (λa. λb. a)) (λa. λb. a)) (λx. λy. x) (λx. λy. x)',
      },
      { label: 'IF TRUE THEN A ELSE B', expr: '(λp. λa. λb. p a b) (λx. λy. x) A B' },
    ],
  },
  {
    group: 'Church Encodings',
    items: [
      { label: 'Numeral 2: (λf. λx. f (f x)) (λy. y) A', expr: '(λf. λx. f (f x)) (λy. y) A' },
      { label: 'Numeral SUCC 1', expr: '(λn. λf. λx. f (n f x)) (λf. λx. f x)' },
      { label: 'Numeral ADD 1 2', expr: '(λm. λn. λf. λx. m f (n f x)) (λf. λx. f x) (λf. λx. f (f x))' },
      { label: 'Pair FST (PAIR A B)', expr: '(λp. p (λx. λy. x)) ((λx. λy. λf. f x y) A B)' },
    ],
  },
  {
    group: 'Recursion',
    items: [
      { label: 'Omega Ω (hits step limit)', expr: '(λx. x x) (λx. x x)' },
      { label: 'K I Ω (normal-order terminates)', expr: '(λx. λy. x) (λz. z) ((λx. x x) (λx. x x))' },
      { label: 'Y Combinator: Y g (unfolds to limit)', expr: '(λf. (λx. f (x x)) (λx. f (x x))) g' },
      { label: 'Y (λr. λx. x) A (terminates)', expr: '(λf. (λx. f (x x)) (λx. f (x x))) (λr. λx. x) A' },
    ],
  },
]
