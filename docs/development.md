# Development guide

## Set up

You need [Node.js 24](https://nodejs.org/) or later.

```sh
node scripts/check-skills.mjs
```

## Checks

| Command | What it does |
| --- | --- |
| `node --test` | Tests of the checker |
| `node scripts/check-skills.mjs` | Check the skills |

Before opening a pull request, run them all:

```sh
node --test && node scripts/check-skills.mjs
```

## Layout

| Path | What it is |
| --- | --- |
| `skills/<name>/SKILL.md` | One folder per skill, with the same name |
| `.claude-plugin/` | Manifests for the Claude Code marketplace |
| `scripts/check-skills.mjs` | The checks |

## Releases

Maintainers do not edit versions by hand. After each merge, [Release Please](https://github.com/googleapis/release-please) updates a release pull request with the next version and the [changelog](../CHANGELOG.md), from the titles of the merged pull requests. Merging that pull request creates the tag and the GitHub release.

GitHub does not start CI by itself on a pull request opened by a workflow. When the release pull request asks for it, review the changes and choose **Approve workflows to run**.

The release updates the version in `.claude-plugin/plugin.json`. Agents install from the repository, so there is nothing else to publish.
