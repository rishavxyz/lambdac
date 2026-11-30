import { LitElement, html, nothing } from 'lit'
import { customElement, state } from 'lit/decorators.js'
import { live } from 'lit/directives/live.js'
import { EvalExpr } from '../../src/eval'
import { formatSteps, renderError } from '../../src/format'
import { Lexer } from '../../src/lexer'
import { Parser } from '../../src/parser'
import { EXAMPLE_GROUPS } from './examples'

const STEP_LIMIT = 100
const DEBOUNCE_MS = 250
const ALL_EXAMPLES = EXAMPLE_GROUPS.flatMap(g => g.items)

function randomExample(): string {
  const item = ALL_EXAMPLES[Math.floor(Math.random() * ALL_EXAMPLES.length)]
  return item ? item.expr : ''
}

type EvalView = { output: string; error: string; syntaxError: boolean }

function debounce<A extends unknown[]>(fn: (...args: A) => void, ms: number) {
  let timer: ReturnType<typeof setTimeout> | undefined
  const run = (...args: A) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), ms)
  }
  run.cancel = () => clearTimeout(timer)
  return run
}

@customElement('lambda-app')
export class LambdaApp extends LitElement {
  @state()
  private source = randomExample()

  private readonly scheduleEval = debounce((value: string) => {
    this.source = value
  }, DEBOUNCE_MS)

  override createRenderRoot() {
    return this
  }

  override disconnectedCallback() {
    this.scheduleEval.cancel()
    super.disconnectedCallback()
  }

  override updated() {
    const select = this.querySelector<HTMLSelectElement>('#examples')
    if (select) select.value = this.selectedExample
  }

  private evaluate(): EvalView {
    const text = this.source.trim()
    if (!text) return { output: '', error: '', syntaxError: false }

    try {
      const tokens = new Lexer(text).collect()
      const ast = new Parser(tokens).parse()
      if (!ast.ok) {
        return { output: '', error: renderError(ast.left), syntaxError: true }
      }

      const result = formatSteps(ast.right, new EvalExpr(ast.right, STEP_LIMIT).steps())
      return result.ok
        ? { output: result.right, error: '', syntaxError: false }
        : { output: result.left.partial, error: result.left.error, syntaxError: false }
    } catch (err) {
      return { output: '', error: (err as Error).message, syntaxError: true }
    }
  }

  private get selectedExample(): string {
    const found = ALL_EXAMPLES.find(i => i.expr === this.source)
    return found ? found.expr : ''
  }

  private onSelect(e: Event) {
    const value = (e.target as HTMLSelectElement).value
    if (!value) return
    this.scheduleEval.cancel()
    this.source = value
    this.requestUpdate()
  }

  private onInput(e: Event) {
    this.scheduleEval((e.target as HTMLInputElement).value)
  }

  private onSubmit(e: Event) {
    e.preventDefault()
  }

  override render() {
    const { output, error, syntaxError } = this.evaluate()

    return html`
      <main class="container">
        <header>
          <h1>Lambda Calculus Evaluator</h1>
          <p>I made a very simple Lambda Calculus interpreter in Bun.</p>
          <p>It can reduce any untyped Lambda expression to its normal form. Try it now!</p>
        </header>

        <form @submit=${this.onSubmit}>
          <label for="examples">Example</label>
          <select id="examples" @change=${this.onSelect}>
            <option value="">Choose an example...</option>
            ${EXAMPLE_GROUPS.map(group => html`
              <optgroup label=${group.group}>
                ${group.items.map(item => html`
                  <option value=${item.expr}>${item.label}</option>
                `)}
              </optgroup>
            `)}
          </select>

          <label for="expr-input">Expression</label>
          <input
            id="expr-input"
            type="text"
            placeholder="(\\x. \\y. x) M N"
            .value=${live(this.source)}
            aria-invalid=${syntaxError ? 'true' : nothing}
            @input=${this.onInput}
          />
          ${error ? html`<small role="alert">${error}</small>` : null}

          <label for="steps-output">Evaluation</label>
          <textarea
            id="steps-output"
            readonly
            rows="12"
            placeholder="= (λx. λy. x) M N&#10;-> (λy. M) N [x := M]&#10;-> M [y := N]"
            .value=${output}
          ></textarea>
        </form>

        <footer>
          <nav>
            <ul></ul>
            <ul>
              <li><a href="https://rishavxyz.github.io/">My website</a></li>
              <li>
                <a
                  class="footer-link"
                  href="https://github.com/rishavxyz"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub
                </a>
              </li>
            </ul>
          </nav>
        </footer>
      </main>
    `
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'lambda-app': LambdaApp
  }
}
