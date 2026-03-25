<script lang="ts">
	import type { JellyfinBaseItem } from '$lib/types/jellyfin';
	import { jellyfinApi } from '$lib/api/jellyfin';
	import { fly, fade } from 'svelte/transition';
	import { goto } from '$app/navigation';
	import Overview from './Overview.svelte';
	import { Heart, Info, Play } from 'lucide-svelte';

	export let extendedData: JellyfinBaseItem;
</script>

<div class="relative h-[85vh] w-full overflow-hidden bg-[#0d0d0f] sm:h-[90vh]">
	{#key extendedData.Id}
		<div
			in:fade={{ duration: 700 }}
			out:fade={{ duration: 400 }}
			class="absolute inset-0 bg-cover bg-center"
			style={`background-image: url(${jellyfinApi.getImageUrl(extendedData.Id, 'Backdrop')})`}
		>
			<div
				class="absolute inset-0 z-0 bg-linear-to-r from-[#0d0d0f] via-[#0d0d0f]/60 to-transparent"
			></div>
			<div
				class="absolute inset-x-0 bottom-0 z-0 h-48 bg-linear-to-t from-[#0d0d0f] to-transparent"
			></div>

			<div
				class="absolute inset-0 z-10 flex w-full max-w-4xl flex-col items-start justify-end px-6 pb-24 sm:px-12 sm:pb-32 md:px-20 lg:pb-40"
			>
				<div in:fly={{ y: 30, duration: 600, delay: 200 }}>
					<img
						src={jellyfinApi.getImageUrl(extendedData.Id, 'Logo')}
						alt={extendedData.Name || 'Show'}
						class="mb-4 h-24 max-w-[80%] object-contain drop-shadow-xl sm:h-32 md:h-40"
					/>

					<div
						class="mb-4 flex items-center gap-3 text-xs font-semibold text-gray-300 sm:text-sm md:text-base"
					>
						{#if extendedData.CommunityRating}
							<span class="text-green-400">★ {extendedData.CommunityRating?.toFixed(1)}</span>
						{/if}
						<span>{extendedData.ProductionYear}</span>
						{#if extendedData.OfficialRating}
							<span class="rounded border border-gray-600 px-2 py-0.5 text-xs"
								>{extendedData.OfficialRating}</span
							>
						{/if}
					</div>

					<div class="mb-6 max-w-2xl">
						<Overview text={extendedData?.Overview || ''} />
					</div>

					<div class="flex flex-wrap gap-3 sm:gap-4">
						<a href="/player/{extendedData.Id}">
							<button
								class="flex items-center gap-2 rounded-md bg-white px-6 py-2.5 text-lg font-bold text-black drop-shadow-md transition-all hover:scale-105 hover:bg-gray-200 sm:px-10 sm:py-3.5"
							>
								<Play class="h-5 w-5" /> Play
							</button>
						</a>
						<button
							class="flex items-center gap-2 rounded-md border border-gray-400/30 bg-gray-500/50 px-6 py-2.5 text-lg font-bold text-white backdrop-blur-md transition-all hover:scale-105 hover:bg-gray-500/70 sm:px-8 sm:py-3.5"
						>
							<Info class="h-5 w-5" />
						</button>
					</div>
				</div>
			</div>
		</div>
	{/key}
</div>
