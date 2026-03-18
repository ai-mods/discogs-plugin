/**
 * Discogs API — public library exports.
 * Import these functions to use Discogs API in any project.
 */

export {
  validateToken,
  search,
  getRelease,
  getCollectionItems,
  addToCollection,
  getCollectionValue,
  getCollectionFolders,
  getWantlist,
  addToWantlist,
  removeFromWantlist,
} from './api.js';

export {
  formatSearchResults,
  formatRelease,
  formatCollection,
  formatWantlist,
} from './format.js';

export type {
  DiscogsSearchResult,
  DiscogsSearchResponse,
  DiscogsTrack,
  DiscogsRelease,
  DiscogsCollectionItem,
  DiscogsCollectionResponse,
  DiscogsWantlistItem,
  DiscogsWantlistResponse,
  DiscogsCollectionValue,
  DiscogsFolder,
  DiscogsFoldersResponse,
  DiscogsIdentity,
} from './types.js';
