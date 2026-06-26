import { Command } from "commander";

type TelegramResponse = {
	ok: boolean;
	result?: {
		message_id?: number;
	};
	description?: string;
};

const program = new Command();

// cli
program
	.name("sent")
	.description("sent CLI")
	.command("telegram")
	.description("Send a telegram message")
	.argument("<chatId>", "Telegram Chat Id")
	.argument("<message>", "Text message to send")
	.action(async (chatId: string, message: string) => {
		const token = process.env.TELEGRAM_BOT_TOKEN;

		if (!token) {
			console.error("Missing TELEGRAM_BOT_TOKEN environment variable");
			process.exit(1);
		}

		if (!chatId) {
			console.error("Missing Telegram Chat ID.");
			process.exit(1);
		}

		if (!message) {
			console.error("Missing message to send.");
			process.exit(1);
		}

		const response = await fetch(
			`https://api.telegram.org/bot${token}/sendMessage`,
			{
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({
					chat_id: chatId,
					text: message,
				}),
			},
		);

		const data = (await response.json()) as TelegramResponse;

		if (!response.ok || !data.ok) {
			const detail = data.description ?? response.statusText;
			console.error(`Telegram API request failed: ${detail}`);
			process.exit(1);
		}
	});

program.parseAsync(process.argv);
