<script lang="ts">
	import { onMount } from 'svelte';
	import { jellyfinApi } from '$lib/api/jellyfin';
	import { fly } from 'svelte/transition';
	import MediaCard from '$lib/components/MediaCard.svelte';
	import PageableMedia from '$lib/components/PageableMedia.svelte';
	import type { JellyfinBaseItem } from '$lib/types/jellyfin';

	let items: JellyfinBaseItem[] = [];
	let loading = true;

	onMount(async () => {
		try {
			const res = await jellyfinApi.getSeries();
			items = res.Items;
		} finally {
			loading = false;
		}
	});
</script>

<svelte:head>
	<title>Shows — Aurora</title>
</svelte:head>
<div
	class="mx-auto min-h-screen max-w-[1920px] bg-[#0d0d0f] px-6 pt-24 pb-20 text-white sm:px-10 md:px-20"
>
	<div class="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
		<div in:fly={{ y: -20, duration: 400 }}>
			<h1 class="text-3xl font-black tracking-tight text-white sm:text-4xl">TV Shows</h1>
			{#if items != null}
				<p class="mt-1 text-sm text-gray-400">{items.length} titles</p>
			{/if}
		</div>
	</div>
	<PageableMedia {items}></PageableMedia>
</div>
