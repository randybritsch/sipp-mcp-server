#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from "@modelcontextprotocol/sdk/types.js";
import { exec } from "child_process";
import { promisify } from "util";
import path from "path";
import fs from "fs/promises";

const execAsync = promisify(exec);

// Create server instance
const server = new Server(
  {
    name: "sipp-mcp-server",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

/**
 * Helper function to execute SIPp commands
 */
async function executeSippCommand(args: string[]): Promise<{ stdout: string; stderr: string }> {
  const command = `sipp ${args.join(" ")}`;
  try {
    const result = await execAsync(command, { 
      timeout: 60000, // 60 second timeout
      maxBuffer: 1024 * 1024 // 1MB buffer
    });
    return result;
  } catch (error: any) {
    // SIPp may exit with non-zero code even on successful runs
    return {
      stdout: error.stdout || "",
      stderr: error.stderr || error.message || "Unknown error"
    };
  }
}

/**
 * Helper function to check if SIPp is installed
 */
async function checkSippInstalled(): Promise<boolean> {
  try {
    await execAsync("sipp -v");
    return true;
  } catch {
    return false;
  }
}

// Define available tools
const TOOLS: Tool[] = [
  {
    name: "run_sipp_scenario",
    description: "Execute a SIPp scenario for SIP protocol testing. Can run as UAC (client) or UAS (server) with custom scenarios.",
    inputSchema: {
      type: "object",
      properties: {
        mode: {
          type: "string",
          enum: ["uac", "uas"],
          description: "Mode: 'uac' for client, 'uas' for server"
        },
        remoteHost: {
          type: "string",
          description: "Remote host IP address (required for UAC mode)"
        },
        remotePort: {
          type: "number",
          description: "Remote port (default: 5060)"
        },
        localPort: {
          type: "number",
          description: "Local port to bind to (default: 5060)"
        },
        scenarioFile: {
          type: "string",
          description: "Path to custom XML scenario file"
        },
        callCount: {
          type: "number",
          description: "Number of calls to make (default: 1)"
        },
        callRate: {
          type: "number",
          description: "Call rate in calls per second"
        },
        duration: {
          type: "number",
          description: "Maximum test duration in seconds"
        },
        transport: {
          type: "string",
          enum: ["udp", "tcp", "tls"],
          description: "Transport protocol (default: udp)"
        },
        timeout: {
          type: "number",
          description: "Global timeout in seconds"
        }
      },
      required: ["mode"]
    }
  },
  {
    name: "create_sipp_scenario",
    description: "Create a custom SIPp XML scenario file for testing",
    inputSchema: {
      type: "object",
      properties: {
        filename: {
          type: "string",
          description: "Name of the scenario file (e.g., 'my_scenario.xml')"
        },
        scenarioType: {
          type: "string",
          enum: ["basic_call", "register", "custom"],
          description: "Type of scenario template"
        },
        customXml: {
          type: "string",
          description: "Custom XML content (required if scenarioType is 'custom')"
        }
      },
      required: ["filename", "scenarioType"]
    }
  },
  {
    name: "get_sipp_statistics",
    description: "Parse and display statistics from SIPp CSV output files",
    inputSchema: {
      type: "object",
      properties: {
        csvFile: {
          type: "string",
          description: "Path to the SIPp statistics CSV file"
        }
      },
      required: ["csvFile"]
    }
  },
  {
    name: "check_sipp_version",
    description: "Check if SIPp is installed and display version information",
    inputSchema: {
      type: "object",
      properties: {}
    }
  }
];

// Set up request handlers
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return { tools: TOOLS };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    if (name === "check_sipp_version") {
      try {
        const result = await execAsync("sipp -v");
        return {
          content: [{
            type: "text",
            text: `SIPp Version Information:\n\n${result.stdout}`
          }]
        };
      } catch (error: any) {
        return {
          content: [{
            type: "text",
            text: `SIPp is not installed or not in PATH.\n\nError: ${error.message}\n\nPlease install SIPp from: https://github.com/SIPp/sipp`
          }]
        };
      }
    }

    if (name === "run_sipp_scenario") {
      const {
        mode,
        remoteHost,
        remotePort,
        localPort,
        scenarioFile,
        callCount,
        callRate,
        duration,
        transport,
        timeout
      } = args as any;

      // Check if SIPp is installed
      const isInstalled = await checkSippInstalled();
      if (!isInstalled) {
        return {
          content: [{
            type: "text",
            text: "Error: SIPp is not installed or not in PATH. Please install SIPp first."
          }]
        };
      }

      // Build SIPp command arguments
      const cmdArgs: string[] = [];

      // Mode-specific arguments
      if (mode === "uac") {
        if (!remoteHost) {
          return {
            content: [{
              type: "text",
              text: "Error: remoteHost is required for UAC (client) mode"
            }]
          };
        }
        cmdArgs.push(remoteHost);
        if (remotePort) {
          cmdArgs.push(`-p ${remotePort}`);
        }
      } else {
        cmdArgs.push("-sn", "uas"); // Use built-in UAS scenario
      }

      // Optional parameters
      if (localPort) {
        cmdArgs.push("-i", "127.0.0.1", "-mp", localPort.toString());
      }
      
      if (scenarioFile) {
        cmdArgs.push("-sf", scenarioFile);
      } else if (mode === "uac") {
        cmdArgs.push("-sn", "uac"); // Use built-in UAC scenario
      }

      if (callCount) {
        cmdArgs.push("-m", callCount.toString());
      }

      if (callRate) {
        cmdArgs.push("-r", callRate.toString());
      }

      if (duration) {
        cmdArgs.push("-d", (duration * 1000).toString()); // Convert to milliseconds
      }

      if (transport && transport !== "udp") {
        cmdArgs.push(`-t ${transport}`);
      }

      if (timeout) {
        cmdArgs.push("-timeout", timeout.toString());
      }

      // Run in background mode with statistics
      cmdArgs.push("-bg");

      // Execute the command
      const result = await executeSippCommand(cmdArgs);

      const output = `SIPp Scenario Executed\n\nCommand: sipp ${cmdArgs.join(" ")}\n\nOutput:\n${result.stdout}\n\nErrors/Warnings:\n${result.stderr}`;

      return {
        content: [{
          type: "text",
          text: output
        }]
      };
    }

    if (name === "create_sipp_scenario") {
      const { filename, scenarioType, customXml } = args as any;
      let xmlContent: string;

      if (scenarioType === "custom") {
        if (!customXml) {
          return {
            content: [{
              type: "text",
              text: "Error: customXml is required when scenarioType is 'custom'"
            }]
          };
        }
        xmlContent = customXml;
    } else if (scenarioType === "basic_call") {
      xmlContent = `<?xml version="1.0" encoding="ISO-8859-1" ?>
<!DOCTYPE scenario SYSTEM "sipp.dtd">

<scenario name="Basic UAC">
  <send retrans="500">
    <![CDATA[
      INVITE sip:[service]@[remote_ip]:[remote_port] SIP/2.0
      Via: SIP/2.0/[transport] [local_ip]:[local_port];branch=[branch]
      From: sipp <sip:sipp@[local_ip]:[local_port]>;tag=[pid]SIPpTag00[call_number]
      To: sut <sip:[service]@[remote_ip]:[remote_port]>
      Call-ID: [call_id]
      CSeq: 1 INVITE
      Contact: sip:sipp@[local_ip]:[local_port]
      Max-Forwards: 70
      Subject: Performance Test
      Content-Type: application/sdp
      Content-Length: [len]

      v=0
      o=user1 53655765 2353687637 IN IP[local_ip_type] [local_ip]
      s=-
      c=IN IP[media_ip_type] [media_ip]
      t=0 0
      m=audio [media_port] RTP/AVP 0
      a=rtpmap:0 PCMU/8000
    ]]>
  </send>

  <recv response="100" optional="true"></recv>
  <recv response="180" optional="true"></recv>
  <recv response="183" optional="true"></recv>
  <recv response="200" rtd="true"></recv>

  <send>
    <![CDATA[
      ACK sip:[service]@[remote_ip]:[remote_port] SIP/2.0
      Via: SIP/2.0/[transport] [local_ip]:[local_port];branch=[branch]
      From: sipp <sip:sipp@[local_ip]:[local_port]>;tag=[pid]SIPpTag00[call_number]
      To: sut <sip:[service]@[remote_ip]:[remote_port]>[peer_tag_param]
      Call-ID: [call_id]
      CSeq: 1 ACK
      Contact: sip:sipp@[local_ip]:[local_port]
      Max-Forwards: 70
      Subject: Performance Test
      Content-Length: 0
    ]]>
  </send>

  <pause milliseconds="3000"/>

  <send retrans="500">
    <![CDATA[
      BYE sip:[service]@[remote_ip]:[remote_port] SIP/2.0
      Via: SIP/2.0/[transport] [local_ip]:[local_port];branch=[branch]
      From: sipp <sip:sipp@[local_ip]:[local_port]>;tag=[pid]SIPpTag00[call_number]
      To: sut <sip:[service]@[remote_ip]:[remote_port]>[peer_tag_param]
      Call-ID: [call_id]
      CSeq: 2 BYE
      Contact: sip:sipp@[local_ip]:[local_port]
      Max-Forwards: 70
      Subject: Performance Test
      Content-Length: 0
    ]]>
  </send>

  <recv response="200" crlf="true"></recv>
</scenario>`;
    } else if (scenarioType === "register") {
      xmlContent = `<?xml version="1.0" encoding="ISO-8859-1" ?>
<!DOCTYPE scenario SYSTEM "sipp.dtd">

<scenario name="UAC with REGISTER">
  <send retrans="500">
    <![CDATA[
      REGISTER sip:[remote_ip]:[remote_port] SIP/2.0
      Via: SIP/2.0/[transport] [local_ip]:[local_port];branch=[branch]
      From: sipp <sip:sipp@[local_ip]:[local_port]>;tag=[pid]SIPpTag00[call_number]
      To: sipp <sip:sipp@[local_ip]:[local_port]>
      Call-ID: [call_id]
      CSeq: 1 REGISTER
      Contact: sip:sipp@[local_ip]:[local_port]
      Max-Forwards: 70
      Expires: 3600
      Content-Length: 0
    ]]>
  </send>

  <recv response="200" rtd="true"></recv>
</scenario>`;
      } else {
        return {
          content: [{
            type: "text",
            text: `Error: Unknown scenarioType: ${scenarioType}`
          }],
          isError: true
        };
      }

      try {
        await fs.writeFile(filename, xmlContent, "utf-8");
        return {
          content: [{
            type: "text",
            text: `Successfully created SIPp scenario file: ${filename}\n\nFile contents:\n${xmlContent}`
          }]
        };
      } catch (error: any) {
        return {
          content: [{
            type: "text",
            text: `Error creating scenario file: ${error.message}`
          }]
        };
      }
    }

    if (name === "get_sipp_statistics") {
      const { csvFile } = args as any;
      try {
        const content = await fs.readFile(csvFile, "utf-8");
        return {
          content: [{
            type: "text",
            text: `SIPp Statistics from ${csvFile}:\n\n${content}`
          }]
        };
      } catch (error: any) {
        return {
          content: [{
            type: "text",
            text: `Error reading statistics file: ${error.message}`
          }]
        };
      }
    }

    return {
      content: [{
        type: "text",
        text: `Unknown tool: ${name}`
      }],
      isError: true
    };
  } catch (error: any) {
    return {
      content: [{
        type: "text",
        text: `Error executing tool: ${error.message}`
      }],
      isError: true
    };
  }
});

/**
 * Main server setup and connection
 */
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("SIPp MCP Server running on stdio");
}

main().catch((error) => {
  console.error("Fatal error in main():", error);
  process.exit(1);
});
