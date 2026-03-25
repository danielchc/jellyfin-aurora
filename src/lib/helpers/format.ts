export function formatRuntime(ticks: number | undefined) {
	if (!ticks) return '';
	const mins = Math.round(ticks / 600_000_000);
	if (mins < 60) return `${mins}m`;
	return `${Math.floor(mins / 60)}h ${mins % 60}m`;
}

export function episodeTickerFormat(season: number | undefined, episode: number | undefined) {
	return `S${String(season).padStart(2, '0')}E${String(episode).padStart(2, '0')}`;
}
