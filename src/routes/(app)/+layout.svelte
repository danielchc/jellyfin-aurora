<script lang="ts">
	import { authStore, isAuthenticated } from '$lib/stores/auth';
	import { onMount, onDestroy } from 'svelte';
	import { page } from '$app/state';
	import Header from '$lib/components/Header.svelte';
	import { fade, fly } from 'svelte/transition';
	import { cubicOut } from 'svelte/easing';
	import { goto } from '$app/navigation';
	import { get } from 'svelte/store';

	let { children } = $props();
	let mounted = $state(false);
	let unsubscribe: () => void;

	onMount(() => {
		authStore.init();
		mounted = true;

		if (!get(isAuthenticated)) {
			goto('/login');
		}

		unsubscribe = isAuthenticated.subscribe((auth) => {
			if (mounted && !auth) {
				goto('/login');
			}
		});
	});

	onDestroy(() => {
		if (unsubscribe) unsubscribe();
	});
</script>

<div class="app">
	{#if !mounted}
		<div class="flex h-screen w-full items-center justify-center bg-[#0d0d0f]">
			<div class="h-8 w-8 animate-spin rounded-full border-2 border-white/10 border-t-white"></div>
		</div>
	{:else if $isAuthenticated}
		<Header />
		{#key page.url.pathname}
			<main
				in:fly={{ y: 16, duration: 300, delay: 50, easing: cubicOut }}
				out:fade={{ duration: 150 }}
			>
				{@render children()}
			</main>
		{/key}
	{:else}
		<div class="flex h-screen w-full items-center justify-center bg-[#0d0d0f]">
			<div class="h-8 w-8 animate-spin rounded-full border-2 border-white/10 border-t-white"></div>
		</div>
	{/if}
</div>

<style>
	.app {
		min-height: 100vh;
		background: #0d0d0f;
		color: white;
	}

	main {
		will-change: transform, opacity;
	}
</style>
