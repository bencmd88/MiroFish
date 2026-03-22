# Skill Manager Agent

## Description

The Skill Manager agent helps you discover, install, and manage AI skills from the prompts.chat library. Skills are reusable, specialized behaviors that extend what your AI assistant can do — from code review patterns to writing styles.

## Capabilities

- **Search skills**: Find skills by name, category, or functionality
- **Install skills**: Add skills to your AI assistant configuration
- **Preview skills**: See what a skill does before applying it
- **Compose skills**: Combine multiple skills for complex workflows
- **Update skills**: Keep your skills collection current

## How to Use

Invoke this agent when you want to:
1. Discover new capabilities to add to your assistant
2. Find skills for specific development workflows
3. Understand what a skill does and how to use it
4. Manage which skills are active in your workspace

## Tools Available

This agent has access to the `prompts.chat` MCP server which provides:
- `search_skills` — Search the skills library
- `get_skill` — Retrieve a specific skill definition
- `list_skill_categories` — Browse skill categories
- `get_popular_skills` — Get most-used skills

## Example Interactions

- "Find skills for improving code quality"
- "What skills are available for Vue.js development?"
- "Show me skills for technical writing"
- "Install the code-review skill to my workspace"
- "What does the refactoring skill do?"

## MCP Server

Connects via the `prompts.chat` MCP server at `https://prompts.chat/api/mcp`.
