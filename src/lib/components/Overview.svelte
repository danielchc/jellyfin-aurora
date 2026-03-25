<script lang="ts">
	import { ChevronDown, ChevronUp } from 'lucide-svelte';

	export let text: string;
	export let maxLines: number = 3;
	let overviewExpanded: boolean = false;
</script>

<p
	class="text-shadow text-sm leading-relaxed text-gray-200 sm:text-lg"
	style={overviewExpanded
		? ''
		: `-webkit-line-clamp: ${maxLines}; display: -webkit-box; -webkit-box-orient: vertical; overflow: hidden;`}
>
	{text}
</p>
{#if text && text.length > 200}
	<button
		class="mt-2 flex items-center gap-1 text-sm font-semibold text-white/70 transition-colors hover:text-white"
		onclick={() => (overviewExpanded = !overviewExpanded)}
	>
		{#if overviewExpanded}
			<ChevronUp class="h-4 w-4" /> Show less
		{:else}
			<ChevronDown class="h-4 w-4" /> Show more
		{/if}
	</button>
{/if}
