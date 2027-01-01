// Compacts the game's scripts for the copy main.ts hands in: comments and spare
// whitespace go, names local to a function get short ones, and what runs stays
// the same. Names at the top of each script, property names and object keys
// are kept. The repository keeps the readable scripts; only the copy in the
// output folder is compacted.
//
// It works on tokens, not on a syntax tree. The scripts share one house style
// (each wrapped in `(function (YS) { ... })(...)`, semicolons everywhere, no
// classes, labels, eval or with), and anything it does not expect throws, so
// main.ts can hand in the readable file instead. Each result is tokenized again
// and parsed before it is used.

import { Script } from 'node:vm';

type Kind = 'word' | 'num' | 'str' | 'tpl' | 'regex' | 'punct';

interface Token {
  kind: Kind;
  text: string;
  /** A line break came before the token in the source. */
  nl: boolean;
}

export interface CompactOptions {
  /** The page has already made `globalThis.YS` (every script after the first). */
  namespaceReady: boolean;
}

const refuse = (why: string): never => {
  throw new Error(why);
};

const WORD_CHAR = /[A-Za-z0-9_$]/;
const DIGIT = /[0-9]/;
const PUNCTUATORS = ['>>>=', '...', '===', '!==', '**=', '<<=', '>>=', '>>>', '&&=', '||=', '??=', '=>', '==', '!=', '<=', '>=', '&&', '||', '??', '?.', '++', '--', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '<<', '>>', '**'];
const SINGLE = '{}()[];,<>+-*/%&|^!~?:=.';
/** Words after which a slash opens a regular expression rather than dividing. */
const BEFORE_EXPRESSION = new Set(['return', 'typeof', 'case', 'in', 'of', 'new', 'delete', 'void', 'throw', 'instanceof', 'do', 'else', 'yield', 'await']);

const KEYWORDS = new Set(['break', 'case', 'catch', 'class', 'const', 'continue', 'debugger', 'default', 'delete', 'do', 'else', 'enum', 'export', 'extends', 'false', 'finally', 'for', 'function', 'if', 'import', 'in', 'instanceof', 'new', 'null', 'return', 'super', 'switch', 'this', 'throw', 'true', 'try', 'typeof', 'var', 'void', 'while', 'with', 'yield', 'let', 'static', 'await', 'implements', 'interface', 'package', 'private', 'protected', 'public', 'async', 'of', 'get', 'set']);
/**
 * Every free name the scripts may use: the page globals the lint config allows
 * and the language's own. A name on this list is never renamed and never given.
 */
const GLOBALS = new Set(['YS', 'globalThis', 'window', 'document', 'performance', 'requestAnimationFrame', 'location', 'URLSearchParams', 'setTimeout', 'clearTimeout', 'structuredClone', 'console', 'require', 'module', 'process', '__dirname', 'undefined', 'NaN', 'Infinity', 'arguments', 'eval', 'Math', 'Object', 'Array', 'Number', 'String', 'Boolean', 'Symbol', 'BigInt', 'Map', 'Set', 'WeakMap', 'WeakSet', 'Promise', 'Proxy', 'Reflect', 'JSON', 'Date', 'RegExp', 'Error', 'TypeError', 'RangeError', 'SyntaxError', 'Intl', 'isNaN', 'isFinite', 'parseInt', 'parseFloat', 'encodeURIComponent', 'decodeURIComponent', 'ArrayBuffer', 'DataView', 'Float32Array', 'Float64Array', 'Int8Array', 'Int16Array', 'Int32Array', 'Uint8Array', 'Uint8ClampedArray', 'Uint16Array', 'Uint32Array', 'Path2D']);

// ---------------------------------------------------------------- tokens

function numberEnd(s: string, i: number): number {
  const at = (k: number): string => s[k] ?? '';
  if (at(i) === '0' && /[xXoObB]/.test(at(i + 1))) {
    i += 2;
    while (/[0-9a-fA-F_]/.test(at(i))) i++;
  } else {
    while (/[0-9_]/.test(at(i))) i++;
    if (at(i) === '.') {
      i++;
      while (/[0-9_]/.test(at(i))) i++;
    }
    if (/[eE]/.test(at(i))) {
      i++;
      if (/[+-]/.test(at(i))) i++;
      while (/[0-9_]/.test(at(i))) i++;
    }
  }
  if (at(i) === 'n') i++;
  if (WORD_CHAR.test(at(i))) refuse(`a number runs into a name at ${i}`);
  return i;
}

/** Whether a slash after `prev` divides (else it opens a regular expression). */
function dividesAfter(prev: Token | undefined): boolean {
  if (!prev) return false;
  if (prev.kind === 'word') return !BEFORE_EXPRESSION.has(prev.text);
  if (prev.kind === 'num' || prev.kind === 'str' || prev.kind === 'regex') return true;
  if (prev.kind === 'tpl') return !prev.text.endsWith('${');
  if (prev.text === '}') refuse('a slash after a closing brace');
  return prev.text === ')' || prev.text === ']' || prev.text === '++' || prev.text === '--';
}

function tokenize(source: string): Token[] {
  const tokens: Token[] = [];
  // For each open `${` of a template, how many plain braces are open inside it.
  const holes: number[] = [];
  const n = source.length;
  let i = 0;
  let nl = false;
  const push = (kind: Kind, start: number): void => {
    tokens.push({ kind, text: source.slice(start, i), nl });
    nl = false;
  };
  while (i < n) {
    const c = source[i]!;
    if (c === '\n') {
      nl = true;
      i++;
      continue;
    }
    if (c === ' ' || c === '\t' || c === '\r') {
      i++;
      continue;
    }
    if (source.startsWith('//', i)) {
      const end = source.indexOf('\n', i);
      i = end < 0 ? n : end;
      continue;
    }
    if (source.startsWith('/*', i)) {
      const end = source.indexOf('*/', i + 2);
      if (end < 0) refuse('an unclosed comment');
      if (source.slice(i, end).includes('\n')) nl = true;
      i = end + 2;
      continue;
    }
    const start = i;
    if (c === '"' || c === "'") {
      i++;
      while (source[i] !== c) {
        if (i >= n || source[i] === '\n') refuse('an unclosed string');
        i += source[i] === '\\' ? 2 : 1;
      }
      i++;
      push('str', start);
      continue;
    }
    if (c === '`' || (c === '}' && holes.length > 0 && holes[holes.length - 1] === 0)) {
      if (c === '}') holes.pop();
      i++;
      for (;;) {
        if (i >= n) refuse('an unclosed template');
        if (source[i] === '\\') {
          i += 2;
        } else if (source[i] === '`') {
          i++;
          break;
        } else if (source.startsWith('${', i)) {
          i += 2;
          holes.push(0);
          break;
        } else {
          i++;
        }
      }
      push('tpl', start);
      continue;
    }
    if (DIGIT.test(c) || (c === '.' && DIGIT.test(source[i + 1] ?? ''))) {
      i = numberEnd(source, i);
      push('num', start);
      continue;
    }
    if (/[A-Za-z_$]/.test(c)) {
      while (i < n && WORD_CHAR.test(source[i]!)) i++;
      push('word', start);
      continue;
    }
    if (c === '/' && !dividesAfter(tokens[tokens.length - 1])) {
      i++;
      let inClass = false;
      for (;;) {
        const ch = source[i];
        if (ch === undefined || ch === '\n') refuse('an unclosed regular expression');
        if (ch === '\\') {
          i += 2;
          continue;
        }
        if (ch === '[') inClass = true;
        else if (ch === ']') inClass = false;
        else if (ch === '/' && !inClass) break;
        i++;
      }
      i++;
      while (i < n && WORD_CHAR.test(source[i]!)) i++;
      push('regex', start);
      continue;
    }
    let text = PUNCTUATORS.find((p) => source.startsWith(p, i)) ?? c;
    // `a?.5:b` is a conditional, not optional chaining.
    if (text === '?.' && DIGIT.test(source[i + 2] ?? '')) text = '?';
    if (text.length === 1 && !SINGLE.includes(text)) refuse(`an unexpected character ${JSON.stringify(c)} at ${i}`);
    i += text.length;
    if (holes.length > 0 && text === '{') holes[holes.length - 1]!++;
    if (holes.length > 0 && text === '}') holes[holes.length - 1]!--;
    push('punct', start);
  }
  if (holes.length > 0) refuse('an unclosed template');
  return tokens;
}

// ---------------------------------------------------------------- printing

/** Declarations start a line of their own, so each function and constant keeps its line. */
const DECLARATIONS = new Set(['function', 'const', 'let', 'var', 'class', 'async']);
/** Tokens that cannot end a statement: a line break after one means nothing. */
const JOIN_AFTER = new Set([';', '{', ',', '(', '[', ':', '?', '=>', '=', '+', '-', '*', '/', '%', '&&', '||', '??', '+=', '-=', '*=', '/=', '<', '>', '<=', '>=', '===', '!==', '==', '!=', '.', '?.', '...']);
/** Tokens that cannot start a statement: a line break before one means nothing. */
const JOIN_BEFORE = new Set(['}', ')', ']', ',', ';', '.', '?.', ':', '?', '&&', '||', '??', '+', '*', '/', '%', '=', '==', '===', '!=', '!==', '<', '>', '<=', '>=', '=>', '+=', '-=', '*=', '/=']);
/** After these a line break ends the statement. */
const RESTRICTED = new Set(['return', 'throw', 'break', 'continue', 'yield', 'await']);

function joins(prev: Token, next: Token): boolean {
  if (DECLARATIONS.has(next.text) && next.kind === 'word') return false;
  if (prev.kind === 'word' && RESTRICTED.has(prev.text)) return false;
  return (prev.kind === 'punct' && JOIN_AFTER.has(prev.text)) || (next.kind === 'punct' && JOIN_BEFORE.has(next.text));
}

function needsSpace(prev: Token, next: Token): boolean {
  const a = prev.text[prev.text.length - 1]!;
  const b = next.text[0]!;
  if (WORD_CHAR.test(a) && (WORD_CHAR.test(b) || next.kind === 'num')) return true;
  if ((a === '+' || a === '-') && b === a) return true;
  if (a === '/' && (b === '/' || b === '*')) return true;
  if (prev.kind === 'num' && b === '.') return true;
  // Keeps clear of the `<!--` and `-->` comments classic scripts still honour.
  return (a === '<' && b === '!') || (a === '-' && b === '>');
}

function render(tokens: readonly Token[]): string {
  let out = '';
  let prev: Token | null = null;
  for (const token of tokens) {
    if (prev) {
      if (token.nl && !joins(prev, token)) out += '\n';
      else if (needsSpace(prev, token)) out += ' ';
    }
    out += token.text;
    prev = token;
  }
  return `${out}\n`;
}

// ---------------------------------------------------------------- rewrites

const opens = (t: Token): boolean => (t.kind === 'punct' && '([{'.includes(t.text)) || (t.kind === 'tpl' && t.text.endsWith('${'));
const closes = (t: Token): boolean => (t.kind === 'punct' && ')]}'.includes(t.text)) || (t.kind === 'tpl' && t.text.startsWith('}'));

/** Index of the token that closes the bracket opened at `from`. */
function matching(tokens: readonly Token[], from: number): number {
  let depth = 0;
  for (let i = from; i < tokens.length; i++) {
    const t = tokens[i]!;
    if (closes(t)) depth--;
    if (depth === 0 && i > from) return i;
    if (opens(t)) depth++;
  }
  return refuse('an unclosed bracket');
}

const isText = (t: Token | undefined, ...texts: string[]): boolean => t !== undefined && (t.kind === 'punct' || t.kind === 'word') && texts.includes(t.text);

const FOOTER = '})((globalThis.YS=globalThis.YS||{}));';

/** `})((globalThis.YS = globalThis.YS || {}));` becomes `})(YS);` once the page has made YS. */
function shortenFooter(tokens: Token[]): Token[] {
  const tail = tokens.slice(-17).map((t) => t.text).join('');
  if (tail !== FOOTER) refuse('the script does not end with the namespace footer');
  const at = (text: string): Token => ({ kind: text === 'YS' ? 'word' : 'punct', text, nl: false });
  return [...tokens.slice(0, -17), tokens[tokens.length - 17]!, at(')'), at('('), at('YS'), at(')'), at(';')];
}

/** Drops a comma that only ends a list (never an array hole). */
function dropTrailingCommas(tokens: Token[]): Token[] {
  return tokens.filter((t, i) => !(isText(t, ',') && isText(tokens[i + 1], '}', ']', ')') && !isText(tokens[i - 1], '[', ',')));
}

// ---------------------------------------------------------------- local names

type Use = 'ident' | 'shorthand' | 'other';

interface Frame {
  type: 'block' | 'object' | 'paren' | 'bracket' | 'tpl';
  /** In an object literal or pattern: the next token names a property. */
  atKey: boolean;
  /** Unclosed `?` of conditionals. */
  pending: number;
}

/** After these words a `{` opens an object, not a block. */
const OBJECT_AFTER_WORD = new Set(['return', 'typeof', 'case', 'in', 'of', 'yield', 'await', 'void', 'delete', 'throw', 'new', 'instanceof', 'const', 'let', 'var']);
const BLOCK_AFTER_WORD = new Set(['else', 'do', 'try', 'catch', 'finally']);

/**
 * What each name token is: an identifier (a binding or a reference), a shorthand
 * property (`{ a }`, both a key and an identifier), or something else (a keyword,
 * a property after a dot, a key, a label). Refuses what it cannot tell apart.
 */
function classify(tokens: readonly Token[]): Use[] {
  const uses: Use[] = tokens.map(() => 'other');
  const stack: Frame[] = [{ type: 'block', atKey: false, pending: 0 }];
  const colonKinds = new Map<number, 'conditional' | 'key' | 'label'>();
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i]!;
    const prev = tokens[i - 1];
    const next = tokens[i + 1];
    const top = stack[stack.length - 1]!;
    if (t.kind === 'tpl') {
      if (t.text.startsWith('}') && stack.pop()?.type !== 'tpl') refuse('a template closes out of order');
      if (t.text.endsWith('${')) stack.push({ type: 'tpl', atKey: false, pending: 0 });
      continue;
    }
    if (t.kind === 'word') {
      if (isText(prev, '.', '?.')) continue;
      if (top.type === 'object' && top.atKey) {
        if (['get', 'set', 'async'].includes(t.text) && next && (next.kind === 'word' || next.kind === 'str' || isText(next, '[', '*'))) continue;
        if (isText(next, ':', '(')) {
          top.atKey = false;
          continue;
        }
        if (isText(next, ',', '}', '=') && !KEYWORDS.has(t.text)) {
          uses[i] = 'shorthand';
          top.atKey = false;
          continue;
        }
        refuse(`an object member that is not a key at ${JSON.stringify(t.text)}`);
      }
      if (KEYWORDS.has(t.text)) {
        if (t.text === 'class') refuse('a class');
        if ((t.text === 'break' || t.text === 'continue') && next?.kind === 'word' && !next.nl) refuse('a label');
        continue;
      }
      if (isText(next, ':') && top.type === 'block' && top.pending === 0 && !isText(prev, 'case')) refuse('a label');
      uses[i] = 'ident';
      continue;
    }
    if (t.kind !== 'punct') {
      if (top.type === 'object' && top.atKey && !isText(next, ':', '(')) refuse('an object member that is not a key');
      continue;
    }
    switch (t.text) {
      case '{': {
        let type: Frame['type'] = 'object';
        if (!prev || isText(prev, ')', '=>', ';', '{', '}') || (prev.kind === 'word' && BLOCK_AFTER_WORD.has(prev.text))) type = 'block';
        else if (isText(prev, ':')) type = colonKinds.get(i - 1) === 'label' ? 'block' : 'object';
        else if (prev.kind === 'word' && !OBJECT_AFTER_WORD.has(prev.text)) refuse(`a brace after ${JSON.stringify(prev.text)}`);
        stack.push({ type, atKey: type === 'object', pending: 0 });
        break;
      }
      case '(':
        stack.push({ type: 'paren', atKey: false, pending: 0 });
        break;
      case '[':
        stack.push({ type: 'bracket', atKey: false, pending: 0 });
        break;
      case ')':
      case ']':
      case '}': {
        const want = t.text === ')' ? 'paren' : t.text === ']' ? 'bracket' : undefined;
        const frame = stack.pop();
        if (!frame || stack.length === 0) refuse('an unmatched closing bracket');
        if (want ? frame!.type !== want : frame!.type !== 'block' && frame!.type !== 'object') refuse('brackets close out of order');
        break;
      }
      case ',':
        if (top.type === 'object') top.atKey = true;
        break;
      case '...':
        if (top.type === 'object') top.atKey = false;
        break;
      case '?':
        top.pending++;
        break;
      case ':':
        if (top.pending > 0) {
          top.pending--;
          colonKinds.set(i, 'conditional');
        } else if (top.type === 'object') {
          top.atKey = false;
          colonKinds.set(i, 'key');
        } else {
          colonKinds.set(i, 'label');
        }
        break;
      default:
        if (top.type === 'object' && top.atKey && t.text !== '[' && t.text !== '*') refuse(`an object member starting with ${JSON.stringify(t.text)}`);
    }
  }
  if (stack.length !== 1) refuse('unbalanced brackets');
  return uses;
}

/** Skips an expression from `i` to the first of `stops` outside brackets. */
function skipExpression(tokens: readonly Token[], i: number, stops: string[]): number {
  while (i < tokens.length && !isText(tokens[i], ...stops)) i = opens(tokens[i]!) ? matching(tokens, i) + 1 : i + 1;
  return i;
}

/** Collects the names a binding pattern at `i` declares; returns the index after it. */
function patternNames(tokens: readonly Token[], i: number, names: Set<string>): number {
  const t = tokens[i];
  if (t?.kind === 'word') {
    names.add(t.text);
    return i + 1;
  }
  if (!isText(t, '{', '[')) return refuse('an unexpected binding pattern');
  const object = t!.text === '{';
  const end = matching(tokens, i);
  i++;
  while (i < end) {
    if (isText(tokens[i], ',')) {
      i++;
      continue;
    }
    if (isText(tokens[i], '...')) i = patternNames(tokens, i + 1, names);
    else if (object && isText(tokens[i + 1], ':')) i = patternNames(tokens, i + 2, names);
    else i = patternNames(tokens, i, names);
    if (isText(tokens[i], '=')) i = skipExpression(tokens, i + 1, [',', object ? '}' : ']']);
  }
  return end + 1;
}

/**
 * The names the script's own function body declares at its top: its functions,
 * constants and the parts it borrows from YS. They keep their names.
 */
function topLevelNames(tokens: readonly Token[]): Set<string> {
  const names = new Set<string>();
  // (function (YS) { ... })(...): the body is the brace at index 5.
  const head = tokens.slice(0, 6).map((t) => t.text).join(' ');
  if (head !== '( function ( YS ) {') refuse('the script is not wrapped in (function (YS) { ... })');
  const bodyEnd = matching(tokens, 5);
  if (!isText(tokens[bodyEnd + 1], ')') || matching(tokens, 0) !== bodyEnd + 1) refuse('the wrapper function does not close where the script ends');
  let i = 6;
  while (i < bodyEnd) {
    const t = tokens[i]!;
    if (t.kind === 'word' && t.text === 'function') {
      let k = i + 1;
      if (isText(tokens[k], '*')) k++;
      if (tokens[k]?.kind === 'word') names.add(tokens[k]!.text);
      i = k;
      continue;
    }
    if (t.kind === 'word' && (t.text === 'const' || t.text === 'let' || t.text === 'var')) {
      i++;
      for (;;) {
        i = patternNames(tokens, i, names);
        if (isText(tokens[i], '=')) i = skipExpression(tokens, i + 1, [',', ';']);
        if (!isText(tokens[i], ',')) break;
        i++;
      }
      continue;
    }
    i = opens(t) ? matching(tokens, i) + 1 : i + 1;
  }
  return names;
}

/** Collects the names a comma-separated list of binding patterns declares, from `i` up to `end`. */
function listNames(tokens: readonly Token[], i: number, end: number, names: Set<string>): void {
  while (i < end) {
    if (isText(tokens[i], ',')) {
      i++;
      continue;
    }
    i = patternNames(tokens, isText(tokens[i], '...') ? i + 1 : i, names);
    if (isText(tokens[i], '=')) i = skipExpression(tokens, i + 1, [',', ')']);
  }
}

/**
 * Every name the script binds anywhere: declarations, function names and the
 * parameters of functions, arrows, methods and catch clauses. Only these are
 * renamed, so a global the script reads keeps its name whatever it is.
 */
function boundNames(tokens: readonly Token[]): Set<string> {
  const names = new Set<string>();
  const partner = new Map<number, number>();
  const open: number[] = [];
  tokens.forEach((t, i) => {
    if (closes(t)) partner.set(open.pop()!, i);
    if (opens(t)) open.push(i);
  });
  tokens.forEach((t, i) => {
    const prev = tokens[i - 1];
    if (t.kind === 'word' && (t.text === 'const' || t.text === 'let' || t.text === 'var')) patternNames(tokens, i + 1, names);
    else if (t.kind === 'word' && t.text === 'function') {
      const name = tokens[isText(tokens[i + 1], '*') ? i + 2 : i + 1];
      if (name?.kind === 'word') names.add(name.text);
    } else if (isText(t, '=>') && prev?.kind === 'word') names.add(prev.text);
    else if (isText(t, '=>') && isText(prev, ')')) {
      const start = [...partner].find(([, close]) => close === i - 1)![0];
      listNames(tokens, start + 1, i - 1, names);
    } else if (isText(t, '(') && prev && (prev.kind === 'word' || isText(prev, '*'))) {
      // A function's, a method's or a catch clause's parameters: a word, then a
      // list whose closing bracket opens a block.
      const close = partner.get(i)!;
      const body = isText(tokens[close + 1], '{');
      if (body && (prev.text === 'catch' || prev.text === 'function' || prev.text === '*' || !KEYWORDS.has(prev.text))) listNames(tokens, i + 1, close, names);
    }
  });
  return names;
}

const LETTERS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

/** Short names for `old`, most telling first: its initial, then its initial and another of its letters. */
function* shortNames(old: string): Generator<string> {
  const initial = old[0]!;
  yield initial;
  for (const c of old.slice(1)) if (/[A-Za-z0-9]/.test(c)) yield initial + c.toLowerCase();
  for (const c of old.slice(1)) if (/[A-Z]/.test(c)) yield initial + c;
  for (const a of LETTERS) yield a;
  for (const a of LETTERS) for (const b of `${LETTERS}0123456789`) yield a + b;
}

/**
 * Gives the names that live inside the script's functions (parameters and
 * locals) short ones that no token of the script uses. Names declared at the top
 * of the wrapper, names the script never binds (globals), keys and properties
 * keep theirs; a shorthand property `{ stone }` becomes `{ stone: s }` so the key
 * stays.
 */
function shortenLocals(tokens: Token[]): Token[] {
  const uses = classify(tokens);
  const keep = topLevelNames(tokens);
  const bound = boundNames(tokens);
  const taken = new Set(tokens.filter((t) => t.kind === 'word').map((t) => t.text));
  const count = new Map<string, number>();
  const shorthand = new Map<string, number>();
  tokens.forEach((t, i) => {
    if (uses[i] === 'other') return;
    count.set(t.text, (count.get(t.text) ?? 0) + 1);
    if (uses[i] === 'shorthand') shorthand.set(t.text, (shorthand.get(t.text) ?? 0) + 1);
  });
  const candidates = [...count.keys()]
    .filter((name) => bound.has(name) && !keep.has(name) && !GLOBALS.has(name) && !KEYWORDS.has(name) && name.length > 1)
    .sort((a, b) => count.get(b)! * b.length - count.get(a)! * a.length || (a < b ? -1 : 1));
  const rename = new Map<string, string>();
  for (const old of candidates) {
    for (const name of shortNames(old)) {
      if (name.length >= old.length) break;
      if (taken.has(name) || KEYWORDS.has(name) || GLOBALS.has(name)) continue;
      const saved = count.get(old)! * (old.length - name.length) - (shorthand.get(old) ?? 0) * (name.length + 1);
      if (saved > 0) {
        rename.set(old, name);
        taken.add(name);
      }
      break;
    }
  }
  const out: Token[] = [];
  tokens.forEach((t, i) => {
    const name = uses[i] === 'other' ? undefined : rename.get(t.text);
    if (name === undefined) out.push(t);
    else if (uses[i] === 'shorthand') out.push(t, { kind: 'punct', text: ':', nl: false }, { kind: 'word', text: name, nl: false });
    else out.push({ ...t, text: name });
  });
  return out;
}

// ---------------------------------------------------------------- checks

function sameTokens(a: readonly Token[], b: readonly Token[]): boolean {
  return a.length === b.length && a.every((t, i) => t.kind === b[i]!.kind && t.text === b[i]!.text);
}

/** Prints `tokens`, then proves the text reads back as the same tokens and parses. */
function print(tokens: Token[], name: string): string {
  const text = render(tokens);
  if (!sameTokens(tokenize(text), tokens)) refuse(`${name}: the printed text reads back as other tokens`);
  new Script(text, { filename: name });
  return text;
}

/**
 * The compact form of one classic script of the game. Throws when the script is
 * outside what it knows how to compact safely.
 */
export function compactScript(source: string, name: string, options: CompactOptions): string {
  let tokens = tokenize(source);
  print(tokens, name);
  if (options.namespaceReady) tokens = shortenFooter(tokens);
  tokens = shortenLocals(dropTrailingCommas(tokens));
  return print(tokens, name);
}
