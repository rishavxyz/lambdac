import type { Token as _Tok } from "./lexer"
import { ParseError } from "./parse-error"
import { any, bind, either, fmap, fromRight, isRight, Left, Right, type Either } from "./pure/either"

export type ExprVar = { kind: 'var', name: string }
export type ExprFun = { kind: 'fun', param: string, body: Expr }
export type ExprApp = { kind: 'app', lhs: Expr, rhs: Expr }

export const createVar = (name: string): ExprVar => ({ kind: 'var', name })
export const createFun = (param: string, body: Expr): ExprFun => ({ kind: 'fun', param, body })
export const createApp = (lhs: Expr, rhs: Expr): ExprApp => ({ kind: 'app', lhs, rhs })

export type Expr = ExprApp | ExprFun | ExprVar
export type Kind = _Tok['kind']

type Token = _Tok & { is<K extends Kind>(kind: K): this is { kind: K } }

export class Parser {
  private readonly tokens: Token[]
  private pos: number

  constructor(tokens: _Tok[]) {
    function is<K extends Kind>(this: _Tok, kind: K): this is { kind: K } {
      return this.kind === kind
    }
    this.pos = 0
    this.tokens = tokens.map(token => ({ ...token, is }))
  }

  private advance() { this.pos++ }
  
  private peek(): Either<ParseError, Token> {
    const token = this.tokens[this.pos]
    return token ? Right (token) : Left (ParseError ('eof'))
  }

  private consume<K extends Kind>(kind: K) {
    return bind (this.peek(), token => {
      if (token.is(kind)) {
        this.advance()
        return Right (token)
      }
      return Left (ParseError ('expected', kind, /*got*/ token.kind))
    })
  }

  private parseAtom(): Either<ParseError, Expr> {
    if (any (token => token.is('lparen'), this.peek())) {
      this.advance()
      return bind (this.parseTerm(),    expr =>
             fmap (this.consume('rparen'), _ =>
             expr
      ))
    }
    return fmap (this.consume('var'), ident => createVar(ident.name))
  }

  private parseTerm(): Either<ParseError, Expr> {
    if (any (token => token.is('lambda'), this.peek())) {
      this.advance()
      return bind (this.consume('var'), param  =>
             bind (this.consume('dot'), ____ =>
             fmap (this.parseTerm(),    body => 
             createFun(param.name, body)
      ) ) )
    }
    return this.parseApp()
  }

  private parseApp(): Either<ParseError, Expr> {
    let expr = this.parseAtom()
    const isStartOfAtom = (t: Token) => t.is('lparen') || t.is('var')

    while (isRight (expr) && any (isStartOfAtom, this.peek())) {
      const lhs = fromRight (expr)
      expr = fmap (this.parseAtom(), rhs => createApp(lhs, rhs))
    }
    return expr
  }

  parse(): Either<ParseError, Expr> {
    const result = bind (this.parseTerm(), expr =>
      either<ParseError, Token, Either<ParseError, Expr>>
      ( _     => Right (expr),
        token => Left (ParseError ('unknown', token.kind)),
        this.peek()
      )
    )
    return result
  }
}

/**
atom():
  if token is '(' then
    consume('(') |> expr := term() |> consume(')') |> return expr
  else
    consume(var) |> createVar(var.name)
  end

app():
  expr := atom()
  while atom is atom then
    expr = createApp(expr, atom())
  end

term():
  if token is λ then
    consume(λ) |> param := consume(var) |> consume(dot) |> createFun(param, term())
  else
    app()
  end
**/