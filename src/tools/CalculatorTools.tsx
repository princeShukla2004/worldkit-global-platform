import { useMemo, useState } from 'react';
import { Delete } from 'lucide-react';
import { CopyButton } from './TimeDateTools';

function factorial(n: number): number {
  if (!Number.isInteger(n) || n < 0 || n > 170) {
    throw new Error('Factorial requires an integer between 0 and 170');
  }
  let res = 1;
  for (let i = 2; i <= n; i++) res *= i;
  return res;
}

// Safe recursive-descent arithmetic parser (no eval / Function)
function evaluateMathExpression(expr: string, angleDeg = true, ansValue = 0): number {
  const cleaned = expr.replace(/\s+/g, '');
  let pos = 0;

  const peek = () => cleaned[pos];
  const consume = () => cleaned[pos++];

  const parseExpr = (): number => {
    let val = parseTerm();
    while (peek() === '+' || peek() === '-') {
      const op = consume();
      const right = parseTerm();
      val = op === '+' ? val + right : val - right;
    }
    return val;
  };

  const parseTerm = (): number => {
    let val = parsePower();
    while (peek() === '*' || peek() === '/' || peek() === '%') {
      const op = consume();
      const right = parsePower();
      if (op === '*') val *= right;
      else if (op === '/') {
        if (right === 0) throw new Error('Division by zero');
        val /= right;
      } else val %= right;
    }
    return val;
  };

  const parsePower = (): number => {
    const base = parseUnary();
    if (peek() === '^') {
      consume();
      const exp = parsePower();
      return Math.pow(base, exp);
    }
    return base;
  };

  const parseUnary = (): number => {
    if (peek() === '-') {
      consume();
      return -parseUnary();
    }
    if (peek() === '+') {
      consume();
      return parseUnary();
    }
    return parsePostfix();
  };

  const parsePostfix = (): number => {
    let val = parsePrimary();
    while (peek() === '!') {
      consume();
      val = factorial(val);
    }
    return val;
  };

  const parsePrimary = (): number => {
    if (peek() === '(') {
      consume();
      const val = parseExpr();
      if (consume() !== ')') throw new Error('Missing closing parenthesis');
      return val;
    }

    // Check functions / constants
    const matchFunc = cleaned
      .slice(pos)
      .match(/^(asin|acos|atan|sinh|cosh|tanh|sin|cos|tan|cbrt|sqrt|log|ln|abs|exp|floor|ceil|round|fact|ans|pi|e)/i);
    if (matchFunc) {
      const token = matchFunc[0].toLowerCase();
      pos += token.length;
      if (token === 'pi') return Math.PI;
      if (token === 'e') return Math.E;
      if (token === 'ans') return ansValue;
      if (peek() !== '(') throw new Error(`Expected '(' after ${token}`);
      consume();
      const arg = parseExpr();
      if (consume() !== ')') throw new Error('Missing closing parenthesis');
      const rad = angleDeg ? (arg * Math.PI) / 180 : arg;
      if (token === 'sin') return Math.sin(rad);
      if (token === 'cos') return Math.cos(rad);
      if (token === 'tan') return Math.tan(rad);
      if (token === 'asin') {
        if (arg < -1 || arg > 1) throw new Error('asin domain error [-1, 1]');
        const r = Math.asin(arg);
        return angleDeg ? (r * 180) / Math.PI : r;
      }
      if (token === 'acos') {
        if (arg < -1 || arg > 1) throw new Error('acos domain error [-1, 1]');
        const r = Math.acos(arg);
        return angleDeg ? (r * 180) / Math.PI : r;
      }
      if (token === 'atan') {
        const r = Math.atan(arg);
        return angleDeg ? (r * 180) / Math.PI : r;
      }
      if (token === 'sinh') return Math.sinh(arg);
      if (token === 'cosh') return Math.cosh(arg);
      if (token === 'tanh') return Math.tanh(arg);
      if (token === 'sqrt') {
        if (arg < 0) throw new Error('Square root of negative number');
        return Math.sqrt(arg);
      }
      if (token === 'cbrt') return Math.cbrt(arg);
      if (token === 'log') {
        if (arg <= 0) throw new Error('Logarithm requires positive input');
        return Math.log10(arg);
      }
      if (token === 'ln') {
        if (arg <= 0) throw new Error('Natural log requires positive input');
        return Math.log(arg);
      }
      if (token === 'abs') return Math.abs(arg);
      if (token === 'exp') return Math.exp(arg);
      if (token === 'floor') return Math.floor(arg);
      if (token === 'ceil') return Math.ceil(arg);
      if (token === 'round') return Math.round(arg);
      if (token === 'fact') return factorial(arg);
    }

    const numMatch = cleaned.slice(pos).match(/^(\d+(\.\d+)?|\.\d+)/);
    if (!numMatch) throw new Error('Invalid syntax');
    pos += numMatch[0].length;
    return Number(numMatch[0]);
  };

  const result = parseExpr();
  if (pos < cleaned.length) throw new Error('Unexpected trailing input');
  if (!Number.isFinite(result)) throw new Error('Result is undefined');
  return result;
}

export function BasicCalculatorTool() {
  const [expr, setExpr] = useState('0');
  const [history, setHistory] = useState<string[]>([]);
  const [error, setError] = useState('');

  const press = (val: string) => {
    setError('');
    setExpr((prev) => (prev === '0' && /[0-9.]/.test(val) ? val : prev + val));
  };

  const calculate = () => {
    try {
      const res = evaluateMathExpression(expr);
      const formatted = Number(res.toFixed(10)).toString();
      setHistory((prev) => [`${expr} = ${formatted}`, ...prev.slice(0, 7)]);
      setExpr(formatted);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error');
    }
  };

  const keys = [
    ['(', ')', '%', '/'],
    ['7', '8', '9', '*'],
    ['4', '5', '6', '-'],
    ['1', '2', '3', '+'],
    ['0', '.', 'C', '='],
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
      <div className="md:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-950 p-5 space-y-4">
        <div className="rounded-xl bg-slate-900 p-4 text-end">
          <div className="font-mono text-2xl sm:text-3xl font-bold text-white tabular-nums break-all">
            {expr}
          </div>
          {error && <p className="mt-1 text-xs text-rose-400">{error}</p>}
        </div>
        <div className="grid grid-cols-4 gap-2">
          {keys.flat().map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => {
                if (k === 'C') {
                  setExpr('0');
                  setError('');
                } else if (k === '=') calculate();
                else press(k);
              }}
              className={`h-12 rounded-xl font-mono text-base font-semibold transition-colors ${
                k === '='
                  ? 'bg-blue-600 text-white hover:bg-blue-500'
                  : ['/', '*', '-', '+', '%'].includes(k)
                    ? 'bg-slate-800 text-blue-300 hover:bg-slate-700'
                    : k === 'C'
                      ? 'bg-rose-950/60 text-rose-300 hover:bg-rose-900/60'
                      : 'bg-slate-900 text-slate-100 hover:bg-slate-800'
              }`}
            >
              {k}
            </button>
          ))}
        </div>
        <div className="flex items-center justify-between pt-1">
          <button
            type="button"
            onClick={() => setExpr((p) => (p.length > 1 ? p.slice(0, -1) : '0'))}
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white"
          >
            <Delete className="h-3.5 w-3.5" />
            <span>Backspace</span>
          </button>
          <CopyButton text={expr} />
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
        <div className="flex items-center justify-between mb-3">
          <h4 className="font-display font-semibold text-sm text-slate-900 dark:text-white">History</h4>
          <button
            type="button"
            onClick={() => setHistory([])}
            className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-white"
          >
            Clear
          </button>
        </div>
        {history.length === 0 ? (
          <p className="text-xs text-slate-500">Recent calculations appear here.</p>
        ) : (
          <ul className="space-y-2 font-mono text-xs text-slate-700 dark:text-slate-300">
            {history.map((item, idx) => (
              <li key={idx} className="rounded-lg bg-slate-100 dark:bg-slate-900 px-3 py-2 tabular-nums">
                {item}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export function ScientificCalculatorTool() {
  const [expr, setExpr] = useState('sin(30) + sqrt(144)');
  const [degMode, setDegMode] = useState(true);
  const [ans, setAns] = useState<number>(12.5);
  const [history, setHistory] = useState<Array<{ expr: string; result: string }>>([]);

  const liveOutput = useMemo(() => {
    if (!expr.trim()) return { value: '', error: '' };
    try {
      const res = evaluateMathExpression(expr, degMode, ans);
      const formatted = Number(res.toFixed(10)).toString();
      return { value: formatted, error: '' };
    } catch (err) {
      return { value: '', error: err instanceof Error ? err.message : 'Invalid expression' };
    }
  }, [expr, degMode, ans]);

  const commitEvaluation = () => {
    if (!expr.trim() || liveOutput.error || !liveOutput.value) return;
    const numericVal = Number(liveOutput.value);
    if (Number.isFinite(numericVal)) setAns(numericVal);
    setHistory((prev) => [{ expr, result: liveOutput.value }, ...prev.slice(0, 9)]);
    setExpr(liveOutput.value);
  };

  const appendToken = (tok: string) => {
    setExpr((prev) => (prev === '0' && /^[0-9(]$/.test(tok) ? tok : prev + tok));
  };

  const sciRows = [
    [
      { label: 'sin', insert: 'sin(' },
      { label: 'cos', insert: 'cos(' },
      { label: 'tan', insert: 'tan(' },
      { label: 'log', insert: 'log(' },
      { label: 'ln', insert: 'ln(' },
    ],
    [
      { label: 'asin', insert: 'asin(' },
      { label: 'acos', insert: 'acos(' },
      { label: 'atan', insert: 'atan(' },
      { label: '√x', insert: 'sqrt(' },
      { label: '∛x', insert: 'cbrt(' },
    ],
    [
      { label: 'x²', insert: '^2' },
      { label: 'xʸ', insert: '^' },
      { label: 'n!', insert: '!' },
      { label: '|x|', insert: 'abs(' },
      { label: 'eˣ', insert: 'exp(' },
    ],
    [
      { label: 'π', insert: 'pi' },
      { label: 'e', insert: 'e' },
      { label: '(', insert: '(' },
      { label: ')', insert: ')' },
      { label: 'Ans', insert: 'ans' },
    ],
  ];

  const mainRows = [
    ['7', '8', '9', '/', 'DEL'],
    ['4', '5', '6', '*', 'C'],
    ['1', '2', '3', '-', '%'],
    ['0', '.', '00', '+', '='],
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div className="lg:col-span-8 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-900 p-1">
            <button
              type="button"
              onClick={() => setDegMode(true)}
              className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                degMode ? 'bg-blue-600 text-white' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              DEG
            </button>
            <button
              type="button"
              onClick={() => setDegMode(false)}
              className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                !degMode ? 'bg-blue-600 text-white' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              RAD
            </button>
          </div>
          <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Ans = {ans}
          </span>
        </div>

        {/* Display & Expression Input */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-950 p-4 space-y-2">
          <input
            type="text"
            value={expr}
            onChange={(e) => setExpr(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                commitEvaluation();
              }
            }}
            aria-label="Scientific math expression"
            placeholder="e.g. (25 * 4) + sin(45)^2"
            className="w-full rounded-lg bg-slate-900 px-3.5 py-2.5 font-mono text-base text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          />
          <div className="flex items-center justify-between gap-3 px-1 pt-1">
            <div className="min-w-0">
              {liveOutput.error ? (
                <p className="text-xs text-rose-400 truncate">{liveOutput.error}</p>
              ) : (
                <p className="font-mono text-2xl font-bold text-sky-300 tabular-nums truncate">
                  = {liveOutput.value || '0'}
                </p>
              )}
            </div>
            {liveOutput.value && <CopyButton text={liveOutput.value} />}
          </div>
        </div>

        {/* Scientific Functions Grid */}
        <div className="grid grid-cols-5 gap-2">
          {sciRows.flat().map((btn) => (
            <button
              key={btn.label}
              type="button"
              onClick={() => appendToken(btn.insert)}
              className="h-10 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 font-mono text-xs font-medium text-slate-800 dark:text-slate-200 hover:border-blue-500/60 hover:bg-blue-600/10 transition-colors"
            >
              {btn.label}
            </button>
          ))}
        </div>

        {/* Numeric & Operator Keypad */}
        <div className="grid grid-cols-5 gap-2">
          {mainRows.flat().map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => {
                if (k === 'C') setExpr('');
                else if (k === 'DEL') setExpr((p) => p.slice(0, -1));
                else if (k === '=') commitEvaluation();
                else appendToken(k);
              }}
              className={`h-11 rounded-lg font-mono text-sm font-semibold transition-colors ${
                k === '='
                  ? 'bg-blue-600 text-white hover:bg-blue-500'
                  : k === 'C' || k === 'DEL'
                    ? 'border border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-300 hover:bg-rose-500/20'
                    : ['/', '*', '-', '+', '%'].includes(k)
                      ? 'border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 text-blue-600 dark:text-blue-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                      : 'border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-900'
              }`}
            >
              {k}
            </button>
          ))}
        </div>
      </div>

      {/* History Column */}
      <div className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            Calculation Log
          </h4>
          {history.length > 0 && (
            <button
              type="button"
              onClick={() => setHistory([])}
              className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white"
            >
              Clear
            </button>
          )}
        </div>
        {history.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Press = or Enter to save expressions and reuse results.
          </p>
        ) : (
          <ul className="space-y-2">
            {history.map((item, idx) => (
              <li key={idx}>
                <button
                  type="button"
                  onClick={() => setExpr(item.expr)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-start hover:border-blue-500/50 transition-colors"
                >
                  <p className="font-mono text-[11px] text-slate-500 truncate">{item.expr}</p>
                  <p className="font-mono text-sm font-semibold text-blue-600 dark:text-blue-400 tabular-nums">
                    = {item.result}
                  </p>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export function PercentageCalculatorTool() {
  const [pct, setPct] = useState(18);
  const [ofVal, setOfVal] = useState(450);
  const [partVal, setPartVal] = useState(72);
  const [wholeVal, setWholeVal] = useState(240);
  const [fromVal, setFromVal] = useState(120);
  const [toVal, setToVal] = useState(156);

  const res1 = (pct / 100) * ofVal;
  const res2 = wholeVal !== 0 ? (partVal / wholeVal) * 100 : 0;
  const res3 = fromVal !== 0 ? ((toVal - fromVal) / fromVal) * 100 : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
        <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">What is X% of Y?</p>
        <div className="flex items-center gap-2">
          <input
            type="number"
            value={pct}
            onChange={(e) => setPct(Number(e.target.value))}
            className="w-24 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-sm font-mono"
          />
          <span className="text-xs text-slate-500">% of</span>
          <input
            type="number"
            value={ofVal}
            onChange={(e) => setOfVal(Number(e.target.value))}
            className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-sm font-mono"
          />
        </div>
        <p className="font-mono text-xl font-bold text-blue-600 dark:text-blue-400 tabular-nums">
          = {res1.toFixed(2)}
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
        <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">X is what % of Y?</p>
        <div className="flex items-center gap-2">
          <input
            type="number"
            value={partVal}
            onChange={(e) => setPartVal(Number(e.target.value))}
            className="w-24 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-sm font-mono"
          />
          <span className="text-xs text-slate-500">of</span>
          <input
            type="number"
            value={wholeVal}
            onChange={(e) => setWholeVal(Number(e.target.value))}
            className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-sm font-mono"
          />
        </div>
        <p className="font-mono text-xl font-bold text-blue-600 dark:text-blue-400 tabular-nums">
          = {res2.toFixed(2)}%
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
        <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">% Change (X to Y)</p>
        <div className="flex items-center gap-2">
          <input
            type="number"
            value={fromVal}
            onChange={(e) => setFromVal(Number(e.target.value))}
            className="w-24 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-sm font-mono"
          />
          <span className="text-xs text-slate-500">to</span>
          <input
            type="number"
            value={toVal}
            onChange={(e) => setToVal(Number(e.target.value))}
            className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-sm font-mono"
          />
        </div>
        <p className="font-mono text-xl font-bold text-blue-600 dark:text-blue-400 tabular-nums">
          {res3 >= 0 ? `+${res3.toFixed(2)}%` : `${res3.toFixed(2)}%`}
        </p>
      </div>
    </div>
  );
}

export function DiscountCalculatorTool() {
  const [price, setPrice] = useState(120);
  const [discount, setDiscount] = useState(25);
  const [tax, setTax] = useState(8);

  const saved = (price * Math.max(0, Math.min(100, discount))) / 100;
  const discounted = price - saved;
  const taxAmt = (discounted * Math.max(0, tax)) / 100;
  const finalTotal = discounted + taxAmt;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs text-slate-500 mb-1">Original Price</label>
          <input
            type="number"
            min="0"
            value={price}
            onChange={(e) => setPrice(Math.max(0, Number(e.target.value)))}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-500 mb-1">Discount (%)</label>
          <input
            type="number"
            min="0"
            max="100"
            value={discount}
            onChange={(e) => setDiscount(Math.max(0, Math.min(100, Number(e.target.value))))}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-500 mb-1">Sales Tax (%)</label>
          <input
            type="number"
            min="0"
            value={tax}
            onChange={(e) => setTax(Math.max(0, Number(e.target.value)))}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
          <p className="text-xs text-slate-500">Final Price</p>
          <p className="mt-1 font-mono text-2xl font-bold text-blue-600 dark:text-blue-400 tabular-nums">
            {finalTotal.toFixed(2)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
          <p className="text-xs text-slate-500">You Save</p>
          <p className="mt-1 font-mono text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
            {saved.toFixed(2)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
          <p className="text-xs text-slate-500">Tax Included</p>
          <p className="mt-1 font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {taxAmt.toFixed(2)}
          </p>
        </div>
      </div>
    </div>
  );
}

export function TipCalculatorTool() {
  const [bill, setBill] = useState(85);
  const [tipPct, setTipPct] = useState(15);
  const [people, setPeople] = useState(3);

  const tipAmount = (bill * tipPct) / 100;
  const total = bill + tipAmount;
  const perPerson = total / Math.max(1, people);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs text-slate-500 mb-1">Bill Amount</label>
          <input
            type="number"
            min="0"
            value={bill}
            onChange={(e) => setBill(Math.max(0, Number(e.target.value)))}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-500 mb-1">Tip (%)</label>
          <input
            type="number"
            min="0"
            value={tipPct}
            onChange={(e) => setTipPct(Math.max(0, Number(e.target.value)))}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-500 mb-1">Split Between</label>
          <input
            type="number"
            min="1"
            value={people}
            onChange={(e) => setPeople(Math.max(1, Number(e.target.value)))}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
          <p className="text-xs text-slate-500">Tip Amount</p>
          <p className="mt-1 font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {tipAmount.toFixed(2)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
          <p className="text-xs text-slate-500">Total Bill</p>
          <p className="mt-1 font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {total.toFixed(2)}
          </p>
        </div>
        <div className="rounded-xl border border-blue-500/30 bg-blue-500/5 p-4">
          <p className="text-xs text-slate-500">Per Person ({people})</p>
          <p className="mt-1 font-mono text-2xl font-bold text-blue-600 dark:text-blue-400 tabular-nums">
            {perPerson.toFixed(2)}
          </p>
        </div>
      </div>
    </div>
  );
}

export function LoanEmiCalculatorTool() {
  const [principal, setPrincipal] = useState(50000);
  const [annualRate, setAnnualRate] = useState(7.5);
  const [years, setYears] = useState(5);

  const months = Math.max(1, Math.round(years * 12));
  const r = annualRate / 12 / 100;
  const emi =
    r === 0
      ? principal / months
      : (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
  const totalPayment = emi * months;
  const totalInterest = totalPayment - principal;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs text-slate-500 mb-1">Loan Principal</label>
          <input
            type="number"
            min="1"
            value={principal}
            onChange={(e) => setPrincipal(Math.max(1, Number(e.target.value)))}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-500 mb-1">Annual Interest Rate (%)</label>
          <input
            type="number"
            min="0"
            step="0.1"
            value={annualRate}
            onChange={(e) => setAnnualRate(Math.max(0, Number(e.target.value)))}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-500 mb-1">Tenure (Years)</label>
          <input
            type="number"
            min="1"
            max="40"
            value={years}
            onChange={(e) => setYears(Math.max(1, Math.min(40, Number(e.target.value))))}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-xl border border-blue-500/30 bg-blue-500/5 p-4">
          <p className="text-xs text-slate-500">Monthly EMI ({months} months)</p>
          <p className="mt-1 font-mono text-2xl font-bold text-blue-600 dark:text-blue-400 tabular-nums">
            {emi.toFixed(2)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
          <p className="text-xs text-slate-500">Total Interest</p>
          <p className="mt-1 font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {totalInterest.toFixed(2)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
          <p className="text-xs text-slate-500">Total Repayment</p>
          <p className="mt-1 font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {totalPayment.toFixed(2)}
          </p>
        </div>
      </div>
    </div>
  );
}

export function CompoundInterestCalculatorTool() {
  const [initial, setInitial] = useState(10000);
  const [monthlyAdd, setMonthlyAdd] = useState(250);
  const [rate, setRate] = useState(8);
  const [years, setYears] = useState(10);
  const [freq, setFreq] = useState(12);

  const schedule = useMemo(() => {
    const rows: Array<{ year: number; contributed: number; balance: number; interest: number }> = [];
    let balance = initial;
    let contributed = initial;
    const r = rate / 100;

    for (let y = 1; y <= years; y++) {
      for (let m = 1; m <= 12; m++) {
        balance += monthlyAdd;
        contributed += monthlyAdd;
        if (freq === 12) {
          balance *= 1 + r / 12;
        } else if (freq === 4 && m % 3 === 0) {
          balance *= 1 + r / 4;
        } else if (freq === 1 && m === 12) {
          balance *= 1 + r;
        }
      }
      rows.push({
        year: y,
        contributed,
        balance,
        interest: balance - contributed,
      });
    }
    return rows;
  }, [initial, monthlyAdd, rate, years, freq]);

  const finalRow = schedule[schedule.length - 1] || { contributed: initial, balance: initial, interest: 0 };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <div>
          <label className="block text-xs text-slate-500 mb-1">Initial Deposit</label>
          <input
            type="number"
            min="0"
            value={initial}
            onChange={(e) => setInitial(Math.max(0, Number(e.target.value)))}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-500 mb-1">Monthly Contribution</label>
          <input
            type="number"
            min="0"
            value={monthlyAdd}
            onChange={(e) => setMonthlyAdd(Math.max(0, Number(e.target.value)))}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-500 mb-1">Annual Rate (%)</label>
          <input
            type="number"
            min="0"
            step="0.1"
            value={rate}
            onChange={(e) => setRate(Math.max(0, Number(e.target.value)))}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-500 mb-1">Years</label>
          <input
            type="number"
            min="1"
            max="50"
            value={years}
            onChange={(e) => setYears(Math.max(1, Math.min(50, Number(e.target.value))))}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-500 mb-1">Compounding</label>
          <select
            value={freq}
            onChange={(e) => setFreq(Number(e.target.value))}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          >
            <option value={12}>Monthly</option>
            <option value={4}>Quarterly</option>
            <option value={1}>Annually</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-xl border border-blue-500/30 bg-blue-500/5 p-4">
          <p className="text-xs text-slate-500">Projected Balance</p>
          <p className="mt-1 font-mono text-2xl font-bold text-blue-600 dark:text-blue-400 tabular-nums">
            {finalRow.balance.toFixed(2)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
          <p className="text-xs text-slate-500">Total Contributed</p>
          <p className="mt-1 font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {finalRow.contributed.toFixed(2)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
          <p className="text-xs text-slate-500">Interest Earned</p>
          <p className="mt-1 font-mono text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
            {finalRow.interest.toFixed(2)}
          </p>
        </div>
      </div>
    </div>
  );
}
