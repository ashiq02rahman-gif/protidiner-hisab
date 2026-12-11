import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, collection, addDoc, updateDoc, deleteDoc, doc, onSnapshot, query, orderBy } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// Main Admin & Sub-Accounts configuration
const AUTH_ACCOUNTS = [
    { username: "sohel", password: "12345", role: "admin", label: "Main Admin" },
    { username: "staff1", password: "123", role: "sub", label: "Sub Account" }
];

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

const EDIT_WINDOW_MS = 10 * 60 * 1000;
const QUEUE_KEY = "protidiner_queue_v3";
const AUTH_HASH_KEY = "protidiner_auth_hash_v3";
const SESSION_KEY = "protidiner_session_v3";

const I18N = {
    en: {
        pageTitle: "Daily Hisab — Ledger OS", switchLabel: "বাংলা", brandName: "Daily Hisab", brandSub: "Ledger Console",
        adminRole: "Main Admin", subRole: "Sub Account",
        loginTitle: "Sign in to Ledger", loginSubtitle: "Live daily accounting & audit console",
        usernameLabel: "Username", passwordLabel: "Password", loginBtn: "Continue",
        invalidCredentials: "Invalid username or password.",
        passwordChanged: "Credentials changed on GitHub! Session stopped — sign in with the new password.",
        offlineLogout: "Connection lost! Logged out for security.",
        footerCredit: "Developed by Sohel Digital Agency",
        navOverview: "Overview", navNewEntry: "New Entry", navSheet: "Ledger Sheet", navCalendar: "Calendar",
        cloudSyncActive: "Cloud Sync Active", offlineMode: "Offline / Queued", logoutBtn: "Log Out", quickAdd: "Add Entry",
        todayIncome: "Today's Income", todayExpense: "Today's Expense", monthIncome: "Month Income", monthExpense: "Month Expense", monthBalance: "Net Balance",
        tileAddTitle: "Record or Adjust", tileAddDesc: "Entry or date-based adjustment", tileSheetTitle: "Ledger Sheet", tileSheetDesc: "Edit, search & print",
        tileCalTitle: "Calendar Archive", tileCalDesc: "Inspect past days", recentTitle: "Recent Transactions", recentSubtitle: "Latest 5 entries with audit IDs",
        viewAll: "View All", noRecentData: "No transactions recorded yet.", formTitle: "Record Entry / Adjustment",
        formSubtitle: "Submit a transaction or pick a date to adjust an existing entry", labelDate: "Date", labelType: "Type",
        typeExpenseOpt: "Expense", typeIncomeOpt: "Income", typeAdjustOpt: "Adjustment (By Date & ID)",
        adjustPickerTitle: "Select a transaction from this date to adjust", noAdjustTx: "No transactions found for this date.",
        labelRefId: "Reference ID (Adjustment)", labelName: "Name", labelAmount: "Amount (৳)", labelPurpose: "Purpose", labelNote: "Note",
        saveEntryBtn: "Save Entry", updateEntryBtn: "Update Entry", applyAdjustBtn: "Apply Balance Adjustment", cancelEdit: "Cancel",
        sheetTitle: "Detailed Ledger Sheet", sheetSubtitle: "Admin can edit/delete anytime; sub-accounts can edit within 10 minutes",
        filterAll: "All", filterIncome: "Income", filterExpense: "Expense", filterAdjust: "Adjustment",
        printBtn: "Print", totalIncome: "Total Income", totalExpense: "Total Expense", remainingBalance: "Balance",
        thId: "ID", thDate: "Date", thName: "Name", thType: "Type", thPurposeNote: "Purpose & Audit", thAmount: "Amount", thAction: "Action",
        noFilteredData: "No records found.", calTitle: "Calendar Archive", calSubtitle: "Pick a day to inspect records",
        incomeTag: "Income", expenseTag: "Expense", adjustTag: "Adjustment",
        editExpired: "10-minute edit window expired for sub-account.", confirmDelete: "Delete this entry?",
        deletedToast: "Deleted", savedToast: "Saved & synced", adjustedToast: "Balance adjusted & note saved",
        queuedToast: "Offline! Saved to queue (editable 10m)", syncedToast: "Offline entries synced",
        pickTxFirst: "Select a transaction from the list first.",
        notePrefix: "Updated / Adjusted: "
    },
    bn: {
        pageTitle: "প্রতিদিনের হিসাব — লেজার ওএস", switchLabel: "EN", brandName: "প্রতিদিনের হিসাব", brandSub: "হিসাব কনসোল",
        adminRole: "মেইন অ্যাডমিন", subRole: "সাব-অ্যাকাউন্ট",
        loginTitle: "অ্যাকাউন্টে লগইন করুন", loginSubtitle: "লাইভ দৈনিক হিসাব ও অডিট প্যানেল",
        usernameLabel: "ইউজারনেম", passwordLabel: "পাসওয়ার্ড", loginBtn: "প্রবেশ করুন",
        invalidCredentials: "ইউজারনেম বা পাসওয়ার্ড সঠিক নয়।",
        passwordChanged: "গিটহাবে পাসওয়ার্ড পরিবর্তন হয়েছে! সেশন বন্ধ—নতুন পাসওয়ার্ড দিয়ে লগইন করুন।",
        offlineLogout: "নেট বা কারেন্ট চলে গেছে! নিরাপত্তার জন্য লগআউট হয়েছে।",
        footerCredit: "ডেভেলপ বাই সোহেল ডিজিটাল এজেন্সি",
        navOverview: "ওভারভিউ", navNewEntry: "নতুন হিসাব", navSheet: "হিসাবের শিট", navCalendar: "ক্যালেন্ডার",
        cloudSyncActive: "ক্লাউড সিঙ্ক সক্রিয়", offlineMode: "অফলাইন কিউ", logoutBtn: "লগআউট", quickAdd: "যোগ করুন",
        todayIncome: "আজকের আয়", todayExpense: "আজকের খরচ", monthIncome: "মাসের আয়", monthExpense: "মাসের খরচ", monthBalance: "নিট ব্যালেন্স",
        tileAddTitle: "এন্ট্রি বা অ্যাডজাস্ট", tileAddDesc: "নতুন হিসাব বা তারিখ ধরে অ্যাডজাস্ট", tileSheetTitle: "হিসাবের শিট", tileSheetDesc: "এডিট, সার্চ ও প্রিন্ট",
        tileCalTitle: "ক্যালেন্ডার আর্কাইভ", tileCalDesc: "আগের দিনের হিসাব দেখুন", recentTitle: "সাম্প্রতিক লেনদেন", recentSubtitle: "সর্বশেষ ৫টি হিসাব ও ID",
        viewAll: "সব দেখুন", noRecentData: "কোনো হিসাব নেই।", formTitle: "হিসাব / অ্যাডজাস্টমেন্ট ফর্ম",
        formSubtitle: "নতুন হিসাব লিখুন বা তারিখ সিলেক্ট করে আগের হিসাব অ্যাডজাস্ট করুন", labelDate: "তারিখ", labelType: "ধরন",
        typeExpenseOpt: "খরচ", typeIncomeOpt: "আয়", typeAdjustOpt: "অ্যাডজাস্টমেন্ট (তারিখ ও ID অনুযায়ী)",
        adjustPickerTitle: "এই তারিখের যে হিসাব অ্যাডজাস্ট করবেন সেটি সিলেক্ট করুন", noAdjustTx: "এই তারিখে কোনো হিসাব পাওয়া যায়নি।",
        labelRefId: "রেফারেন্স ID", labelName: "নাম", labelAmount: "টাকা (৳)", labelPurpose: "পারপাস", labelNote: "নোট",
        saveEntryBtn: "সংরক্ষণ করুন", updateEntryBtn: "আপডেট করুন", applyAdjustBtn: "ব্যালেন্স অ্যাডজাস্ট করুন", cancelEdit: "বাতিল",
        sheetTitle: "বিস্তারিত হিসাবের শিট", sheetSubtitle: "অ্যাডমিন সবসময় এডিট/ডিলিট করতে পারবে; সাব-অ্যাকাউন্ট ১০ মিনিট এডিট করতে পারবে",
        filterAll: "সব", filterIncome: "আয়", filterExpense: "খরচ", filterAdjust: "অ্যাডজাস্ট",
        printBtn: "প্রিন্ট", totalIncome: "মোট আয়", totalExpense: "মোট খরচ", remainingBalance: "ব্যালেন্স",
        thId: "ID", thDate: "তারিখ", thName: "নাম", thType: "ধরন", thPurposeNote: "পারপাস ও সংশোধন", thAmount: "টাকা", thAction: "অ্যাকশন",
        noFilteredData: "কোনো রেকর্ড নেই।", calTitle: "ক্যালেন্ডার আর্কাইভ", calSubtitle: "যেকোনো তারিখে ক্লিক করুন",
        incomeTag: "আয়", expenseTag: "খরচ", adjustTag: "অ্যাডজাস্ট",
        editExpired: "সাব-অ্যাকাউন্টের ১০ মিনিটের এডিট সময় শেষ।", confirmDelete: "এই হিসাবটি মুছে ফেলবেন?",
        deletedToast: "মুছে ফেলা হয়েছে", savedToast: "সংরক্ষিত হয়েছে", adjustedToast: "মেইন ব্যালেন্স অ্যাডজাস্ট ও নোট সেভ হয়েছে",
        queuedToast: "নেট নেই! কিউতে সেভ হয়েছে (১০ মিনিট এডিটযোগ্য)", syncedToast: "অফলাইন হিসাব সিঙ্ক হয়েছে",
        pickTxFirst: "আগে তালিকা থেকে একটি ট্রানজ্যাকশন সিলেক্ট করুন।",
        notePrefix: "আপডেট/অ্যাডজাস্ট: "
    }
};

let lang = localStorage.getItem("protidiner_lang_v3") || "en";
let currentUser = null;
let entries = [];
let selectedDay = null;
let selectedAdjustDocId = null;
let unsub = null;
let pollTimer = null;

const t = (k) => I18N[lang]?.[k] ?? I18N.en[k] ?? k;
const hash = (s) => btoa(unescape(encodeURIComponent(s)));
const genId = () => "TX-" + Math.floor(100000 + Math.random() * 900000);
const esc = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const isAdmin = () => currentUser?.role === "admin";

const todayISO = () => {
    const d = new Date();
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};
const fmtDate = (iso) => {
    if (!iso) return "";
    const [y, m, d] = iso.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString(lang === "bn" ? "bn-BD" : "en-US", { day: "numeric", month: "short", year: "numeric" });
};
const fmtMoney = (n) => "৳ " + Number(n || 0).toLocaleString(lang === "bn" ? "bn-BD" : "en-US", { maximumFractionDigits: 2 });

function toast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("show");
    setTimeout(() => el.classList.remove("show"), 2800);
}

const getQueue = () => { try { return JSON.parse(localStorage.getItem(QUEUE_KEY) || "[]"); } catch { return []; } };
const setQueue = (q) => localStorage.setItem(QUEUE_KEY, JSON.stringify(q));

function setNetUI() {
    const pill = document.getElementById("net-pill");
    pill.classList.toggle("offline", !navigator.onLine);
    pill.lastElementChild.textContent = navigator.onLine ? t("cloudSyncActive") : t("offlineMode");
}

function setRoleBadge() {
    const badge = document.getElementById("role-badge");
    if (!currentUser) { badge.textContent = t("brandSub"); return; }
    badge.textContent = isAdmin() ? `${t("adminRole")} • ${currentUser.username}` : `${t("subRole")} • ${currentUser.username}`;
}

function lockToLogin(msgKey) {
    sessionStorage.removeItem(SESSION_KEY);
    currentUser = null;
    if (unsub) unsub();
    if (pollTimer) clearInterval(pollTimer);
    document.getElementById("app-view").classList.add("hidden");
    document.getElementById("login-view").classList.remove("hidden");
    document.getElementById("login-form").reset();
    document.getElementById("login-error").textContent = msgKey ? t(msgKey) : "";
}

async function checkCredentialsChange() {
    if (!navigator.onLine || !currentUser) return;
    try {
        const res = await fetch(`./script.js?t=${Date.now()}`, { cache: "no-store" });
        if (!res.ok) return;
        const js = await res.text();
        const block = js.match(/const AUTH_ACCOUNTS\s*=\s*\[([\s\S]*?)\];/);
        if (!block) return;
        const remoteHash = hash(block[1].replace(/\s+/g, ""));
        const localHash = localStorage.getItem(AUTH_HASH_KEY);
        if (localHash && localHash !== remoteHash) {
            localStorage.setItem(AUTH_HASH_KEY, remoteHash);
            lockToLogin("passwordChanged");
        }
    } catch {}
}

window.addEventListener("offline", () => {
    setNetUI();
    if (sessionStorage.getItem(SESSION_KEY)) lockToLogin("offlineLogout");
});

window.addEventListener("online", async () => {
    setNetUI();
    const q = getQueue();
    if (!q.length) return;
    const left = [];
    for (const item of q) {
        try { const { localId, ...payload } = item; await addDoc(hisabCol, payload); }
        catch { left.push(item); }
    }
    setQueue(left);
    if (!left.length) toast(t("syncedToast"));
});

function applyLang(next) {
    lang = next;
    localStorage.setItem("protidiner_lang_v3", lang);
    document.documentElement.lang = lang;
    document.title = t("pageTitle");
    document.querySelectorAll("[data-i18n]").forEach((el) => (el.textContent = t(el.dataset.i18n)));
    document.querySelectorAll(".lang-label").forEach((el) => (el.textContent = t("switchLabel")));
    document.getElementById("running-date").textContent = fmtDate(todayISO());
    setRoleBadge();
    setNetUI();
    renderAll();
}

document.querySelectorAll("[data-lang-toggle]").forEach((b) => b.addEventListener("click", () => applyLang(lang === "en" ? "bn" : "en")));

window.switchTab = (name) => {
    document.querySelectorAll(".rail-item").forEach((b) => b.classList.toggle("active", b.dataset.tab === name));
    document.querySelectorAll(".tab-panel").forEach((p) => p.classList.toggle("hidden", p.id !== `tab-${name}`));
    const map = { overview: "navOverview", "new-entry": "navNewEntry", "all-sheet": "navSheet", "calendar-view": "navCalendar" };
    document.getElementById("page-title").textContent = t(map[name]);
    document.getElementById("rail").classList.remove("open");
    document.getElementById("overlay").classList.remove("show");
    if (name === "new-entry") toggleAdjustUI();
    if (name === "calendar-view") renderCal();
};

document.querySelectorAll(".rail-item").forEach((b) => b.addEventListener("click", () => switchTab(b.dataset.tab)));
document.getElementById("menu-btn").addEventListener("click", () => { document.getElementById("rail").classList.add("open"); document.getElementById("overlay").classList.add("show"); });
document.getElementById("rail-close").addEventListener("click", () => { document.getElementById("rail").classList.remove("open"); document.getElementById("overlay").classList.remove("show"); });
document.getElementById("overlay").addEventListener("click", () => { document.getElementById("rail").classList.remove("open"); document.getElementById("overlay").classList.remove("show"); });

document.getElementById("togglePass").addEventListener("click", () => {
    const inp = document.getElementById("password");
    inp.type = inp.type === "password" ? "text" : "password";
});

document.getElementById("login-form").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!navigator.onLine) { document.getElementById("login-error").textContent = t("offlineLogout"); return; }
    const u = document.getElementById("username").value.trim();
    const p = document.getElementById("password").value;
    const found = AUTH_ACCOUNTS.find((a) => a.username === u && a.password === p);
    if (found) {
        currentUser = { username: found.username, role: found.role };
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(currentUser));
        enterApp();
    } else {
        document.getElementById("login-error").textContent = t("invalidCredentials");
    }
});

document.getElementById("logout-btn").addEventListener("click", () => lockToLogin(""));

function enterApp() {
    setRoleBadge();
    document.getElementById("login-view").classList.add("hidden");
    document.getElementById("app-view").classList.remove("hidden");
    switchTab("overview");
    unsub = onSnapshot(query(hisabCol, orderBy("date", "desc")), (snap) => {
        const cloud = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        const queued = getQueue().map((q) => ({ id: q.localId, ...q, isQueued: true }));
        entries = [...queued, ...cloud];
        renderAll();
    });
    pollTimer = setInterval(checkCredentialsChange, 20000);
}

const canEditItem = (item) => isAdmin() || (Date.now() - (item.createdAt || 0) <= EDIT_WINDOW_MS);

function toggleAdjustUI() {
    const isAdjust = document.getElementById("hisab-type").value === "adjustment";
    const isEdit = Boolean(document.getElementById("editing-doc-id").value);
    document.getElementById("adjust-picker-box").classList.toggle("hidden", !isAdjust || isEdit);
    document.getElementById("submit-label").textContent = isEdit ? t("updateEntryBtn") : isAdjust ? t("applyAdjustBtn") : t("saveEntryBtn");
    if (isAdjust && !isEdit) renderAdjustPicker();
}

function renderAdjustPicker() {
    const dateVal = document.getElementById("hisab-date").value;
    const listEl = document.getElementById("adjust-tx-list");
    const dayItems = entries.filter((x) => x.date === dateVal && x.type !== "adjustment");
    if (!dayItems.length) {
        listEl.innerHTML = `<div class="empty" style="padding:14px">${esc(t("noAdjustTx"))}</div>`;
        return;
    }
    listEl.innerHTML = dayItems.map((x) => `
        <button type="button" class="adjust-item ${selectedAdjustDocId === x.id ? "selected" : ""}" onclick="selectAdjustTx('${x.id}')">
            <div>
                <strong><span class="code">${esc(x.entryId || x.id.slice(0, 7))}</span> — ${esc(x.name)}</strong>
                <small>${esc(x.purpose)} (${esc(x.type)})</small>
            </div>
            <strong>${fmtMoney(x.amount)}</strong>
        </button>`).join("");
}

window.selectAdjustTx = (id) => {
    const item = entries.find((x) => x.id === id);
    if (!item) return;
    selectedAdjustDocId = item.id;
    document.getElementById("adjust-target-doc-id").value = item.id;
    document.getElementById("ref-entry-id").value = item.entryId || item.id.slice(0, 7);
    document.getElementById("person-name").value = item.name;
    document.getElementById("amount").value = item.amount;
    document.getElementById("purpose").value = item.purpose;
    document.getElementById("adjust-selected-pill").textContent = `${item.entryId || ""} (${fmtMoney(item.amount)})`;
    renderAdjustPicker();
};

document.getElementById("hisab-type").addEventListener("change", toggleAdjustUI);
document.getElementById("hisab-date").addEventListener("change", () => {
    if (document.getElementById("hisab-type").value === "adjustment") renderAdjustPicker();
});

window.startEdit = (id) => {
    const item = entries.find((e) => e.id === id);
    if (!item) return;
    if (!canEditItem(item)) { toast(t("editExpired")); return; }
    selectedAdjustDocId = null;
    document.getElementById("editing-doc-id").value = item.isQueued ? item.localId : item.id;
    document.getElementById("adjust-target-doc-id").value = "";
    document.getElementById("hisab-date").value = item.date;
    document.getElementById("hisab-type").value = item.type;
    document.getElementById("ref-entry-id").value = item.refEntryId || "";
    document.getElementById("person-name").value = item.name;
    document.getElementById("amount").value = item.amount;
    document.getElementById("purpose").value = item.purpose;
    document.getElementById("note").value = item.note || "";
    document.getElementById("cancel-edit").classList.remove("hidden");
    switchTab("new-entry");
    toggleAdjustUI();
};

window.cancelEditMode = () => {
    selectedAdjustDocId = null;
    document.getElementById("editing-doc-id").value = "";
    document.getElementById("adjust-target-doc-id").value = "";
    document.getElementById("adjust-selected-pill").textContent = "";
    document.getElementById("hisab-form").reset();
    document.getElementById("hisab-date").value = todayISO();
    document.getElementById("cancel-edit").classList.add("hidden");
    toggleAdjustUI();
};

document.getElementById("hisab-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const editId = document.getElementById("editing-doc-id").value;
    const adjustTargetId = document.getElementById("adjust-target-doc-id").value;
    const date = document.getElementById("hisab-date").value;
    const type = document.getElementById("hisab-type").value;
    const refId = document.getElementById("ref-entry-id").value.trim();
    const name = document.getElementById("person-name").value.trim();
    const amount = parseFloat(document.getElementById("amount").value);
    const purpose = document.getElementById("purpose").value.trim();
    const note = document.getElementById("note").value.trim();

    if (editId) {
        const ex = entries.find((x) => (x.localId || x.id) === editId);
        if (!ex || !canEditItem(ex)) { toast(t("editExpired")); cancelEditMode(); return; }
        const upNote = `${t("notePrefix")}${ex.amount} → ${amount}${note ? " — " + note : ""}`;
        if (ex.isQueued) {
            setQueue(getQueue().map((q) => q.localId === editId ? { ...q, date, name, type, amount, purpose, note: upNote, updatedBy: currentUser?.username } : q));
            renderAll();
        } else if (navigator.onLine) {
            await updateDoc(doc(db, "protidiner_hisab_entries", editId), { date, name, type, amount, purpose, note: upNote, updatedBy: currentUser?.username });
        }
        cancelEditMode();
        toast(t("savedToast"));
        return;
    }

    if (type === "adjustment") {
        const target = entries.find((x) => x.id === adjustTargetId || (refId && (x.entryId || "").toUpperCase() === refId.toUpperCase()));
        if (!target) { toast(t("pickTxFirst")); return; }
        const oldAmt = Number(target.amount || 0);
        const adjNote = `${t("notePrefix")}${target.entryId || target.id.slice(0, 7)} (${oldAmt} → ${amount})${note ? " — " + note : ""}`;
        if (target.isQueued) {
            setQueue(getQueue().map((q) => q.localId === target.id ? { ...q, amount, name, purpose, note: adjNote, adjustedAt: Date.now(), adjustedBy: currentUser?.username } : q));
            renderAll();
        } else if (navigator.onLine) {
            await updateDoc(doc(db, "protidiner_hisab_entries", target.id), { amount, name, purpose, note: adjNote, adjustedAt: Date.now(), adjustedBy: currentUser?.username });
        }
        localStorage.setItem("protidiner_last_balance_note", adjNote);
        cancelEditMode();
        toast(t("adjustedToast"));
        return;
    }

    const payload = {
        entryId: genId(),
        date,
        name,
        type,
        refEntryId: null,
        purpose,
        amount,
        note,
        createdAt: Date.now(),
        createdBy: currentUser?.username || ""
    };

    if (!navigator.onLine) {
        setQueue([...getQueue(), { ...payload, localId: "Q-" + Date.now() }]);
        cancelEditMode();
        renderAll();
        toast(t("queuedToast"));
        return;
    }
    await addDoc(hisabCol, payload);
    cancelEditMode();
    toast(t("savedToast"));
});

window.delEntry = async (id) => {
    if (!isAdmin()) return;
    const item = entries.find((e) => e.id === id);
    if (!item || !confirm(t("confirmDelete"))) return;
    if (item.isQueued) { setQueue(getQueue().filter((q) => q.localId !== id)); renderAll(); toast(t("deletedToast")); return; }
    await deleteDoc(doc(db, "protidiner_hisab_entries", id));
    toast(t("deletedToast"));
};

const totals = (list) => {
    let inc = 0, exp = 0;
    list.forEach((x) => {
        const a = Number(x.amount || 0);
        if (x.type === "income") inc += a;
        else if (x.type === "expense") exp += a;
    });
    return { inc, exp, balance: inc - exp };
};

function renderAll() {
    const tISO = todayISO(), mISO = tISO.slice(0, 7);
    const tt = totals(entries.filter((e) => e.date === tISO));
    const mt = totals(entries.filter((e) => e.date?.startsWith(mISO)));
    document.getElementById("today-income").textContent = fmtMoney(tt.inc);
    document.getElementById("today-expense").textContent = fmtMoney(tt.exp);
    document.getElementById("month-income").textContent = fmtMoney(mt.inc);
    document.getElementById("month-expense").textContent = fmtMoney(mt.exp);
    document.getElementById("month-balance").textContent = fmtMoney(mt.balance);

    const lastAdjusted = entries.find((e) => e.adjustedAt && e.note);
    const noteText = lastAdjusted?.note || localStorage.getItem("protidiner_last_balance_note") || "";
    const balNoteEl = document.getElementById("balance-note");
    const sheetNoteEl = document.getElementById("sheet-balance-note");
    [balNoteEl, sheetNoteEl].forEach((el) => {
        el.textContent = noteText;
        el.classList.toggle("hidden", !noteText);
    });

    const rec = entries.slice(0, 5);
    document.getElementById("recent-empty").classList.toggle("hidden", rec.length > 0);
    document.getElementById("recent-tbody").innerHTML = rec.map((x) => `
        <tr>
            <td><span class="code">${esc(x.entryId || x.id.slice(0, 7))}</span></td>
            <td>${esc(fmtDate(x.date))}</td>
            <td><strong>${esc(x.name)}</strong></td>
            <td><span class="badge ${x.type}">${esc(x.type === "income" ? t("incomeTag") : x.type === "expense" ? t("expenseTag") : t("adjustTag"))}</span></td>
            <td><strong>${fmtMoney(x.amount)}</strong></td>
        </tr>`).join("");

    const fm = document.getElementById("sheet-month").value;
    const fs = document.getElementById("sheet-search").value.trim().toLowerCase();
    const ft = document.getElementById("sheet-type").value;
    const filtered = entries.filter((x) =>
        (!fm || x.date?.startsWith(fm)) &&
        (ft === "all" || x.type === ft) &&
        (!fs || [x.entryId, x.name, x.purpose, x.note].some((v) => (v || "").toLowerCase().includes(fs)))
    );

    document.getElementById("sheet-empty").classList.toggle("hidden", filtered.length > 0);
    document.getElementById("sheet-tbody").innerHTML = filtered.map((x) => {
        const ok = canEditItem(x);
        const delBtn = isAdmin() ? `<button class="icon-btn del" onclick="delEntry('${x.id}')"><i class="fa-solid fa-trash"></i></button>` : "";
        return `<tr>
            <td><span class="code">${esc(x.entryId || x.id.slice(0, 7))}</span></td>
            <td>${esc(fmtDate(x.date))}</td>
            <td><strong>${esc(x.name)}</strong></td>
            <td><span class="badge ${x.type}">${esc(x.type === "income" ? t("incomeTag") : x.type === "expense" ? t("expenseTag") : t("adjustTag"))}</span></td>
            <td><strong>${esc(x.purpose)}</strong>${x.note ? `<span class="audit">${esc(x.note)}</span>` : ""}</td>
            <td><strong>${fmtMoney(x.amount)}</strong></td>
            <td class="no-print">
                <button class="icon-btn edit ${ok ? "" : "locked"}" onclick="startEdit('${x.id}')"><i class="fa-solid fa-pen"></i></button>
                ${delBtn}
            </td>
        </tr>`;
    }).join("");

    const st = totals(filtered);
    document.getElementById("sheet-in").textContent = fmtMoney(st.inc);
    document.getElementById("sheet-ex").textContent = fmtMoney(st.exp);
    document.getElementById("sheet-bal").textContent = fmtMoney(st.balance);

    if (!document.getElementById("adjust-picker-box").classList.contains("hidden")) renderAdjustPicker();
    renderCal();
}

function renderCal() {
    const ym = document.getElementById("cal-month").value || todayISO().slice(0, 7);
    const [y, m] = ym.split("-").map(Number);
    const count = new Date(y, m, 0).getDate();
    const grid = document.getElementById("cal-grid");
    grid.innerHTML = "";
    for (let d = 1; d <= count; d++) {
        const iso = `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
        const list = entries.filter((e) => e.date === iso);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `cal-day ${list.length ? "has" : ""} ${selectedDay === iso ? "active" : ""}`;
        btn.innerHTML = `<strong>${d}</strong><span>${list.length ? fmtMoney(totals(list).balance) : "—"}</span>`;
        btn.onclick = () => { selectedDay = iso; renderCal(); showDay(iso); };
        grid.appendChild(btn);
    }
}

function showDay(iso) {
    const list = entries.filter((e) => e.date === iso);
    document.getElementById("day-detail").classList.remove("hidden");
    document.getElementById("day-title").textContent = fmtDate(iso);
    const dt = totals(list);
    document.getElementById("day-summary").innerHTML = `<span>${t("totalIncome")}: <strong>${fmtMoney(dt.inc)}</strong></span><span>${t("totalExpense")}: <strong>${fmtMoney(dt.exp)}</strong></span><span>${t("remainingBalance")}: <strong>${fmtMoney(dt.balance)}</strong></span>`;
    document.getElementById("day-tbody").innerHTML = list.map((x) => `
        <tr><td><span class="code">${esc(x.entryId || "")}</span></td><td><strong>${esc(x.name)}</strong></td><td>${esc(x.type)}</td><td>${esc(x.purpose)}</td><td><strong>${fmtMoney(x.amount)}</strong></td></tr>`).join("");
}

["sheet-month", "sheet-search", "sheet-type"].forEach((id) => document.getElementById(id).addEventListener("input", renderAll));
document.getElementById("cal-month").addEventListener("change", renderCal);

const curM = todayISO().slice(0, 7);
document.getElementById("hisab-date").value = todayISO();
document.getElementById("sheet-month").value = curM;
document.getElementById("cal-month").value = curM;
localStorage.setItem(AUTH_HASH_KEY, hash(AUTH_ACCOUNTS.map((a) => `${a.username}:${a.password}:${a.role}`).join("|")));
applyLang(lang);

const savedSession = sessionStorage.getItem(SESSION_KEY);
if (navigator.onLine && savedSession) {
    try { currentUser = JSON.parse(savedSession); if (currentUser?.username) enterApp(); } catch {}
}