# /skills

Search and discover AI skills from prompts.chat to enhance your AI assistant capabilities.

## Usage

```
/skills [query]
/skills <search terms>
```

## Description

This command connects to the prompts.chat MCP server to search and discover AI skills — reusable, specialized behaviors that can be applied to accomplish specific types of tasks.

## Examples

- `/skills code review` — Find code review skills
- `/skills refactoring` — Discover code refactoring skills
- `/skills documentation` — Find documentation writing skills
- `/skills` — Browse all available skills

## What it does

1. Connects to the prompts.chat API via MCP
2. Searches for skills matching your query
3. Returns skill definitions with descriptions and usage instructions
4. Allows you to apply or save skills for future use

## Integration

This command uses the `prompts.chat` MCP server configured at `https://prompts.chat/api/mcp`.
