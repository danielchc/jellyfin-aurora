import { get } from 'svelte/store';
import { authStore } from '$lib/stores/auth';
import type {
	JellyfinEpisode,
	JellyfinEpisodesResponse,
	JellyfinItemsResponse,
	JellyfinMovie,
	JellyfinSeason,
	JellyfinSeasonsResponse,
	JellyfinSeries,
	JellyfinBaseItem
} from '$lib/types/jellyfin';

async function request<T>(
	endpoint: string,
	params: Record<string, string | number | boolean> = {}
): Promise<T> {
	const { token, serverUrl } = get(authStore);

	if (!token || !serverUrl) {
		throw new Error('Not authenticated or server url missing');
	}

	const query = new URLSearchParams(
		Object.entries(params).map(([k, v]) => [k, String(v)])
	).toString();

	const res = await fetch(`${serverUrl}${endpoint}?${query}`, {
		headers: {
			'X-Emby-Token': token
		}
	});

	if (res.status === 401) {
		authStore.logout();
		throw new Error('Session expired');
	}

	if (!res.ok) {
		throw new Error(`Jellyfin error ${res.status}`);
	}

	return res.json();
}

export const jellyfinApi = {
	getLatest(limit: number = 20): Promise<JellyfinBaseItem[]> {
		const { user } = get(authStore);
		return request<JellyfinBaseItem[]>(`/Users/${user?.Id}/Items/Latest`, { Limit: limit });
	},
	getMovies(limit: number = -1): Promise<JellyfinItemsResponse> {
		return request<JellyfinItemsResponse>('/Items', {
			IncludeItemTypes: 'Movie',
			Recursive: true,
			SortBy: 'SortName',
			SortOrder: 'Ascending',
			Fields: 'PrimaryImageAspectRatio,Genres,Overview',
			Limit: limit
		});
	},

	getSeries(limit: number = -1): Promise<JellyfinItemsResponse> {
		return request<JellyfinItemsResponse>('/Items', {
			IncludeItemTypes: 'Series',
			Recursive: true,
			SortBy: 'SortName',
			SortOrder: 'Ascending',
			Fields: 'PrimaryImageAspectRatio,Genres,Overview',
			Limit: limit
		});
	},

	getItem(id: string): Promise<JellyfinBaseItem> {
		return request<JellyfinBaseItem>(`/Items/${id}`, {
			Fields: 'People,Studios,Genres,Overview,MediaStreams,RunTimeTicks'
		});
	},

	search(searchTerm: string): Promise<JellyfinItemsResponse> {
		return request<JellyfinItemsResponse>('/Items', {
			SearchTerm: searchTerm,
			IncludeItemTypes: 'Movie,Series,Episode',
			Recursive: true,
			Limit: 24,
			Fields: 'PrimaryImageAspectRatio,Overview'
		});
	},

	getSeasons(seriesId: string): Promise<JellyfinSeasonsResponse> {
		return request<JellyfinSeasonsResponse>(`/Shows/${seriesId}/Seasons`, {
			Fields: 'Overview,PrimaryImageAspectRatio'
		});
	},

	getEpisodes(seriesId: string, seasonId: string): Promise<JellyfinEpisodesResponse> {
		return request<JellyfinEpisodesResponse>(`/Shows/${seriesId}/Episodes`, {
			SeasonId: seasonId,
			Fields: 'Overview,MediaStreams,RunTimeTicks'
		});
	},

	getImageUrl(id: string, type: string, tag?: string): string {
		const { serverUrl } = get(authStore);
		if (!serverUrl) return '';
		return `${serverUrl}/Items/${id}/Images/${type}?tag=${tag}`;
	}
};
