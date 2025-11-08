import cors from "cors";
import express from "express";
import pinoHttp from "pino-http";
import { env } from "@/config/env";
import {
	errorHandler,
	notFoundHandler,
} from "@/interface/http/middleware/error-handler";
import routes from "@/interface/http/routes";

const app = express();

const HTTP_STATUS_CLIENT_ERROR = 400;
const HTTP_STATUS_SERVER_ERROR = 500;
const SHUTDOWN_TIMEOUT_MS = 10_000;

// Request logging
app.use(
	pinoHttp({ 
		customLogLevel: (_req, res, err) => {
			if (res.statusCode >= HTTP_STATUS_SERVER_ERROR || err) {
				return "error";
			}
			if (res.statusCode >= HTTP_STATUS_CLIENT_ERROR) {
				return "warn";
			}
			return "info";
		},
	}),
);

// CORS configuration
app.use(
	cors({
		origin: [
			"http://localhost:3000",
			"http://localhost:3001",
			env.FRONTEND_URL || "http://localhost:3000",
		],
		credentials: true,
		methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
		allowedHeaders: ["Content-Type", "Authorization"],
	}),
);

app.use(express.json({ limit: '10mb' })); // Increase limit for video generation
app.use(express.urlencoded({ extended: true, limit: '10mb' })); // Increase limit for video generation

app.use(routes);

app.use(notFoundHandler);
app.use(errorHandler);

const server = app.listen(env.PORT, () => {
	console.info({ port: env.PORT }, "Server started successfully");
});

const gracefulShutdown = (signal: string) => {
	console.info({ signal }, "Shutdown signal received");

	server.close(() => {
		console.info("HTTP server closed");
		process.exit(0);
	});

	setTimeout(() => {
		console.error("Forced shutdown after timeout");
		process.exit(1);
	}, SHUTDOWN_TIMEOUT_MS);
};

process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
process.on("SIGINT", () => gracefulShutdown("SIGINT"));

process.on("uncaughtException", (error) => {
	console.error({ error }, "Uncaught exception");
	process.exit(1);
});

process.on("unhandledRejection", (reason) => {
	console.error({ reason }, "Unhandled rejection");
	process.exit(1);
});
