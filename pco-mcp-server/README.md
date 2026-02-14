# Planning Center MCP Server

This project exposes read-only Planning Center data through the Model Context Protocol (MCP) so assistants can look up people on demand. The initial scope is a single tool, `search_people`, that returns basic contact information, membership status, and household context for matching individuals.

## Features

- **MCP Streamable HTTP transport** running on Express
- **Planning Center People API integration** via Basic Auth
- Structured JSON responses so tools can parse the results easily
- Built with **TypeScript**, **Zod** schemas, and **Pino** logging
- Ready for containerization + Portainer stacks

## Getting Started

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment**

   Copy `.env.example` to `.env` and supply your Planning Center API credentials. Available variables:

   | Variable          | Description                                           |
   | ----------------- | ----------------------------------------------------- |
   | `PCO_CLIENT_ID`   | Planning Center Personal Access Token client id       |
   | `PCO_CLIENT_SECRET` | Planning Center Personal Access Token secret        |
   | `PORT`            | HTTP bind port (default `3333`)                       |
   | `HOST`            | HTTP bind host (default `0.0.0.0`)                    |
   | `LOG_LEVEL`       | Pino log level (`info`, `debug`, etc.)                |

3. **Run locally**

   ```bash
   npm run dev
   ```

   The MCP endpoint will be available at `http://localhost:3333/mcp`.

4. **Build for production**

   ```bash
   npm run build
   npm start
   ```

## Project Structure

```
projects/pco-mcp-server
├── src
│   ├── clients               # Planning Center API wrapper
│   ├── config                # Environment parsing
│   ├── mcp                   # Server + tool registration
│   ├── services              # Domain logic (search, mapping)
│   ├── utils                 # Logging, helpers
│   └── index.ts              # HTTP entry point
├── Dockerfile                # (TBD) Container image definition
├── compose.yaml              # (TBD) Portainer stack manifest
└── README.md
```

## MCP Tool Contract

- **Tool name**: `search_people`
- **Input schema**:
  - `query` (`string`, min 2 chars) – Name fragment to match against Planning Center
  - `limit` (`number`, optional, default 25) – Maximum number of people to return
- **Output**: JSON payload with the original query, total matches, and normalized person summaries (names, emails, phones, membership status, household name/id).

## Deployment Notes

- The server is stateless; scale horizontally behind a load balancer if needed.
- Planning Center API credentials should be injected via Portainer secrets or environment variables.
- To expose beyond your LAN, place this behind a reverse proxy (Traefik, Nginx, Cloudflare Tunnel, etc.) and add an auth layer (API key, OAuth, etc.).

## TODO

- [ ] Add Dockerfile + compose stack tailored for TrueNAS Scale/Portainer
- [ ] Support optional filters (campus, status)
- [ ] Add caching and rate-limit handling
- [ ] Optional API key authentication for shared deployments
