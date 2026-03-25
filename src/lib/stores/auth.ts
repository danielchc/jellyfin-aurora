import { writable, derived, get } from 'svelte/store';

export interface AuthState {
	serverUrl: string | null;
	token: string | null;
	user: any | null;
}

function createAuthStore() {
	const { subscribe, set, update } = writable<AuthState>({
		serverUrl: null,
		token: null,
		user: null
	});

	return {
		subscribe,

		init() {
			if (typeof localStorage === 'undefined') return;
			const serverUrl = localStorage.getItem('aurora_server_url');
			const token = localStorage.getItem('aurora_token');
			const userRaw = localStorage.getItem('aurora_user');
			const user = userRaw ? JSON.parse(userRaw) : null;
			set({ serverUrl, token, user });
		},

		async login(serverUrl: string, username: string, password: string) {
			serverUrl = serverUrl.replace(/\/$/, ''); // Remove trailing slash if present
			const res = await fetch(`${serverUrl}/Users/AuthenticateByName`, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					'X-Emby-Authorization':
						'MediaBrowser Client="Aurora", Device="Web", DeviceId="browser", Version="1.0.0"'
				},
				body: JSON.stringify({ Username: username, Pw: password })
			});

			if (!res.ok) {
				throw new Error('Invalid credentials');
			}

			const data = await res.json();

			localStorage.setItem('aurora_server_url', serverUrl);
			localStorage.setItem('aurora_token', data.AccessToken);
			localStorage.setItem('aurora_user', JSON.stringify(data.User));

			set({ serverUrl, token: data.AccessToken, user: data.User });
		},

		logout() {
			localStorage.removeItem('aurora_token');
			localStorage.removeItem('aurora_user');
			const serverUrl = localStorage.getItem('aurora_server_url');
			set({ serverUrl, token: null, user: null });
		}
	};
}

export const authStore = createAuthStore();
export const isAuthenticated = derived(authStore, ($auth) => !!$auth.token);
