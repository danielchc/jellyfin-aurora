<script lang="ts">
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';
	import { jellyfinApi } from '$lib/api/jellyfin';
	import { episodeTickerFormat, formatRuntime } from '$lib/helpers/format';
	import type {
		JellyfinEpisode,
		JellyfinMovie,
		JellyfinSeason,
		JellyfinBaseItem
	} from '$lib/types/jellyfin';
	import { Heart, PlayIcon, Star, ChevronDown, ChevronUp, Clock } from 'lucide-svelte';
	import Overview from '$lib/components/Overview.svelte';
	import { fly, fade } from 'svelte/transition';
	import CategoryRow from '$lib/components/MediaCarrousel.svelte';
	import SeasonView from '$lib/components/SeasonView.svelte';

	export let data;
	let mediaItem: JellyfinBaseItem;
	let mediaType: string;
	let mediaTitle: string;
	let mediaBackdrop: string;

	// Mover

	let seasons: JellyfinSeason[] = [];

	onMount(async () => {
		mediaItem = await jellyfinApi.getItem(data.id);
		mediaType = mediaItem.Type;
		mediaTitle = mediaItem.Name;

		if (mediaItem?.BackdropImageTags?.length || 0 > 1) {
			mediaBackdrop = jellyfinApi.getImageUrl(mediaItem.Id, 'Backdrop');
		} else if (mediaItem?.ImageTags?.hasOwnProperty('Primary')) {
			mediaBackdrop = jellyfinApi.getImageUrl(mediaItem.Id, 'Primary');
		}

		if (mediaItem.Type == 'Episode') {
			let mediaEpisode = mediaItem as JellyfinEpisode;
			mediaTitle = `${episodeTickerFormat(mediaEpisode?.ParentIndexNumber, mediaEpisode?.IndexNumber)} - ${mediaItem.Name}`;
		}
		if (mediaItem.Type === 'Series') {
			const res = await jellyfinApi.getSeasons(mediaItem.Id);
			seasons = res.Items;
		}

		console.log(mediaItem);
	});
</script>

<svelte:head>
	<title>{mediaTitle || ''}</title>
</svelte:head>

{#if mediaItem}
	<div class="min-h-screen bg-[#0d0d0f] pb-20 text-white">
		<div
			class="relative h-[60vh] w-full bg-cover bg-center sm:h-[80vh]"
			style={`background-image: url(${mediaBackdrop})`}
		>
			<div
				class="absolute inset-0 bg-linear-to-t from-[#0d0d0f] via-[#0d0d0f]/60 to-transparent"
			></div>
			<div
				class="absolute inset-0 bg-linear-to-r from-[#0d0d0f]/80 via-[#0d0d0f]/30 to-transparent"
			></div>

			<div
				class="absolute bottom-0 left-0 z-10 flex w-full max-w-7xl px-6 pb-10 sm:px-10 md:px-20"
				in:fly={{ y: 30, duration: 500, delay: 100 }}
			>
				{#if mediaItem.Type === 'Season'}
					<div class="w-0 md:w-full md:max-w-sm">
						<img
							src={jellyfinApi.getImageUrl(mediaItem.Id, 'Primary')}
							alt={mediaItem.Name}
							class="mb-4 max-w-[80%] object-contain drop-shadow-xl"
						/>
					</div>
				{/if}
				<div class="flex w-full flex-col items-start">
					{#if mediaItem?.ImageTags?.hasOwnProperty('Logo')}
						<img
							src={jellyfinApi.getImageUrl(mediaItem.Id, 'Logo')}
							alt={mediaItem.Name}
							class="mb-4 h-16 max-w-[80%] object-contain drop-shadow-xl sm:h-24 md:h-32"
						/>
					{:else}
						<h3 class="mb-4 max-w-[80%] text-4xl">
							{mediaTitle}
						</h3>
					{/if}

					<div
						class="mb-4 flex flex-wrap items-center gap-3 text-sm font-semibold text-gray-300 sm:text-base"
					>
						{#if mediaItem.CriticRating}
							<div class="flex items-center gap-1.5">
								<Star class="h-4 w-4 text-yellow-400" />
								<span class="text-green-400">{mediaItem.CriticRating}</span>
							</div>
						{/if}
						{#if mediaItem.ProductionYear}<span>{mediaItem.ProductionYear}</span>{/if}
						{#if mediaItem.OfficialRating}
							<span class="rounded border border-gray-600 px-2 py-0.5 text-xs"
								>{mediaItem.OfficialRating}</span
							>
						{/if}
						{#if mediaItem.Genres?.length}
							<span class="text-gray-400">{mediaItem.Genres?.join(' · ')}</span>
						{/if}
					</div>

					<div class="mb-6 max-w-2xl">
						{#if mediaType === 'Movie' && mediaItem.Taglines?.length}
							{mediaItem.Taglines![0]}
						{:else}
							<Overview text={mediaItem.Overview || ''} />
						{/if}
					</div>

					<div class="flex gap-4">
						<a href="/player/{mediaItem.Id}">
							<button
								class="flex items-center gap-2 rounded-md bg-white px-6 py-2.5 text-lg font-bold text-black drop-shadow-md transition-all hover:scale-105 hover:bg-gray-200 sm:px-10 sm:py-3.5"
							>
								<PlayIcon class="h-5 w-5" /> Play
							</button>
						</a>
						<button
							class="flex items-center gap-2 rounded-md border border-gray-400/30 bg-gray-500/50 px-6 py-2.5 text-lg font-bold text-white backdrop-blur-md transition-all hover:scale-105 hover:bg-gray-500/70 sm:px-8 sm:py-3.5"
						>
							<Heart class="h-5 w-5" />
						</button>
					</div>
				</div>
			</div>
		</div>

		<!-- Content below hero -->
		<div class="mt-10 grid max-w-7xl grid-cols-1 gap-10 px-6 sm:px-10 md:grid-cols-3 md:px-20">
			<!-- Left column: Storyline & Cast -->
			<div class="space-y-10 md:col-span-2">
				{#if mediaItem.Overview && mediaType === 'Movie' && mediaItem.Taglines?.length}
					<div>
						<h3 class="mb-2 text-xl font-bold">Storyline</h3>
						<Overview text={mediaItem.Overview}></Overview>
					</div>
				{/if}

				<!-- Cast Rail -->
				{#if mediaItem.People?.length}
					<div>
						<h3 class="mb-4 text-xl font-bold">Cast & Crew</h3>
						<div class="flex gap-4 overflow-x-auto pb-4" style="scrollbar-width: none;">
							{#each mediaItem.People as person}
								<div class="flex w-24 shrink-0 flex-col items-center gap-2 text-center sm:w-28">
									<div class="h-20 w-20 overflow-hidden rounded-full bg-gray-800 sm:h-24 sm:w-24">
										{#if person.PrimaryImageTag}
											<img
												src={jellyfinApi.getImageUrl(person.Id, 'Primary', person.PrimaryImageTag)}
												alt={person.Name}
												class="h-full w-full object-cover"
												loading="lazy"
											/>
										{:else}
											<div
												class="flex h-full w-full items-center justify-center text-3xl font-light text-gray-500"
											>
												{person.Name.charAt(0)}
											</div>
										{/if}
									</div>
									<div>
										<h4 class="line-clamp-1 text-sm font-semibold text-white" title={person.Name}>
											{person.Name}
										</h4>
										<p
											class="line-clamp-1 text-xs text-gray-400"
											title={person.Role || person.Type}
										>
											{person.Role || person.Type}
										</p>
									</div>
								</div>
							{/each}
						</div>
					</div>
				{/if}
			</div>

			<!-- Right column: Metadata sidebar -->
			<div class="space-y-6 rounded-2xl bg-white/5 p-6 backdrop-blur-md">
				{#if mediaItem.RunTimeTicks}
					<div>
						<h4 class="text-sm font-bold text-white">Runtime</h4>
						<p class="text-sm text-gray-400">{formatRuntime(mediaItem.RunTimeTicks)}</p>
					</div>
				{/if}

				{#if (mediaItem as JellyfinMovie | JellyfinEpisode).PremiereDate}
					<div>
						<h4 class="text-sm font-bold text-white">Released</h4>
						<p class="text-sm text-gray-400">
							{new Date(
								(mediaItem as JellyfinMovie | JellyfinEpisode).PremiereDate!
							).toLocaleDateString()}
						</p>
					</div>
				{/if}

				{#if mediaItem.Studios?.length}
					<div>
						<h4 class="text-sm font-bold text-white">Studios</h4>
						<div class="mt-1 flex flex-wrap gap-2">
							{#each mediaItem.Studios as studio}
								<span class="rounded bg-white/10 px-2 py-1 text-xs text-gray-300"
									>{studio.Name}</span
								>
							{/each}
						</div>
					</div>
				{/if}

				{#if mediaItem.Genres?.length}
					<div>
						<h4 class="text-sm font-bold text-white">Genres</h4>
						<div class="mt-1 flex flex-wrap gap-2">
							{#each mediaItem.Genres as genre}
								<span class="rounded border border-white/20 px-2 py-1 text-xs text-white"
									>{genre}</span
								>
							{/each}
						</div>
					</div>
				{/if}
			</div>
		</div>

		<!-- SERIES: Seasons + Episodes -->
		{#if mediaType === 'Series' && seasons.length > 0}
			<div class="mt-10" in:fly={{ y: 20, duration: 400 }}>
				<CategoryRow alwaysShow={true} items={seasons} title="Seasons"></CategoryRow>
			</div>
		{/if}
		{#if mediaType == 'Season'}
			<div class="mt-10 ml-4 sm:ml-10 md:ml-20" in:fly={{ y: 20, duration: 400 }}>
				<h2 class="text-2xl font-bold text-white">Episodes</h2>
				<SeasonView {mediaItem}></SeasonView>
			</div>
		{/if}
	</div>
{:else}
	<div class="flex min-h-screen items-center justify-center bg-[#0d0d0f]">
		<div class="h-10 w-10 animate-spin rounded-full border-2 border-white/10 border-t-white"></div>
	</div>
{/if}
