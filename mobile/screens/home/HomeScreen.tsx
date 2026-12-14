import {
	AccentCard,
	DevSeedFab,
	HomeUserHeader,
	PermitStatusIndicator,
} from "@components"
import { useLoadPermits, useReadPermits } from "@hooks"
import { useMobileAuthStore } from "@utils/auth-store"
import { ROUTES } from "@utils/constants"
import { getCommunityName } from "@utils/regionals"
import { useAppTheme } from "@utils/useAppTheme"
import { router, useFocusEffect } from "expo-router"
import { useCallback, useEffect, useRef, useState } from "react"
import { Alert, BackHandler, FlatList, View } from "react-native"
import {
	ActivityIndicator,
	Button,
	Dialog,
	Icon,
	Portal,
	Snackbar,
	Text,
} from "react-native-paper"
import { SafeAreaView } from "react-native-safe-area-context"
import { useShallow } from "zustand/react/shallow"

const permitStepLabel = {
	ready: "pendiente",
	done: "completado",
	disabled: "bloqueado",
}

export default function NativeHomeScreen() {
	const theme = useAppTheme()
	const conflictChoiceInProgress = useRef<string | null>(null)
	const [isRefreshCoolingDown, setIsRefreshCoolingDown] = useState(false)
	const [feedback, setFeedback] = useState<{
		message: string
		type: "success" | "error"
	} | null>(null)
	const [refreshConflictError, setRefreshConflictError] = useState<{
		permitId: string
		message: string
	} | null>(null)
	const { user, isAuthenticated, logout } = useMobileAuthStore(
		useShallow((state) => ({
			user: state.user,
			isAuthenticated: state.isAuthenticated,
			logout: state.logout,
		})),
	)
	const { data: permits, loading } = useReadPermits()
	const {
		loadPermits,
		loadingPermits,
		currentRefreshConflict,
		dismissRefreshConflict,
		replaceRefreshConflictWithServerCopy,
	} = useLoadPermits()

	const isPermitListLoading = loading || loadingPermits

	useFocusEffect(
		useCallback(() => {
			const subscription = BackHandler.addEventListener(
				"hardwareBackPress",
				() => {
					BackHandler.exitApp()
					return true
				},
			)

			return () => subscription.remove()
		}, []),
	)

	const onManualRefresh = async () => {
		if (loadingPermits || isRefreshCoolingDown) return

		setRefreshConflictError(null)
		const result = await loadPermits()

		if (!result.ok) {
			setFeedback({ message: result.error, type: "error" })
			return
		}

		setFeedback({
			message: "Permisos actualizados",
			type: "success",
		})
		setIsRefreshCoolingDown(true)
	}

	const onKeepLocalConflict = () => {
		if (!currentRefreshConflict || conflictChoiceInProgress.current) return
		conflictChoiceInProgress.current = currentRefreshConflict.permitId
		setRefreshConflictError(null)
		dismissRefreshConflict(currentRefreshConflict.permitId)
	}

	const onReplaceRefreshConflict = async () => {
		if (!currentRefreshConflict || conflictChoiceInProgress.current) return
		conflictChoiceInProgress.current = currentRefreshConflict.permitId

		setRefreshConflictError(null)
		const result = await replaceRefreshConflictWithServerCopy(
			currentRefreshConflict.permitId,
		)
		if (result.ok) {
			setFeedback({
				message: "Se guardaron los datos del servidor",
				type: "success",
			})
			return
		}

		conflictChoiceInProgress.current = null
		setRefreshConflictError({
			permitId: currentRefreshConflict.permitId,
			message: result.error,
		})
	}

	const onGoToLogin = () => {
		router.replace(ROUTES.LOGIN)
	}

	const onOpenPrivacyPolicy = () => {
		router.push(ROUTES.PRIVACY)
	}

	useEffect(() => {
		if (!isAuthenticated) return

		const loadInitialPermits = async () => {
			setRefreshConflictError(null)
			const result = await loadPermits()

			if (!result.ok) {
				setFeedback({ message: result.error, type: "error" })
			}
		}

		void loadInitialPermits()
	}, [isAuthenticated, loadPermits])

	useEffect(() => {
		if (!isRefreshCoolingDown) return

		const cooldown = setTimeout(() => {
			setIsRefreshCoolingDown(false)
		}, 10_000)

		return () => clearTimeout(cooldown)
	}, [isRefreshCoolingDown])

	useEffect(() => {
		if (
			conflictChoiceInProgress.current !== null &&
			conflictChoiceInProgress.current !==
				currentRefreshConflict?.permitId
		) {
			conflictChoiceInProgress.current = null
		}
	}, [currentRefreshConflict?.permitId])

	return (
		<SafeAreaView
			style={{ flex: 1, backgroundColor: theme.colors.background }}
		>
			<FlatList
				data={permits}
				keyExtractor={(item) => item.id}
				contentContainerStyle={{
					padding: 16,
					paddingBottom: 32,
					gap: 10,
					flexGrow: 1,
				}}
				ListHeaderComponent={
					<View style={{ gap: 10 }}>
						<HomeUserHeader
							user={isAuthenticated ? user : null}
							onLogin={onGoToLogin}
							onLogout={logout}
							onPrivacyPolicy={onOpenPrivacyPolicy}
						/>
						{isAuthenticated ? (
							<Button
								mode="outlined"
								icon="refresh"
								contentStyle={{ height: 48 }}
								onPress={onManualRefresh}
								loading={loadingPermits}
								disabled={
									loadingPermits || isRefreshCoolingDown
								}
							>
								{isRefreshCoolingDown
									? "Permisos actualizados"
									: "Actualizar permisos"}
							</Button>
						) : (
							<View
								style={{
									height: 50,
									flexDirection: "row",
									alignItems: "center",
									gap: 8,
									paddingHorizontal: 12,
								}}
							>
								<Text
									variant="bodySmall"
									style={{
										flex: 1,
										textAlign: "center",
										color: theme.colors.onSurfaceVariant,
									}}
								>
									Los datos que registre quedarán guardados en
									el dispositivo. Para sincronizarlos, inicie
									sesión.
								</Text>
							</View>
						)}
					</View>
				}
				ListEmptyComponent={
					<View
						style={{
							flex: 1,
							alignItems: "center",
							justifyContent: "center",
							paddingBottom: 64,
							gap: 12,
						}}
					>
						{isPermitListLoading ? (
							<ActivityIndicator animating size="large" />
						) : (
							<Icon
								source="file-document-outline"
								size={40}
								color={theme.colors.outline}
							/>
						)}
						<Text variant="bodyLarge">
							{isPermitListLoading
								? "Cargando permisos..."
								: "No hay permisos disponibles."}
						</Text>
					</View>
				}
				renderItem={({ item: permit }) => (
					<AccentCard
						accessibilityLabel={`Permiso ${permit.permitNumber}, comunidad ${getCommunityName(permit.communityId)}. Participantes: ${permitStepLabel[permit.participantsStatus]}. Esquila: ${permitStepLabel[permit.shearingStatus]}. Registro de fibra: ${permitStepLabel[permit.cleaningStatus]}.${permit.syncPending ? " Envío pendiente." : ""} Abrir permiso`}
						accent={
							permit.syncStatus === "synced"
								? theme.colors.custom.green
								: theme.colors.custom.mutedSurface
						}
						prefix={
							<Icon
								source="file-key-outline"
								size={20}
								color={
									permit.syncStatus === "synced"
										? theme.colors.custom.white
										: theme.colors.onSurfaceVariant
								}
							/>
						}
						style={{ marginBottom: 10 }}
						onLongPress={() =>
							Alert.alert(
								"Información del permiso",
								`${permit.permitNumber}\n\n${getCommunityName(permit.communityId)}`,
							)
						}
						onPress={() =>
							router.push(
								ROUTES.OVERVIEW({
									permitId: permit.id,
									permitNumber: permit.permitNumber,
								}),
							)
						}
					>
						<View
							style={{
								flexDirection: "row",
								alignItems: "center",
								paddingVertical: 10,
								paddingHorizontal: 12,
							}}
						>
							<View
								style={{
									width: "40%",
									gap: 2,
								}}
							>
								<Text
									variant="titleMedium"
									numberOfLines={1}
									ellipsizeMode="tail"
								>
									{permit.permitNumber}
								</Text>
								<Text
									variant="bodyMedium"
									numberOfLines={1}
									ellipsizeMode="tail"
								>
									{getCommunityName(permit.communityId)}
								</Text>
							</View>
							<PermitStatusIndicator
								participantsStatus={permit.participantsStatus}
								shearingStatus={permit.shearingStatus}
								cleaningStatus={permit.cleaningStatus}
							/>
							<View
								style={{
									width: "15%",
									height: 26,
									alignItems: "flex-end",
									justifyContent: "center",
								}}
							>
								{permit.syncPending ? (
									<Icon
										source="cloud-alert-outline"
										size={26}
										color={theme.colors.error}
									/>
								) : permit.syncStatus === "synced" ? (
									<Icon
										source="cloud-check-outline"
										size={26}
										color={theme.colors.custom.green}
									/>
								) : permit.syncStatus === "reopened" ? (
									<Icon
										source="lock-open-variant-outline"
										size={26}
										color={theme.colors.primary}
									/>
								) : null}
							</View>
						</View>
					</AccentCard>
				)}
			/>
			<DevSeedFab permits={permits} />
			<Snackbar
				visible={feedback !== null}
				onDismiss={() => setFeedback(null)}
				duration={3500}
				style={{
					backgroundColor:
						feedback?.type === "error"
							? theme.colors.error
							: theme.colors.inverseSurface,
				}}
				action={{
					label: "Cerrar",
					textColor:
						feedback?.type === "error"
							? theme.colors.onError
							: theme.colors.inverseOnSurface,
					onPress: () => setFeedback(null),
				}}
			>
				<Text
					style={{
						color:
							feedback?.type === "error"
								? theme.colors.onError
								: theme.colors.inverseOnSurface,
					}}
				>
					{feedback?.message}
				</Text>
			</Snackbar>
			<Portal>
				<Dialog
					visible={currentRefreshConflict !== null}
					dismissable={false}
				>
					<Dialog.Title>
						Hay datos distintos en el servidor
					</Dialog.Title>
					<Dialog.Content>
						<Text variant="bodyMedium">
							El permiso {currentRefreshConflict?.permitNumber}{" "}
							tiene otros datos en el servidor. Si reemplazas, se
							borrarán los datos guardados en este dispositivo.
						</Text>
						{refreshConflictError &&
							refreshConflictError.permitId ===
								currentRefreshConflict?.permitId && (
								<Text
									variant="bodyMedium"
									style={{
										color: theme.colors.error,
										marginTop: 12,
									}}
								>
									{refreshConflictError.message}
								</Text>
							)}
					</Dialog.Content>
					<Dialog.Actions>
						<Button
							onPress={onKeepLocalConflict}
							disabled={loadingPermits}
						>
							Conservar por ahora
						</Button>
						<Button
							onPress={onReplaceRefreshConflict}
							loading={loadingPermits}
							disabled={loadingPermits}
						>
							Usar datos del servidor
						</Button>
					</Dialog.Actions>
				</Dialog>
			</Portal>
		</SafeAreaView>
	)
}
