// // ==============================
// // 📌 Imports
// // ==============================
// const path = require("path");
// require("dotenv").config({ path: path.join(__dirname, ".env") });
// console.log("🔑 GEMINI Key:", process.env.GEMINI_API_KEY ? "Loaded ✅" : "Missing ❌");

// const express = require("express");
// const mongoose = require("mongoose");
// const fs = require("fs");
// const Papa = require("papaparse");
// const cors = require("cors");
// const bodyParser = require("body-parser");
// const fetch = require("node-fetch");

// // ==============================
// // 📌 Config
// // ==============================
// const app = express();
// const PORT = process.env.PORT || 5000;

// app.use(cors());
// app.use(bodyParser.json());
// app.use(express.json()); // For parsing JSON requests

// // ==============================
// // 📌 MongoDB connection
// // ==============================
// mongoose
//   .connect("mongodb://127.0.0.1:27017/signinDB")
//   .then(() => console.log("✅ MongoDB Connected"))
//   .catch((err) => console.error("❌ MongoDB Error:", err));

// // Schema & Model
// const UserSchema = new mongoose.Schema({
//   username: String,
//   password: String,
// });
// const User = mongoose.model("User", UserSchema);

// // ==============================
// // 📌 Google Gemini API Config
// // ==============================
// const GEMINI_API_KEY = "AIzaSyA3VN_Y72LIvhiM2eyTV6MOcCXMW5tr54w"; // ⚠️ Replace with .env in production
// const GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" + process.env.GEMINI_API_KEY;


// // ==============================
// // 📌 Load CSV Data
// // ==============================
// let lawsData = [];
// const csvPath = path.join(__dirname, "laws.csv");

// function loadCSV() {
//   try {
//     const file = fs.readFileSync(csvPath, "utf8");
//     const parsed = Papa.parse(file, { header: true, skipEmptyLines: true });
//     lawsData = parsed.data;
//     console.log(`✅ Loaded ${lawsData.length} rows from ${csvPath}`);
//   } catch (err) {
//     console.error("❌ Error loading CSV:", err.message);
//   }
// }
// loadCSV();

// // ==============================
// // 📌 Routes
// // ==============================

// // Serve frontend index.html
// app.get("/", (req, res) => {
//   res.sendFile("index.html", { root: path.join(__dirname, "..", "frontend") });
// });

// // 👉 Sign In API
// app.post("/api/signin", async (req, res) => {
//   const { username, password } = req.body;
//   if (!username || !password) {
//     return res.json({ message: "All fields are required!" });
//   }
//   const user = new User({ username, password });
//   await user.save();
//   res.json({ message: "✅ User signed in & saved!" });
// });

// // 👉 Search in CSV
// app.get("/search", (req, res) => {
//   const query = (req.query.q || "").trim().toLowerCase();
//   if (!query) return res.json([]);

//   const results = lawsData.filter((row) =>
//     Object.values(row).some((val) =>
//       (val || "").toString().toLowerCase().includes(query)
//     )
//   );

//   res.json(results);
// });

// // 👉 Chatbot Route
// app.post("/chat", async (req, res) => {
//   const message = (req.body.message || "").trim();
//   if (!message) return res.status(400).json({ error: "Message required" });

//   // First check in CSV
//   const matches = lawsData.filter((row) =>
//     Object.values(row).some((val) =>
//       (val || "").toString().toLowerCase().includes(message.toLowerCase())
//     )
//   );

//   if (matches.length > 0) {
//     return res.json({
//       reply: `📜 Found ${matches.length} law(s) in database.`,
//       data: matches,
//     });
//   }

//   // If not found, call Gemini
//   try {
//     const response = await fetch(GEMINI_URL, {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({
//         contents: [{ parts: [{ text: message }] }],
//       }),
//     });

//     const data = await response.json();
//     console.log("🤖 Gemini response:", data);

//     const reply =
//       data?.candidates?.[0]?.content?.parts?.[0]?.text ||
//       "Sorry, I couldn’t find an answer.";

//     res.json({ reply, data: [] });
//   } catch (err) {
//     console.error("❌ Gemini error:", err.message);
//     res
//       .status(500)
//       .json({ reply: "Error connecting to Gemini API.", data: [] });
//   }
// });

// // 👉 Serve static frontend files
// app.use(express.static(path.join(__dirname, "..", "frontend")));

// app.use((req, res) => {
//   res.sendFile(path.join(__dirname, "..", "frontend", "index.html"));
// });


// // ==============================
// // 📌 Start Server
// // ==============================
// app.listen(PORT, () => {
//   console.log(`Server running at http://localhost:${PORT}`);
// });




// ==============================
// 📌 Imports
// ==============================
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
console.log("🔑 GEMINI Key:", process.env.GEMINI_API_KEY ? "Loaded ✅" : "Missing ❌");

const express = require("express");
const mongoose = require("mongoose");
const fs = require("fs");
const Papa = require("papaparse");
const cors = require("cors");
const bodyParser = require("body-parser");
const fetch = require("node-fetch");

// ==============================
// 📌 Config
// ==============================
const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(bodyParser.json());
app.use(express.json()); // For parsing JSON requests

// ==============================
// 📌 MongoDB connection
// ==============================
mongoose
  .connect("mongodb://127.0.0.1:27017/signinDB")
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.error("❌ MongoDB Error:", err));

// Schema & Model
const UserSchema = new mongoose.Schema({
  username: String,
  password: String,
});
const User = mongoose.model("User", UserSchema);

// ==============================
// 📌 Google Gemini API Config
// ==============================
const GEMINI_API_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" +
  process.env.GEMINI_API_KEY;

// ==============================
// 📌 Load CSV Data
// ==============================
let lawsData = [];
const csvPath = path.join(__dirname, "laws.csv");

function loadCSV() {
  try {
    const file = fs.readFileSync(csvPath, "utf8");
    const parsed = Papa.parse(file, { header: true, skipEmptyLines: true });
    lawsData = parsed.data;
    console.log(`✅ Loaded ${lawsData.length} rows from ${csvPath}`);
  } catch (err) {
    console.error("❌ Error loading CSV:", err.message);
  }
}
loadCSV();

// ==============================
// 📌 Routes
// ==============================

// Serve frontend index.html
app.get("/", (req, res) => {
  res.sendFile("index.html", { root: path.join(__dirname, "..", "frontend") });
});

// 👉 Sign In API
app.post("/api/signin", async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.json({ message: "All fields are required!" });
  }
  const user = new User({ username, password });
  await user.save();
  res.json({ message: "✅ User signed in & saved!" });
});

// 👉 Search in CSV
app.get("/search", (req, res) => {
  const query = (req.query.q || "").trim().toLowerCase();
  if (!query) return res.json([]);

  const results = lawsData.filter((row) =>
    Object.values(row).some((val) =>
      (val || "").toString().toLowerCase().includes(query)
    )
  );

  res.json(results);
});

// 👉 Chatbot Route
app.post("/chat", async (req, res) => {
  const message = (req.body.message || "").trim();
  if (!message) return res.status(400).json({ error: "Message required" });

  // First check in CSV
  const matches = lawsData.filter((row) =>
    Object.values(row).some((val) =>
      (val || "").toString().toLowerCase().includes(message.toLowerCase())
    )
  );

  if (matches.length > 0) {
    return res.json({
      reply: `📜 Found ${matches.length} law(s) in database.`,
      data: matches,
    });
  }

  // If not found, call Gemini
  try {
    const response = await fetch(GEMINI_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: message }] }],
      }),
    });

    const data = await response.json();
    console.log("🤖 Gemini response:", data);

    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Sorry, I couldn’t find an answer.";

    res.json({ reply, data: [] });
  } catch (err) {
    console.error("❌ Gemini error:", err.message);
    res
      .status(500)
      .json({ reply: "⚠️ Error connecting to Gemini API.", data: [] });
  }
});

// 👉 Serve static frontend files
app.use(express.static(path.join(__dirname, "..", "frontend")));

app.use((req, res) => {
  res.sendFile(path.join(__dirname, "..", "frontend", "index.html"));
});

// ==============================
// 📌 Start Server
// ==============================
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
