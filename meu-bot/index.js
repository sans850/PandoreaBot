import makeWASocket, { useMultiFileAuthState } from "@whiskeysockets/baileys";
import qrcode from "qrcode-terminal";

async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState('./auth_data');

  const sock = makeWASocket({
    auth: state,
    printQRInTerminal: true
  });

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("connection.update", (update) => {
    const { qr, connection } = update;

    if (qr) {
      console.log("\n📌 Escaneie o QR Code abaixo para conectar:");
      qrcode.generate(qr, { small: true });
    }

    if (connection === "open") {
      console.log("\n🤖 BOT conectado com sucesso!");
    }
  });

  sock.ev.on("messages.upsert", async ({ messages }) => {
    const msg = messages[0];
    if (!msg.message || msg.key.fromMe) return;

    const chatId = msg.key.remoteJid;
    const text = msg.message.conversation || msg.message.extendedTextMessage?.text;

    console.log("📩 Mensagem recebida:", text);

    if (text?.toLowerCase() === "oi") {
      await sock.sendMessage(chatId, { text: "Olá! Como posso te ajudar? 😊" });
    } else {
      await sock.sendMessage(chatId, { text: "Recebi sua mensagem: " + text });
    }
  });
}

startBot();
