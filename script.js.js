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
// ১. লগইন ইউজারনেম ও পাসওয়ার্ড (GitHub থেকে এডিট করলে সাথে সাথে লাইভ হবে)
const AUTH_CONFIG = {
    username: "sohel",
    password: "12345"
};
// =========================================================================

// =========================================================================
// ২. আপনার Firebase কনফিগারেশন
const firebaseConfig = {
    apiKey: "AIzaSyBdD4REZazrCkyIBydtla1SF-mCN8e2kbA",
    authDomain: "protidiner-hisab.firebaseapp.com",
    projectId: "protidiner-hisab",
    storageBucket: "protidiner-hisab.firebasestorage.app",
    messagingSenderId: "166474860322",
    appId: "1:166474860322:web:e51cf1a163b077657b877b",
    measurementId: "G-DLZHSHKRBF"
};
// =========================================================================

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const hisabCol = collection(db, "protidiner_hisab_entries");

// Bilingual Dictionary (Bangla / English)
const I18N = {
    bn: {
        appName: "প্রতিদিনের হিসাব",
        loginSubtitle: "অ্যাকাউন্টে প্রবেশ করতে ইউজারনেম ও পাসওয়ার্ড দিন",
        usernameLabel: "ইউজারনেম",
        usernamePlaceholder: "ইউজারনেম লিখুন",
        passwordLabel: "পাসওয়ার্ড",
        passwordPlaceholder: "পাসওয়ার্ড লিখুন",
        loginBtn: "লগইন করুন",
        loginWrong: "ইউজারনেম বা পাসওয়ার্ড সঠিক নয়!",
        developedBy: "ডেভেলপ বাই সোহেল ডিজিটাল এজেন্সি",
        liveSync: "লাইভ সিঙ্ক",
        logoutBtn: "লগআউট",
        tabOverview: "ওভারভিউ",
        tabAddEntry: "নতুন হিসাব",
        tabSheet: "হিসাবের শিট",
        tabPrevious: "পূর্ববর্তী খরচ",
        overviewTitle: "সারসংক্ষেপ ড্যাশবোর্ড",
        overviewSub: "আজকের ও চলতি মাসের আয়, খরচ এবং নিট ব্যালেন্স",
        todayIncome: "আজকের আয়",
        todayExpense: "আজকের খরচ",
        monthIncome: "চলতি মাসের আয়",
        monthExpense: "চলতি মাসের খরচ",
        monthBalance: "চলতি মাসের ব্যালেন্স",
        quickActions: "দ্রুত অপশন",
        goAddEntry: "নতুন হিসাব লিখুন",
        goSheet: "শিট দেখুন ও সার্চ করুন",
        goPrevious: "ক্যালেন্ডারে পূর্ববর্তী খরচ",
        addEntryTitle: "নতুন আয় বা খরচ যুক্ত করুন",
        addEntrySub: "তারিখ স্বয়ংক্রিয়ভাবে আজকের দিন সেট করা আছে; প্রয়োজন অনুযায়ী পরিবর্তন করতে পারেন",
        labelDate: "তারিখ",
        labelType: "হিসাবের ধরন",
        typeExpense: "খরচ",
        typeIncome: "আয়",
        labelName: "নাম",
        phName: "যেমন: সোহেল / নারায়ণ",
        labelAmount: "টাকার পরিমাণ",
        labelPurpose: "পারপাস / খাত",
        phPurpose: "যেমন: পেশেন্ট ফি / বাজার / যাতায়াত",
        labelNote: "বিস্তারিত নোট",
        phNote: "কোথায়, কীভাবে এবং কী বাবদ খরচ বা আয় হলো তা বিস্তারিত লিখুন...",
        saveBtn: "হিসাব সংরক্ষণ করুন",
        savedToast: "হিসাব সংরক্ষিত ও লাইভ আপডেট হয়েছে",
        deletedToast: "হিসাব মুছে ফেলা হয়েছে",
        confirmDelete: "এই হিসাবটি কি মুছে ফেলতে চান?",
        sheetTitle: "বিস্তারিত হিসাবের শিট",
        sheetSub: "মাস, নাম, পারপাস বা নোট দিয়ে খুঁজুন এবং প্রয়োজনে প্রিন্ট করুন",
        phSearch: "নাম, পারপাস বা নোট সার্চ...",
        filterAll: "সব",
        filterIncome: "শুধু আয়",
        filterExpense: "শুধু খরচ",
        printBtn: "প্রিন্ট",
        totalIncome: "মোট আয়",
        totalExpense: "মোট খরচ",
        netBalance: "অবশিষ্ট",
        thDate: "তারিখ",
        thName: "নাম",
        thType: "ধরন",
        thDetails: "পারপাস ও বিস্তারিত নোট",
        thAmount: "টাকা",
        thAction: "মুছুন",
        noRecords: "কোনো হিসাব পাওয়া যায়নি।",
        prevTitle: "পূর্ববর্তী খরচ ও তারিখভিত্তিক শিট",
        prevSub: "মাস নির্বাচন করুন এবং যেকোনো তারিখে ক্লিক করে ওই দিনের হিসাব দেখুন",
        noDataDay: "কোনো হিসাব নেই",
        expenseShort: "খরচ",
        incomeShort: "আয়",
        dayReportSuffix: "তারিখের বিস্তারিত হিসাব",
        emptyDayReport: "এই তারিখে কোনো আয় বা খরচের হিসাব নেই।",
        todayPrefix: "আজ"
    },
    en: {
        appName: "Protidiner Hisab",
        loginSubtitle: "Enter your username and password to access the panel",
        usernameLabel: "Username",
        usernamePlaceholder: "Enter username",
        passwordLabel: "Password",
        passwordPlaceholder: "Enter password",
        loginBtn: "Login",
        loginWrong: "Invalid username or password!",
        developedBy: "Developed by Sohel Digital Agency",
        liveSync: "Live Sync",
        logoutBtn: "Logout",
        tabOverview: "Overview",
        tabAddEntry: "Add Entry",
        tabSheet: "Ledger Sheet",
        tabPrevious: "Previous Expenses",
        overviewTitle: "Summary Dashboard",
        overviewSub: "Today's and current month's income, expenses, and net balance",
        todayIncome: "Today's Income",
        todayExpense: "Today's Expense",
        monthIncome: "Monthly Income",
        monthExpense: "Monthly Expense",
        monthBalance: "Monthly Balance",
        quickActions: "Quick Actions",
        goAddEntry: "Add New Entry",
        goSheet: "View & Search Sheet",
        goPrevious: "Previous Expenses Calendar",
        addEntryTitle: "Add New Income or Expense",
        addEntrySub: "Running date is selected automatically; change if needed",
        labelDate: "Date",
        labelType: "Type",
        typeExpense: "Expense",
        typeIncome: "Income",
        labelName: "Name",
        phName: "e.g. Sohel / Narayan",
        labelAmount: "Amount",
        labelPurpose: "Purpose / Category",
        phPurpose: "e.g. Patient Fee / Market / Travel",
        labelNote: "Detailed Note",
        phNote: "Write details about where, how, and why it happened...",
        saveBtn: "Save Entry",
        savedToast: "Saved and synced live across devices",
        deletedToast: "Entry deleted",
        confirmDelete: "Are you sure you want to delete this entry?",
        sheetTitle: "Detailed Ledger Sheet",
        sheetSub: "Filter by month, type, or search by name, purpose, or note",
        phSearch: "Search name, purpose, or note...",
        filterAll: "All",
        filterIncome: "Income Only",
        filterExpense: "Expense Only",
        printBtn: "Print",
        totalIncome: "Total Income",
        totalExpense: "Total Expense",
        netBalance: "Balance",
        thDate: "Date",
        thName: "Name",
        thType: "Type",
        thDetails: "Purpose & Detailed Note",
        thAmount: "Amount",
        thAction: "Delete",
        noRecords: "No records found.",
        prevTitle: "Previous Expenses & Date Sheet",
        prevSub: "Select a month and click any date to view that day's sheet",
        noDataDay: "No entries",
        expenseShort: "Expense",
        incomeShort: "Income",
        dayReportSuffix: "Detailed Sheet",
        emptyDayReport: "No income or expense recorded on this date.",
        todayPrefix: "Today"
    }
};

let currentLang = localStorage.getItem("protidiner_lang") || "bn";
let entries = [];
let activeTab = "overview";
let selectedDayISO = null;
let unsubscribeDB = null;

// DOM Refs
const loginView = document.getElementById("login-view");
const appView = document.getElementById("app-view");
const loginForm = document.getElementById("login-form");
const loginError = document.getElementById("login-error");
const passInput = document.getElementById("password");
const togglePassBtn = document.getElementById("toggle-pass");

const entryForm = document.getElementById("entry-form");
const entryDateEl = document.getElementById("entry-date");
const filterMonthEl = document.getElementById("filter-month");
const filterSearchEl = document.getElementById("filter-search");
const filterTypeEl = document.getElementById("filter-type");
const prevMonthPickerEl = document.getElementById("prev-month-picker");

function t(key) {
    return (I18N[currentLang] && I18N[currentLang][key]) || I18N.bn[key] || key;
}

function getTodayISO() {
    const now = new Date();
    const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 10);
}

function getCurrentMonthISO() {
    return getTodayISO().slice(0, 7);
}

function formatDateDisplay(iso) {
    if (!iso) return "";
    const [y, m, d] = iso.split("-").map(Number);
    const locale = currentLang === "bn" ? "bn-BD" : "en-US";
    return new Date(y, m - 1, d).toLocaleDateString(locale, {
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}

function formatMoney(val) {
    const locale = currentLang === "bn" ? "bn-BD" : "en-US";
    return "৳ " + Number(val || 0).toLocaleString(locale, {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
    });
}

function escapeHTML(str) {
    return String(str || "").replace(/[&<>"']/g, (m) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[m]));
}

function showToast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("show");
    setTimeout(() => el.classList.remove("show"), 2500);
}

// Language Application
function applyLanguage() {
    document.body.classList.toggle("lang-en", currentLang === "en");
    document.documentElement.lang = currentLang;

    document.querySelectorAll("[data-i18n]").forEach((el) => {
        const key = el.getAttribute("data-i18n");
        el.textContent = t(key);
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
        const key = el.getAttribute("data-i18n-placeholder");
        el.placeholder = t(key);
    });

    const toggleLabel = currentLang === "bn" ? "English" : "বাংলা";
    document.getElementById("login-lang-label").textContent = toggleLabel;
    document.getElementById("app-lang-label").textContent = toggleLabel;

    document.getElementById("live-date-badge").textContent =
        `${t("todayPrefix")}: ${formatDateDisplay(getTodayISO())}`;

    renderAll();
}

function toggleLanguage() {
    currentLang = currentLang === "bn" ? "en" : "bn";
    localStorage.setItem("protidiner_lang", currentLang);
    applyLanguage();
}

document.getElementById("login-lang-toggle").addEventListener("click", toggleLanguage);
document.getElementById("app-lang-toggle").addEventListener("click", toggleLanguage);

// Tab Navigation
window.switchTab = function (tabName) {
    activeTab = tabName;
    document.querySelectorAll(".tab-btn").forEach((btn) => {
        btn.classList.toggle("active", btn.getAttribute("data-tab") === tabName);
    });
    document.querySelectorAll(".tab-page").forEach((page) => {
        page.classList.toggle("active", page.id === `tab-${tabName}`);
    });
    if (tabName === "previous") {
        renderCalendar();
        if (selectedDayISO) renderDayDetail(selectedDayISO);
    }
};

document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.getAttribute("data-tab")));
});

// Password Toggle & Login
togglePassBtn.addEventListener("click", () => {
    const hidden = passInput.type === "password";
    passInput.type = hidden ? "text" : "password";
    togglePassBtn.querySelector("i").classList.toggle("fa-eye-slash");
});

loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const u = document.getElementById("username").value.trim();
    const p = passInput.value;

    if (u === AUTH_CONFIG.username && p === AUTH_CONFIG.password) {
        sessionStorage.setItem("protidiner_logged_in", "1");
        loginError.textContent = "";
        showMainApp();
    } else {
        loginError.textContent = t("loginWrong");
    }
});

document.getElementById("logout-btn").addEventListener("click", () => {
    sessionStorage.removeItem("protidiner_logged_in");
    if (unsubscribeDB) unsubscribeDB();
    location.reload();
});

function showMainApp() {
    loginView.classList.add("hidden");
    appView.classList.remove("hidden");
    switchTab("overview");
    subscribeEntries();
}

// Firestore Real-time Sync
function subscribeEntries() {
    const q = query(hisabCol, orderBy("date", "desc"));
    unsubscribeDB = onSnapshot(q, (snap) => {
        entries = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        renderAll();
    }, (err) => {
        console.error(err);
    });
}

// Add New Entry
entryForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const date = entryDateEl.value;
    const type = document.getElementById("entry-type").value;
    const name = document.getElementById("entry-name").value.trim();
    const amount = parseFloat(document.getElementById("entry-amount").value);
    const purpose = document.getElementById("entry-purpose").value.trim();
    const note = document.getElementById("entry-note").value.trim();

    if (!date || !name || !purpose || isNaN(amount) || amount <= 0) return;

    await addDoc(hisabCol, {
        date,
        type,
        name,
        amount,
        purpose,
        note,
        createdAt: Date.now()
    });

    document.getElementById("entry-name").value = "";
    document.getElementById("entry-amount").value = "";
    document.getElementById("entry-purpose").value = "";
    document.getElementById("entry-note").value = "";
    entryDateEl.value = getTodayISO();

    showToast(t("savedToast"));
    switchTab("sheet");
});

window.removeEntry = async function (id) {
    if (!confirm(t("confirmDelete"))) return;
    await deleteDoc(doc(db, "protidiner_hisab_entries", id));
    showToast(t("deletedToast"));
};

// Render Overview, Sheet, and Calendar
function renderAll() {
    renderKPIs();
    renderSheet();
    if (activeTab === "previous") {
        renderCalendar();
        if (selectedDayISO) renderDayDetail(selectedDayISO);
    }
}

function renderKPIs() {
    const today = getTodayISO();
    const curMonth = getCurrentMonthISO();

    let tInc = 0, tExp = 0, mInc = 0, mExp = 0;

    entries.forEach((item) => {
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

    document.getElementById("kpi-today-inc").textContent = formatMoney(tInc);
    document.getElementById("kpi-today-exp").textContent = formatMoney(tExp);
    document.getElementById("kpi-month-inc").textContent = formatMoney(mInc);
    document.getElementById("kpi-month-exp").textContent = formatMoney(mExp);
    document.getElementById("kpi-month-bal").textContent = formatMoney(mInc - mExp);
}

function renderSheet() {
    const mVal = filterMonthEl.value;
    const sVal = filterSearchEl.value.trim().toLowerCase();
    const tVal = filterTypeEl.value;

    const list = entries.filter((item) => {
        const okM = mVal ? (item.date && item.date.startsWith(mVal)) : true;
        const okT = tVal === "all" ? true : item.type === tVal;
        const okS = !sVal ||
            (item.name && item.name.toLowerCase().includes(sVal)) ||
            (item.purpose && item.purpose.toLowerCase().includes(sVal)) ||
            (item.note && item.note.toLowerCase().includes(sVal));
        return okM && okT && okS;
    });

    const tbody = document.getElementById("sheet-tbody");
    const emptyEl = document.getElementById("sheet-empty");
    tbody.innerHTML = "";

    let inc = 0, exp = 0;

    if (list.length === 0) {
        emptyEl.classList.remove("hidden");
    } else {
        emptyEl.classList.add("hidden");
        list.forEach((item) => {
            const amt = Number(item.amount) || 0;
            if (item.type === "income") inc += amt;
            else exp += amt;

            const tr = document.createElement("tr");
            tr.innerHTML =