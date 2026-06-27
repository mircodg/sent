import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { sendTelegramMessage, telegramMessageInputSchema } from "sent-core";

const server = new McpServer({
	name: "sent-local-mcp",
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
		const token = process.env.TELEGRAM_BOT_TOKEN;

		if (!token) {
			throw new Error(
				"TELEGRAM_BOT_TOKEN is required. Configure it in your MCP client environment",
			);
		}

		try {
			const result = await sendTelegramMessage({
				chatId,
				message,
				botToken: token,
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

const transport = new StdioServerTransport();

await server.connect(transport);
