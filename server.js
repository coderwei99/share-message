const http = require("http");
const fs = require("fs");
const path = require("path");
const os = require("os");
const { randomUUID } = require("crypto");

const HOST = "0.0.0.0";
const PORT = Number(process.env.PORT || 3000);
const PUBLIC_DIR = path.join(__dirname, "public");
const INDEX_PATH = path.join(PUBLIC_DIR, "index.html");

const clients = new Map();
const messages = [];
const MAX_MESSAGES = 100;

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "Cache-Control": "no-store"
  });
  res.end(body);
}

function broadcast(event, payload) {
  const data = `event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`;

  for (const res of clients.values()) {
    res.write(data);
  }
}

function addMessage(message) {
  messages.push(message);
  if (messages.length > MAX_MESSAGES) {
    messages.shift();
  }
}

function getLanAddresses() {
  const interfaces = os.networkInterfaces();
  const addresses = [];

  for (const group of Object.values(interfaces)) {
    for (const detail of group || []) {
      if (detail.family === "IPv4" && !detail.internal) {
        addresses.push(`http://${detail.address}:${PORT}`);
      }
    }
  }

  return Array.from(new Set(addresses));
}

function handleStatic(req, res) {
  if (req.url !== "/" || req.method !== "GET") {
    res.writeHead(404);
    res.end("Not found");
    return;
  }

  fs.readFile(INDEX_PATH, (err, content) => {
    if (err) {
      res.writeHead(500);
      res.end("Failed to load page");
      return;
    }

    res.writeHead(200, {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store"
    });
    res.end(content);
  });
}

function handleMessages(req, res) {
  if (req.method === "GET") {
    sendJson(res, 200, { messages });
    return;
  }

  if (req.method !== "POST") {
    sendJson(res, 405, { error: "Method not allowed" });
    return;
  }

  let raw = "";
  req.on("data", (chunk) => {
    raw += chunk;
  });

  req.on("end", () => {
    try {
      const body = JSON.parse(raw || "{}");
      const name = String(body.name || "").trim().slice(0, 24);
      const text = String(body.text || "").trim();

      if (!name || !text) {
        sendJson(res, 400, { error: "name and text are required" });
        return;
      }

      const message = {
        id: randomUUID(),
        name,
        text,
        createdAt: new Date().toISOString()
      };

      addMessage(message);
      broadcast("message", { id: message.id });
      sendJson(res, 201, { ok: true, message });
    } catch (error) {
      sendJson(res, 400, { error: "Invalid JSON payload" });
    }
  });

  req.on("error", () => {
    sendJson(res, 500, { error: "Request error" });
  });
}

function handleEvents(_req, res) {
  const clientId = randomUUID();
  clients.set(clientId, res);

  res.writeHead(200, {
    "Content-Type": "text/event-stream; charset=utf-8",
    "Cache-Control": "no-cache, no-transform",
    Connection: "keep-alive",
    "Access-Control-Allow-Origin": "*"
  });

  res.write(`event: bootstrap\ndata: ${JSON.stringify({ messages })}\n\n`);

  const heartbeat = setInterval(() => {
    res.write(": ping\n\n");
  }, 20_000);

  res.on("close", () => {
    clearInterval(heartbeat);
    clients.delete(clientId);
  });
}

const server = http.createServer((req, res) => {
  if (!req.url) {
    res.writeHead(400);
    res.end("Bad request");
    return;
  }

  if (req.url === "/" && req.method === "GET") {
    handleStatic(req, res);
    return;
  }

  if (req.url === "/api/messages") {
    handleMessages(req, res);
    return;
  }

  if (req.url === "/events" && req.method === "GET") {
    handleEvents(req, res);
    return;
  }

  res.writeHead(404);
  res.end("Not found");
});

server.listen(PORT, HOST, () => {
  const lanAddresses = getLanAddresses();

  console.log(`Server running at http://127.0.0.1:${PORT}`);

  if (lanAddresses.length > 0) {
    console.log("LAN access URLs:");
    for (const address of lanAddresses) {
      console.log(`  - ${address}`);
    }
  } else {
    console.log("No LAN IPv4 address found.");
  }
});
