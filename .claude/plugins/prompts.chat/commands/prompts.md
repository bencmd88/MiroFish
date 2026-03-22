# /prompts

Search and discover AI prompts from prompts.chat directly in your coding assistant.

## Usage

```
/prompts [query]
/prompts <search terms>
```

## Description

This command connects to the prompts.chat MCP server to search thousands of curated AI prompts. Use it to find the perfect prompt for any task.

## Examples

- `/prompts coding assistant` — Find prompts for coding tasks
- `/prompts creative writing` — Discover creative writing prompts
- `/prompts data analysis` — Find data analysis prompts
- `/prompts` — Browse featured/popular prompts

## What it does

1. Connects to the prompts.chat API via MCP
2. Searches for prompts matching your query
3. Returns relevant prompts with titles and descriptions
4. Allows you to use or save prompts directly

## Integration

This command uses the `prompts.chat` MCP server configured at `https://prompts.chat/api/mcp`.
