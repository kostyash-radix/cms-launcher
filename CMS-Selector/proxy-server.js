const express = require("express");
const cors = require("cors");
const axios = require("axios");
const path = require("path");
const app = express();

// Enable CORS and JSON parsing only when proxy is enabled (development)
const useProxy =
  process.env.NODE_ENV !== "production" || process.env.USE_PROXY === "true";

// Backend URL: override with BACKEND_URL env var
// const BACKEND_URL = process.env.BACKEND_URL || "https://kostya.devrdx.com";
// const BACKEND_URL = process.env.BACKEND_URL || "https://ibc.stage.devrdx.com";
const BACKEND_URL = process.env.BACKEND_URL || "https://radix-mdm.visomdm.com";
if (useProxy) {
  app.use(cors());
  app.use(express.json());
}

// Serve static files (your HTML file)
app.use(express.static("."));

// Log requests for debugging
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

// Handle preflight OPTIONS requests
app.options("/api/*", (req, res) => {
  res.set({
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
  });
  res.sendStatus(200);
});

// Proxy GET requests for devices (enabled only when USE_PROXY/dev)
if (useProxy) {
  app.get("/api/rest/manager/getalldevices", async (req, res) => {
    const targetUrl = `${BACKEND_URL}/rest/manager/getalldevices`;

    console.log("Proxying GET to:", targetUrl);
    console.log("Query params:", req.query);

    try {
      const response = await axios({
        method: "GET",
        url: targetUrl,
        params: req.query, // Forward all query parameters
        headers: {
          Authorization: req.headers.authorization || "",
          "Content-Type": "application/json",
        },
        validateStatus: function (status) {
          return status < 500;
        },
      });

      console.log("Response status:", response.status);
      console.log("Found devices:", response.data.TotalRecordCount || 0);

      // Add explicit CORS headers
      res.set({
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
      });

      res.status(response.status).json(response.data);
    } catch (error) {
      console.error("Proxy error:", error.message);
      if (error.response) {
        console.error("Error response:", error.response.data);
        res.status(error.response.status).json(error.response.data);
      } else {
        res.status(500).json({ error: error.message });
      }
    }
  });
}

// Proxy DELETE requests
if (useProxy) {
  app.delete("/api/rest/manager/*", async (req, res) => {
    const endpoint = req.url.replace("/api", "");
    const targetUrl = `${BACKEND_URL}${endpoint}`;

    console.log("Proxying DELETE to:", targetUrl);
    console.log("Request body:", JSON.stringify(req.body, null, 2));

    try {
      const response = await axios({
        method: "DELETE",
        url: targetUrl,
        data: req.body,
        headers: {
          Authorization: req.headers.authorization || "",
          "Content-Type": "application/json",
        },
        validateStatus: function (status) {
          return status < 500;
        },
      });

      console.log("Response status:", response.status);

      // Add explicit CORS headers
      res.set({
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
      });

      res.status(response.status).json(response.data);
    } catch (error) {
      console.error("Proxy error:", error.message);
      if (error.response) {
        console.error("Error response:", error.response.data);
        res.status(error.response.status).json(error.response.data);
      } else {
        res.status(500).json({ error: error.message });
      }
    }
  });
}

// Proxy JWT login endpoint
if (useProxy) {
  app.post("/api/rest/login/getjwttoken", async (req, res) => {
    const targetUrl = `${BACKEND_URL}/rest/login/getjwttoken`;

    console.log("Proxying JWT login to:", targetUrl);
    console.log("Login request body:", JSON.stringify(req.body, null, 2));

    try {
      const response = await axios({
        method: "POST",
        url: targetUrl,
        data: req.body,
        headers: {
          "Content-Type": "application/json",
        },
        validateStatus: function (status) {
          return status < 500;
        },
      });

      console.log("JWT Login response status:", response.status);
      if (response.data?.result === "SUCCESS") {
        console.log("✅ JWT login successful");
      } else {
        console.log("❌ JWT login failed:", response.data?.message);
      }

      // Add explicit CORS headers
      res.set({
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
      });

      res.status(response.status).json(response.data);
    } catch (error) {
      console.error("JWT Login proxy error:", error.message);
      if (error.response) {
        console.error("Error response:", error.response.data);
        res.status(error.response.status).json(error.response.data);
      } else {
        res.status(500).json({ error: error.message });
      }
    }
  });
}

// Proxy JWT refresh endpoint
if (useProxy) {
  app.post("/api/rest/login/refreshjwt", async (req, res) => {
    const targetUrl = `${BACKEND_URL}/rest/login/refreshjwt`;

    console.log("Proxying JWT refresh to:", targetUrl);
    console.log("Refresh request body:", JSON.stringify(req.body, null, 2));

    try {
      const response = await axios({
        method: "POST",
        url: targetUrl,
        data: req.body,
        headers: {
          "Content-Type": "application/json",
        },
        validateStatus: function (status) {
          return status < 500;
        },
      });

      console.log("JWT Refresh response status:", response.status);
      if (response.data?.data?.token) {
        console.log("✅ JWT refresh successful");
      } else {
        console.log("❌ JWT refresh failed:", response.data?.message);
      }

      // Add explicit CORS headers
      res.set({
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
      });

      res.status(response.status).json(response.data);
    } catch (error) {
      console.error("JWT Refresh proxy error:", error.message);
      if (error.response) {
        console.error("Error response:", error.response.data);
        res.status(error.response.status).json(error.response.data);
      } else {
        res.status(500).json({ error: error.message });
      }
    }
  });
}

// Proxy send command endpoint
if (useProxy) {
  app.post("/api/rest/command/send/sendcommanddatatomany", async (req, res) => {
    const targetUrl = `${BACKEND_URL}/rest/command/send/sendcommanddatatomany`;

    console.log("Proxying Send Command to:", targetUrl);
    console.log("Command request body:", JSON.stringify(req.body, null, 2));

    try {
      const response = await axios({
        method: "POST",
        url: targetUrl,
        data: req.body,
        headers: {
          Authorization: req.headers.authorization || "",
          "Content-Type": "application/json",
        },
        validateStatus: function (status) {
          return status < 500;
        },
      });

      console.log("Send Command response status:", response.status);
      if (response.data?.result === "SUCCESS" || response.status === 200) {
        console.log("✅ Command sent successfully");
      } else {
        console.log("❌ Command failed:", response.data?.message);
      }

      // Add explicit CORS headers
      res.set({
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
      });

      res.status(response.status).json(response.data);
    } catch (error) {
      console.error("Send Command proxy error:", error.message);
      if (error.response) {
        console.error("Error response:", error.response.data);
        res.status(error.response.status).json(error.response.data);
      } else {
        res.status(500).json({ error: error.message });
      }
    }
  });
}

// Proxy POST requests
if (useProxy) {
  app.post("/api/rest/manager/*", async (req, res) => {
    const endpoint = req.url.replace("/api", "");
    const targetUrl = `${BACKEND_URL}${endpoint}`;

    console.log("Proxying POST to:", targetUrl);
    console.log("Request body:", JSON.stringify(req.body, null, 2));

    try {
      const response = await axios({
        method: "POST",
        url: targetUrl,
        data: req.body,
        headers: {
          Authorization: req.headers.authorization || "",
          "Content-Type": "application/json",
        },
        validateStatus: function (status) {
          return status < 500;
        },
      });

      console.log("Response status:", response.status);

      // Add explicit CORS headers
      res.set({
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
      });

      res.status(response.status).json(response.data);
    } catch (error) {
      console.error("Proxy error:", error.message);
      if (error.response) {
        console.error("Error response:", error.response.data);
        res.status(error.response.status).json(error.response.data);
      } else {
        res.status(500).json({ error: error.message });
      }
    }
  });
}

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({
    status: "OK",
    proxy: useProxy ? BACKEND_URL : "disabled",
  });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("========================================");
  console.log(`✅ Proxy server running on port ${PORT}`);
  console.log(`📡 Proxying requests to: ${BACKEND_URL}`);
  console.log("");
  console.log("🌐 Open your app at:");
  console.log(`   http://localhost:${PORT}/cms-selector-demo.html`);
  console.log("");
  console.log("📝 Endpoints available:");
  console.log(`   POST http://localhost:${PORT}/api/rest/login/getjwttoken`);
  console.log(
    `   GET  http://localhost:${PORT}/api/rest/manager/getalldevices`
  );
  console.log(`   POST http://localhost:${PORT}/api/rest/manager/addtagtomany`);
  console.log(
    `   DELETE http://localhost:${PORT}/api/rest/manager/removtagfrommany`
  );
  console.log(
    `   POST http://localhost:${PORT}/api/rest/command/send/sendcommanddatatomany`
  );
  console.log("========================================");
});

// Handle graceful shutdown
process.on("SIGINT", () => {
  console.log("\n👋 Shutting down proxy server...");
  process.exit(0);
});
