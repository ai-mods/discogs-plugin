# discogs-plugin

![MCP](https://img.shields.io/badge/MCP-Compatible-blue?logo=anthropic)
![Node](https://img.shields.io/badge/Node-≥18-339933?logo=node.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)
![Discogs](https://img.shields.io/badge/Discogs-API-333?logo=discogs&logoColor=white)

Search the Discogs music database and manage your vinyl collection and wantlist. Works as a standalone MCP server for Claude Desktop or as an importable library in any Node.js project.

Requires a [Discogs Personal Access Token](https://www.discogs.com/settings/developers).

## Tools

| Tool | Description |
| ---- | ----------- |
| `discogs_search` | Search releases, artists, or labels |
| `discogs_release` | Get release details with tracklist and prices |
| `discogs_collection_list` | List releases in your collection |
| `discogs_collection_add` | Add a release to your collection |
| `discogs_collection_value` | Get estimated collection value |
| `discogs_collection_folders` | List collection folders |
| `discogs_wantlist_list` | List your wantlist |
| `discogs_wantlist_add` | Add a release to your wantlist |
| `discogs_wantlist_remove` | Remove a release from your wantlist |

## Usage

### Claude Desktop (Extension)

Install `discogs-plugin.mcpb` from the [latest release](https://github.com/ai-mods/discogs-plugin/releases/latest) via double-click. You will be prompted for your Discogs token (stored securely in OS keychain).

Or add to config manually:

```json
{
  "mcpServers": {
    "discogs": {
      "command": "node",
      "args": ["/path/to/discogs-plugin/dist/server.js"],
      "env": {
        "DISCOGS_TOKEN": "your-token-here"
      }
    }
  }
}
```

### As a Library

```ts
import { search, getRelease, validateToken } from 'discogs-plugin';

const identity = await validateToken('your-token');
const results = await search('your-token', { query: 'Kind of Blue', type: 'release' });
const release = await getRelease('your-token', 3858855);
```

## Build

```bash
npm install
npm run build
```

## Environment

| Variable | Required | Description |
| -------- | -------- | ----------- |
| `DISCOGS_TOKEN` | Yes | Discogs Personal Access Token |

## License

MIT
