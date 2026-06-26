import { Command } from "commander";
import { sendTelegramMessage } from "sent-core";

const program = new Command();

program
	.name("sent")
	.description("sent CLI")
	.command("telegram")
	.description("Send a telegram message")
	.argument("<chatId>", "Telegram Chat Id")
	.argument("<message>", "Text message to send")
	.action(async (chatId: string, message: string) => {
		const token = process.env.TELEGRAM_BOT_TOKEN;

		if (!chatId) {
			console.error("Missing Telegram Chat ID.");
			process.exit(1);
		}

		if (!message) {
			console.error("Missing Telegram message text.");
			process.exit(1);
		}

		if (!token) {
			console.error("Missing TELEGRAM_BOT_TOKEN enviroment variable");
			process.exit(1);
		}

		try {
			const result = await sendTelegramMessage({
				chatId,
				message,
				botToken: token,
			});

			console.log(`Sent Telegram message to chat ${result.chatId}`);
			console.log(`Telegram message ID: ${result.messageId}`);
		} catch (error) {
			const detail = error instanceof Error ? error.message : String(error);
			console.error(`Telegram API request failed: ${detail}`);
			process.exit(1);
		}
	});

program.parseAsync(process.argv);
