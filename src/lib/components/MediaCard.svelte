<script lang="ts">
	import { goto } from '$app/navigation';
	import { jellyfinApi } from '$lib/api/jellyfin';
	import type { JellyfinBaseItem } from '$lib/types/jellyfin';
	import { fly } from 'svelte/transition';

	export let item: JellyfinBaseItem;

	export let index: number = 0;
	export let alwaysShow: boolean = false;

	$: displayTitle = item.Name;
	$: image = jellyfinApi.getImageUrl(item.Id, 'Primary');
	$: linkPath = `/item/${item.Id}`;

	function navigate() {
		goto(linkPath);
	}
</script>

<!-- 'aspect-video w-[280px] sm:w-[320px]' -->

<!-- svelte-ignore a11y_click_events_have_key_events -->
<div
	role="button"
	tabindex="0"
	onclick={navigate}
	in:fly={{ y: 20, duration: 350, delay: index * 50 }}
	class={`group/card md:w-[220px]' } relative aspect-2/3 w-[140px] cursor-pointer overflow-hidden rounded-lg bg-gray-900
	transition-all
	duration-300 ease-out hover:scale-105 hover:shadow-2xl hover:ring-1 hover:shadow-black/60 hover:ring-white/10 active:scale-95 sm:w-[180px]`}
>
	<img
		src={image}
		alt={displayTitle}
		class="h-full w-full object-cover transition-all duration-500 group-hover/card:scale-105 group-hover/card:opacity-60"
		loading="lazy"
	/>

	<div
		class="absolute inset-0 flex flex-col justify-end bg-linear-to-t
		from-black/90 via-black/40
		 p-4
		{alwaysShow ||
			'to-transparent opacity-0 transition-opacity duration-300 group-hover/card:opacity-100'}"
	>
		<h3 class="truncate text-sm font-bold text-white drop-shadow-md sm:text-base">
			{displayTitle}
		</h3>
		{#if item.ProductionYear}
			<p class="mt-1 text-xs font-medium text-gray-300 drop-shadow-sm sm:text-sm">
				{item.ProductionYear}
			</p>
		{/if}
	</div>
</div>
