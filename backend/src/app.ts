import path from "node:path"
import { env, isDatabaseConnectionError, pool } from "@config"
import connectPgSimple from "connect-pg-simple"
import cors from "cors"
import express, {
	type NextFunction,
	type Request,
	type Response,
} from "express"
import { rateLimit } from "express-rate-limit"
import session from "express-session"
import backendPackage from "../package.json"

import { mountAdmin, mountAdminAssets } from "./admin.server"
import { mobileInRoutes } from "./modules/mobile_in"
import { mobileOutRoutes } from "./modules/mobile_out"
import { mobileAuthRoutes } from "./modules/mobile-auth/mobile_auth.routes"

const srcDir = path.resolve(__dirname, "..", "src")
const PgSessionStore = connectPgSimple(session)
const rateLimitMessage =
	"Demasiadas solicitudes. Intenta de nuevo en un momento."

function sendRateLimitResponse(req: Request, res: Response) {
	if (requestPrefersHtml(req)) {
		res.status(429).send(rateLimitMessage)
		return
	}

	res.status(429).json({ message: rateLimitMessage })
}

function requestPrefersHtml(req: Request) {
	return req.accepts(["json", "html"]) === "html"
}

function sendErrorResponse(
	req: Request,
	res: Response,
	statusCode: 403 | 404 | 500,
) {
	if (requestPrefersHtml(req)) {
		res.status(statusCode).render("error", { statusCode })
		return
	}

	const message =
		statusCode === 403
			? "Acceso prohibido"
			: statusCode === 404
				? "Ruta no encontrada"
				: "Error interno del servidor"

	res.status(statusCode).json({ message })
}

const globalRateLimiter = rateLimit({
	windowMs: 60 * 1000,
	limit: 300,
	standardHeaders: "draft-8",
	legacyHeaders: false,
	handler: sendRateLimitResponse,
})

function rejectAmbiguousAdminPath(
	req: Request,
	res: Response,
	next: NextFunction,
) {
	const rawPath = req.originalUrl.split("?", 1)[0]
	let decodedPath: string

	try {
		decodedPath = decodeURIComponent(rawPath)
	} catch {
		res.status(400).send("Ruta administrativa no válida")
		return
	}

	if (
		decodedPath.startsWith("/admin/") &&
		decodedPath
			.split("/")
			.some((segment) => segment === "." || segment === "..")
	) {
		res.status(400).send("Ruta administrativa no válida")
		return
	}

	next()
}

const loginRateLimiter = rateLimit({
	windowMs: 15 * 60 * 1000,
	limit: 5,
	standardHeaders: "draft-8",
	legacyHeaders: false,
	skipSuccessfulRequests: true,
	handler: sendRateLimitResponse,
})

export async function createApp() {
	const app = express()

	app.locals.faviconPath =
		env.nodeEnv === "development" ? "/favicon-dev.png" : "/favicon.png"
	app.locals.appVersion = backendPackage.version
	app.set("trust proxy", 1)
	app.use(rejectAmbiguousAdminPath)
	mountAdminAssets(app)
	app.use(globalRateLimiter)
	app.post(
		["/admin/login", "/admin/login.data", "/mobile/auth/login"],
		loginRateLimiter,
	)
	app.use(cors())
	app.use(
		session({
			store: new PgSessionStore({
				pool,
			}),
			secret: env.adminAuthSecret,
			resave: false,
			saveUninitialized: false,
			cookie: {
				httpOnly: true,
				sameSite: "lax",
				secure: env.nodeEnv === "production",
				maxAge: 1000 * 60 * 60 * 12,
			},
		}),
	)
	app.set("views", path.join(srcDir, "views"))
	app.set("view engine", "ejs")
	app.use(express.static(path.join(srcDir, "public")))
	await mountAdmin(app)
	app.use(express.json({ limit: "10mb" }))
	app.use(express.urlencoded({ extended: false, limit: "10mb" }))
	app.use("/mobile/auth", mobileAuthRoutes)
	app.use("/mobile", mobileOutRoutes)
	app.use("/permits", mobileInRoutes)

	app.get("/", (_req: Request, res: Response) => {
		res.render("app-home", {
			pageTitle: "Vicugna App",
			androidDownloadUrl: env.androidDownloadUrl,
		})
	})

	app.get("/privacy", (_req: Request, res: Response) => {
		res.render("privacy", {
			pageTitle: "Política de privacidad | Vicugna",
			language: "es",
		})
	})

	app.get("/privacy/en", (_req: Request, res: Response) => {
		res.render("privacy", {
			pageTitle: "Privacy Policy | Vicugna",
			language: "en",
		})
	})

	app.use(
		(error: unknown, req: Request, res: Response, next: NextFunction) => {
			if (res.headersSent) {
				next(error)
				return
			}
			if (error instanceof SyntaxError && "body" in error) {
				res.status(400).json({
					ok: false,
					error: "El cuerpo de la solicitud no es válido",
				})
				return
			}

			if (!isDatabaseConnectionError(error)) {
				next(error)
				return
			}

			if (req.accepts("html")) {
				res.status(503).send(
					"Base de datos no disponible. Intenta de nuevo en un momento.",
				)
				return
			}

			res.status(503).json({
				message:
					"Base de datos no disponible. Intenta de nuevo en un momento.",
			})
		},
	)

	app.use((req: Request, res: Response) => {
		sendErrorResponse(req, res, 404)
	})

	app.use(
		(error: unknown, req: Request, res: Response, _next: NextFunction) => {
			console.error("Unhandled request error", error)
			sendErrorResponse(req, res, 500)
		},
	)

	return app
}
