import { argparse, type CliArgs } from './src/cli/argparse'
import { readfile } from './src/cli/io'
import { PrettyPrinter } from './src/cli/pretty-printer'
import { EvalExpr } from './src/eval'
import { Lexer } from './src/lexer'
import type { ParseError } from './src/parse-error'
import { Parser, type Expr } from './src/parser'
import { bind, either } from './src/pure/either'

const printer = new PrettyPrinter()

function fail(error: ParseError | string): never {
  printer.printError(error)
  process.exit(1)
}

function run({ mode, quiet }: CliArgs, source: string) {
  const tokens = new Lexer(source).collect()
  if (mode === 'lex') {
    printer.print(tokens)
    return
  }

  const ast = new Parser(tokens).parse()
  if (mode === 'ast') {
    either(fail, expr => printer.print(expr), ast)
    return
  }

  const evaluated = bind<ParseError | string, Expr, Expr>(
    ast,
    expr => quiet
      ? new EvalExpr(expr).eval()
      : printer.printSteps(expr, new EvalExpr(expr).steps()),
  )
  either(fail, expr => { if (quiet) printer.printResult(expr) }, evaluated)
}

async function main() {
  const args   = either(fail, value => value, argparse())
  const source = either(fail, text => text, await readfile(args.filename))
  run(args, source)
}

if (import.meta.main) {
  await main()
}