import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { Hono } from "hono";
import { sendTelegramMessage, telegramMessageInputSchema } from "sent-core";

function createServer(botToken: string) {
	const server = new McpServer({
		name: "sent-remote",
		version: "0.0.0",
	});

	server.registerTool(
		"send-telegram-message",
		{
			title: "Send Message",
			description: "Tool used to send a message on Telegram",
			inputSchema: telegramMessageInputSchema.shape,
		},
		async ({ chatId, message }) => {
			if (!botToken) {
				throw new Error(
					"TELEGRAM_BOT_TOKEN is required. Configure it in your MCP connection",
				);
			}

			try {
				const result = await sendTelegramMessage({
					chatId,
					message,
					botToken,
				});

				return {
					content: [
						{
							type: "text",
							text: `Sent telegram message ${result.messageId} to chat ${result.chatId}`,
						},
					],
					structuredContent: result,
				};
			} catch (error) {
				const detail = error instanceof Error ? error.message : String(error);
				console.error(`Telegram API request failed: ${detail}`);
				return {
					content: [
						{
							type: "text",
							text: `Error: ${detail}`,
						},
					],
					isError: true,
				};
			}
		},
	);

	return server;
}

const app = new Hono();

app.post("/:botToken/mcp", async (c) => {
	const botToken = c.req.param("botToken");

	const server = createServer(botToken);

	const transport = new WebStandardStreamableHTTPServerTransport({
		sessionIdGenerator: undefined,
		enableJsonResponse: true,
	});

	await server.connect(transport);

	try {
		return await transport.handleRequest(c.req.raw);
	} finally {
		await server.close();
	}
});

app.notFound((c) => {
	return c.json(
		{
			error: "Not found",
		},
		404,
	);
});

const port = Number(process.env.PORT ?? 3000);

export default {
	port,
	fetch: app.fetch,
};
