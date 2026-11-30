import { bind, fromJust, fromMaybe, isJust, Just, type Maybe, maybe, Nothing } from './pure/maybe'
import { isspace, isvar } from './unicode'

export type Token
  = { kind: 'lparen' | 'rparen' | 'lambda' | 'dot', name?: never }
  | { kind: 'var'; name: string }

const symbols: Record<string, Exclude<Token['kind'], 'var'>> = {
  '(' : 'lparen', ')': 'rparen',
  '\\': 'lambda', 'λ': 'lambda',
  '.' : 'dot',    '•': 'dot',
} as const

export class Lexer {
  private readonly text: string
  private pos: number
  private col: number
  private row: number

  constructor(text: string) {
    this.pos = 0
    this.col = 1
    this.row = 1
    this.text = text
  }

  private iseof() {
    return this.pos >= this.text.length
  }
  private getchar(): Maybe<string> {
    if (this.iseof()) return Nothing
    const char = this.text[this.pos]
    return char ? Just (char) : Nothing
  }
  private advance() {
    const char = fromMaybe ('', this.getchar())
    if (!char) return

    if (char == '\n') {
      this.row++
      this.col = 1
    } else {
      this.col++
    }
    this.pos++
  }
  private createToken(kind: 'var', name: string): Token
  private createToken(kind: Exclude<Token['kind'], 'var'>): Token
  private createToken(kind: Token['kind'], name?: string): Token {
    if (kind === 'var') {
      if (name === undefined) {
        throw Error(`Expected a name for token 'var'`)
      }
      return { kind, name }
    }
    return { kind }
  }

  peek(): Maybe<string> {
    return this.getchar()
  }

  next(): Maybe<string> {
    this.advance()
    return this.getchar()
  }

  skip(pred: (c: string) => boolean) {
    while (maybe (false, pred, this.peek())) this.advance()
  }

  token(): Maybe<Token> {
    this.skip(isspace)

    return bind(this.peek(), (char) => {
      const sym = symbols[char]

      if (sym) {
        this.advance()
        const token = this.createToken(sym)
        return Just (token)
      }
      if (isvar(char)) {
        const start = this.pos
        this.skip(isvar)
        const name = this.text.slice(start, this.pos)
        const token = this.createToken('var', name)
        return Just (token)
      }

      const row = this.row
      throw SyntaxError(`Unexpected character:${row}:${this.col}: '${char}' at line ${row}`)
    })
  }

  collect(): Token[] {
    const tokens: Token[] = []

    let token = this.token()
    while (isJust (token)) {
      tokens.push(fromJust (token))
      token = this.token()
    }
    return tokens
  }
}
