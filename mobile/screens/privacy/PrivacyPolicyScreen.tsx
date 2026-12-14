import { useAppTheme } from "@utils/useAppTheme"
import { type ReactNode, useState } from "react"
import { ScrollView, View } from "react-native"
import { SegmentedButtons, Text } from "react-native-paper"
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
	const [language, setLanguage] = useState<"es" | "en">("es")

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
				<SegmentedButtons
					value={language}
					onValueChange={(value) => {
						if (value === "es" || value === "en") setLanguage(value)
					}}
					buttons={[
						{ value: "es", label: "Español" },
						{ value: "en", label: "English" },
					]}
				/>
				{language === "es" ? (
					<>
						<Text
							variant="headlineMedium"
							style={{ fontWeight: "700" }}
						>
							Política de privacidad de Vicugna
						</Text>
						<PolicyParagraph>
							Vigente desde el 14 de diciembre de 2026
						</PolicyParagraph>
						<PolicyParagraph>
							Vicugna es mantenida por Daniel Maydana Morales.
							Esta política explica cómo la aplicación Android y
							el sitio de Vicugna tratan la información. Para
							consultas de privacidad, escribe a
							maydanachi@gmail.com.
						</PolicyParagraph>

						<PolicySection title="Información que tratamos">
							<PolicyParagraph>
								• Cuenta: nombres, apellidos, teléfono, correo
								electrónico, rol y estado de la cuenta. Las
								contraseñas se guardan únicamente como hashes.
								{"\n"}• Permisos y trabajo de campo:
								asignaciones, comunidades, temporadas, números
								de permiso, fechas, horarios, coordenadas
								precisas, responsables y datos de manejo de
								vicuñas y fibra.
								{"\n"}• Participantes: nombres, apellidos,
								número de identidad, género, firma y notas.
								{"\n"}• Información técnica: sesión de
								autenticación, estado de conectividad y datos
								técnicos de las solicitudes, como la dirección
								IP, que pueden ser procesados por nuestros
								proveedores de infraestructura.
							</PolicyParagraph>
						</PolicySection>

						<PolicySection title="Cómo usamos la información">
							<PolicyParagraph>
								La usamos para autenticar usuarios, asignar
								permisos, registrar trabajo de campo,
								sincronizar dispositivos, resolver conflictos de
								sincronización, generar reportes, administrar el
								servicio y protegerlo contra uso indebido.
								Vicugna no vende datos personales ni contiene
								publicidad.
							</PolicyParagraph>
						</PolicySection>

						<PolicySection title="Ubicación">
							<PolicyParagraph>
								Vicugna solicita ubicación precisa solamente
								cuando el usuario pulsa la opción para completar
								coordenadas mediante GPS. No rastrea la
								ubicación en segundo plano.
							</PolicyParagraph>
						</PolicySection>

						<PolicySection title="Almacenamiento, sincronización y terceros">
							<PolicyParagraph>
								La aplicación guarda en el dispositivo los
								permisos descargados y los registros creados
								para permitir trabajo sin conexión. Al
								sincronizar, transmite esos registros cifrados
								en tránsito mediante HTTPS al servicio de
								Vicugna.
							</PolicyParagraph>
							<PolicyParagraph>
								Los administradores y usuarios autorizados de la
								organización pueden acceder a la información
								necesaria para sus funciones. Render y Neon
								procesan información para alojar el servicio y
								la base de datos. Expo y Google Play pueden
								procesar información técnica necesaria para
								distribuir y actualizar la aplicación. Estos
								proveedores pueden procesar datos fuera de
								Bolivia y actúan bajo sus propias condiciones y
								medidas de seguridad.
							</PolicyParagraph>
						</PolicySection>

						<PolicySection title="Seguridad">
							<PolicyParagraph>
								Aplicamos controles de acceso, contraseñas con
								hash, conexiones HTTPS y almacenamiento
								protegido por el sistema operativo para la
								sesión móvil. Ningún sistema es completamente
								infalible, pero limitamos el acceso y la
								información tratada a lo necesario para operar
								Vicugna.
							</PolicyParagraph>
						</PolicySection>

						<PolicySection title="Conservación y eliminación">
							<PolicyParagraph>
								Conservamos los datos de cuenta mientras sean
								necesarios para brindar y administrar el
								servicio. Los registros de permisos y trabajo de
								campo pueden conservarse como registros
								institucionales y operativos aun después de
								desactivar una cuenta. Para solicitar acceso,
								corrección o eliminación de datos personales,
								escribe a maydanachi@gmail.com. Evaluaremos la
								solicitud y eliminaremos o corregiremos la
								información cuando no exista una obligación
								institucional o legal de conservarla.
							</PolicyParagraph>
						</PolicySection>

						<PolicySection title="Cambios">
							<PolicyParagraph>
								Actualizaremos esta política cuando cambie de
								forma relevante el tratamiento de información.
								La versión vigente siempre estará disponible en
								el sitio y dentro de la aplicación.
							</PolicyParagraph>
						</PolicySection>
					</>
				) : (
					<>
						<Text
							variant="headlineMedium"
							style={{ fontWeight: "700" }}
						>
							Vicugna Privacy Policy
						</Text>
						<PolicyParagraph>
							Effective December 14, 2026
						</PolicyParagraph>
						<PolicyParagraph>
							Vicugna is maintained by Daniel Maydana Morales.
							This policy explains how the Vicugna Android
							application and website handle information. For
							privacy questions, contact maydanachi@gmail.com.
						</PolicyParagraph>

						<PolicySection title="Information we handle">
							<PolicyParagraph>
								• Account information: first and last names,
								phone number, email address, role, and account
								status. Passwords are stored only as hashes.
								{"\n"}• Permits and fieldwork: assignments,
								communities, seasons, permit numbers, dates,
								times, precise coordinates, responsible
								personnel, and vicuña and fiber-management data.
								{"\n"}• Participants: first and last names,
								identity number, gender, signature, and notes.
								{"\n"}• Technical information: authentication
								session, connectivity status, and technical
								request data, such as IP address, that may be
								processed by our infrastructure providers.
							</PolicyParagraph>
						</PolicySection>

						<PolicySection title="How we use information">
							<PolicyParagraph>
								We use it to authenticate users, assign permits,
								record fieldwork, synchronize devices, resolve
								synchronization conflicts, generate reports,
								administer the service, and protect it from
								misuse. Vicugna does not sell personal data or
								contain advertising.
							</PolicyParagraph>
						</PolicySection>

						<PolicySection title="Location">
							<PolicyParagraph>
								Vicugna requests precise location only when the
								user selects the option to fill coordinates
								using GPS. It does not track location in the
								background.
							</PolicyParagraph>
						</PolicySection>

						<PolicySection title="Storage, synchronization, and third parties">
							<PolicyParagraph>
								The application stores downloaded permits and
								created records on the device to support offline
								work. When synchronizing, it transmits those
								records to the Vicugna service using HTTPS
								encryption in transit.
							</PolicyParagraph>
							<PolicyParagraph>
								Authorized organization administrators and users
								can access information required for their
								responsibilities. Render and Neon process
								information to host the service and database.
								Expo and Google Play may process technical
								information required to distribute and update
								the application. These providers may process
								data outside Bolivia and operate under their own
								terms and security measures.
							</PolicyParagraph>
						</PolicySection>

						<PolicySection title="Security">
							<PolicyParagraph>
								We use access controls, hashed passwords, HTTPS
								connections, and operating-system-protected
								storage for the mobile session. No system is
								completely infallible, but we limit access and
								information handling to what is necessary to
								operate Vicugna.
							</PolicyParagraph>
						</PolicySection>

						<PolicySection title="Retention and deletion">
							<PolicyParagraph>
								We retain account data for as long as needed to
								provide and administer the service. Permit and
								fieldwork records may be retained as
								institutional and operational records after an
								account is deactivated. To request access to,
								correction of, or deletion of personal data,
								contact maydanachi@gmail.com. We will evaluate
								the request and delete or correct the
								information when no institutional or legal
								obligation requires its retention.
							</PolicyParagraph>
						</PolicySection>

						<PolicySection title="Changes">
							<PolicyParagraph>
								We will update this policy when our handling of
								information changes materially. The current
								version will always be available on the website
								and inside the application.
							</PolicyParagraph>
						</PolicySection>
					</>
				)}
			</ScrollView>
		</SafeAreaView>
	)
}
