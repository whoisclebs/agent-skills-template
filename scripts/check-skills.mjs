// Checks every skill against the limits that the agents enforce when they load it.
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

/** Returns the problems of one SKILL.md, whose folder is `folder`. */
export function checkSkill(folder, text) {
  const header = text.replaceAll('\r\n', '\n').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)
  if (!header) return ['SKILL.md must start with a header between two lines of ---']
  // shortcut: reads one-line values only, use a YAML parser if a header needs lists or blocks.
  const field = (name) => header[1].match(new RegExp(`^${name}:[ \\t]*(.*)$`, 'm'))?.[1].trim() ?? ''
  const name = field('name')
  const description = field('description')
  const problems = []
  if (name !== folder) problems.push(`name is "${name}", but the folder is "${folder}"`)
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name) || name.length > 64) {
    problems.push('name must have at most 64 lowercase letters, digits and single hyphens')
  }
  if (!description || description.length > 1024) problems.push('description must have 1 to 1024 characters')
  if (/^[|>]/.test(description)) problems.push('description must be on one line')
  // An unquoted ": " or " #" changes the meaning of a YAML value.
  if (/^[^"'].*(: | #)/.test(description)) problems.push('quote the description: it contains ": " or " #"')
  if (!header[2].trim()) problems.push('the instructions are empty')
  return problems
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const json = (file) => JSON.parse(readFileSync(file, 'utf8'))
  const plugin = json('.claude-plugin/plugin.json')
  const entry = json('.claude-plugin/marketplace.json').plugins[0]
  const errors = []
  if (entry.name !== plugin.name) errors.push('marketplace.json and plugin.json have different names')

  const folders = readdirSync('skills', { withFileTypes: true }).filter((item) => item.isDirectory())
  if (!folders.length) errors.push('skills/ is empty')
  for (const { name } of folders) {
    const file = join('skills', name, 'SKILL.md')
    const problems = existsSync(file) ? checkSkill(name, readFileSync(file, 'utf8')) : ['SKILL.md is missing']
    errors.push(...problems.map((problem) => `skills/${name}: ${problem}`))
  }
  if (errors.length) {
    console.error(errors.join('\n'))
    process.exitCode = 1
  } else {
    console.log(`${folders.length} skills checked`)
  }
}
