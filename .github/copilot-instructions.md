# SIPp MCP Server Project

## Project Overview
This is a Model Context Protocol (MCP) server for SIPp, providing tools to interact with SIPp for SIP protocol testing.

## Current Status
- [x] Create copilot-instructions.md in .github
- [x] Scaffold MCP server project structure
- [x] Customize with SIPp-specific tools
- [x] Install dependencies and compile
- [x] Test the MCP server
- [x] Update documentation

## Project Structure
```
sipp-mcp-server/
├── .github/
│   └── copilot-instructions.md  # Project documentation
├── .vscode/
│   └── mcp.json                 # VS Code MCP configuration
├── src/
│   └── index.ts                 # Main server implementation
├── build/
│   └── index.js                 # Compiled JavaScript
├── package.json
├── tsconfig.json
├── .gitignore
└── README.md
```

## Available Tools

### 1. run_sipp_scenario
Execute SIPp scenarios for SIP protocol testing
- Supports UAC (client) and UAS (server) modes
- Configurable call rates, counts, and timeouts
- Supports UDP, TCP, and TLS transports
- Can use built-in or custom XML scenarios

### 2. create_sipp_scenario
Create custom SIPp XML scenario files
- Built-in templates: basic_call, register
- Supports custom XML scenarios
- Generates properly formatted SIPp XML

### 3. get_sipp_statistics
Parse and display SIPp test statistics from CSV files

### 4. check_sipp_version
Verify SIPp installation and display version information

## Development Guidelines
- Use TypeScript for type safety
- Follow MCP server SDK patterns
- Include proper error handling for SIPp interactions
- Document all tools and their parameters

## Usage

### Testing with MCP Inspector
```bash
npx @modelcontextprotocol/inspector node build/index.js
```

### Configuration for Claude Desktop
Add to `claude_desktop_config.json`:
```json
{
  "mcpServers": {
    "sipp": {
      "command": "node",
      "args": ["C:\\Users\\randy.britsch\\sipp-mcp-server\\build\\index.js"]
    }
  }
}
```

### Configuration for VS Code
The `.vscode/mcp.json` file is already configured for local development.

## Prerequisites
- Node.js 16 or higher
- TypeScript
- SIPp installed and available in PATH
  - Download: https://github.com/SIPp/sipp
  - Windows: Add SIPp to PATH after installation

## Building
```bash
npm install
npm run build
```

## Next Steps
1. Install SIPp if not already installed
2. Test the server with MCP Inspector or Claude Desktop
3. Create example scenarios
4. Document common use cases

