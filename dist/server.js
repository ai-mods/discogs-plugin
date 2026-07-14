#!/usr/bin/env node
/**
 * Discogs MCP Server.
 * Provides tools to search the Discogs music database and manage
 * the user's vinyl collection and wantlist.
 *
 * Transport: stdio (for Claude Desktop and other MCP clients)
 * Auth: DISCOGS_TOKEN environment variable (Personal Access Token)
 */
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { validateToken, search, getRelease, getCollectionItems, addToCollection, getCollectionValue, getCollectionFolders, getWantlist, addToWantlist, removeFromWantlist, } from './api.js';
import { formatSearchResults, formatRelease, formatCollection, formatWantlist, } from './format.js';
const server = new McpServer({
    name: 'discogs-plugin',
    version: '1.0.1',
});
/** Resolved at startup via validateToken. */
let TOKEN = '';
let USERNAME = '';
/** Error wrapper for all handlers. */
function errorText(error) {
    return `Error: ${error instanceof Error ? error.message : String(error)}`;
}
// ---------------------------------------------------------------------------
// Tool: discogs_search
// ---------------------------------------------------------------------------
server.registerTool('discogs_search', {
    title: 'Search Discogs',
    description: 'Search the Discogs database for releases, artists, or labels. ' +
        'Always search first before adding to collection or wantlist. ' +
        'Show cover images when available.',
    inputSchema: {
        query: z.string().optional().describe('Search query string'),
        type: z
            .enum(['release', 'master', 'artist', 'label'])
            .default('release')
            .describe('Result type filter'),
        artist: z.string().optional().describe('Filter by artist name'),
        release_title: z.string().optional().describe('Filter by release title'),
        page: z.number().int().min(1).default(1).describe('Page number'),
        per_page: z.number().int().min(1).max(100).default(10).describe('Results per page'),
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
}, async ({ query, type, artist, release_title, page, per_page }) => {
    try {
        const result = await search(TOKEN, {
            query,
            type,
            artist,
            releaseTitle: release_title,
            page,
            perPage: per_page,
        });
        return { content: [{ type: 'text', text: formatSearchResults(result) }] };
    }
    catch (error) {
        return { content: [{ type: 'text', text: errorText(error) }] };
    }
});
// ---------------------------------------------------------------------------
// Tool: discogs_release
// ---------------------------------------------------------------------------
server.registerTool('discogs_release', {
    title: 'Get Release Details',
    description: 'Get detailed information about a Discogs release including tracklist, credits, and marketplace data. ' +
        'Show cover image prominently.',
    inputSchema: {
        release_id: z.number().int().describe('Discogs release ID'),
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
}, async ({ release_id }) => {
    try {
        const result = await getRelease(TOKEN, release_id);
        return { content: [{ type: 'text', text: formatRelease(result) }] };
    }
    catch (error) {
        return { content: [{ type: 'text', text: errorText(error) }] };
    }
});
// ---------------------------------------------------------------------------
// Tool: discogs_collection_list
// ---------------------------------------------------------------------------
server.registerTool('discogs_collection_list', {
    title: 'List Collection',
    description: "List releases in the user's Discogs collection.",
    inputSchema: {
        folder_id: z.number().int().default(0).describe('Folder ID (0 = All)'),
        sort: z.enum(['added', 'artist', 'title']).default('added').describe('Sort by'),
        sort_order: z.enum(['asc', 'desc']).default('desc').describe('Sort direction'),
        page: z.number().int().min(1).default(1).describe('Page number'),
        per_page: z.number().int().min(1).max(100).default(25).describe('Results per page'),
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
}, async ({ folder_id, sort, sort_order, page, per_page }) => {
    try {
        const result = await getCollectionItems(TOKEN, USERNAME, {
            folderId: folder_id,
            sort,
            sortOrder: sort_order,
            page,
            perPage: per_page,
        });
        return { content: [{ type: 'text', text: formatCollection(result) }] };
    }
    catch (error) {
        return { content: [{ type: 'text', text: errorText(error) }] };
    }
});
// ---------------------------------------------------------------------------
// Tool: discogs_collection_add
// ---------------------------------------------------------------------------
server.registerTool('discogs_collection_add', {
    title: 'Add to Collection',
    description: "Add a release to the user's Discogs collection. " +
        'Discogs propagates writes asynchronously — the release may take a few seconds to appear in list results.',
    inputSchema: {
        release_id: z.number().int().describe('Discogs release ID to add'),
        folder_id: z.number().int().default(1).describe('Folder ID (1 = Uncategorized)'),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
}, async ({ release_id, folder_id }) => {
    try {
        await addToCollection(TOKEN, USERNAME, release_id, folder_id);
        return {
            content: [
                {
                    type: 'text',
                    text: `Release ${release_id} added to collection (folder ${folder_id}). ` +
                        'It may take a few seconds to appear in list results — do not re-add if it is not visible immediately.',
                },
            ],
        };
    }
    catch (error) {
        return { content: [{ type: 'text', text: errorText(error) }] };
    }
});
// ---------------------------------------------------------------------------
// Tool: discogs_collection_value
// ---------------------------------------------------------------------------
server.registerTool('discogs_collection_value', {
    title: 'Collection Value',
    description: "Get the estimated value of the user's Discogs collection (min, median, max).",
    inputSchema: {},
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
}, async () => {
    try {
        const result = await getCollectionValue(TOKEN, USERNAME);
        return {
            content: [
                {
                    type: 'text',
                    text: `Collection value — Min: ${result.minimum}, Median: ${result.median}, Max: ${result.maximum}`,
                },
            ],
        };
    }
    catch (error) {
        return { content: [{ type: 'text', text: errorText(error) }] };
    }
});
// ---------------------------------------------------------------------------
// Tool: discogs_collection_folders
// ---------------------------------------------------------------------------
server.registerTool('discogs_collection_folders', {
    title: 'Collection Folders',
    description: 'List all collection folders with item counts.',
    inputSchema: {},
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
}, async () => {
    try {
        const result = await getCollectionFolders(TOKEN, USERNAME);
        const lines = result.folders.map(f => `- ${f.name} (${f.count} items) [ID: ${f.id}]`);
        return {
            content: [{ type: 'text', text: `Collection folders:\n${lines.join('\n')}` }],
        };
    }
    catch (error) {
        return { content: [{ type: 'text', text: errorText(error) }] };
    }
});
// ---------------------------------------------------------------------------
// Tool: discogs_wantlist_list
// ---------------------------------------------------------------------------
server.registerTool('discogs_wantlist_list', {
    title: 'List Wantlist',
    description: "List releases on the user's Discogs wantlist as a markdown table.",
    inputSchema: {
        sort: z.enum(['added', 'artist', 'title']).default('added').describe('Sort by'),
        sort_order: z.enum(['asc', 'desc']).default('desc').describe('Sort direction'),
        page: z.number().int().min(1).default(1).describe('Page number'),
        per_page: z.number().int().min(1).max(100).default(25).describe('Results per page'),
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
}, async ({ sort, sort_order, page, per_page }) => {
    try {
        const result = await getWantlist(TOKEN, USERNAME, {
            sort,
            sortOrder: sort_order,
            page,
            perPage: per_page,
        });
        return { content: [{ type: 'text', text: formatWantlist(result) }] };
    }
    catch (error) {
        return { content: [{ type: 'text', text: errorText(error) }] };
    }
});
// ---------------------------------------------------------------------------
// Tool: discogs_wantlist_add
// ---------------------------------------------------------------------------
server.registerTool('discogs_wantlist_add', {
    title: 'Add to Wantlist',
    description: "Add a release to the user's Discogs wantlist. " +
        'Discogs propagates writes asynchronously — the release may take a few seconds to appear in list results. ' +
        'Notes can only be set when adding; to change notes on an existing entry, remove the release and re-add it.',
    inputSchema: {
        release_id: z.number().int().describe('Discogs release ID to add'),
        notes: z.string().optional().describe('Optional notes for this wantlist entry'),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
}, async ({ release_id, notes }) => {
    try {
        await addToWantlist(TOKEN, USERNAME, release_id, notes);
        return {
            content: [
                {
                    type: 'text',
                    text: `Release ${release_id} added to wantlist. ` +
                        'It may take a few seconds to appear in list results — do not re-add if it is not visible immediately.',
                },
            ],
        };
    }
    catch (error) {
        return { content: [{ type: 'text', text: errorText(error) }] };
    }
});
// ---------------------------------------------------------------------------
// Tool: discogs_wantlist_remove
// ---------------------------------------------------------------------------
server.registerTool('discogs_wantlist_remove', {
    title: 'Remove from Wantlist',
    description: "Remove a release from the user's Discogs wantlist. " +
        'Discogs propagates writes asynchronously — the removal may take a few seconds to be reflected in list results.',
    inputSchema: {
        release_id: z.number().int().describe('Discogs release ID to remove'),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false },
}, async ({ release_id }) => {
    try {
        await removeFromWantlist(TOKEN, USERNAME, release_id);
        return {
            content: [
                {
                    type: 'text',
                    text: `Release ${release_id} removed from wantlist. ` +
                        'It may take a few seconds to disappear from list results — do not retry if it is still visible immediately.',
                },
            ],
        };
    }
    catch (error) {
        return { content: [{ type: 'text', text: errorText(error) }] };
    }
});
// ---------------------------------------------------------------------------
// Start
// ---------------------------------------------------------------------------
async function main() {
    TOKEN = process.env['DISCOGS_TOKEN'] ?? '';
    if (!TOKEN) {
        console.error('ERROR: DISCOGS_TOKEN environment variable is required');
        process.exit(1);
    }
    // Validate token and resolve username
    try {
        const identity = await validateToken(TOKEN);
        USERNAME = identity.username;
        console.error(`Discogs MCP server authenticated as ${USERNAME}`);
    }
    catch (error) {
        console.error(`ERROR: Token validation failed — ${error instanceof Error ? error.message : String(error)}`);
        process.exit(1);
    }
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error('Discogs MCP server running via stdio');
}
main().catch((error) => {
    console.error('Server error:', error);
    process.exit(1);
});
//# sourceMappingURL=server.js.map