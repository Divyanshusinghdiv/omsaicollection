import express from "express";
import { registerRoutes } from "./routes.js";
import { setupVite, serveStatic, log } from "./vite.js";
import path from "path";
import fs from "fs";

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Handle attached_assets with special characters (for uploaded product images)
app.get('/attached_assets/*', (req, res) => {
  try {
    const assetPath = decodeURIComponent(req.path.substring('/attached_assets/'.length));
    const fullPath = path.join(process.cwd(), 'attached_assets', assetPath);
    
    if (fs.existsSync(fullPath)) {
      res.sendFile(fullPath);
    } else {
      res.status(404).send('Asset not found');
    }
  } catch (error) {
    console.error('Error serving attached asset:', error);
    res.status(404).send('Asset not found');
  }
});

// Handle product images with special characters
app.get('/products/*', (req, res) => {
  try {
    const imagePath = decodeURIComponent(req.path);
    const fullPath = path.join(process.cwd(), 'client/public', imagePath);
    
    if (fs.existsSync(fullPath)) {
      res.sendFile(fullPath);
    } else {
      res.status(404).sendFile(path.join(process.cwd(), 'client/public/placeholder-product.svg'));
    }
  } catch (error) {
    console.error('Error serving product image:', error);
    res.status(404).sendFile(path.join(process.cwd(), 'client/public/placeholder-product.svg'));
  }
});

app.use((req, res, next) => {
  const start = Date.now();
  const pathUrl = req.path;
  let capturedJsonResponse = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (pathUrl.startsWith("/api")) {
      let logLine = `${req.method} ${pathUrl} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  const server = await registerRoutes(app);

  app.use((err, _req, res, _next) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
    throw err;
  });

  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const port = parseInt(process.env.PORT || '5000', 10);
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true,
  }, () => {
    log(`serving on port ${port}`);
  });
})();
