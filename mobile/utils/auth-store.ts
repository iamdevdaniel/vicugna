import { login as loginRequest } from "@api"
import type { MobileAuthUser } from "@definitions/types"
import AsyncStorage from "@react-native-async-storage/async-storage"
import * as SecureStore from "expo-secure-store"
import { create } from "zustand"
import {
	createJSONStorage,
	persist,
	type StateStorage,
} from "zustand/middleware"

const AUTH_STORAGE_KEY = "vicugna-mobile-auth"

const secureAuthStorage: StateStorage = {
	getItem: async (key) => {
		const secureSession = await SecureStore.getItemAsync(key)

		if (secureSession) {
			await AsyncStorage.removeItem(key)
			return secureSession
		}

		const legacySession = await AsyncStorage.getItem(key)
		if (!legacySession) return null

		await SecureStore.setItemAsync(key, legacySession)
		await AsyncStorage.removeItem(key)
		return legacySession
	},
	setItem: async (key, value) => {
		await SecureStore.setItemAsync(key, value)
		await AsyncStorage.removeItem(key)
	},
	removeItem: async (key) => {
		await SecureStore.deleteItemAsync(key)
		await AsyncStorage.removeItem(key)
	},
}

type MobileAuthState = {
	token: string | null
	expiresAt: string | null
	user: MobileAuthUser | null
	localDataUserId: string | null
	isAuthenticated: boolean
	error: string | null
	isHydrated: boolean
	isLoggingIn: boolean
	setHydrated: (value: boolean) => void
	login: (email: string, password: string) => Promise<boolean>
	logout: () => void
	clearError: () => void
}

export const useMobileAuthStore = create<MobileAuthState>()(
	persist(
		(set) => ({
			token: null,
			expiresAt: null,
			user: null,
			localDataUserId: null,
			isAuthenticated: false,
			error: null,
			isHydrated: false,
			isLoggingIn: false,
			setHydrated: (value) =>
				set((state) => ({
					isHydrated: value,
					localDataUserId:
						state.localDataUserId ?? state.user?.id ?? null,
				})),
			login: async (email, password) => {
				set({ isLoggingIn: true, error: null })

				try {
					const payload = await loginRequest(email, password)

					set({
						token: payload.token,
						expiresAt: payload.expiresAt,
						user: payload.user,
						localDataUserId: payload.user.id,
						isAuthenticated: true,
						error: null,
						isLoggingIn: false,
					})
					return true
				} catch (error) {
					set({
						error:
							error instanceof Error
								? error.message
								: "No se pudo conectar con el servidor",
						isLoggingIn: false,
					})
					return false
				}
			},
			logout: () =>
				set({
					token: null,
					expiresAt: null,
					user: null,
					isAuthenticated: false,
					error: null,
				}),
			clearError: () => set({ error: null }),
		}),
		{
			name: AUTH_STORAGE_KEY,
			storage: createJSONStorage(() => secureAuthStorage),
			partialize: (state) => ({
				token: state.token,
				expiresAt: state.expiresAt,
				user: state.user,
				localDataUserId: state.localDataUserId,
				isAuthenticated: state.isAuthenticated,
			}),
			onRehydrateStorage: () => (state) => {
				state?.clearError()
				state?.setHydrated(true)
			},
		},
	),
)
