import { useAppTheme } from "@utils/useAppTheme"
import type { ReactNode } from "react"
import { ScrollView, View } from "react-native"
import { Text } from "react-native-paper"
import { SafeAreaView } from "react-native-safe-area-context"

type PolicySectionProps = {
	title: string
	children: ReactNode
}

function PolicySection({ title, children }: PolicySectionProps) {
	const theme = useAppTheme()

	return (
		<View style={{ gap: 6 }}>
			<Text
				variant="titleMedium"
				style={{ color: theme.colors.onSurface, fontWeight: "700" }}
			>
				{title}
			</Text>
			{children}
		</View>
	)
}

function PolicyParagraph({ children }: { children: ReactNode }) {
	const theme = useAppTheme()

	return (
		<Text
			variant="bodyMedium"
			style={{ color: theme.colors.onSurfaceVariant, lineHeight: 22 }}
		>
			{children}
		</Text>
	)
}

export default function PrivacyPolicyScreen() {
	const theme = useAppTheme()

	return (
		<SafeAreaView
			style={{ flex: 1, backgroundColor: theme.colors.background }}
			edges={["bottom"]}
		>
			<ScrollView
				contentContainerStyle={{
					padding: 20,
					paddingBottom: 40,
					gap: 18,
				}}
			>
				<Text variant="headlineMedium" style={{ fontWeight: "700" }}>
					Política de privacidad de Vicugna
				</Text>
				<PolicyParagraph>
					Vigente desde el 14 de diciembre de 2026
				</PolicyParagraph>
				<PolicyParagraph>
					Esta política explica cómo la aplicación Android y el sitio
					de Vicugna tratan la información. Para consultas de
					privacidad, escribe a dmaydanadev@gmail.com.
				</PolicyParagraph>

				<PolicySection title="Información que tratamos">
					<PolicyParagraph>
						• Cuenta: nombres, apellidos, teléfono, correo
						electrónico, rol y estado de la cuenta. Las contraseñas
						se guardan únicamente como hashes.
						{"\n"}• Permisos y trabajo de campo: asignaciones,
						comunidades, temporadas, números de permiso, fechas,
						horarios, coordenadas precisas, responsables y datos de
						manejo de vicuñas y fibra.
						{"\n"}• Participantes: nombres, apellidos, número de
						identidad, género, firma y notas.
						{"\n"}• Información técnica: sesión de autenticación,
						estado de conectividad y datos técnicos de las
						solicitudes, como la dirección IP, que pueden ser
						procesados por nuestros proveedores de infraestructura.
					</PolicyParagraph>
				</PolicySection>

				<PolicySection title="Cómo usamos la información">
					<PolicyParagraph>
						La usamos para autenticar usuarios, asignar permisos,
						registrar trabajo de campo, sincronizar dispositivos,
						resolver conflictos de sincronización, generar reportes,
						administrar el servicio y protegerlo contra uso
						indebido. Vicugna no vende datos personales ni contiene
						publicidad.
					</PolicyParagraph>
				</PolicySection>

				<PolicySection title="Ubicación">
					<PolicyParagraph>
						Vicugna solicita ubicación precisa solamente cuando el
						usuario pulsa la opción para completar coordenadas
						mediante GPS. No rastrea la ubicación en segundo plano.
					</PolicyParagraph>
				</PolicySection>

				<PolicySection title="Almacenamiento, sincronización y terceros">
					<PolicyParagraph>
						La aplicación guarda en el dispositivo los permisos
						descargados y los registros creados para permitir
						trabajo sin conexión. Al sincronizar, transmite esos
						registros cifrados en tránsito mediante HTTPS al
						servicio de Vicugna.
					</PolicyParagraph>
					<PolicyParagraph>
						Los administradores y usuarios autorizados de la
						organización pueden acceder a la información necesaria
						para sus funciones. Render y Neon procesan información
						para alojar el servicio y la base de datos. Expo y
						Google Play pueden procesar información técnica
						necesaria para distribuir y actualizar la aplicación.
						Estos proveedores pueden procesar datos fuera de Bolivia
						y actúan bajo sus propias condiciones y medidas de
						seguridad.
					</PolicyParagraph>
				</PolicySection>

				<PolicySection title="Seguridad">
					<PolicyParagraph>
						Aplicamos controles de acceso, contraseñas con hash,
						conexiones HTTPS y almacenamiento protegido por el
						sistema operativo para la sesión móvil. Ningún sistema
						es completamente infalible, pero limitamos el acceso y
						la información tratada a lo necesario para operar
						Vicugna.
					</PolicyParagraph>
				</PolicySection>

				<PolicySection title="Conservación y eliminación">
					<PolicyParagraph>
						Conservamos los datos de cuenta mientras sean necesarios
						para brindar y administrar el servicio. Los registros de
						permisos y trabajo de campo pueden conservarse como
						registros institucionales y operativos aun después de
						desactivar una cuenta. Para solicitar acceso, corrección
						o eliminación de datos personales, escribe a
						dmaydanadev@gmail.com. Evaluaremos la solicitud y
						eliminaremos o corregiremos la información cuando no
						exista una obligación institucional o legal de
						conservarla.
					</PolicyParagraph>
				</PolicySection>

				<PolicySection title="Cambios">
					<PolicyParagraph>
						Actualizaremos esta política cuando cambie de forma
						relevante el tratamiento de información. La versión
						vigente siempre estará disponible en el sitio y dentro
						de la aplicación.
					</PolicyParagraph>
				</PolicySection>
			</ScrollView>
		</SafeAreaView>
	)
}
