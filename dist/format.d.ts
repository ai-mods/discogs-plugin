/**
 * Discogs response formatters.
 * Converts API responses into readable text for LLM consumption.
 */
import type { DiscogsSearchResponse, DiscogsRelease, DiscogsCollectionResponse, DiscogsWantlistResponse } from './types.js';
/** Format search results as readable text. */
export declare function formatSearchResults(data: DiscogsSearchResponse): string;
/** Format release details as readable text. */
export declare function formatRelease(r: DiscogsRelease): string;
/** Format collection items as readable text. */
export declare function formatCollection(data: DiscogsCollectionResponse): string;
/** Format wantlist items as a markdown table. Notes column appears only when present. */
export declare function formatWantlist(data: DiscogsWantlistResponse): string;
//# sourceMappingURL=format.d.ts.map