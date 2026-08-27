import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize Gemini AI Client lazily/safely
  let aiClient: GoogleGenAI | null = null;
  const getAi = () => {
    if (!aiClient) {
      aiClient = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    }
    return aiClient;
  };

  // API Route: Health Check
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // API Route: Gemini AI 3D Printing & Klipper Workshop Assistant
  app.post("/api/gemini/chat", async (req, res) => {
    try {
      const { message, history } = req.body;
      if (!message) {
        return res.status(400).json({ error: "Wiadomość jest wymagana." });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        // Smart Local Diagnostic Engine when API key is missing or running offline on Raspberry Pi
        const lower = message.toLowerCase();
        let fallbackReply = "🤖 **Asystent Klippera (Tryb Warsztatowy Offline)**\n\n";

        if (lower.includes("string") || lower.includes("nitkowan")) {
          fallbackReply += "### Diagnoza: Nitkowanie (Stringing)\n- **Retrakcja:** Zwiększ długość retrakcji o 0.2-0.5 mm i prędkość do 40-50 mm/s.\n- **Temperatura:** Obniż temperaturę dyszy o 5-10°C (PLA: 200-205°C, PETG: 230-235°C).\n- **Pressure Advance:** Skalibruj PA komendą `SET_PRESSURE_ADVANCE ADVANCE=0.04`.\n- **Wilgoć:** Przesusz filament (zwłaszcza PETG/TPU).";
        } else if (lower.includes("shaper") || lower.includes("adxl") || lower.includes("rezonans")) {
          fallbackReply += "### Kalibracja Input Shaper (ADXL345)\n1. Uruchom pomiar osi X: `TEST_RESONANCES AXIS=X`\n2. Uruchom pomiar osi Y: `TEST_RESONANCES AXIS=Y`\n3. Wygeneruj automatyczną konfigurację: `SHAPER_CALIBRATE`\n4. Zapisz parametry: `SAVE_CONFIG`\nTypowe filtry dla CoreXY: **MZV** (45-60 Hz) lub **EI**.";
        } else if (lower.includes("start_print") || lower.includes("makro")) {
          fallbackReply += "### Zalecane makro START_PRINT w printer.cfg:\n```gcode\n[gcode_macro START_PRINT]\ngcode:\n    {% set BED_TEMP = params.BED_TEMP|default(60)|float %}\n    {% set EXTRUDER_TEMP = params.EXTRUDER_TEMP|default(210)|float %}\n    M140 S{BED_TEMP} ; Grzanie stołu\n    G90 ; Pozycjonowanie bezwzględne\n    G28 ; Bazowanie osi (Home)\n    M190 S{BED_TEMP} ; Czekaj na stół\n    BED_MESH_PROFILE LOAD=default ; Załaduj siatkę stołu\n    M109 S{EXTRUDER_TEMP} ; Grzej i czekaj na dyszę\n    G1 Z0.2 F3000\n    G92 E0 ; Zeruj ekstruder\n    G1 X10 Y2 E15 F1500 ; Linia czyszcząca (Purge line)\n```";
        } else if (lower.includes("pid") || lower.includes("grzałk") || lower.includes("temperat")) {
          fallbackReply += "### Kalibracja PID grzałki:\n- **Głowica (Extruder 215°C):** `PID_CALIBRATE HEATER=extruder TARGET=215`\n- **Stół (Bed 60°C):** `PID_CALIBRATE HEATER=heater_bed TARGET=60`\n- Po zakończeniu kalibracji wpisz: `SAVE_CONFIG`";
        } else if (lower.includes("poziom") || lower.includes("stół") || lower.includes("bed") || lower.includes("mesh")) {
          fallbackReply += "### Poziomowanie Stołu & Bed Mesh:\n1. Podgrzej stół do 60°C.\n2. Wypoziomuj śruby: `SCREWS_TILT_CALCULATE` lub `BED_SCREWS_ADJUST`\n3. Zrób pełną mapę wysokości: `BED_MESH_CALIBRATE`\n4. Zapisz profil: `BED_MESH_PROFILE SAVE=default` i `SAVE_CONFIG`";
        } else {
          fallbackReply += `Otrzymano zapytanie: *"${message}"*\n\n**Wskazówka:** Aby uzyskać pełną inteligencję Gemini 2.5 Flash, dodaj klucz w pliku \`.env\` na Raspberry Pi:\n\`\`\`bash\necho "GEMINI_API_KEY=twoj_klucz_api" >> ~/IX-3D-Printer-App/.env\npm2 restart all\n\`\`\`\nAktualnie aktywny jest lokalny silnik wiedzy Klippera (dostępny offline bez połączenia z chmurą).`;
        }

        return res.json({ reply: fallbackReply });
      }

      const ai = getAi();
      const systemInstruction = `Jesteś ekspertem Klippera, Moonrakera, Vorona i systemów druku 3D CNC zintegrowanym bezpośrednio w panelu dotykowym Raspberry Pi HMI.
Twoim celem jest pomoc operatorowi drukarki w:
1. Diagnozie wad druku (nitkowanie, przesunięcia warstw, warping, słaba adhezja, ringing).
2. Konfiguracji printer.cfg, moonraker.conf, [input_shaper], [extruder] rotation_distance, [bed_mesh], [screws_tilt_adjust].
3. Podawaniu gotowych komend G-Code w blokach kodu markdown.
4. Odpowiadaj konkretnie, profesjonalnie i w języku polskim.`;

      // Build chat contents from history if provided
      const contents: Array<{ role: string; parts: Array<{ text: string }> }> = [];
      if (Array.isArray(history)) {
        for (const item of history.slice(-6)) {
          contents.push({
            role: item.role === "user" ? "user" : "model",
            parts: [{ text: item.text }],
          });
        }
      }
      contents.push({
        role: "user",
        parts: [{ text: message }],
      });

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: contents,
        config: {
          systemInstruction,
          temperature: 0.7,
        },
      });

      const replyText = response.text || "Przepraszam, nie udało się wygenerować odpowiedzi.";
      return res.json({ reply: replyText });
    } catch (err: unknown) {
      console.error("Gemini API Error:", err);
      const errMsg = err instanceof Error ? err.message : "Błąd serwera AI";
      // Graceful fallback on API limit / network failure
      return res.json({ 
        reply: `⚠️ **Komunikat Asystenta:** Wystąpił problem z połączeniem do serwerów Google Gemini (${errMsg}).\n\nSprawdź czy Raspberry Pi ma dostęp do internetu oraz czy klucz \`GEMINI_API_KEY\` w \`.env\` jest poprawny.` 
      });
    }
  });

  // Vite middleware for development or static file serving for production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, allowedHosts: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Klipper HMI Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
