# Skill: prompt-lookup

## Description

Look up AI prompts from the prompts.chat library using keyword or category search via the MCP server.

## Usage

This skill is invoked when you need to find a relevant prompt for a task. It searches the prompts.chat database and returns matching prompts with their content and metadata.

## Behavior

1. Accept a search query or category from the user
2. Call the `prompts.chat` MCP server's search endpoint
3. Return a list of matching prompts with:
   - Prompt title
   - Prompt description
   - Prompt content (the actual prompt text)
   - Category/tags
4. Allow the user to select and apply a prompt

## Trigger Conditions

Use this skill when:
- User asks to "find a prompt for X"
- User wants to search prompts.chat
- `/prompts` command is invoked

## MCP Server

Uses the `prompts.chat` MCP server at `https://prompts.chat/api/mcp`.

## Example

**Input**: "Find prompts for writing better git commit messages"

**Output**: Returns 3-5 relevant prompts about commit message conventions, conventional commits, and git workflow best practices.
