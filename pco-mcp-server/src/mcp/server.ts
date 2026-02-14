import { McpServer } from '@modelcontextprotocol/sdk/server/mcp';
import { searchPeopleInputSchema, searchPeople } from '../services/personSearch';
import { logger } from '../utils/logger';

export function buildServer() {
  const server = new McpServer(
    {
      name: 'pco-mcp-server',
      version: '0.1.0',
      description: 'Planning Center search tools exposed over MCP'
    },
    {
      capabilities: {
        logging: {}
      }
    }
  );

  server.registerTool(
    'search_people',
    {
      title: 'Search Planning Center People',
      description: 'Find Planning Center people by name, returning contact + membership context.',
      inputSchema: searchPeopleInputSchema.shape,
      annotations: {
        title: 'Search Planning Center'
      }
    },
    async (args) => {
      const people = await searchPeople(args);
      logger.debug({ count: people.length }, 'search_people completed');

      const body = JSON.stringify(
        {
          query: args.query,
          total: people.length,
          people
        },
        null,
        2
      );

      return {
        content: [
          {
            type: 'text',
            text: body
          }
        ]
      };
    }
  );

  return server;
}
