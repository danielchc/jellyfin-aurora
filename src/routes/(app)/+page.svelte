<script lang="ts">
	import { onMount } from 'svelte';
	import MainFrame from '$lib/components/MainFrame.svelte';
	import { jellyfinApi } from '$lib/api/jellyfin';
	import type { JellyfinBaseItem } from '$lib/types/jellyfin';
	import CategoryRow from '$lib/components/MediaCarrousel.svelte';

	let extendedData: JellyfinBaseItem;
	let tvShows: JellyfinBaseItem[] = [];
	let movies: JellyfinBaseItem[] = [];
	let recentlyWatched: JellyfinBaseItem[] = [];

	onMount(async () => {
		let currentMainFrame = 0;
		recentlyWatched = await jellyfinApi.getLatest(20);

		const setMainFrame = async () => {
			try {
				if (recentlyWatched.length > 0) {
					currentMainFrame++;
					extendedData = await jellyfinApi.getItem(
						recentlyWatched[currentMainFrame % Math.min(5, recentlyWatched.length)].Id
					);
				}
			} catch (err) {
				console.error('Failed to fetch latest items:', err);
			}
		};
		setMainFrame();
		setInterval(setMainFrame, 10000);

		tvShows = (await jellyfinApi.getSeries(10)).Items;
		movies = (await jellyfinApi.getMovies(10)).Items;
	});
</script>

<svelte:head>
	<title>Jellyfin</title>
	<meta name="description" content="Jellyfin" />
</svelte:head>

<section class="w-full flex-col justify-center bg-[#0d0d0f] pb-32">
	{#if extendedData}
		<MainFrame {extendedData} />
	{/if}
	<div class="mx-auto w-full max-w-[1920px]">
		{#if recentlyWatched.length > 0}
			<CategoryRow title="Continue Watching" items={recentlyWatched} />
		{/if}
		<CategoryRow title="TV Shows" items={tvShows} />
		<CategoryRow title="Movies" items={movies} />
	</div>
</section>

<style>
</style>
