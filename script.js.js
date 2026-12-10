import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
    getFirestore,
    collection,
    addDoc,
    deleteDoc,
    doc,
    onSnapshot,
    query,
    orderBy
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// =========================================================================
// ১. লগইন ইউজারনেম ও পাসওয়ার্ড (GitHub থেকে পরিবর্তন করলে সাথে সাথে লাইভ হবে)
// =========================================================================
const AUTH_CONFIG = {
    username: "sohel",
    password: "12345"
};

// =========================================================================
// ২. আপনার আসল FIREBASE কনফিগারেশন
// =========================================================================
const firebaseConfig = {
    apiKey: "AIzaSyBdD4REZazrCkyIBydtla1SF-mCN8e2kbA",
    authDomain: "protidiner-hisab.firebaseapp.com",
    projectId: "protidiner-hisab",
    storageBucket: "protidiner-hisab.firebasestorage.app",
    messagingSenderId: "166474860322",
    appId: "1:166474860322:web:e51cf1a163b077657b877b",
    measurementId: "G-DLZHSHKRBF"
};[cite: 5, 6]

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const hisabCol = collection(db, "protidiner_hisab_entries");

// DOM Elements
const loginContainer = document.getElementById("login-container");
const appContainer = document.getElementById("app-container");
const loginForm = document.getElementById("login-form");
const loginError = document.getElementById("login-error");
const togglePass = document.getElementById("togglePass");
const passInput = document.getElementById("password");
const logoutBtn = document.getElementById("logout-btn");

const hisabDateInput = document.getElementById("hisab-date");
const hisabForm = document.getElementById("hisab-form");
const sheetMonthInput = document.getElementById("sheet-month");
const sheetSearchInput = document.getElementById("sheet-search");
const sheetTypeInput = document.getElementById("sheet-type");

const btnPrevExpenses = document.getElementById("btn-prev-expenses");
const previousPanel = document.getElementById("previous-panel");
const closePrevPanel = document.getElementById("close-prev-panel");
const calMonthPicker = document.getElementById("cal-month-picker");
const calendarDaysGrid = document.getElementById("calendar-days-grid");
const selectedDateSheet = document.getElementById("selected-date-sheet");

let allEntries = [];
let selectedCalendarDate = null;
let unsubscribeSnapshot = null;

// Running Date Helpers
function getTodayISO() {
    const now = new Date();
    const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 10);
}

function getCurrentMonthISO() {
    return getTodayISO().slice(0, 7);
}

function formatBanglaDate(iso) {
    if (!iso) return "";
    const [y, m, d] = iso.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString("bn-BD", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}

function formatTaka(amount) {
    return "৳ " + Number(amount || 0).toLocaleString("bn-BD", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
    });
}

function escapeHtml(text) {
    return String(text || "").replace(/[&<>"']/g, (ch) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[ch]));
}

function showToast(message) {
    const toast = document.getElementById("toast-msg");
    toast.textContent = message;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 2600);
}

// Init
document.addEventListener("DOMContentLoaded", () => {
    const today = getTodayISO();
    const curMonth = getCurrentMonthISO();

    document.getElementById("running-date").textContent = "আজকের তারিখ: " + formatBanglaDate(today);
    hisabDateInput.value = today;
    sheetMonthInput.value = curMonth;
    calMonthPicker.value = curMonth;

    if (sessionStorage.getItem("protidiner_hisab_auth") === "ok") {
        enterApp();
    } else {
        loginContainer.classList.remove("hidden");
        appContainer.classList.add("hidden");
    }
});

// Password Visibility Toggle
togglePass.addEventListener("click", () => {
    const isPass = passInput.type === "password";
    passInput.type = isPass ? "text" : "password";
    togglePass.classList.toggle("fa-eye-slash");
});

// Login Submit (Enter key works automatically on form submit)
loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const u = document.getElementById("username").value.trim();
    const p = passInput.value;

    if (u === AUTH_CONFIG.username && p === AUTH_CONFIG.password) {
        sessionStorage.setItem("protidiner_hisab_auth", "ok");
        loginError.textContent = "";
        enterApp();
    } else {
        loginError.textContent = "ইউজারনেম বা পাসওয়ার্ড সঠিক নয়!";
    }
});

logoutBtn.addEventListener("click", () => {
    sessionStorage.removeItem("protidiner_hisab_auth");
    if (unsubscribeSnapshot) unsubscribeSnapshot();
    location.reload();
});

function enterApp() {
    loginContainer.classList.add("hidden");
    appContainer.classList.remove("hidden");
    startRealtimeSync();
}

// Real-time Firestore Listener (All Devices)
function startRealtimeSync() {
    const q = query(hisabCol, orderBy("date", "desc"));
    unsubscribeSnapshot = onSnapshot(q, (snapshot) => {
        allEntries = snapshot.docs.map((d) => ({
            id: d.id,
            ...d.data()
        }));
        updateSummaryCards();
        renderMainSheet();
        if (!previousPanel.classList.contains("hidden")) {
            renderCalendarGrid();
            if (selectedCalendarDate) {
                renderSelectedDateDetails(selectedCalendarDate);
            }
        }
    }, (err) => {
        console.error(err);
        showToast("ক্লাউড ডাটা সিঙ্ক করতে সমস্যা হচ্ছে");
    });
}

// Add Entry
hisabForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const date = hisabDateInput.value;
    const name = document.getElementById("person-name").value.trim();
    const type = document.getElementById("hisab-type").value;
    const purpose = document.getElementById("purpose").value.trim();
    const amount = parseFloat(document.getElementById("amount").value);
    const note = document.getElementById("note").value.trim();

    if (!date || !name || !purpose || isNaN(amount) || amount <= 0) {
        alert("অনুগ্রহ করে সঠিক তথ্য দিন।");
        return;
    }

    try {
        await addDoc(hisabCol, {
            date,
            name,
            type,
            purpose,
            amount,
            note,
            createdAt: Date.now()
        });
        document.getElementById("person-name").value = "";
        document.getElementById("purpose").value = "";
        document.getElementById("amount").value = "";
        document.getElementById("note").value = "";
        hisabDateInput.value = getTodayISO();
        showToast("হিসাব সংরক্ষিত ও লাইভ আপডেট হয়েছে");
    } catch (error) {
        alert("সংরক্ষণ করা যায়নি। Firestore Database চালু আছে কিনা চেক করুন।");
    }
});

// Delete Entry
window.deleteEntry = async function (id) {
    if (!confirm("এই হিসাবটি কি মুছে ফেলতে চান?")) return;
    try {
        await deleteDoc(doc(db, "protidiner_hisab_entries", id));
        showToast("হিসাব মুছে ফেলা হয়েছে");
    } catch (error) {
        alert("মুছে ফেলা যায়নি।");
    }
};

// Summary Cards
function updateSummaryCards() {
    const today = getTodayISO();
    const curMonth = getCurrentMonthISO();

    let tInc = 0, tExp = 0, mInc = 0, mExp = 0;

    allEntries.forEach((item) => {
        const amt = Number(item.amount) || 0;
        if (item.date === today) {
            if (item.type === "income") tInc += amt;
            else tExp += amt;
        }
        if (item.date && item.date.startsWith(curMonth)) {
            if (item.type === "income") mInc += amt;
            else mExp += amt;
        }
    });

    document.getElementById("today-income").textContent = formatTaka(tInc);
    document.getElementById("today-expense").textContent = formatTaka(tExp);
    document.getElementById("month-income").textContent = formatTaka(mInc);
    document.getElementById("month-expense").textContent = formatTaka(mExp);
    document.getElementById("month-balance").textContent = formatTaka(mInc - mExp);
}

// Main Sheet & Search
function renderMainSheet() {
    const monthVal = sheetMonthInput.value;
    const searchVal = sheetSearchInput.value.trim().toLowerCase();
    const typeVal = sheetTypeInput.value;

    const filtered = allEntries.filter((item) => {
        const okMonth = monthVal ? (item.date && item.date.startsWith(monthVal)) : true;
        const okType = typeVal === "all" ? true : item.type === typeVal;
        const okSearch = !searchVal ||
            (item.name && item.name.toLowerCase().includes(searchVal)) ||
            (item.purpose && item.purpose.toLowerCase().includes(searchVal)) ||
            (item.note && item.note.toLowerCase().includes(searchVal));
        return okMonth && okType && okSearch;
    });

    const tbody = document.getElementById("sheet-tbody");
    const emptyBox = document.getElementById("no-data-msg");
    tbody.innerHTML = "";

    let inc = 0, exp = 0;

    if (filtered.length === 0) {
        emptyBox.classList.remove("hidden");
    } else {
        emptyBox.classList.add("hidden");
        filtered.forEach((item) => {
            const amt = Number(item.amount) || 0;
            if (item.type === "income") inc += amt;
            else exp += amt;

            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td>${escapeHtml(formatBanglaDate(item.date))}</td>
                <td><strong>${escapeHtml(item.name)}</strong></td>
                <td><span class="tag ${item.type === "income" ? "tag-income" : "tag-expense"}">${item.type === "income" ? "আয়" : "খরচ"}</span></td>
                <td>
                    <strong>${escapeHtml(item.purpose)}</strong>
                    ${item.note ? `<span class="note-sub">${escapeHtml(item.note)}</span>` : ""}
                </td>
                <td><strong class="${item.type === "income" ? "amt-income" : "amt-expense"}">${formatTaka(amt)}</strong></td>
                <td class="no-print"><button class="btn-del" onclick="deleteEntry('${item.id}')" title="মুছুন"><i class="fas fa-trash"></i></button></td>
            `;
            tbody.appendChild(tr);
        });
    }

    document.getElementById("sheet-total-income").textContent = formatTaka(inc);
    document.getElementById("sheet-total-expense").textContent = formatTaka(exp);
    document.getElementById("sheet-total-balance").textContent = formatTaka(inc - exp);
    document.getElementById("print-meta-info").textContent =
        `মাস: ${monthVal || "সব"} | মোট আয়: ${formatTaka(inc)} | মোট খরচ: ${formatTaka(exp)} | অবশিষ্ট: ${formatTaka(inc - exp)}`;
}

sheetMonthInput.addEventListener("change", renderMainSheet);
sheetSearchInput.addEventListener("input", renderMainSheet);
sheetTypeInput.addEventListener("change", renderMainSheet);

// Previous Expenses Calendar Panel
btnPrevExpenses.addEventListener("click", () => {
    previousPanel.classList.remove("hidden");
    renderCalendarGrid();
});

closePrevPanel.addEventListener("click", () => {
    previousPanel.classList.add("hidden");
});

calMonthPicker.addEventListener("change", () => {
    selectedDateSheet.classList.add("hidden");
    selectedCalendarDate = null;
    renderCalendarGrid();
});

function renderCalendarGrid() {
    const ym = calMonthPicker.value || getCurrentMonthISO();
    const [year, month] = ym.split("-").map(Number);
    const daysInMonth = new Date(year, month, 0).getDate();

    calendarDaysGrid.innerHTML = "";

    for (let day = 1; day <= daysInMonth; day++) {
        const dayStr = String(day).padStart(2, "0");
        const monthStr = String(month).padStart(2, "0");
        const fullDate = `${year}-${monthStr}-${dayStr}`;

        const dayItems = allEntries.filter((e) => e.date === fullDate);
        const dayExp = dayItems
            .filter((e) => e.type === "expense")
            .reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
        const dayInc = dayItems
            .filter((e) => e.type === "income")
            .reduce((sum, e) => sum + (Number(e.amount) || 0), 0);

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "cal-day-btn";
        if (dayItems.length > 0) btn.classList.add("has-data");
        if (selectedCalendarDate === fullDate) btn.classList.add("active-day");

        const banglaDay = Number(day).toLocaleString("bn-BD");
        btn.innerHTML = `
            <span class="cal-day-num">${banglaDay} তারিখ</span>
            <span class="cal-day-meta">${dayItems.length > 0 ? `খরচ: ${formatTaka(dayExp)}<br>আয়: ${formatTaka(dayInc)}` : "কোনো হিসাব নেই"}</span>
        `;

        btn.addEventListener("click", () => {
            selectedCalendarDate = fullDate;
            renderCalendarGrid();
            renderSelectedDateDetails(fullDate);
        });

        calendarDaysGrid.appendChild(btn);
    }
}

function renderSelectedDateDetails(isoDate) {
    selectedDateSheet.classList.remove("hidden");
    document.getElementById("selected-date-title").textContent =
        formatBanglaDate(isoDate) + " তারিখের বিস্তারিত হিসাব";

    const items = allEntries.filter((e) => e.date === isoDate);
    const tbody = document.getElementById("selected-date-tbody");
    const summaryBar = document.getElementById("selected-date-summary");
    tbody.innerHTML = "";

    if (items.length === 0) {
        summaryBar.innerHTML = "<span>এই তারিখে কোনো আয় বা খরচের হিসাব নেই।</span>";
        tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;">এই তারিখে কোনো রেকর্ড পাওয়া যায়নি।</td></tr>`;
        return;
    }

    let inc = 0, exp = 0;
    items.forEach((item) => {
        const amt = Number(item.amount) || 0;
        if (item.type === "income") inc += amt;
        else exp += amt;

        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${escapeHtml(formatBanglaDate(item.date))}</td>
            <td><strong>${escapeHtml(item.name)}</strong></td>
            <td><span class="tag ${item.type === "income" ? "tag-income" : "tag-expense"}">${item.type === "income" ? "আয়" : "খরচ"}</span></td>
            <td>
                <strong>${escapeHtml(item.purpose)}</strong>
                ${item.note ? `<span class="note-sub">${escapeHtml(item.note)}</span>` : ""}
            </td>
            <td><strong class="${item.type === "income" ? "amt-income" : "amt-expense"}">${formatTaka(amt)}</strong></td>
        `;
        tbody.appendChild(tr);
    });

    summaryBar.innerHTML = `
        <span>মোট আয়: <strong class="amt-income">${formatTaka(inc)}</strong></span>
        <span>মোট খরচ: <strong class="amt-expense">${formatTaka(exp)}</strong></span>
        <span>অবশিষ্ট: <strong>${formatTaka(inc - exp)}</strong></span>
    `;
}

// Print Trigger
window.printCurrentSheet = function () {
    window.print();
};