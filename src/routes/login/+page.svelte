<script lang="ts">
	import { authStore } from '$lib/stores/auth';
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';
	import { Server, User, Lock, ArrowRight, LogIn, ChevronLeft } from 'lucide-svelte';
	import { fly, fade } from 'svelte/transition';

	let username = '';
	let password = '';
	let error = '';
	let jellyfinServerUrl = '';

	let step = 1;
	let loading = false;

	onMount(() => {
		authStore.init();
		jellyfinServerUrl = localStorage.getItem('aurora_server_url') || '';
	});

	function nextStep() {
		if (jellyfinServerUrl.trim()) {
			step = 2;
			error = '';
		} else {
			error = 'Server URL is required';
		}
	}

	function prevStep() {
		step = 1;
		error = '';
	}

	async function login() {
		if (!username.trim()) {
			error = 'Username are required';
			return;
		}

		loading = true;
		error = '';
		try {
			await authStore.login(jellyfinServerUrl, username, password);
			window.location.href = '/';
		} catch (e) {
			error = 'Login failed. Please check your credentials.';
		} finally {
			loading = false;
		}
	}
</script>

<svelte:head>
	<title>Sign In - Aurora</title>
</svelte:head>

<div class="flex min-h-screen items-center justify-center bg-[#0d0d0f] px-4">
	<div
		class="w-full max-w-md overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur-xl"
	>
		<div class="mb-8 text-center">
			<h1 class="mb-2 text-3xl font-bold text-white">Aurora</h1>
			<p class="text-sm text-gray-400">Sign in to your Jellyfin server</p>
		</div>

		{#if error}
			<div
				in:fade
				class="mb-6 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-center text-sm font-medium text-red-400"
			>
				{error}
			</div>
		{/if}

		<div class="relative min-h-[200px]">
			{#if step === 1}
				<div
					in:fly={{ x: -20, duration: 300, delay: 150 }}
					out:fly={{ x: -20, duration: 150 }}
					class="absolute inset-0 flex flex-col justify-center"
				>
					<div class="mb-4">
						<label for="server" class="mb-2 block text-sm font-medium text-gray-300"
							>Server URL</label
						>
						<div class="relative">
							<div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
								<Server class="h-5 w-5 text-gray-500" />
							</div>
							<input
								id="server"
								type="url"
								bind:value={jellyfinServerUrl}
								onkeydown={(e) => e.key === 'Enter' && nextStep()}
								placeholder="http://192.168.1.100:8096"
								class="block w-full rounded-xl border border-white/10 bg-black/50 p-3 pl-10 text-white placeholder-gray-500 transition-colors focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
							/>
						</div>
					</div>

					<button
						onclick={nextStep}
						class="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 p-3 font-semibold text-white transition-all hover:bg-blue-500 active:scale-[0.98]"
					>
						Continue <ArrowRight class="h-5 w-5" />
					</button>
				</div>
			{:else}
				<div
					in:fly={{ x: 20, duration: 300, delay: 150 }}
					out:fly={{ x: 20, duration: 150 }}
					class="absolute inset-0 flex flex-col justify-center"
				>
					<div class="mb-2 flex items-center gap-2 text-sm text-gray-400">
						<button
							onclick={prevStep}
							class="-ml-1 rounded-md p-1 transition-colors hover:bg-white/10 hover:text-white"
						>
							<ChevronLeft class="h-4 w-4" />
						</button>
						<span class="truncate">{jellyfinServerUrl}</span>
					</div>

					<div class="mb-4 space-y-4">
						<div>
							<div class="relative">
								<div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
									<User class="h-5 w-5 text-gray-500" />
								</div>
								<input
									type="text"
									bind:value={username}
									onkeydown={(e) => e.key === 'Enter' && login()}
									placeholder="Username"
									class="block w-full rounded-xl border border-white/10 bg-black/50 p-3 pl-10 text-white placeholder-gray-500 transition-colors focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
								/>
							</div>
						</div>

						<div>
							<div class="relative">
								<div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
									<Lock class="h-5 w-5 text-gray-500" />
								</div>
								<input
									type="password"
									bind:value={password}
									onkeydown={(e) => e.key === 'Enter' && login()}
									placeholder="Password"
									class="block w-full rounded-xl border border-white/10 bg-black/50 p-3 pl-10 text-white placeholder-gray-500 transition-colors focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
								/>
							</div>
						</div>
					</div>

					<button
						onclick={login}
						disabled={loading}
						class="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 p-3 font-semibold text-white transition-all hover:bg-blue-500 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
					>
						{#if loading}
							<div
								class="h-5 w-5 animate-spin rounded-full border-2 border-white/20 border-t-white"
							></div>
						{:else}
							<LogIn class="h-5 w-5" /> Sign In
						{/if}
					</button>
				</div>
			{/if}
		</div>
	</div>
</div>
