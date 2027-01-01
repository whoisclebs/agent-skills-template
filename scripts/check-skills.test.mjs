import assert from 'node:assert/strict'
import { test } from 'node:test'
import { checkSkill } from './check-skills.mjs'

const skill = (name, description, body = 'Do it.') =>
  `---\nname: ${name}\ndescription: ${description}\n---\n\n${body}\n`

test('accepts a valid skill, also with Windows line endings', () => {
  assert.deepEqual(checkSkill('a-b', skill('a-b', 'Use when asked.')), [])
  assert.deepEqual(checkSkill('a-b', skill('a-b', 'Use when asked.').replaceAll('\n', '\r\n')), [])
  assert.deepEqual(checkSkill('a', skill('a', '"Use when: asked."')), [])
})

test('reports each problem', () => {
  const cases = [
    ['a', 'no header', /must start with a header/],
    ['a', skill('b', 'x'), /folder is "a"/],
    ['A_b', skill('A_b', 'x'), /lowercase/],
    ['a', skill('a', ''), /1 to 1024/],
    ['a', skill('a', 'x'.repeat(1025)), /1 to 1024/],
    ['a', skill('a', 'Use when: asked'), /quote the description/],
    ['a', skill('a', '>'), /one line/],
    ['a', skill('a', 'x', ' '), /instructions are empty/],
  ]
  for (const [folder, text, expected] of cases) assert.match(checkSkill(folder, text).join('\n'), expected)
})
