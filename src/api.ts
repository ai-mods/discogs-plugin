/**
 * Discogs API client.
 * Pure API functions — no database, no framework dependencies.
 * Every function takes a token (and username where needed) as parameter.
 * @see https://www.discogs.com/developers
 */

import type {
  DiscogsSearchResponse,
  DiscogsRelease,
  DiscogsCollectionResponse,
  DiscogsCollectionValue,
  DiscogsFoldersResponse,
  DiscogsWantlistResponse,
  DiscogsIdentity,
} from './types.js';

const DISCOGS_API = 'https://api.discogs.com';
const USER_AGENT = 'discogs-plugin/1.0';

/**
 * Make an authenticated request to the Discogs API.
 * @param token - Discogs Personal Access Token
 * @param method - HTTP method
 * @param path - API path (e.g. "/database/search")
 * @param queryParams - Optional query parameters
 * @returns Parsed JSON response
 */
async function apiRequest<T>(
  token: string,
  method: string,
  path: string,
  queryParams?: Record<string, string>,
): Promise<T> {
  const fullUrl = queryParams
    ? `${DISCOGS_API}${path}?${new URLSearchParams(queryParams).toString()}`
    : `${DISCOGS_API}${path}`;

  const response = await fetch(fullUrl, {
    method,
    headers: {
      Authorization: `Discogs token=${token}`,
      'User-Agent': USER_AGENT,
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Discogs API ${method} ${path} failed: ${response.status} — ${body}`);
  }

  if (response.status === 204) {
    return { success: true } as T;
  }

  return (await response.json()) as T;
}

/**
 * Validate a token and return the associated Discogs identity.
 * @param token - Discogs Personal Access Token
 * @returns Identity with username
 */
export async function validateToken(token: string): Promise<DiscogsIdentity> {
  return apiRequest<DiscogsIdentity>(token, 'GET', '/oauth/identity');
}

/**
 * Search the Discogs database.
 * @param token - Discogs Personal Access Token
 * @param params - Search parameters
 */
export async function search(
  token: string,
  params: {
    query?: string;
    type?: string;
    artist?: string;
    releaseTitle?: string;
    page?: number;
    perPage?: number;
  },
): Promise<DiscogsSearchResponse> {
  const queryParams: Record<string, string> = {};
  if (params.query) queryParams['q'] = params.query;
  if (params.type) queryParams['type'] = params.type;
  if (params.artist) queryParams['artist'] = params.artist;
  if (params.releaseTitle) queryParams['release_title'] = params.releaseTitle;
  queryParams['page'] = String(params.page ?? 1);
  queryParams['per_page'] = String(params.perPage ?? 10);

  return apiRequest<DiscogsSearchResponse>(token, 'GET', '/database/search', queryParams);
}

/**
 * Get release details by ID.
 * @param token - Discogs Personal Access Token
 * @param releaseId - Discogs release ID
 */
export async function getRelease(token: string, releaseId: number): Promise<DiscogsRelease> {
  return apiRequest<DiscogsRelease>(token, 'GET', `/releases/${releaseId}`);
}

/**
 * Get collection items from a folder.
 * @param token - Discogs Personal Access Token
 * @param username - Discogs username
 * @param params - Pagination and sort parameters
 */
export async function getCollectionItems(
  token: string,
  username: string,
  params: {
    folderId?: number;
    sort?: string;
    sortOrder?: string;
    page?: number;
    perPage?: number;
  },
): Promise<DiscogsCollectionResponse> {
  const queryParams: Record<string, string> = {};
  if (params.sort) queryParams['sort'] = params.sort;
  if (params.sortOrder) queryParams['sort_order'] = params.sortOrder;
  queryParams['page'] = String(params.page ?? 1);
  queryParams['per_page'] = String(params.perPage ?? 25);

  const folderId = params.folderId ?? 0;
  return apiRequest<DiscogsCollectionResponse>(
    token,
    'GET',
    `/users/${username}/collection/folders/${folderId}/releases`,
    queryParams,
  );
}

/**
 * Add a release to the user's collection.
 * @param token - Discogs Personal Access Token
 * @param username - Discogs username
 * @param releaseId - Discogs release ID
 * @param folderId - Collection folder ID (1 = Uncategorized)
 */
export async function addToCollection(
  token: string,
  username: string,
  releaseId: number,
  folderId = 1,
): Promise<unknown> {
  return apiRequest(
    token,
    'POST',
    `/users/${username}/collection/folders/${folderId}/releases/${releaseId}`,
  );
}

/**
 * Get estimated collection value.
 * @param token - Discogs Personal Access Token
 * @param username - Discogs username
 */
export async function getCollectionValue(
  token: string,
  username: string,
): Promise<DiscogsCollectionValue> {
  return apiRequest<DiscogsCollectionValue>(
    token,
    'GET',
    `/users/${username}/collection/value`,
  );
}

/**
 * Get collection folders.
 * @param token - Discogs Personal Access Token
 * @param username - Discogs username
 */
export async function getCollectionFolders(
  token: string,
  username: string,
): Promise<DiscogsFoldersResponse> {
  return apiRequest<DiscogsFoldersResponse>(
    token,
    'GET',
    `/users/${username}/collection/folders`,
  );
}

/**
 * Get the user's wantlist.
 * @param token - Discogs Personal Access Token
 * @param username - Discogs username
 * @param params - Pagination and sort parameters
 */
export async function getWantlist(
  token: string,
  username: string,
  params: { page?: number; perPage?: number; sort?: string; sortOrder?: string },
): Promise<DiscogsWantlistResponse> {
  const queryParams: Record<string, string> = {};
  if (params.sort) queryParams['sort'] = params.sort;
  if (params.sortOrder) queryParams['sort_order'] = params.sortOrder;
  queryParams['page'] = String(params.page ?? 1);
  queryParams['per_page'] = String(params.perPage ?? 25);

  return apiRequest<DiscogsWantlistResponse>(
    token,
    'GET',
    `/users/${username}/wants`,
    queryParams,
  );
}

/**
 * Add a release to the user's wantlist.
 * @param token - Discogs Personal Access Token
 * @param username - Discogs username
 * @param releaseId - Discogs release ID
 * @param notes - Optional notes
 */
export async function addToWantlist(
  token: string,
  username: string,
  releaseId: number,
  notes?: string,
): Promise<unknown> {
  return apiRequest(token, 'PUT', `/users/${username}/wants/${releaseId}`, {
    ...(notes ? { notes } : {}),
  });
}

/**
 * Remove a release from the user's wantlist.
 * @param token - Discogs Personal Access Token
 * @param username - Discogs username
 * @param releaseId - Discogs release ID
 */
export async function removeFromWantlist(
  token: string,
  username: string,
  releaseId: number,
): Promise<unknown> {
  return apiRequest(token, 'DELETE', `/users/${username}/wants/${releaseId}`);
}
