// server.js
import express from "express";
import axios from "axios";
import cors from "cors";
import dotenv from "dotenv";
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Cargar API KEY desde .env
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
if (!OPENROUTER_API_KEY) {
  console.error("ERROR: Falta la API KEY en .env (OPENROUTER_API_KEY)");
  process.exit(1);
}

app.post("/chat", async (req, res) => {
  try {
    const userMessage = req.body.message ?? "";

    const payload = {
      model: "qwen/qwen-max",
      messages: [
        {
          role: "system",
          content:
            "Eres un chatbot romántico cristiano. Respondes con amor, ternura y respeto. Incluyes versículos bíblicos cuando corresponde. Hablas como si Emiliano dedicara mensajes a Dariana."
        },
        { role: "user", content: userMessage }
      ],
      temperature: 0.7,
      max_tokens: 700
    };

    const response = await axios.post(
      "https://openrouter.ai/api/v1/chat/completions",
      payload,
      {
        headers: {
          Authorization: `Bearer ${OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
          "X-Title": "ChatRomanticoDariana",
          "HTTP-Referer": "http://localhost:3001"
        },
        timeout: 20000
      }
    );

    const reply =
      response?.data?.choices?.[0]?.message?.content ??
      "No se pudo obtener respuesta del modelo.";

    res.json({ reply });
  } catch (err) {
    console.error("Error en /chat:", err.response?.data ?? err);
    res.status(500).json({ reply: "Error al conectar con Qwen-Max." });
  }
});

// Puerto 3001 para evitar conflicto
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Servidor listo en http://localhost:${PORT}`);
});
