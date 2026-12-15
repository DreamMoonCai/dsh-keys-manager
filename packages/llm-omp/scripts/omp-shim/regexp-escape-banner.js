if (typeof RegExp.escape !== 'function') {
  RegExp.escape = function escape(value) {
    const str = String(value)
    let out = ''
    for (let i = 0; i < str.length; i++) {
      const ch = str[i]
      const code = ch.charCodeAt(0)
      if (/[\\^$*+?.()|[\]{}]/.test(ch) || /[-,=<>#&!%:;@~'"`/]/.test(ch)) {
        out += '\\' + ch
        continue
      }
      if (ch === '\t') {
        out += '\\t'
        continue
      }
      if (ch === '\n') {
        out += '\\n'
        continue
      }
      if (ch === '\v') {
        out += '\\v'
        continue
      }
      if (ch === '\f') {
        out += '\\f'
        continue
      }
      if (ch === '\r') {
        out += '\\r'
        continue
      }
      if (ch === '\uFEFF') {
        out += '\\uFEFF'
        continue
      }
      if (ch === ' ') {
        out += '\\x20'
        continue
      }
      if (ch === '\u2028') {
        out += '\\u2028'
        continue
      }
      if (ch === '\u2029') {
        out += '\\u2029'
        continue
      }
      if (code < 0x20 || code > 0x7e) {
        out += '\\u' + code.toString(16).padStart(4, '0')
        continue
      }
      out += ch
    }
    return out
  }
}
