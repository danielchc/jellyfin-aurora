<script lang="ts">
	import { page } from '$app/stores';
	import { jellyfinApi } from '$lib/api/jellyfin';
	import type { JellyfinBaseItem } from '$lib/types/jellyfin';
	import { onMount, onDestroy } from 'svelte';
	import { ArrowLeft, Play, Pause, Maximize, Volume2, VolumeX, Settings } from 'lucide-svelte';
	import { goto } from '$app/navigation';
	import { get } from 'svelte/store';
	import { authStore } from '$lib/stores/auth';

	export let data: { id: string };

	let mediaItem: JellyfinBaseItem | null = null;
	let loading = true;
	let error = '';

	let videoElement: HTMLVideoElement;
	let isPlaying = true;
	let showControls = true;
	let controlsTimeout: ReturnType<typeof setTimeout>;

	let streamUrl = '';
	let logoUrl = '';

	let currentTime = 0;
	let duration = 0;
	let volume = 1;
	let muted = false;
	let isScrubbing = false;

	function formatTime(seconds: number): string {
		if (isNaN(seconds)) return '0:00';
		const h = Math.floor(seconds / 3600);
		const m = Math.floor((seconds % 3600) / 60);
		const s = Math.floor(seconds % 60);

		if (h > 0) {
			return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
		}
		return `${m}:${s.toString().padStart(2, '0')}`;
	}

	function handleSeek(e: Event) {
		const target = e.target as HTMLInputElement;
		const val = parseFloat(target.value);
		if (videoElement) {
			videoElement.currentTime = val;
		}
	}

	function handleVolume(e: Event) {
		const target = e.target as HTMLInputElement;
		const val = parseFloat(target.value);
		if (videoElement) {
			videoElement.volume = val;
			if (val > 0) muted = false;
		}
	}

	function toggleMute() {
		muted = !muted;
	}

	function getStreamUrl(itemId: string) {
		const { token, serverUrl } = get(authStore);
		if (!token || !serverUrl) return '';

		// Use UniversalAudio/Video endpoint for maximum compatibility
		return `${serverUrl}/Videos/${itemId}/stream?static=true&api_key=${token}`;
	}

	onMount(async () => {
		try {
			mediaItem = await jellyfinApi.getItem(data.id);
			streamUrl = getStreamUrl(data.id);

			// Try getting logo for current item, or fallback to Series logo if episode
			if (mediaItem?.ImageTags?.hasOwnProperty('Logo')) {
				logoUrl = jellyfinApi.getImageUrl(mediaItem.Id, 'Logo');
			} else if (mediaItem?.ParentLogoItemId || mediaItem?.SeriesId) {
				const parentId = mediaItem.ParentLogoItemId || mediaItem.SeriesId;
				logoUrl = jellyfinApi.getImageUrl(parentId!, 'Logo');
			}

			startControlsTimer();
		} catch (err) {
			console.error('Failed to load media', err);
			error = 'Could not load video.';
		} finally {
			loading = false;
		}
	});

	onDestroy(() => {
		if (controlsTimeout) clearTimeout(controlsTimeout);
	});

	function handleMouseMove() {
		showControls = true;
		startControlsTimer();
	}

	function startControlsTimer() {
		if (controlsTimeout) clearTimeout(controlsTimeout);
		controlsTimeout = setTimeout(() => {
			if (isPlaying) showControls = false;
		}, 3000);
	}

	function togglePlay() {
		if (!videoElement) return;
		if (videoElement.paused) {
			videoElement.play();
			isPlaying = true;
		} else {
			videoElement.pause();
			isPlaying = false;
			showControls = true;
		}
	}

	function goBack() {
		if (document.fullscreenElement) {
			document.exitFullscreen();
		}
		history.back();
	}
</script>

<svelte:head>
	<title>{mediaItem ? `Playing: ${mediaItem.Name}` : 'Player - Aurora'}</title>
</svelte:head>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
	class="fixed inset-0 z-50 flex h-full w-full items-center justify-center bg-black"
	onmousemove={handleMouseMove}
	onmouseleave={() => (showControls = false)}
>
	{#if loading}
		<div class="h-12 w-12 animate-spin rounded-full border-4 border-white/10 border-t-white"></div>
	{:else if error}
		<div class="text-center text-white">
			<p class="mb-4 text-xl">{error}</p>
			<button
				onclick={goBack}
				class="rounded bg-white/20 px-4 py-2 transition-colors hover:bg-white/30">Go Back</button
			>
		</div>
	{:else}
		<!-- svelte-ignore a11y_media_has_caption -->
		<video
			bind:this={videoElement}
			src={streamUrl}
			bind:currentTime
			bind:duration
			bind:volume
			bind:muted
			class="h-full w-full object-contain"
			autoplay
			onplay={() => (isPlaying = true)}
			onpause={() => (isPlaying = false)}
			onclick={togglePlay}
		></video>

		<!-- Controls Overlay -->
		<div
			class="pointer-events-none absolute inset-0 flex flex-col justify-between transition-opacity duration-300 {showControls
				? 'opacity-100'
				: 'opacity-0'}"
		>
			<!-- Top Header Gradient -->
			<div
				class="pointer-events-auto flex items-start justify-between bg-linear-to-b from-black/80 to-transparent p-6 pt-12 sm:p-8"
			>
				<button
					onclick={goBack}
					class="flex h-12 w-12 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-md transition-colors hover:bg-white/20"
					aria-label="Go back"
				>
					<ArrowLeft class="h-6 w-6" />
				</button>
			</div>

			<!-- Interaction Area (invisible, catches clicks to play/pause) -->
			<!-- svelte-ignore a11y_click_events_have_key_events -->
			<!-- svelte-ignore a11y_no_static_element_interactions -->
			<div class="pointer-events-auto flex-1 cursor-pointer" onclick={togglePlay}></div>

			<!-- Bottom Controls Gradient -->
			<div
				class="pointer-events-auto relative bg-linear-to-t from-black/90 via-black/50 to-transparent px-6 pt-24 pb-8 sm:px-10"
			>
				<!-- Emby style logo bottom right/center -->
				<div class="text-white">
					{mediaItem?.Name}
				</div>
				<div class="mb-2 flex items-center gap-6 text-white">
					<!-- <button
						onclick={togglePlay}
						class="flex h-16 w-16 items-center justify-center rounded-full bg-white text-black transition-all hover:scale-110"
					>
						{#if isPlaying}
							<Pause class="h-8 w-8 fill-current" />
						{:else}
							<Play class="ml-1 h-8 w-8 fill-current" />
						{/if}
					</button> -->
				</div>

				<!-- Scrubber Bar -->
				<div class="mt-6 flex w-full items-center gap-4">
					<span class="w-12 text-right text-sm font-medium text-white"
						>{formatTime(currentTime)}</span
					>
					<div class="group relative flex-1">
						<input
							type="range"
							min="0"
							max={duration || 0}
							step="0.1"
							bind:value={currentTime}
							oninput={handleSeek}
							onmousedown={() => (isScrubbing = true)}
							onmouseup={() => (isScrubbing = false)}
							onmouseleave={() => (isScrubbing = false)}
							class="absolute inset-0 z-10 w-full cursor-pointer opacity-0"
						/>
						<div class="relative h-1.5 w-full rounded-full bg-white/20">
							<div
								class="absolute top-0 left-0 h-full rounded-full bg-blue-500"
								style="width: {(currentTime / (duration || 1)) * 100}%"
							></div>
							<div
								class="absolute top-1/2 h-4 w-4 rounded-full bg-white opacity-0 transition-opacity group-hover:opacity-100"
								style="left: {(currentTime / (duration || 1)) *
									100}%; transform: translate(-50%, -50%)"
							></div>
						</div>
					</div>
					<span class="w-12 text-sm font-medium text-white">{formatTime(duration)}</span>
				</div>

				<div class="mt-4 flex items-center justify-end gap-6 text-white">
					<div class="group relative flex items-center gap-2">
						<!-- svelte-ignore a11y_consider_explicit_label -->
						<button class="transition-colors hover:text-blue-400" onclick={toggleMute}>
							{#if muted || volume === 0}
								<VolumeX class="h-6 w-6" />
							{:else}
								<Volume2 class="h-6 w-6" />
							{/if}
						</button>
						<div
							class="flex w-24 items-center opacity-0 transition-opacity group-hover:opacity-100"
						>
							<input
								type="range"
								min="0"
								max="1"
								step="0.05"
								bind:value={volume}
								oninput={handleVolume}
								class="h-1.5 w-full cursor-pointer accent-blue-500"
							/>
						</div>
					</div>

					<button
						class="transition-colors hover:text-blue-400"
						aria-label="Toggle Fullscreen"
						onclick={() => {
							if (!document.fullscreenElement) {
								document.documentElement.requestFullscreen();
							} else {
								document.exitFullscreen();
							}
						}}><Maximize class="h-6 w-6" /></button
					>
				</div>
			</div>
		</div>
	{/if}
</div>
