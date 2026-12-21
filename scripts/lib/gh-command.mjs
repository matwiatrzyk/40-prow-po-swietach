// Wyciąga opis PR-a z komendy `gh pr create ...`.
// Zwraca { kind: 'inline', body } | { kind: 'file', path } | { kind: 'none' } | { kind: 'unknown' }.

// Prosty tokenizer powłoki: cudzysłowy pojedyncze i podwójne, ucieczki, heredoc w $(cat <<'EOF' ... EOF).
export function tokenize(cmd) {
  const tokens = []
  let i = 0
  while (i < cmd.length) {
    while (i < cmd.length && /\s/.test(cmd[i])) i++
    if (i >= cmd.length) break
    let tok = ''
    let dynamic = false
    while (i < cmd.length && !/\s/.test(cmd[i])) {
      const c = cmd[i]
      if (c === "'") {
        const end = cmd.indexOf("'", i + 1)
        tok += cmd.slice(i + 1, end < 0 ? undefined : end); i = end < 0 ? cmd.length : end + 1
      } else if (c === '"') {
        let j = i + 1
        while (j < cmd.length && cmd[j] !== '"') {
          if (cmd[j] === '\\' && j + 1 < cmd.length) { tok += cmd[j + 1]; j += 2; continue }
          if (cmd.startsWith('$(', j)) {
            const sub = readSubstitution(cmd, j)
            if (sub.heredoc != null) tok += sub.heredoc; else dynamic = true
            j = sub.end; continue
          }
          if (cmd[j] === '$' || cmd[j] === '`') dynamic = true
          tok += cmd[j]; j++
        }
        i = j + 1
      } else if (c === '\\' && i + 1 < cmd.length) { tok += cmd[i + 1]; i += 2 }
      else if (cmd.startsWith('$(', i)) {
        const sub = readSubstitution(cmd, i)
        if (sub.heredoc != null) tok += sub.heredoc; else dynamic = true
        i = sub.end
      } else {
        if (c === '$' || c === '`') dynamic = true
        if (';&|'.includes(c)) { if (tok) break; tok = c; i++; break }
        tok += c; i++
      }
    }
    tokens.push({ value: tok, dynamic })
  }
  return tokens
}

// $( ... ) z obsługą heredoca: $(cat <<'EOF'\n...\nEOF\n)
function readSubstitution(cmd, start) {
  const here = cmd.slice(start).match(/^\$\(\s*cat\s*<<-?\s*(['"]?)(\w+)\1[^\n]*\n/)
  if (here) {
    const marker = here[2]
    const bodyStart = start + here[0].length
    const lines = cmd.slice(bodyStart).split('\n')
    let pos = bodyStart
    const out = []
    for (const line of lines) {
      if (line.trim() === marker) {
        pos += line.length + 1
        const close = cmd.indexOf(')', pos - 1)
        return { heredoc: out.join('\n'), end: close < 0 ? cmd.length : close + 1 }
      }
      out.push(line); pos += line.length + 1
    }
  }
  let depth = 0
  for (let j = start + 1; j < cmd.length; j++) {
    if (cmd[j] === '(') depth++
    else if (cmd[j] === ')') { depth--; if (depth === 0) return { heredoc: null, end: j + 1 } }
  }
  return { heredoc: null, end: cmd.length }
}

export function extractPrBody(command) {
  const tokens = tokenize(command)
  const at = tokens.findIndex((t, k) => t.value === 'gh' && tokens[k + 1]?.value === 'pr' && tokens[k + 2]?.value === 'create')
  if (at < 0) return { kind: 'unknown' }
  const args = []
  for (const t of tokens.slice(at + 3)) { if ([';', '&', '|', '&&', '||'].includes(t.value)) break; args.push(t) }
  for (let k = 0; k < args.length; k++) {
    const { value, dynamic } = args[k]
    const eq = value.match(/^(--body|--body-file|-b|-F)=(.*)$/s)
    const flag = eq ? eq[1] : value
    const next = eq ? { value: eq[2], dynamic } : args[k + 1]
    if (flag === '--body' || flag === '-b') {
      if (!next || next.dynamic) return { kind: 'unknown' }
      return { kind: 'inline', body: next.value }
    }
    if (flag === '--body-file' || flag === '-F') {
      if (!next || next.dynamic || next.value === '-') return { kind: 'unknown' }
      return { kind: 'file', path: next.value }
    }
  }
  if (args.some(a => a.value === '--web' || a.value === '-w')) return { kind: 'unknown' }
  return { kind: 'none' }
}
