<script lang="ts">
	import { authStore } from '$lib/stores/auth';
	import { goto } from '$app/navigation';
	import { ArrowLeftIcon, Film, House, Search, Settings, Tv, UserRound, X } from 'lucide-svelte';
	import { page } from '$app/state';
	import { fly, fade } from 'svelte/transition';
	import type { JellyfinBaseItem } from '$lib/types/jellyfin';
	import { jellyfinApi } from '$lib/api/jellyfin';

	const navLinks = [
		{ href: '/movies', label: 'Movies', icon: Film },
		{ href: '/shows', label: 'TV Shows', icon: Tv }
	];

	let searchOpen = false;
	let searchQuery = '';
	let searchResults: JellyfinBaseItem[] = [];
	let searchLoading = false;
	let searchTimeout: any;

	function handleSearchInput() {
		clearTimeout(searchTimeout);
		if (!searchQuery.trim()) {
			searchResults = [];
			searchLoading = false;
			return;
		}
		searchLoading = true;
		searchTimeout = setTimeout(async () => {
			try {
				const res = await jellyfinApi.search(searchQuery.trim());
				searchResults = res.Items;
			} catch (err) {
				console.error(err);
			} finally {
				searchLoading = false;
			}
		}, 300);
	}

	function closeSearch() {
		searchOpen = false;
		searchQuery = '';
		searchResults = [];
	}

	$: if (page.url.pathname) {
		closeSearch();
	}
	let scrollY = 0;
	$: headerClass =
		scrollY > 20 ? 'bg-linear-to-b from-black/80 to-transparent backdrop-blur-sm' : '';
	// if scroll top
</script>

<svelte:window bind:scrollY />

<header in:fly={{ y: -60, duration: 500 }}>
	<div
		class="fixed top-0 right-0 left-0 z-50 flex items-center justify-between px-6
		py-4 transition-all duration-300 sm:px-10 {headerClass}"
	>
		<div class="flex items-center gap-6">
			{#if page.url.pathname === '/'}
				<span class="text-2xl font-black tracking-tight text-white">Jellyfin</span>
			{:else}
				<button
					class="cursor-pointer rounded-full p-2 text-white transition-all hover:bg-white/20"
					onclick={() => history.back()}
				>
					<ArrowLeftIcon class="h-5 w-5" />
				</button>
				<button
					class="cursor-pointer rounded-full p-2 text-white transition-all hover:bg-white/20"
					onclick={() => goto('/')}
				>
					<House class="h-5 w-5" />
				</button>
			{/if}

			<nav class="hidden items-center gap-1 sm:flex">
				{#each navLinks as { href, label }}
					<a
						{href}
						class={`rounded-md px-3 py-1.5 text-sm font-medium transition-all hover:text-white
							${page.url.pathname === href ? 'bg-white/10 text-white' : 'text-gray-400 hover:bg-white/5'}`}
					>
						{label}
					</a>
				{/each}
			</nav>
		</div>

		<!-- Right: actions -->
		<div class="flex items-center gap-1 text-white">
			<button
				class="cursor-pointer rounded-full p-2 text-gray-300 transition-all hover:bg-white/20 hover:text-white"
				onclick={() => {
					searchOpen = true;
					setTimeout(() => document.getElementById('searchInput')?.focus(), 100);
				}}
			>
				<Search class="h-5 w-5" />
			</button>
			<button
				class="cursor-pointer rounded-full p-2 text-gray-300 transition-all hover:bg-white/20 hover:text-white"
				onclick={() => goto('/profile')}
			>
				<UserRound class="h-5 w-5" />
			</button>
			<button
				tabindex="0"
				class="cursor-pointer rounded-full p-2 text-gray-300 transition-all hover:bg-white/20 hover:text-white"
				onclick={() => goto('/settings')}
			>
				<Settings class="h-5 w-5" />
			</button>
		</div>
	</div>

	<!-- Search Overlay -->
	{#if searchOpen}
		<!-- svelte-ignore a11y_click_events_have_key_events -->
		<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
		<div
			class="fixed inset-0 z-50 flex flex-col bg-[#0d0d0f]/95 backdrop-blur-xl"
			in:fade={{ duration: 200 }}
			out:fade={{ duration: 200 }}
			role="dialog"
			tabindex="-1"
			onclick={(e) => {
				if (e.target === e.currentTarget) closeSearch();
			}}
		>
			<!-- Search Header -->
			<div class="flex items-center px-6 py-6 sm:px-10">
				<Search class="mr-4 h-6 w-6 text-gray-400" />
				<input
					id="searchInput"
					type="text"
					bind:value={searchQuery}
					oninput={handleSearchInput}
					placeholder="Search movies, shows, episodes..."
					class="w-full bg-transparent text-2xl font-light text-white placeholder-gray-500 focus:outline-none sm:text-4xl"
				/>
				<button
					class="ml-4 rounded-full p-3 text-gray-400 hover:bg-white/10 hover:text-white"
					onclick={closeSearch}
				>
					<X class="h-8 w-8" />
				</button>
			</div>

			<!-- Search Results -->
			<div class="flex-1 overflow-y-auto px-6 pb-20 sm:px-10">
				{#if searchLoading}
					<div class="flex justify-center py-20">
						<div
							class="h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-white"
						></div>
					</div>
				{:else if searchQuery && searchResults.length === 0}
					<div class="py-20 text-center text-xl text-gray-500">
						No results found for "{searchQuery}"
					</div>
				{:else if searchResults.length > 0}
					<div
						class="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6"
					>
						{#each searchResults as item, i (item.Id)}
							<button
								in:fly={{ y: 20, duration: 300, delay: Math.min(i * 30, 400) }}
								class="group relative aspect-2/3 w-full cursor-pointer overflow-hidden rounded-lg bg-gray-900 text-left transition-all hover:scale-105 hover:shadow-xl hover:ring-1 hover:ring-white/20"
								onclick={() => goto(`/item/${item.Id}`)}
							>
								{#if item.ImageTags?.Primary}
									<img
										src={jellyfinApi.getImageUrl(item.Id, 'Primary')}
										alt={item.Name}
										class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110 group-hover:opacity-70"
										loading="lazy"
									/>
								{:else}
									<div
										class="flex h-full w-full items-center justify-center bg-gray-800 p-4 text-center text-sm font-semibold text-gray-400"
									>
										{item.Name}
									</div>
								{/if}
								<div
									class="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/90 to-transparent p-3 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
								>
									<p class="truncate text-sm font-bold text-white">{item.Name}</p>
									<p class="text-xs text-gray-400">
										{item.Type}{item.ProductionYear ? ` • ${item.ProductionYear}` : ''}
									</p>
								</div>
							</button>
						{/each}
					</div>
				{/if}
			</div>
		</div>
	{/if}
</header>

<style>
	header {
		position: relative;
		z-index: 50;
	}
</style>
