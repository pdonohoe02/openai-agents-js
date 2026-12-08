import { Agent, run, MCPServerStreamableHttp, withTrace } from '@openai/agents';

// Floo - build and run production web apps with your agent: hosting,
// Postgres, auth, scheduled jobs and storage, managed through MCP.
// Docs: https://getfloo.com/docs/guides/mcp
//
// Floo's MCP server is remote and hosted, so there is nothing to install
// or run locally. Set FLOO_KEY to your Floo API key before running:
//
//   FLOO_KEY=<your-floo-api-key> pnpm -F mcp start:floo
//
// Floo also supports OAuth; this example uses the Bearer API key flow.
async function main() {
  const flooKey = process.env.FLOO_KEY;
  if (!flooKey) {
    throw new Error(
      'Set the FLOO_KEY environment variable to your Floo API key.',
    );
  }

  const mcpServer = new MCPServerStreamableHttp({
    url: 'https://api.getfloo.com/mcp',
    name: 'Floo MCP Streamable HTTP Server',
    requestInit: {
      headers: {
        Authorization: `Bearer ${flooKey}`,
      },
    },
    clientSessionTimeoutSeconds: 15,
    timeout: 15000,
    reconnectionOptions: {
      maxRetries: 2,
      initialReconnectionDelay: 2000,
      reconnectionDelayGrowFactor: 2,
      maxReconnectionDelay: 30000,
    },
  });
  const agent = new Agent({
    name: 'Floo Assistant',
    instructions:
      'Use the Floo tools to respond to user requests. Floo can list organizations and apps, create and deploy production web apps, read logs, and set environment variables.',
    mcpServers: [mcpServer],
  });

  try {
    await withTrace('Floo Streamable HTTP Example', async () => {
      await mcpServer.connect();
      const result = await run(
        agent,
        'List my Floo organizations and the apps in the first one.',
      );
      console.log(result.finalOutput);
    });
  } finally {
    await mcpServer.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
