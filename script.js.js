import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
    getFirestore,
    collection,
    addDoc,
    updateDoc,
    deleteDoc,
    doc,
    onSnapshot,
    query,
    orderBy
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const AUTH_CONFIG = {
    username: "sohel",
    password: "12345"
};

const firebaseConfig = {
    apiKey: "AIzaSyBdD4REZazrCkyIBydtla1SF-mCN8e2kbA",
    authDomain: "protidiner-hisab.firebaseapp.com",
    projectId: "protidiner-hisab",
    storageBucket: "protidiner-hisab.firebasestorage.app",
    messagingSenderId: "166474860322",
    appId: "1:166474860322:web:e51cf1a163b077657b877b",
    measurementId: "G-DLZHSHKRBF"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const hisabCol = collection(db, "protidiner_hisab_entries");

const EDIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const PASSWORD_POLL_MS = 20000; // 20 seconds live GitHub check
const OFFLINE_QUEUE_KEY = "protidiner_offline_queue_v1";
const PASS_HASH_KEY = "protidiner_last_pass_hash";

const TRANSLATIONS = {
    en: {
        pageTitle: "Daily Hisab - Professional Dashboard",
        switchLabel: "বাংলা",
        brandName: "Daily Hisab",
        brandSub: "Account Panel",
        loginSubtitle: "Sign in to access your accounting dashboard",
        usernameLabel: "Username",
        usernamePlaceholder: "Enter username",
        passwordLabel: "Password",
        passwordPlaceholder: "Enter password",
        togglePassTitle: "Show/Hide password",
        loginBtn: "Sign In",
        invalidCredentials: "Invalid username or password!",
        passwordChangedNotice: "Password changed on GitHub! Website stopped. Please sign in with the new password.",
        offlineLogoutNotice: "Internet/power lost! Logged out for security. Sign in again when online.",
        footerCredit: "Developed by Sohel Digital Agency",
        footerCopy: "Developed by Sohel Digital Agency • All rights reserved",
        menuLabel: "Menu Options",
        navOverview: "Dashboard Overview",
        navNewEntry: "Add New Entry",
        navSheet: "Detailed Hisab Sheet",
        navCalendar: "Previous Records (Calendar)",
        cloudSyncActive: "Cloud Sync Active",
        offlineMode: "Offline / Queued",
        logoutBtn: "Log Out",
        quickAdd: "Add Entry",
        todayPrefix: "Today: ",
        todayIncome: "Today's Income",
        todayExpense: "Today's Expense",
        monthIncome: "Monthly Income",
        monthExpense: "Monthly Expense",
        monthBalance: "Monthly Balance",
        tileAddTitle: "Record Income or Adjustment",
        tileAddDesc: "Save entries or adjust balance by Entry ID",
        tileSheetTitle: "View Full Hisab Sheet",
        tileSheetDesc: "Edit within 10 mins, search, and print",
        tileCalTitle: "Date-wise Previous Records",
        tileCalDesc: "Inspect any day's entries from calendar",
        recentTitle: "Recent Transactions",
        recentSubtitle: "Latest 5 entries with IDs",
        viewAll: "View All",
        noRecentData: "No transactions recorded yet.",
        formTitle: "New Hisab Entry Form",
        formSubtitle: "Submit normal entries or adjust an existing ID",
        liveConnected: "Live Connected",
        labelDate: "Date",
        labelType: "Entry Type",
        typeExpenseOpt: "Expense",
        typeIncomeOpt: "Income",
        typeAdjustOpt: "Adjustment (By ID)",
        labelRefId: "Reference Entry ID (For Adjustment)",
        refIdPlaceholder: "e.g. TX-482910",
        labelName: "Person or Organization Name",
        namePlaceholder: "e.g. Sohel / Narayan",
        labelAmount: "Amount (৳)",
        labelPurpose: "Purpose / Category",
        purposePlaceholder: "e.g. Patient Fee / Groceries",
        labelNote: "Detailed Note (Optional)",
        notePlaceholder: "Correction details or notes...",
        saveEntryBtn: "Save Entry",
        updateEntryBtn: "Update Entry",
        cancelEdit: "Cancel Edit",
        viewSheetBtn: "View Hisab Sheet",
        printHeader: "Daily Hisab — Detailed Statement",
        sheetTitle: "Detailed Hisab Sheet",
        sheetSubtitle: "Edit within 10 minutes or adjust via Entry ID",
        searchPlaceholder: "Search ID, name, purpose...",
        filterAll: "All Types",
        filterIncome: "Income Only",
        filterExpense: "Expense Only",
        filterAdjust: "Adjustments",
        printBtn: "Print",
        totalIncome: "Total Income",
        totalExpense: "Total Expense",
        remainingBalance: "Balance",
        thId: "ID",
        thDate: "Date",
        thName: "Name",
        thType: "Type",
        thPurposeNote: "Purpose & Audit Trail",
        thPurposeNoteShort: "Purpose / Note",
        thAmount: "Amount",
        thAction: "Action",
        noFilteredData: "No records found.",
        calTitle: "Date-wise Previous Records",
        calSubtitle: "Select a month and click any date",
        printDayBtn: "Print This Day",
        incomeTag: "Income",
        expenseTag: "Expense",
        adjustTag: "Adjustment",
        editExpired: "10-minute edit window expired",
        confirmDelete: "Delete this entry?",
        deletedToast: "Entry deleted",
        savedToast: "Saved & synced",
        queuedToast: "No internet! Auto-saved offline (editable for 10 mins)",
        syncedQueueToast: "Offline entries synced to cloud",
        refNotFound: "Reference Entry ID not found! Adjustment saved with note.",
        adjustedNote: (refId, oldAmt, newAmt) => `Adjusted ID ${refId}: ${oldAmt} → ${newAmt}`,
        editedNote: (oldAmt, newAmt) => `Edited within 10m: ${oldAmt} → ${newAmt}`
    },
    bn: {
        pageTitle: "প্রতিদিনের হিসাব - প্রফেশনাল ড্যাশবোর্ড",
        switchLabel: "EN",
        brandName: "প্রতিদিনের হিসাব",
        brandSub: "অ্যাকাউন্ট প্যানেল",
        loginSubtitle: "স্মার্ট অ্যাকাউন্টিং ড্যাশবোর্ডে প্রবেশ করুন",
        usernameLabel: "ইউজারনেম",
        usernamePlaceholder: "ইউজারনেম লিখুন",
        passwordLabel: "পাসওয়ার্ড",
        passwordPlaceholder: "পাসওয়ার্ড লিখুন",
        togglePassTitle: "পাসওয়ার্ড দেখুন/লুকান",
        loginBtn: "লগইন করুন",
        invalidCredentials: "ইউজারনেম বা পাসওয়ার্ড সঠিক নয়!",
        passwordChangedNotice: "গিটহাবে পাসওয়ার্ড পরিবর্তন হয়েছে! ওয়েবসাইট অফ করা হয়েছে—নতুন পাসওয়ার্ড দিয়ে লগইন করুন।",
        offlineLogoutNotice: "নেট বা কারেন্ট চলে গেছে! নিরাপত্তার জন্য লগআউট হয়েছে—আবার পাসওয়ার্ড দিয়ে লগইন করুন।",
        footerCredit: "ডেভেলপ বাই সোহেল ডিজিটাল এজেন্সি",
        footerCopy: "ডেভেলপ বাই সোহেল ডিজিটাল এজেন্সি • সর্বস্বত্ব সংরক্ষিত",
        menuLabel: "মেনু অপশনসমূহ",
        navOverview: "ড্যাশবোর্ড ওভারভিউ",
        navNewEntry: "নতুন হিসাব লিখুন",
        navSheet: "বিস্তারিত হিসাব শিট",
        navCalendar: "পূর্ববর্তী হিসাব (ক্যালেন্ডার)",
        cloudSyncActive: "ক্লাউড সিঙ্ক সক্রিয়",
        offlineMode: "অফলাইন / কিউড",
        logoutBtn: "লগআউট করুন",
        quickAdd: "হিসাব যোগ করুন",
        todayPrefix: "আজ: ",
        todayIncome: "আজকের আয়",
        todayExpense: "আজকের খরচ",
        monthIncome: "চলতি মাসের আয়",
        monthExpense: "চলতি মাসের খরচ",
        monthBalance: "চলতি মাসের ব্যালেন্স",
        tileAddTitle: "নতুন হিসাব বা অ্যাডজাস্টমেন্ট",
        tileAddDesc: "হিসাব লিখুন বা আইডি দিয়ে ব্যালেন্স ঠিক করুন",
        tileSheetTitle: "পূর্ণাঙ্গ হিসাবের শিট",
        tileSheetDesc: "১০ মিনিট এডিট, সার্চ ও প্রিন্ট",
        tileCalTitle: "তারিখ অনুযায়ী পূর্ববর্তী হিসাব",
        tileCalDesc: "ক্যালেন্ডার থেকে যেকোনো দিনের হিসাব",
        recentTitle: "সাম্প্রতিক লেনদেনসমূহ",
        recentSubtitle: "সর্বশেষ ৫টি হিসাব ও আইডি",
        viewAll: "সবগুলো দেখুন",
        noRecentData: "এখনো কোনো লেনদেন নেই।",
        formTitle: "নতুন হিসাব এন্ট্রি ফর্ম",
        formSubtitle: "সাধারণ হিসাব বা আইডি রেফারেন্সে অ্যাডজাস্টমেন্ট দিন",
        liveConnected: "লাইভ যুক্ত",
        labelDate: "তারিখ",
        labelType: "হিসাবের ধরন",
        typeExpenseOpt: "খরচ",
        typeIncomeOpt: "আয়",
        typeAdjustOpt: "অ্যাডজাস্টমেন্ট (ID অনুযায়ী)",
        labelRefId: "রেফারেন্স হিসাব ID",
        refIdPlaceholder: "যেমন: TX-482910",
        labelName: "ব্যক্তি বা প্রতিষ্ঠানের নাম",
        namePlaceholder: "যেমন: সোহেল / নারায়ণ",
        labelAmount: "টাকার পরিমাণ (৳)",
        labelPurpose: "পারপাস / খাত",
        purposePlaceholder: "যেমন: পেশেন্ট ফি / বাজার",
        labelNote: "বিস্তারিত নোট",
        notePlaceholder: "ভুল সংশোধন বা নোট লিখুন...",
        saveEntryBtn: "হিসাব সংরক্ষণ করুন",
        updateEntryBtn: "আপডেট করুন",
        cancelEdit: "এডিট বাতিল",
        viewSheetBtn: "হিসাবের শিট দেখুন",
        printHeader: "প্রতিদিনের হিসাব — বিস্তারিত বিবরণী",
        sheetTitle: "বিস্তারিত হিসাবের শিট",
        sheetSubtitle: "১০ মিনিটের মধ্যে এডিট করুন বা ID দিয়ে অ্যাডজাস্ট করুন",
        searchPlaceholder: "ID, নাম বা পারপাস খুঁজুন...",
        filterAll: "সব ধরন",
        filterIncome: "শুধু আয়",
        filterExpense: "শুধু খরচ",
        filterAdjust: "অ্যাডজাস্টমেন্ট",
        printBtn: "প্রিন্ট করুন",
        totalIncome: "মোট আয়",
        totalExpense: "মোট খরচ",
        remainingBalance: "অবশিষ্ট ব্যালেন্স",
        thId: "ID",
        thDate: "তারিখ",
        thName: "নাম",
        thType: "ধরন",
        thPurposeNote: "পারপাস ও সংশোধন বিবরণ",
        thPurposeNoteShort: "পারপাস / নোট",
        thAmount: "টাকা",
        thAction: "অ্যাকশন",
        noFilteredData: "কোনো হিসাব পাওয়া যায়নি।",
        calTitle: "তারিখ ভিত্তিক পূর্ববর্তী হিসাব",
        calSubtitle: "মাস ও তারিখ নির্বাচন করুন",
        printDayBtn: "এই দিনের শিট প্রিন্ট করুন",
        incomeTag: "আয়",
        expenseTag: "খরচ",
        adjustTag: "অ্যাডজাস্ট",
        editExpired: "১০ মিনিটের এডিট সময় শেষ",
        confirmDelete: "এই হিসাবটি মুছে ফেলতে চান?",
        deletedToast: "মুছে ফেলা হয়েছে",
        savedToast: "সংরক্ষিত ও লাইভ আপডেট হয়েছে",
        queuedToast: "নেট নেই! অটো-সেভ হয়েছে (১০ মিনিট এডিটযোগ্য)",
        syncedQueueToast: "অফলাইন হিসাব ক্লাউডে সিঙ্ক হয়েছে",
        refNotFound: "রেফারেন্স ID পাওয়া যায়নি; নোটসহ সেভ হয়েছে।",
        adjustedNote: (refId, oldAmt, newAmt) => `ID ${refId} অ্যাডজাস্ট: ${oldAmt} → ${newAmt}`,
        editedNote: (oldAmt, newAmt) => `১০ মিনিটে এডিট: ${oldAmt} → ${newAmt}`
    }
};

let currentLang = localStorage.getItem("protidiner_hisab_lang") || "en";
let currentTab = "overview";
let allEntries = [];
let selectedCalendarDate = null;
let unsubscribeSnapshot = null;
let passwordPollTimer = null;

const t = (k) => TRANSLATIONS[currentLang]?.[k] ?? TRANSLATIONS.en[k] ?? k;
const hashStr = (s) => btoa(unescape(encodeURIComponent(s)));
const generateEntryId = () => "TX-" + Math.floor(100000 + Math.random() * 900000);

const loginBg = document.getElementById("login-bg");
const loginContainer = document.getElementById("login-container");
const appContainer = document.getElementById("app-container");
const loginForm = document.getElementById("login-form");
const loginError = document.getElementById("login-error");
const togglePass = document.getElementById("togglePass");
const passInput = document.getElementById("password");
const logoutBtn = document.getElementById("logout-btn");
const hisabForm = document.getElementById("hisab-form");
const hisabTypeInput = document.getElementById("hisab-type");
const refEntryIdInput = document.getElementById("ref-entry-id");
const editingDocIdInput = document.getElementById("editing-doc-id");
const cancelEditBtn = document.getElementById("cancel-edit-btn");
const netStatusPill = document.getElementById("net-status-pill");

function getTodayISO() {
    const now = new Date();
    return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}
function getCurrentMonthISO() { return getTodayISO().slice(0, 7); }
function formatDateByLang(iso) {
    if (!iso) return "";
    const [y, m, d] = iso.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString(currentLang === "bn" ? "bn-BD" : "en-US", { day: "numeric", month: "short", year: "numeric" });
}
function formatTaka(amount) {
    return "৳ " + Number(amount || 0).toLocaleString(currentLang === "bn" ? "bn-BD" : "en-US", { maximumFractionDigits: 2 });
}
function escapeHtml(text) {
    return String(text || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function showToast(msg) {
    const toast = document.getElementById("toast-msg");
    toast.textContent = msg;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 3000);
}

function getOfflineQueue() {
    try { return JSON.parse(localStorage.getItem(OFFLINE_QUEUE_KEY) || "[]"); } catch { return []; }
}
function setOfflineQueue(arr) { localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(arr)); }

function updateNetworkStatusUI() {
    const online = navigator.onLine;
    netStatusPill.classList.toggle("offline", !online);
    const label = netStatusPill.querySelector("span:last-child");
    if (label) label.textContent = online ? t("cloudSyncActive") : t("offlineMode");
}

function forceLogoutWithMessage(msgKey) {
    sessionStorage.removeItem("protidiner_hisab_auth");
    if (unsubscribeSnapshot) unsubscribeSnapshot();
    if (passwordPollTimer) clearInterval(passwordPollTimer);
    appContainer.classList.add("hidden");
    loginContainer.classList.remove("fade-out");
    loginContainer.classList.remove("hidden");
    loginBg.classList.remove("hidden");
    loginError.textContent = t(msgKey);
}

// Live GitHub password-change detection
async function checkRemotePasswordChange() {
    if (!navigator.onLine || sessionStorage.getItem("protidiner_hisab_auth") !== "ok") return;
    try {
        const res = await fetch(`./script.js?t=${Date.now()}`, { cache: "no-store" });
        if (!res.ok) return;
        const txt = await res.text();
        const match = txt.match(/password:\s*"([^"]+)"/);
        if (!match) return;
        const remoteHash = hashStr(match[1]);
        const savedHash = localStorage.getItem(PASS_HASH_KEY);
        if (savedHash && savedHash !== remoteHash) {
            localStorage.setItem(PASS_HASH_KEY, remoteHash);
            forceLogoutWithMessage("passwordChangedNotice");
        }
    } catch { /* ignore transient fetch errors */ }
}

window.addEventListener("offline", () => {
    updateNetworkStatusUI();
    if (sessionStorage.getItem("protidiner_hisab_auth") === "ok") {
        forceLogoutWithMessage("offlineLogoutNotice");
    }
});

window.addEventListener("online", async () => {
    updateNetworkStatusUI();
    await flushOfflineQueue();
});

async function flushOfflineQueue() {
    const queue = getOfflineQueue();
    if (!queue.length || !navigator.onLine) return;
    const remaining = [];
    for (const item of queue) {
        try {
            const { localId, ...payload } = item;
            await addDoc(hisabCol, payload);
        } catch {
            remaining.push(item);
        }
    }
    setOfflineQueue(remaining);
    if (!remaining.length) showToast(t("syncedQueueToast"));
}

function applyLanguage(lang) {
    currentLang = lang === "bn" ? "bn" : "en";
    localStorage.setItem("protidiner_hisab_lang", currentLang);
    document.documentElement.lang = currentLang;
    document.title = t("pageTitle");
    document.querySelectorAll("[data-i18n]").forEach((el) => (el.textContent = t(el.dataset.i18n)));
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => (el.placeholder = t(el.dataset.i18nPlaceholder)));
    document.querySelectorAll("[data-i18n-title]").forEach((el) => (el.title = t(el.dataset.i18nTitle)));
    document.querySelectorAll(".lang-label").forEach((el) => (el.textContent = t("switchLabel")));
    document.getElementById("running-date").textContent = t("todayPrefix") + formatDateByLang(getTodayISO());
    updateNetworkStatusUI();
    renderAll();
}

document.querySelectorAll("[data-lang-toggle]").forEach((btn) => btn.addEventListener("click", () => applyLanguage(currentLang === "en" ? "bn" : "en")));

window.switchTab = function (tabKey) {
    currentTab = tabKey;
    document.querySelectorAll(".nav-item").forEach((b) => b.classList.toggle("active", b.dataset.tab === tabKey));
    document.querySelectorAll(".tab-view").forEach((s) => s.classList.toggle("hidden", s.id !== `tab-${tabKey}`));
    const titles = { overview: "navOverview", "new-entry": "navNewEntry", "all-sheet": "navSheet", "calendar-view": "navCalendar" };
    document.getElementById("page-heading").textContent = t(titles[tabKey] || "navOverview");
    document.getElementById("sidebar").classList.remove("open");
    document.getElementById("sidebar-overlay").classList.remove("active");
    if (tabKey === "calendar-view") renderCalendarGrid();
};

document.querySelectorAll(".nav-item").forEach((b) => b.addEventListener("click", () => switchTab(b.dataset.tab)));
document.getElementById("open-sidebar-btn").addEventListener("click", () => { document.getElementById("sidebar").classList.add("open"); document.getElementById("sidebar-overlay").classList.add("active"); });
document.getElementById("close-sidebar-btn").addEventListener("click", () => { document.getElementById("sidebar").classList.remove("open"); document.getElementById("sidebar-overlay").classList.remove("active"); });
document.getElementById("sidebar-overlay").addEventListener("click", () => { document.getElementById("sidebar").classList.remove("open"); document.getElementById("sidebar-overlay").classList.remove("active"); });

document.addEventListener("DOMContentLoaded", () => {
    const curMonth = getCurrentMonthISO();
    document.getElementById("hisab-date").value = getTodayISO();
    document.getElementById("sheet-month").value = curMonth;
    document.getElementById("cal-month-picker").value = curMonth;
    localStorage.setItem(PASS_HASH_KEY, hashStr(AUTH_CONFIG.password));
    applyLanguage(currentLang);

    if (navigator.onLine && sessionStorage.getItem("protidiner_hisab_auth") === "ok") {
        enterApp();
    } else if (!navigator.onLine && sessionStorage.getItem("protidiner_hisab_auth") === "ok") {
        forceLogoutWithMessage("offlineLogoutNotice");
    }
});

togglePass.addEventListener("click", () => {
    passInput.type = passInput.type === "password" ? "text" : "password";
    togglePass.classList.toggle("fa-eye-slash");
});

loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const u = document.getElementById("username").value.trim();
    const p = passInput.value;
    if (!navigator.onLine) {
        loginError.textContent = t("offlineLogoutNotice");
        return;
    }
    if (u === AUTH_CONFIG.username && p === AUTH_CONFIG.password) {
        localStorage.setItem(PASS_HASH_KEY, hashStr(AUTH_CONFIG.password));
        sessionStorage.setItem("protidiner_hisab_auth", "ok");
        loginError.textContent = "";
        loginContainer.classList.add("fade-out");
        setTimeout(() => enterApp(), 300);
    } else {
        loginError.textContent = t("invalidCredentials");
    }
});

logoutBtn.addEventListener("click", () => forceLogoutWithMessage("invalidCredentials"));

function enterApp() {
    loginContainer.classList.add("hidden");
    loginBg.classList.add("hidden");
    appContainer.classList.remove("hidden");
    switchTab("overview");
    flushOfflineQueue();
    startRealtimeSync();
    passwordPollTimer = setInterval(checkRemotePasswordChange, PASSWORD_POLL_MS);
}

function startRealtimeSync() {
    const q = query(hisabCol, orderBy("date", "desc"));
    unsubscribeSnapshot = onSnapshot(q, (snapshot) => {
        const cloudEntries = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        const queued = getOfflineQueue().map((qItem) => ({ id: qItem.localId, ...qItem, isQueued: true }));
        allEntries = [...queued, ...cloudEntries];
        renderAll();
    });
}

function isEditableWithin10Min(item) {
    const baseTime = item.createdAt || 0;
    return Date.now() - baseTime <= EDIT_WINDOW_MS;
}

window.startEditEntry = function (id) {
    const item = allEntries.find((e) => e.id === id);
    if (!item) return;
    if (!isEditableWithin10Min(item)) {
        showToast(t("editExpired"));
        return;
    }
    editingDocIdInput.value = item.isQueued ? item.localId : item.id;
    document.getElementById("hisab-date").value = item.date;
    hisabTypeInput.value = item.type === "adjustment" ? "expense" : item.type;
    document.getElementById("person-name").value = item.name;
    document.getElementById("amount").value = item.amount;
    document.getElementById("purpose").value = item.purpose;
    document.getElementById("note").value = item.note || "";
    document.getElementById("submit-btn-label").textContent = t("updateEntryBtn");
    cancelEditBtn.classList.remove("hidden");
    switchTab("new-entry");
};

window.cancelEditMode = function () {
    editingDocIdInput.value = "";
    hisabForm.reset();
    document.getElementById("hisab-date").value = getTodayISO();
    document.getElementById("submit-btn-label").textContent = t("saveEntryBtn");
    cancelEditBtn.classList.add("hidden");
};

hisabForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const date = document.getElementById("hisab-date").value;
    const type = hisabTypeInput.value;
    const refId = refEntryIdInput.value.trim();
    const name = document.getElementById("person-name").value.trim();
    const amount = parseFloat(document.getElementById("amount").value);
    const purpose = document.getElementById("purpose").value.trim();
    const note = document.getElementById("note").value.trim();
    const editId = editingDocIdInput.value;

    if (!date || !name || !purpose || isNaN(amount) || amount <= 0) return;

    let finalType = type;
    let deltaAmount = amount;
    let auditNote = note;

    if (type === "adjustment" && refId) {
        const target = allEntries.find((x) => (x.entryId || "").toUpperCase() === refId.toUpperCase());
        if (target) {
            const oldAmt = Number(target.amount) || 0;
            deltaAmount = amount - oldAmt;
            finalType = "adjustment";
            auditNote = `${t("adjustedNote")(target.entryId, oldAmt, amount)}${note ? " — " + note : ""}`;
        } else {
            showToast(t("refNotFound"));
        }
    }

    const payload = {
        entryId: generateEntryId(),
        date,
        name,
        type: finalType,
        refEntryId: refId || null,
        purpose,
        amount,
        deltaAmount,
        note: auditNote,
        createdAt: Date.now()
    };

    if (editId) {
        const existing = allEntries.find((x) => (x.localId || x.id) === editId);
        if (!existing || !isEditableWithin10Min(existing)) {
            showToast(t("editExpired"));
            cancelEditMode();
            return;
        }
        const updatedNote = `${t("editedNote")(existing.amount, amount)}${note ? " — " + note : ""}`;
        if (existing.isQueued) {
            const q = getOfflineQueue().map((item) => item.localId === editId ? { ...item, date, name, type: finalType, purpose, amount, deltaAmount, note: updatedNote } : item);
            setOfflineQueue(q);
            renderAll();
        } else if (navigator.onLine) {
            await updateDoc(doc(db, "protidiner_hisab_entries", editId), { date, name, type: finalType, purpose, amount, deltaAmount, note: updatedNote });
        }
        cancelEditMode();
        showToast(t("savedToast"));
        return;
    }

    if (!navigator.onLine) {
        const q = getOfflineQueue();
        q.push({ ...payload, localId: "LOCAL-" + Date.now() });
        setOfflineQueue(q);
        hisabForm.reset();
        document.getElementById("hisab-date").value = getTodayISO();
        renderAll();
        showToast(t("queuedToast"));
        return;
    }

    await addDoc(hisabCol, payload);
    hisabForm.reset();
    document.getElementById("hisab-date").value = getTodayISO();
    showToast(t("savedToast"));
});

window.deleteEntry = async function (id) {
    const item = allEntries.find((e) => e.id === id);
    if (!item || !confirm(t("confirmDelete"))) return;
    if (item.isQueued) {
        setOfflineQueue(getOfflineQueue().filter((q) => q.localId !== id));
        renderAll();
        showToast(t("deletedToast"));
        return;
    }
    await deleteDoc(doc(db, "protidiner_hisab_entries", id));
    showToast(t("deletedToast"));
};

function computeTotals(entries) {
    let inc = 0, exp = 0, adj = 0;
    entries.forEach((item) => {
        const amt = Number(item.amount) || 0;
        if (item.type === "income") inc += amt;
        else if (item.type === "expense") exp += amt;
        else if (item.type === "adjustment") adj += Number(item.deltaAmount ?? amt);
    });
    return { inc, exp, adj, balance: inc - exp + adj };
}

function renderAll() {
    const today = getTodayISO();
    const curMonth = getCurrentMonthISO();
    const tTotals = computeTotals(allEntries.filter((e) => e.date === today));
    const mTotals = computeTotals(allEntries.filter((e) => e.date && e.date.startsWith(curMonth)));

    document.getElementById("today-income").textContent = formatTaka(tTotals.inc);
    document.getElementById("today-expense").textContent = formatTaka(tTotals.exp);
    document.getElementById("month-income").textContent = formatTaka(mTotals.inc);
    document.getElementById("month-expense").textContent = formatTaka(mTotals.exp);
    document.getElementById("month-balance").textContent = formatTaka(mTotals.balance);

    renderRecent();
    renderSheet();
    renderCalendarGrid();
}

function renderRecent() {
    const tbody = document.getElementById("recent-tbody");
    const empty = document.getElementById("recent-empty");
    tbody.innerHTML = "";
    const recent = allEntries.slice(0, 5);
    empty.classList.toggle("hidden", recent.length > 0);
    recent.forEach((item) => {
        const tagClass = item.type === "income" ? "tag-income" : item.type === "expense" ? "tag-expense" : "tag-adjustment";
        const tagText = item.type === "income" ? t("incomeTag") : item.type === "expense" ? t("expenseTag") : t("adjustTag");
        tbody.innerHTML += `<tr>
            <td><span class="id-chip">${escapeHtml(item.entryId || item.id.slice(0, 8))}</span></td>
            <td>${escapeHtml(formatDateByLang(item.date))}</td>
            <td><strong>${escapeHtml(item.name)}</strong></td>
            <td><span class="tag ${tagClass}">${tagText}</span></td>
            <td><strong>${formatTaka(item.amount)}</strong></td>
        </tr>`;
    });
}

function renderSheet() {
    const monthVal = document.getElementById("sheet-month").value;
    const searchVal = document.getElementById("sheet-search").value.trim().toLowerCase();
    const typeVal = document.getElementById("sheet-type").value;

    const filtered = allEntries.filter((item) => {
        const okM = !monthVal || (item.date && item.date.startsWith(monthVal));
        const okT = typeVal === "all" || item.type === typeVal;
        const okS = !searchVal ||
            (item.entryId && item.entryId.toLowerCase().includes(searchVal)) ||
            (item.name && item.name.toLowerCase().includes(searchVal)) ||
            (item.purpose && item.purpose.toLowerCase().includes(searchVal)) ||
            (item.note && item.note.toLowerCase().includes(searchVal));
        return okM && okT && okS;
    });

    const tbody = document.getElementById("sheet-tbody");
    tbody.innerHTML = "";
    document.getElementById("no-data-msg").classList.toggle("hidden", filtered.length > 0);

    filtered.forEach((item) => {
        const canEdit = isEditableWithin10Min(item);
        const tagClass = item.type === "income" ? "tag-income" : item.type === "expense" ? "tag-expense" : "tag-adjustment";
        const tagText = item.type === "income" ? t("incomeTag") : item.type === "expense" ? t("expenseTag") : t("adjustTag");
        tbody.innerHTML += `<tr>
            <td><span class="id-chip">${escapeHtml(item.entryId || item.id.slice(0, 8))}</span></td>
            <td>${escapeHtml(formatDateByLang(item.date))}</td>
            <td><strong>${escapeHtml(item.name)}</strong></td>
            <td><span class="tag ${tagClass}">${tagText}</span></td>
            <td>
                <strong>${escapeHtml(item.purpose)}</strong>
                ${item.note ? `<span class="audit-sub">${escapeHtml(item.note)}</span>` : ""}
            </td>
            <td><strong>${formatTaka(item.amount)}</strong></td>
            <td class="no-print">
                <div class="action-btns">
                    <button class="btn-edit ${canEdit ? "" : "locked"}" onclick="startEditEntry('${item.id}')" title="${canEdit ? "Edit" : t("editExpired")}"><i class="fas fa-pen"></i></button>
                    <button class="btn-del" onclick="deleteEntry('${item.id}')"><i class="fas fa-trash"></i></button>
                </div>
            </td>
        </tr>`;
    });

    const tot = computeTotals(filtered);
    document.getElementById("sheet-total-income").textContent = formatTaka(tot.inc);
    document.getElementById("sheet-total-expense").textContent = formatTaka(tot.exp);
    document.getElementById("sheet-total-balance").textContent = formatTaka(tot.balance);
}

["sheet-month", "sheet-search", "sheet-type"].forEach((id) => document.getElementById(id).addEventListener("input", renderSheet));

function renderCalendarGrid() {
    const ym = document.getElementById("cal-month-picker").value || getCurrentMonthISO();
    const [y, m] = ym.split("-").map(Number);
    const days = new Date(y, m, 0).getDate();
    const grid = document.getElementById("calendar-days-grid");
    grid.innerHTML = "";
    for (let d = 1; d <= days; d++) {
        const iso = `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
        const items = allEntries.filter((e) => e.date === iso);
        const tot = computeTotals(items);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `cal-day-btn ${items.length ? "has-data" : ""} ${selectedCalendarDate === iso ? "active-day" : ""}`;
        btn.innerHTML = `<span class="cal-day-num">${d}</span><span class="cal-day-meta">${items.length ? `${formatTaka(tot.balance)}` : "—"}</span>`;
        btn.onclick = () => { selectedCalendarDate = iso; renderCalendarGrid(); renderSelectedDateDetails(iso); };
        grid.appendChild(btn);
    }
}

function renderSelectedDateDetails(iso) {
    const box = document.getElementById("selected-date-sheet");
    box.classList.remove("hidden");
    document.getElementById("selected-date-title").textContent = formatDateByLang(iso);
    const items = allEntries.filter((e) => e.date === iso);
    const tbody = document.getElementById("selected-date-tbody");
    tbody.innerHTML = "";
    items.forEach((item) => {
        tbody.innerHTML += `<tr>
            <td><span class="id-chip">${escapeHtml(item.entryId || "")}</span></td>
            <td><strong>${escapeHtml(item.name)}</strong></td>
            <td>${escapeHtml(item.type)}</td>
            <td>${escapeHtml(item.purpose)} ${item.note ? `<span class="note-sub">${escapeHtml(item.note)}</span>` : ""}</td>
            <td><strong>${formatTaka(item.amount)}</strong></td>
        </tr>`;
    });
    const tot = computeTotals(items);
    document.getElementById("selected-date-summary").innerHTML = `<span>${t("totalIncome")}: <strong>${formatTaka(tot.inc)}</strong></span><span>${t("totalExpense")}: <strong>${formatTaka(tot.exp)}</strong></span><span>${t("remainingBalance")}: <strong>${formatTaka(tot.balance)}</strong></span>`;
}

document.getElementById("cal-month-picker").addEventListener("change", renderCalendarGrid);
window.printCurrentSheet = () => window.print();