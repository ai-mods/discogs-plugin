/**
 * Discogs API types.
 * Matches the JSON response schemas from https://api.discogs.com/
 */
/** Search result item */
export interface DiscogsSearchResult {
    id: number;
    title: string;
    type: string;
    year?: string;
    country?: string;
    format?: string[];
    label?: string[];
    genre?: string[];
    style?: string[];
    thumb?: string;
    cover_image?: string;
    resource_url?: string;
}
/** Search response with pagination */
export interface DiscogsSearchResponse {
    results: DiscogsSearchResult[];
    pagination: {
        page: number;
        pages: number;
        per_page: number;
        items: number;
    };
}
/** Release tracklist entry */
export interface DiscogsTrack {
    position: string;
    title: string;
    duration: string;
}
/** Release details */
export interface DiscogsRelease {
    id: number;
    title: string;
    artists: Array<{
        name: string;
    }>;
    year: number;
    genres: string[];
    styles: string[];
    tracklist: DiscogsTrack[];
    labels: Array<{
        name: string;
        catno: string;
    }>;
    formats: Array<{
        name: string;
        qty: string;
        descriptions?: string[];
    }>;
    country: string;
    notes?: string;
    lowest_price?: number;
    num_for_sale?: number;
    images?: Array<{
        type: string;
        uri: string;
        uri150: string;
        width: number;
        height: number;
    }>;
    community?: {
        have: number;
        want: number;
        rating: {
            average: number;
            count: number;
        };
    };
}
/** Collection item */
export interface DiscogsCollectionItem {
    id: number;
    instance_id: number;
    date_added: string;
    basic_information: {
        id: number;
        title: string;
        year: number;
        artists: Array<{
            name: string;
        }>;
        labels: Array<{
            name: string;
            catno: string;
        }>;
        formats: Array<{
            name: string;
            descriptions?: string[];
        }>;
        genres: string[];
        styles: string[];
        thumb: string;
    };
}
/** Collection response with pagination */
export interface DiscogsCollectionResponse {
    releases: DiscogsCollectionItem[];
    pagination: {
        page: number;
        pages: number;
        per_page: number;
        items: number;
    };
}
/** Wantlist item */
export interface DiscogsWantlistItem {
    id: number;
    date_added: string;
    notes?: string;
    basic_information: {
        id: number;
        title: string;
        year: number;
        artists: Array<{
            name: string;
        }>;
        labels: Array<{
            name: string;
            catno: string;
        }>;
        formats: Array<{
            name: string;
            descriptions?: string[];
        }>;
        genres: string[];
        styles: string[];
        thumb: string;
    };
}
/** Wantlist response with pagination */
export interface DiscogsWantlistResponse {
    wants: DiscogsWantlistItem[];
    pagination: {
        page: number;
        pages: number;
        per_page: number;
        items: number;
    };
}
/** Collection value estimate */
export interface DiscogsCollectionValue {
    minimum: string;
    median: string;
    maximum: string;
}
/** Collection folder */
export interface DiscogsFolder {
    id: number;
    name: string;
    count: number;
}
/** Folders response */
export interface DiscogsFoldersResponse {
    folders: DiscogsFolder[];
}
/** Identity response from /oauth/identity */
export interface DiscogsIdentity {
    username: string;
    resource_url: string;
    id: number;
}
//# sourceMappingURL=types.d.ts.map