import express, { Request, Response } from 'express';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp';
import { buildServer } from './mcp/server';
import { env } from './config/env';
import { logger } from './utils/logger';

const app = express();
app.use(express.json({ limit: '2mb' }));

app.get('/healthz', (_req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.post('/mcp', async (req: Request, res: Response) => {
  const server = buildServer();
  const transport = new StreamableHTTPServerTransport({});
  transport.onclose = () => logger.debug('MCP transport closed');

  try {
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
  } catch (error) {
    logger.error({ err: error }, 'Error handling MCP request');
    if (!res.headersSent) {
      res.status(500).json({
        jsonrpc: '2.0',
        error: {
          code: -32603,
          message: 'Internal server error'
        },
        id: null
      });
    }
  } finally {
    res.on('close', () => {
      transport
        .close()
        .catch((err: unknown) => logger.warn({ err }, 'Error closing transport after response close'));
      server.close().catch((err: unknown) => logger.warn({ err }, 'Error closing MCP server instance'));
    });
  }
});

const serverInstance = app.listen(env.PORT, env.HOST, () => {
  logger.info(`Planning Center MCP server listening on http://${env.HOST}:${env.PORT}`);
});

process.on('SIGINT', async () => {
  logger.info('Gracefully shutting down...');
  serverInstance.close(() => {
    logger.info('HTTP server closed');
    process.exit(0);
  });
});
