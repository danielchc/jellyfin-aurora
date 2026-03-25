<script lang="ts">
	import { authStore } from '$lib/stores/auth';
	import { Settings, LogOut, Film, Tv, PlaySquare, Calendar } from 'lucide-svelte';
	import { goto } from '$app/navigation';
	import { fly } from 'svelte/transition';

	// Mock stats for demonstration
	const stats = [
		{ label: 'Movies Watched', value: '142', icon: Film, color: 'text-blue-400' },
		{ label: 'Shows Tracked', value: '38', icon: Tv, color: 'text-purple-400' },
		{ label: 'Episodes Seen', value: '1,204', icon: PlaySquare, color: 'text-pink-400' },
		{ label: 'Days Active', value: '340', icon: Calendar, color: 'text-green-400' }
	];

	function logout() {
		authStore.logout();
		goto('/login');
	}
</script>

<svelte:head>
	<title>Profile — Aurora</title>
</svelte:head>

<section class="min-h-screen bg-[#0d0d0f] pt-24 pb-20 text-white">
	<div class="mx-auto max-w-4xl px-6 sm:px-10">
		<div in:fly={{ y: 20, duration: 400 }}>
			<h1 class="text-3xl font-black tracking-tight sm:text-4xl">Your Profile</h1>
			<p class="mt-2 text-gray-400">Manage your account and view your viewing history.</p>
		</div>

		{#if $authStore.user}
			<div
				class="mt-12 overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md"
				in:fly={{ y: 20, duration: 400, delay: 100 }}
			>
				<div
					class="flex flex-col items-center border-b border-white/10 p-8 sm:flex-row sm:items-start sm:justify-start sm:p-10"
				>
					<div
						class="flex h-32 w-32 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-indigo-500 to-purple-600 text-5xl font-bold uppercase shadow-2xl shadow-indigo-500/30"
					>
						{$authStore.user.Name.charAt(0)}
					</div>
					<div class="mt-6 text-center sm:mt-0 sm:ml-8 sm:text-left">
						<h2 class="text-3xl font-bold">{$authStore.user.Name}</h2>
						<p class="mt-1 text-gray-400">
							Server ID: {$authStore.user.ServerId}
						</p>
						<div class="mt-6 flex flex-wrap justify-center gap-3 sm:justify-start">
							<button
								class="flex items-center gap-2 rounded-lg bg-white/10 px-4 py-2 text-sm font-medium transition-colors hover:bg-white/20"
								onclick={() => goto('/settings')}
							>
								<Settings class="h-4 w-4" />
								Settings
							</button>
							<button
								class="flex items-center gap-2 rounded-lg bg-red-500/10 px-4 py-2 text-sm font-medium text-red-500 transition-colors hover:bg-red-500/20"
								onclick={logout}
							>
								<LogOut class="h-4 w-4" />
								Sign Out
							</button>
						</div>
					</div>
				</div>

				<div class="grid grid-cols-2 gap-px bg-white/10 sm:grid-cols-4">
					{#each stats as stat}
						<div
							class="flex flex-col items-center bg-[#151518] p-6 text-center transition-colors hover:bg-[#1a1a1f]"
						>
							<stat.icon class={`mb-3 h-8 w-8 ${stat.color}`} />
							<p class="text-2xl font-black">{stat.value}</p>
							<p class="mt-1 text-xs font-medium tracking-wider text-gray-500 uppercase">
								{stat.label}
							</p>
						</div>
					{/each}
				</div>
			</div>
		{:else}
			<div class="mt-12 rounded-xl bg-white/5 p-10 text-center">
				<p class="text-gray-400">Please sign in to view your profile.</p>
				<button
					class="mt-4 rounded-lg bg-white px-6 py-2 font-semibold tracking-tight text-black hover:bg-gray-200"
					onclick={logout}>Sign In</button
				>
			</div>
		{/if}
	</div>
</section>
