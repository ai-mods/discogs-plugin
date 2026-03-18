/**
 * Discogs API client.
 * Pure API functions — no database, no framework dependencies.
 * Every function takes a token (and username where needed) as parameter.
 * @see https://www.discogs.com/developers
 */
import type { DiscogsSearchResponse, DiscogsRelease, DiscogsCollectionResponse, DiscogsCollectionValue, DiscogsFoldersResponse, DiscogsWantlistResponse, DiscogsIdentity } from './types.js';
/**
 * Validate a token and return the associated Discogs identity.
 * @param token - Discogs Personal Access Token
 * @returns Identity with username
 */
export declare function validateToken(token: string): Promise<DiscogsIdentity>;
/**
 * Search the Discogs database.
 * @param token - Discogs Personal Access Token
 * @param params - Search parameters
 */
export declare function search(token: string, params: {
    query?: string;
    type?: string;
    artist?: string;
    releaseTitle?: string;
    page?: number;
    perPage?: number;
}): Promise<DiscogsSearchResponse>;
/**
 * Get release details by ID.
 * @param token - Discogs Personal Access Token
 * @param releaseId - Discogs release ID
 */
export declare function getRelease(token: string, releaseId: number): Promise<DiscogsRelease>;
/**
 * Get collection items from a folder.
 * @param token - Discogs Personal Access Token
 * @param username - Discogs username
 * @param params - Pagination and sort parameters
 */
export declare function getCollectionItems(token: string, username: string, params: {
    folderId?: number;
    sort?: string;
    sortOrder?: string;
    page?: number;
    perPage?: number;
}): Promise<DiscogsCollectionResponse>;
/**
 * Add a release to the user's collection.
 * @param token - Discogs Personal Access Token
 * @param username - Discogs username
 * @param releaseId - Discogs release ID
 * @param folderId - Collection folder ID (1 = Uncategorized)
 */
export declare function addToCollection(token: string, username: string, releaseId: number, folderId?: number): Promise<unknown>;
/**
 * Get estimated collection value.
 * @param token - Discogs Personal Access Token
 * @param username - Discogs username
 */
export declare function getCollectionValue(token: string, username: string): Promise<DiscogsCollectionValue>;
/**
 * Get collection folders.
 * @param token - Discogs Personal Access Token
 * @param username - Discogs username
 */
export declare function getCollectionFolders(token: string, username: string): Promise<DiscogsFoldersResponse>;
/**
 * Get the user's wantlist.
 * @param token - Discogs Personal Access Token
 * @param username - Discogs username
 * @param params - Pagination and sort parameters
 */
export declare function getWantlist(token: string, username: string, params: {
    page?: number;
    perPage?: number;
    sort?: string;
    sortOrder?: string;
}): Promise<DiscogsWantlistResponse>;
/**
 * Add a release to the user's wantlist.
 * @param token - Discogs Personal Access Token
 * @param username - Discogs username
 * @param releaseId - Discogs release ID
 * @param notes - Optional notes
 */
export declare function addToWantlist(token: string, username: string, releaseId: number, notes?: string): Promise<unknown>;
/**
 * Remove a release from the user's wantlist.
 * @param token - Discogs Personal Access Token
 * @param username - Discogs username
 * @param releaseId - Discogs release ID
 */
export declare function removeFromWantlist(token: string, username: string, releaseId: number): Promise<unknown>;
//# sourceMappingURL=api.d.ts.map