<script lang="ts">
	import type { JellyfinEpisode, JellyfinSeason } from '$lib/types/jellyfin';
	import { jellyfinApi } from '$lib/api/jellyfin';
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { Clock, PlayIcon } from 'lucide-svelte';
	import { fly } from 'svelte/transition';
	import { episodeTickerFormat, formatRuntime } from '$lib/helpers/format';

	export let mediaItem: JellyfinSeason;

	let episodes: JellyfinEpisode[];
	let loading = true;
	onMount(async () => {
		try {
			const res = await jellyfinApi.getEpisodes(mediaItem?.SeriesId || '', mediaItem.Id);
			episodes = res.Items;
		} finally {
			loading = false;
		}
	});
</script>

<div class="mt-8">
	{#if loading}
		<div class="flex justify-center py-16">
			<div class="h-8 w-8 animate-spin rounded-full border-2 border-white/10 border-t-white"></div>
		</div>
	{:else}
		<div class="flex flex-col gap-2">
			{#each episodes as ep, i (ep.Id)}
				<button
					in:fly={{ y: 12, duration: 280, delay: i * 40 }}
					class="group flex w-full cursor-pointer items-start gap-4 rounded-xl p-3 text-left transition-all duration-200 hover:bg-white/5"
					onclick={() => goto(`/item/${ep.Id}`)}
				>
					<div
						class="relative aspect-video w-40 shrink-0 overflow-hidden rounded-lg bg-gray-800 sm:w-48"
					>
						{#if ep.ImageTags?.Primary || ep.BackdropImageTags?.length}
							<img
								src={jellyfinApi.getImageUrl(ep.Id, ep.ImageTags?.Primary ? 'Primary' : 'Backdrop')}
								alt={ep.Name}
								class="h-full w-full object-cover transition-all duration-300 group-hover:scale-105 group-hover:opacity-80"
								loading="lazy"
							/>
						{:else}
							<div class="flex h-full w-full items-center justify-center">
								<PlayIcon class="h-8 w-8 text-gray-600" />
							</div>
						{/if}
						<!-- Play overlay -->
						<div
							class="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-200 group-hover:opacity-100"
						>
							<div class="rounded-full bg-white/20 p-3 backdrop-blur-sm">
								<PlayIcon class="h-5 w-5 text-white" />
							</div>
						</div>
						<!-- Episode number badge -->
						{#if ep.IndexNumber}
							<div
								class="absolute bottom-1.5 left-1.5 rounded bg-black/70 px-1.5 py-0.5 text-xs font-bold text-white"
							>
								{episodeTickerFormat(ep.ParentIndexNumber || 0, ep.IndexNumber)}
							</div>
						{/if}
					</div>

					<!-- Info -->
					<div class="flex min-w-0 flex-1 flex-col gap-1">
						<div class="flex items-start justify-between gap-2">
							<h4 class="line-clamp-1 leading-tight font-semibold text-white">{ep.Name}</h4>
							{#if ep.RunTimeTicks}
								<span class="flex shrink-0 items-center gap-1 text-xs text-gray-500">
									<Clock class="h-3 w-3" />
									{formatRuntime(ep.RunTimeTicks)}
								</span>
							{/if}
						</div>
						{#if ep.Overview}
							<p class="line-clamp-2 text-sm leading-relaxed text-gray-400">
								{ep.Overview}
							</p>
						{/if}
						{#if ep.PremiereDate}
							<p class="text-xs text-gray-600">
								{new Date(ep.PremiereDate).toLocaleDateString()}
							</p>
						{/if}
					</div>
				</button>
			{/each}
		</div>
	{/if}
</div>
