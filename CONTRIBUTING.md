# Contributing to SIPp MCP Server

Thank you for your interest in contributing to the SIPp MCP Server! This document provides guidelines and instructions for contributing.

## Getting Started

1. Fork the repository on GitHub
2. Clone your fork locally
3. Create a new branch for your feature or bugfix
4. Make your changes
5. Test thoroughly
6. Submit a pull request

## Development Setup

```bash
# Clone your fork
git clone https://github.com/YOUR_USERNAME/sipp-mcp-server.git
cd sipp-mcp-server

# Install dependencies
npm install

# Build the project
npm run build

# Test with MCP Inspector
npx @modelcontextprotocol/inspector node build/index.js
```

## Code Style

- Use TypeScript for all source code
- Follow existing code formatting
- Use meaningful variable and function names
- Add comments for complex logic
- Keep functions focused and small

## Adding New Tools

When adding a new MCP tool:

1. Add the tool definition to the `TOOLS` array in `src/index.ts`
2. Implement the tool handler in the `CallToolRequestSchema` handler
3. Add proper error handling
4. Update the README.md with usage examples
5. Test with MCP Inspector

Example tool structure:
```typescript
{
  name: "tool_name",
  description: "Clear description of what the tool does",
  inputSchema: {
    type: "object",
    properties: {
      param1: {
        type: "string",
        description: "Description of parameter"
      }
    },
    required: ["param1"]
  }
}
```

## Testing

Before submitting a PR:

1. Build the project: `npm run build`
2. Test with MCP Inspector
3. Verify all tools work as expected
4. Test error cases
5. Ensure SIPp integration works correctly

## Documentation

- Update README.md for new features
- Add usage examples
- Document any new configuration options
- Update troubleshooting section if applicable

## Commit Messages

Use clear, descriptive commit messages:

- Start with a verb: "Add", "Fix", "Update", "Remove"
- Keep the first line under 50 characters
- Add detailed description if needed

Examples:
```
Add support for TLS transport in scenarios

Fix error handling in run_sipp_scenario tool

Update README with new installation instructions
```

## Pull Request Process

1. Ensure your code builds without errors
2. Update documentation as needed
3. Reference any related issues in the PR description
4. Wait for review and address feedback
5. Maintain a single commit or clean history

## Questions?

- Open a [GitHub Discussion](https://github.com/YOUR_USERNAME/sipp-mcp-server/discussions)
- Check existing issues and discussions first
- Be respectful and constructive

Thank you for contributing! 🎉
