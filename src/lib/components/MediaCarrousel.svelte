<script lang="ts">
	import MediaCard from './MediaCard.svelte';
	import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-svelte';

	export let title: string;
	export let alwaysShow: boolean = false;
	export let items: any[] = [];

	let rowRef: HTMLDivElement;
	let isMoved = false;
	let isAtEnd = false;

	function handleClick(direction: 'left' | 'right') {
		if (!rowRef) return;

		const { scrollLeft, clientWidth } = rowRef;
		const scrollAmount = clientWidth - 100;
		const scrollTo = direction === 'left' ? scrollLeft - scrollAmount : scrollLeft + scrollAmount;

		rowRef.scrollTo({ left: scrollTo, behavior: 'smooth' });
	}

	function checkScrollPosition() {
		if (!rowRef) return;
		const { scrollLeft, scrollWidth, clientWidth } = rowRef;
		isMoved = scrollLeft > 0;
		isAtEnd = scrollLeft + clientWidth >= scrollWidth - 5;
	}
</script>

<div class="pt-10">
	<h2 class="ml-4 text-2xl font-bold text-white sm:ml-10 md:ml-20">
		{title}
	</h2>

	<div class="group relative">
		{#if isMoved}
			<button
				class="absolute top-0 bottom-0 left-2 z-40 m-auto flex h-10 w-10
				items-center justify-center
				rounded-full bg-black/70 text-white
				opacity-0 backdrop-blur-sm
				transition-all duration-200 group-hover:opacity-100 hover:scale-110 hover:bg-black/90"
				onclick={() => handleClick('left')}
			>
				<ChevronLeftIcon class="h-5 w-5" />
			</button>
		{/if}

		<div
			bind:this={rowRef}
			onscroll={checkScrollPosition}
			class="overflow-x-scroll px-4 sm:px-10 md:px-20"
			style="scrollbar-width: none; -ms-overflow-style: none;"
		>
			<div class="flex items-center space-x-4 py-6">
				{#each items as item, index (item.id ?? index)}
					<div class="relative hover:z-10">
						<MediaCard {item} {index} {alwaysShow} />
					</div>
				{/each}
			</div>
		</div>

		{#if !isAtEnd}
			<button
				class="absolute top-0 right-2 bottom-0 z-40 m-auto flex h-10 w-10
				items-center justify-center
				rounded-full bg-black/70 text-white
				opacity-0 backdrop-blur-sm
				transition-all duration-200 group-hover:opacity-100 hover:scale-110 hover:bg-black/90"
				onclick={() => handleClick('right')}
			>
				<ChevronRightIcon class="h-5 w-5" />
			</button>
		{/if}
	</div>
</div>

<style>
	/* Hide scrollbar */
	div::-webkit-scrollbar {
		display: none;
	}
</style>
