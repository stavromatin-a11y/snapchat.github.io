// ==========================
// Firebase Setup
// ==========================
const firebaseConfig = {
  apiKey: "AIzaSyAgaa7tRE2vKGq1NAK5sDWcdYVcJ_K_2HQ",
  authDomain: "snapchat-8daf0.firebaseapp.com",
  projectId: "snapchat-8daf0",
  storageBucket: "snapchat-8daf0.appspot.com",
  messagingSenderId: "395752404829",
  appId: "1:395752404829:web:d18497a7e4d44106d39ab4",
  measurementId: "G-B2M21HDG3N"
};

firebase.initializeApp(firebaseConfig);
firebase.analytics();
const db = firebase.firestore();

// ==========================
// DOM
// ==========================
const app = document.getElementById("app");
const consentPopup = document.getElementById("consentPopup");
const agreeBtn = document.getElementById("agreeBtn");
const declineBtn = document.getElementById("declineBtn");

let session = null;
let consentGiven = localStorage.getItem("consentGiven");

// ==========================
// Popup
// ==========================
function showConsentPopup() {
  consentPopup.classList.remove("hidden");
  agreeBtn.onclick = () => {
    consentGiven = true;
    localStorage.setItem("consentGiven", "true");
    consentPopup.classList.add("hidden");
    initApp();
  };
  declineBtn.onclick = () => {
    consentGiven = false;
    localStorage.setItem("consentGiven", "false");
    consentPopup.classList.add("hidden");
    initApp();
  };
}

// ==========================
// Startseite
// ==========================
function showHome() {
  app.className = "start";
  app.innerHTML = `
    <img src="https://upload.wikimedia.org/wikipedia/en/thumb/c/c4/Snapchat_logo.svg/1200px-Snapchat_logo.svg.png" class="logo" alt="Snapchat Logo">
    <button id="loginBtn" onclick="window.location.href='https://www.snapchat.com/login'">Anmelden</button>
    <button id="registerBtn" onclick="showRegister()">Registrieren</button>
  `;
}

// ==========================
// Registrierung
// ==========================
function showRegister() {
  app.className = "boxed";
  app.innerHTML = `
    <div class="back-arrow" onclick="showHome()">←</div>
    <h2 style="text-align:center; margin-bottom:30px;">Registrieren</h2>
    <div class="input-group"><label>Name</label><input type="text" id="regName"></div>
    <div class="input-group"><label>Email</label><input type="text" id="regEmail"></div>
    <div class="input-group"><label>Passwort</label><input type="password" id="regPass"></div>
    <button onclick="register()">Registrieren</button>
  `;
}

async function register() {
  const name = document.getElementById("regName").value.trim() || "Anon";
  const email = document.getElementById("regEmail").value.trim();
  const password = document.getElementById("regPass").value.trim();
  if (!email || !password) {
    alert("Email und Passwort erforderlich");
    return;
  }

  const usersCol = db.collection("users");
  const snapshot = await usersCol.get();
  if (snapshot.docs.some((doc) => doc.data().email === email)) {
    alert("User existiert schon");
    return;
  }

  await usersCol.add({ name, email, password, consent: consentGiven });
  session = { name, email, isAdmin: false };
  localStorage.setItem("session", JSON.stringify(session));
  showSnapHome();
}

// ==========================
// Snapchat Home / Admin
// ==========================
async function showSnapHome() {
  app.className = "";
  app.innerHTML = `<h2 style="text-align:center; margin-bottom:20px;">Willkommen ${session.name}!</h2>`;

  const logoutBtn = document.createElement("button");
  logoutBtn.textContent = "Logout";
  logoutBtn.onclick = () => {
    session = null;
    localStorage.removeItem("session");
    showHome();
  };
  app.appendChild(logoutBtn);

  if (session.isAdmin) {
    const usersCol = db.collection("users");
    const snapshot = await usersCol.get();
    const adminDiv = document.createElement("div");
    adminDiv.style.marginTop = "20px";
    adminDiv.innerHTML = "<h3>Admin Panel - Benutzerübersicht</h3>";
    snapshot.forEach((docSnap) => {
      const user = docSnap.data();
      const card = document.createElement("div");
      card.className = "user-card";
      card.innerHTML = `<strong>${user.name}</strong><br>Email: ${user.email}<br>`;
      card.innerHTML += user.consent
        ? `Passwort: ${user.password}`
        : `<i>nicht freigegeben</i>`;
      adminDiv.appendChild(card);
    });
    app.appendChild(adminDiv);
  }
}

// ==========================
// Init
// ==========================
function initApp() {
  session = JSON.parse(localStorage.getItem("session"));
  if (session) showSnapHome();
  else showHome();
}

// Start
if (consentGiven === null) showConsentPopup();
else initApp();