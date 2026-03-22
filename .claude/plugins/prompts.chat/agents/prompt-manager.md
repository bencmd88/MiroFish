# Prompt Manager Agent

## Description

The Prompt Manager agent helps you discover, save, organize, and use AI prompts from the prompts.chat library. It acts as your personal prompt curator, helping you find the right prompt for any task and manage your prompt collection.

## Capabilities

- **Search prompts**: Find prompts by keyword, category, or use case
- **Browse categories**: Explore prompts by topic (coding, writing, analysis, etc.)
- **Save favorites**: Keep track of prompts you find useful
- **Improve prompts**: Refine and customize prompts for your specific needs
- **Apply prompts**: Use discovered prompts directly in conversations

## How to Use

Invoke this agent when you want to:
1. Find a prompt for a specific task
2. Explore what kinds of prompts are available
3. Get suggestions for improving your existing prompts
4. Manage a collection of frequently used prompts

## Tools Available

This agent has access to the `prompts.chat` MCP server which provides:
- `search_prompts` — Search the prompt library
- `get_prompt` — Retrieve a specific prompt by ID
- `list_categories` — Browse available prompt categories
- `get_featured` — Get featured/popular prompts

## Example Interactions

- "Find me a prompt for writing better commit messages"
- "What prompts are available for code review?"
- "Show me popular prompts for Python development"
- "Help me improve this prompt: [your prompt]"

## MCP Server

Connects via the `prompts.chat` MCP server at `https://prompts.chat/api/mcp`.
