<script>
	import { fly } from 'svelte/transition';
	import MediaCard from './MediaCard.svelte';

	export let items;
</script>

{#if items == null}
	<div class="flex items-center justify-center py-40">
		<div class="h-10 w-10 animate-spin rounded-full border-2 border-white/10 border-t-white"></div>
	</div>
{:else if items.length === 0}
	<div class="py-40 text-center text-gray-500">
		<p class="text-2xl">No media found</p>
	</div>
{:else}
	<div
		class="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 2xl:grid-cols-8"
	>
		{#each items as movie, i (movie.Id)}
			<MediaCard item={movie} index={i} />
		{/each}
	</div>
{/if}
