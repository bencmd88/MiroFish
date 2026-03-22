# Skill: skill-lookup

## Description

Look up AI skills from the prompts.chat library using keyword or category search via the MCP server.

## Usage

This skill is invoked when you need to find a reusable skill for a specific type of task. It searches the prompts.chat skills database and returns matching skills with their definitions and usage instructions.

## Behavior

1. Accept a search query or category from the user
2. Call the `prompts.chat` MCP server's skills search endpoint
3. Return a list of matching skills with:
   - Skill name
   - Skill description
   - Skill definition (the behavior specification)
   - Applicable use cases
4. Allow the user to apply or save a skill

## Trigger Conditions

Use this skill when:
- User asks to "find a skill for X"
- User wants to browse available skills
- `/skills` command is invoked

## MCP Server

Uses the `prompts.chat` MCP server at `https://prompts.chat/api/mcp`.

## Example

**Input**: "Find skills for code review"

**Output**: Returns skills related to code review, including review checklists, security review patterns, and performance review skills.
