// // === CONFIG ===
// const CSV_FILE = "laws.csv"; // CSV must be in same folder as HTML

// // === ELEMENTS ===
// const searchInput = document.getElementById("searchInput");
// const searchBtn = document.getElementById("searchBtn");
// const resultsDiv = document.getElementById("results");

// const chatBox = document.getElementById("chat-box");
// const chatInput = document.getElementById("chatInput");
// const chatSend = document.getElementById("chatSend");

// // === SIGN-IN ===
// function openModal() {
//   document.getElementById("signinModal").style.display = "flex";
// }

// async function signIn() {
//   const username = document.getElementById("username").value;
//   const password = document.getElementById("password").value;

//   const res = await fetch("http://localhost:5000/api/signin", {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify({ username, password })
//   });

//   const data = await res.json();
//   document.getElementById("message").innerText = data.message;
// }

// // === CSV SEARCH ===
// async function loadCSV() {
//   const response = await fetch(CSV_FILE);
//   const text = await response.text();

//   return new Promise((resolve) => {
//     Papa.parse(text, {
//       header: true,
//       skipEmptyLines: true,
//       complete: (results) => resolve(results.data)
//     });
//   });
// }

// function searchCSV(rows, query) {
//   query = query.toLowerCase();
//   const matches = rows.filter(row =>
//     Object.values(row).some(cell =>
//       (cell || "").toString().toLowerCase().includes(query)
//     )
//   );

//   if (matches.length === 0) return null;

//   let html = "";
//   matches.forEach(row => {
//     html += `
//       <div class="card mb-3">
//         <div class="card-body">
//           <h5 class="card-title">📜 ${row["Article No."] || "N/A"}</h5>
//           <p><b>Article Name:</b> ${row["Article Name"] || "N/A"}</p>
//           <p><b>Description:</b> ${row["Description"] || "N/A"}</p>
//           <p><b>Punishment:</b> ${row["Punishment"] || "N/A"}</p>
//           <p><b>Bailable / Non-Bailable:</b> ${row["Bailable/Non-Bailable"] || "N/A"}</p>
//         </div>
//       </div>
//     `;
//   });

//   return html;
// }

// // === GEMINI AI CALL ===
// async function askGemini(question) {
//   try {
//     const response = await fetch(
//       "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=" + GEMINI_API_KEY,
//       {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           contents: [{ parts: [{ text: question }] }]
//         })
//       }
//     );

//     const data = await response.json();
//     console.log("Gemini Response:", data);

//     return data.candidates?.[0]?.content?.parts?.[0]?.text || "Sorry, I couldn’t find an answer.";
//   } catch (err) {
//     console.error(err);
//     return "⚠️ Error connecting to Gemini API.";
//   }
// }

// // === SEARCH BAR (CSV ONLY) ===
// searchBtn.addEventListener("click", async () => {
//   const query = searchInput.value.trim();
//   resultsDiv.innerHTML = "";
//   if (!query) {
//     resultsDiv.innerHTML = '<p class="text-danger">Enter a search term.</p>';
//     return;
//   }

//   resultsDiv.innerHTML = "<p>Searching...</p>";
//   const rows = await loadCSV();
//   const result = searchCSV(rows, query);
//   resultsDiv.innerHTML = result || "<p>No matches found in CSV.</p>";
// });

// // === CHATBOT ===
// function appendMessage(sender, text) {
//   const el = document.createElement("div");
//   el.innerHTML = `<b>${sender}:</b> ${text}`;
//   chatBox.appendChild(el);
//   chatBox.scrollTop = chatBox.scrollHeight;
// }

// async function sendChat() {
//   const msg = chatInput.value.trim();
//   if (!msg) return;
//   appendMessage("You", msg);
//   appendMessage("Bot", "Thinking...");

//   let botReply;

//   // Detect if it's a law/article query → search CSV first
//   const lawKeywords = ["section", "article", "ipc", "murder", "theft", "crime"];
//   const isLawQuery =
//     /\d/.test(msg) || // contains numbers like IPC 302
//     lawKeywords.some((kw) => msg.toLowerCase().includes(kw));

//   if (isLawQuery) {
//     const rows = await loadCSV();
//     const csvResult = searchCSV(rows, msg);
//     if (csvResult) {
//       botReply = csvResult;
//     } else {
//       botReply = await askGemini(msg);
//     }
//   } else {
//     // Default → use Gemini for general conversation
//     botReply = await askGemini(msg);
//   }

//   chatBox.lastChild.innerHTML = `<b>Bot:</b> ${botReply}`;
//   chatInput.value = "";
// }

// chatSend.addEventListener("click", sendChat);
// chatInput.addEventListener("keydown", (e) => {
//   if (e.key === "Enter") sendChat();
// });




// === ELEMENTS ===
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const resultsDiv = document.getElementById("results");

const chatBox = document.getElementById("chat-box");
const chatInput = document.getElementById("chatInput");
const chatSend = document.getElementById("chatSend");

// === SIGN-IN ===
function openModal() {
  document.getElementById("signinModal").style.display = "flex";
}

async function signIn() {
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;

  const res = await fetch("http://localhost:5000/api/signin", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });

  const data = await res.json();
  document.getElementById("message").innerText = data.message;
}

// === SEARCH (via backend /search) ===
searchBtn.addEventListener("click", async () => {
  const query = searchInput.value.trim();
  resultsDiv.innerHTML = "";
  if (!query) {
    resultsDiv.innerHTML = '<p class="text-danger">Enter a search term.</p>';
    return;
  }

  resultsDiv.innerHTML = "<p>Searching...</p>";
  const res = await fetch(`http://localhost:5000/search?q=${encodeURIComponent(query)}`);
  const data = await res.json();

  if (data.length === 0) {
    resultsDiv.innerHTML = "<p>No matches found in database.</p>";
  } else {
    resultsDiv.innerHTML = data
      .map(
        (row) => `
        <div class="card mb-3">
          <div class="card-body">
            <h5 class="card-title">📜 ${row["Article No."] || "N/A"}</h5>
            <p><b>Article Name:</b> ${row["Article Name"] || "N/A"}</p>
            <p><b>Description:</b> ${row["Description"] || "N/A"}</p>
            <p><b>Punishment:</b> ${row["Punishment"] || "N/A"}</p>
            <p><b>Bailable / Non-Bailable:</b> ${row["Bailable/Non-Bailable"] || "N/A"}</p>
          </div>
        </div>
      `
      )
      .join("");
  }
});

// === CHATBOT (via backend /chat) ===
function appendMessage(sender, text) {
  const el = document.createElement("div");
  el.innerHTML = `<b>${sender}:</b> ${text}`;
  chatBox.appendChild(el);
  chatBox.scrollTop = chatBox.scrollHeight;
}

async function sendChat() {
  const msg = chatInput.value.trim();
  if (!msg) return;
  appendMessage("You", msg);
  appendMessage("Bot", "Thinking...");

  const res = await fetch("http://localhost:5000/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message: msg }),
  });

  const data = await res.json();
  chatBox.lastChild.innerHTML = `<b>Bot:</b> ${data.reply}`;
  chatInput.value = "";
}

chatSend.addEventListener("click", sendChat);
chatInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") sendChat();
});

