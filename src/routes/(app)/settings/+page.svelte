<script lang="ts">
	import { authStore } from '$lib/stores/auth';
	import {
		PlayCircle,
		Monitor,
		Shield,
		HelpCircle,
		ChevronRight,
		LogOut,
		Check
	} from 'lucide-svelte';
	import { goto } from '$app/navigation';
	import { fly } from 'svelte/transition';

	// Static mockup settings state
	let autoplay = true;
	let preferDirectPlay = true;
	let highQualityMode = false;

	const settingsSections = [
		{
			title: 'Playback',
			icon: PlayCircle,
			items: [
				{
					id: 'autoplay',
					label: 'Autoplay next episode',
					description: 'Automatically play the next episode when the current one ends.',
					type: 'toggle',
					value: autoplay as any,
					options: [],
					onChange: () => (autoplay = !autoplay)
				},
				{
					id: 'preferDirectPlay',
					label: 'Prefer Direct Play',
					description: 'Attempt to play media without transcoding if supported by browser.',
					type: 'toggle',
					value: preferDirectPlay as any,
					options: [],
					onChange: () => (preferDirectPlay = !preferDirectPlay)
				},
				{
					id: 'quality',
					label: 'Streaming Quality',
					description: 'Max allowed bitrate for remote streaming.',
					type: 'select',
					value: '10 Mbps (1080p)' as any,
					options: ['3 Mbps (720p)', '10 Mbps (1080p)', '25 Mbps (4K)', 'Maximum'],
					onChange: () => {}
				}
			]
		},
		{
			title: 'Appearance',
			icon: Monitor,
			items: [
				{
					id: 'theme',
					label: 'Theme',
					description: 'Choose the visual theme for Aurora.',
					type: 'select',
					value: 'Dark' as any,
					options: ['Dark', 'Light', 'System Default'],
					onChange: () => {}
				},
				{
					id: 'highQualityMode',
					label: 'High Quality Assets',
					description: 'Load uncompressed backdrops and logos (uses more data).',
					type: 'toggle',
					value: highQualityMode as any,
					options: [],
					onChange: () => (highQualityMode = !highQualityMode)
				}
			]
		},
		{
			title: 'Account & Privacy',
			icon: Shield,
			items: [
				{
					id: 'syncPlay',
					label: 'SyncPlay',
					description: 'Allow other users to invite you to synchronized playback sessions.',
					type: 'toggle',
					value: true as any,
					options: [],
					onChange: () => {}
				},
				{
					id: 'hideProfile',
					label: 'Private Profile',
					description: 'Hide your watch history from other users on this server.',
					type: 'toggle',
					value: false as any,
					options: [],
					onChange: () => {}
				}
			]
		}
	];

	function logout() {
		authStore.logout();
		goto('/login');
	}
</script>

<svelte:head>
	<title>Settings — Aurora</title>
</svelte:head>

<section class="min-h-screen bg-[#0d0d0f] pt-24 pb-32 text-white">
	<div class="mx-auto max-w-4xl px-6 sm:px-10">
		<div in:fly={{ y: 20, duration: 400 }}>
			<h1 class="text-3xl font-black tracking-tight sm:text-4xl">Settings</h1>
			<p class="mt-2 text-gray-400">Manage your playback preferences and app appearance.</p>
		</div>

		<div class="mt-10 flex flex-col gap-10">
			{#each settingsSections as section, i}
				<div
					class="overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md"
					in:fly={{ y: 20, duration: 400, delay: 100 + i * 50 }}
				>
					<div class="flex items-center gap-3 border-b border-white/10 bg-white/5 px-6 py-4">
						<section.icon class="h-5 w-5 text-indigo-400" />
						<h2 class="text-lg font-bold">{section.title}</h2>
					</div>

					<div class="divide-y divide-white/5">
						{#each section.items as item}
							<div class="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
								<div class="pr-8">
									<h3 class="font-medium text-white">{item.label}</h3>
									<p class="mt-1 text-sm text-gray-400">{item.description}</p>
								</div>

								<div class="mt-3 shrink-0 sm:mt-0">
									{#if item.type === 'toggle'}
										<!-- Basic custom toggle switch -->
										<button
											class={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 ease-in-out focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-[#0d0d0f] focus:outline-none ${item.value ? 'bg-indigo-500' : 'bg-white/20'}`}
											role="switch"
											aria-checked={item.value}
											onclick={item.onChange}
										>
											<span class="sr-only">Toggle {item.label}</span>
											<span
												class={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition duration-200 ease-in-out ${item.value ? 'translate-x-6' : 'translate-x-1'}`}
											></span>
										</button>
									{:else if item.type === 'select'}
										<select
											class="block w-full max-w-[200px] cursor-pointer rounded-lg border border-white/10 bg-[#151518] px-4 py-2 text-sm text-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
										>
											{#each item.options ?? [] as option}
												<option value={option} selected={option === item.value}>{option}</option>
											{/each}
										</select>
									{/if}
								</div>
							</div>
						{/each}
					</div>
				</div>
			{/each}

			<div
				class="overflow-hidden rounded-2xl border border-red-500/20 bg-red-500/5 backdrop-blur-md"
				in:fly={{ y: 20, duration: 400, delay: 300 }}
			>
				<div class="p-6">
					<h3 class="font-bold text-red-500">Sign Out</h3>
					<p class="mt-1 text-sm text-gray-400">
						Sign out of Aurora on this device. You will need to re-authenticate with Jellyfin.
					</p>
					<button
						class="mt-4 flex items-center gap-2 rounded-lg bg-red-500/10 px-6 py-2.5 text-sm font-semibold text-red-500 transition-colors hover:bg-red-500/20"
						onclick={logout}
					>
						<LogOut class="h-4 w-4" />
						Sign Out
					</button>
				</div>
			</div>
		</div>
	</div>
</section>
