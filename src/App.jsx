import { useState, useEffect, useRef, useCallback } from "react";
import { createClient } from "@supabase/supabase-js";

// ─── SUPABASE ────────────────────────────────────────────────────────────────
const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY,
  {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
    },
  },
);

// ─── CONSTANTS ───────────────────────────────────────────────────────────────
const PRAYERS = ["fajr", "zuhar", "asar", "magrib", "isha"];

const PRAYER_META = {
  fajr: {
    emoji: "🌅",
    arabicName: "الفجر",
    color: "from-indigo-900 to-blue-800",
    badge: "bg-indigo-100 text-indigo-800",
  },
  zuhar: {
    emoji: "☀️",
    arabicName: "الظهر",
    color: "from-amber-500 to-orange-500",
    badge: "bg-amber-100 text-amber-800",
  },
  asar: {
    emoji: "🌤️",
    arabicName: "العصر",
    color: "from-sky-500 to-cyan-500",
    badge: "bg-sky-100 text-sky-800",
  },
  magrib: {
    emoji: "🌇",
    arabicName: "المغرب",
    color: "from-orange-600 to-rose-600",
    badge: "bg-orange-100 text-orange-800",
  },
  isha: {
    emoji: "🌙",
    arabicName: "العشاء",
    color: "from-slate-800 to-purple-900",
    badge: "bg-slate-100 text-slate-800",
  },
};

const DEFAULT_TIMES = {
  fajr: "05:15",
  zuhar: "12:45",
  asar: "16:00",
  magrib: "18:45",
  isha: "20:15",
};

// ─── TRANSLATIONS ────────────────────────────────────────────────────────────
const LANG = {
  en: {
    label: "English",
    dir: "ltr",
    appName: "Namaz Monitor",
    tagline: "Track prayers. Strengthen Iman.",
    login: "Sign In",
    signup: "Create Account",
    logout: "Sign Out",
    email: "Email address",
    password: "Password",
    fullName: "Full name",
    loginBtn: "Sign in",
    signupBtn: "Create account",
    noAccount: "Don't have an account?",
    haveAccount: "Already have an account?",
    demoMode: "Try Demo (no login needed)",
    dashboard: "Dashboard",
    prayers: "Prayers",
    quran: "Quran",
    masjid: "Masjid",
    analytics: "Analytics",
    todayPrayers: "Today's Prayers",
    imanMeter: "Iman Meter",
    fajr: "Fajr",
    zuhar: "Zuhar",
    asar: "Asar",
    magrib: "Magrib",
    isha: "Isha",
    prayed: "Prayed",
    missed: "Missed",
    pending: "Pending",
    atHome: "At Home",
    atMasjid: "At Masjid",
    markMissed: "Mark Missed",
    streak: "Day Streak",
    completion: "Today's Rate",
    totalToday: "Prayed Today",
    quranPages: "Quran Pages",
    imanScore: "Iman Score",
    strong: "Strong",
    moderate: "Moderate",
    weak: "Needs Focus",
    imanDesc: "Based on last 7 days of prayers & Quran recitation",
    quranRecitation: "Quran Recitation",
    pagesRead: "Pages read today",
    addPages: "Add pages",
    enterPages: "How many pages?",
    weeklyGoal: "Weekly goal: 20 pages",
    nearbyMasjid: "Nearby Masjid",
    addMasjid: "+ Add Masjid",
    masjidName: "Masjid name",
    masjidAddress: "Address",
    setTimings: "Prayer Timings",
    save: "Save",
    cancel: "Cancel",
    setActive: "Set Active",
    active: "Active",
    prayerTimings: "Set Prayer Timings",
    enableNotif: "Enable Notifications",
    notifOn: "Notifications active",
    notifDenied: "Enable notifications in browser settings",
    hurry: "Time for",
    minsLeft: "minutes left — go to masjid!",
    lastWeek: "Last 7 Days",
    prayerBreakdown: "Prayer Breakdown",
    greeting: "Assalamu Alaikum",
    bismillah: "بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ",
    deleteConfirm: "Delete this masjid?",
  },
  ur: {
    label: "اردو",
    dir: "rtl",
    appName: "نماز مانیٹر",
    tagline: "نماز ٹریک کریں۔ ایمان مضبوط کریں۔",
    login: "لاگ ان",
    signup: "اکاؤنٹ بنائیں",
    logout: "لاگ آؤٹ",
    email: "ای میل",
    password: "پاس ورڈ",
    fullName: "پورا نام",
    loginBtn: "لاگ ان کریں",
    signupBtn: "اکاؤنٹ بنائیں",
    noAccount: "اکاؤنٹ نہیں ہے؟",
    haveAccount: "پہلے سے اکاؤنٹ ہے؟",
    demoMode: "ڈیمو موڈ آزمائیں",
    dashboard: "ڈیش بورڈ",
    prayers: "نمازیں",
    quran: "قرآن",
    masjid: "مسجد",
    analytics: "تجزیہ",
    todayPrayers: "آج کی نمازیں",
    imanMeter: "ایمان میٹر",
    fajr: "فجر",
    zuhar: "ظہر",
    asar: "عصر",
    magrib: "مغرب",
    isha: "عشاء",
    prayed: "پڑھ لی",
    missed: "چھوٹ گئی",
    pending: "باقی ہے",
    atHome: "گھر پر",
    atMasjid: "مسجد میں",
    markMissed: "چھوٹ گئی",
    streak: "روزانہ کا سلسلہ",
    completion: "آج کی شرح",
    totalToday: "آج پڑھی",
    quranPages: "قرآن صفحات",
    imanScore: "ایمان اسکور",
    strong: "مضبوط",
    moderate: "ٹھیک ہے",
    weak: "توجہ چاہیے",
    imanDesc: "گزشتہ ۷ دن کی نمازوں اور تلاوت کی بنیاد پر",
    quranRecitation: "تلاوتِ قرآن",
    pagesRead: "آج پڑھے گئے صفحات",
    addPages: "صفحات شامل کریں",
    enterPages: "کتنے صفحات؟",
    weeklyGoal: "ہفتہ وار ہدف: ۲۰ صفحات",
    nearbyMasjid: "قریبی مسجد",
    addMasjid: "+ مسجد شامل کریں",
    masjidName: "مسجد کا نام",
    masjidAddress: "پتہ",
    setTimings: "نماز کے اوقات",
    save: "محفوظ کریں",
    cancel: "واپس جائیں",
    setActive: "فعال کریں",
    active: "فعال",
    prayerTimings: "نماز کے اوقات مقرر کریں",
    enableNotif: "اطلاعات فعال کریں",
    notifOn: "اطلاعات فعال ہیں",
    notifDenied: "براؤزر سیٹنگز میں اطلاعات فعال کریں",
    hurry: "وقت ہوگیا",
    minsLeft: "منٹ باقی — مسجد جائیں!",
    lastWeek: "گزشتہ ۷ دن",
    prayerBreakdown: "نماز کی تفصیل",
    greeting: "السلام علیکم",
    bismillah: "بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ",
    deleteConfirm: "اس مسجد کو حذف کریں؟",
  },
  ru: {
    label: "Roman Urdu",
    dir: "ltr",
    appName: "Namaz Monitor",
    tagline: "Namaz track karo. Iman mazboot karo.",
    login: "Login",
    signup: "Account Banao",
    logout: "Logout",
    email: "Email",
    password: "Password",
    fullName: "Pura Naam",
    loginBtn: "Login Karo",
    signupBtn: "Account Banao",
    noAccount: "Account nahi hai?",
    haveAccount: "Pehle se account hai?",
    demoMode: "Demo Mode (login nahi chahiye)",
    dashboard: "Dashboard",
    prayers: "Namazein",
    quran: "Quran",
    masjid: "Masjid",
    analytics: "Analysis",
    todayPrayers: "Aaj ki Namazein",
    imanMeter: "Iman Meter",
    fajr: "Fajr",
    zuhar: "Zuhar",
    asar: "Asar",
    magrib: "Magrib",
    isha: "Isha",
    prayed: "Padh Li",
    missed: "Choot Gayi",
    pending: "Baaki Hai",
    atHome: "Ghar Pe",
    atMasjid: "Masjid Mein",
    markMissed: "Choot Gayi",
    streak: "Din Ka Silsila",
    completion: "Aaj Ki Shara",
    totalToday: "Aaj Padhi",
    quranPages: "Quran Safhe",
    imanScore: "Iman Score",
    strong: "Mazboot",
    moderate: "Theek Hai",
    weak: "Tawajjo Chahiye",
    imanDesc: "Pichle 7 din ki namazein aur tilawat ke mutabiq",
    quranRecitation: "Tilawat-e-Quran",
    pagesRead: "Aaj padhe gaye safhe",
    addPages: "Safhe Add Karo",
    enterPages: "Kitne safhe?",
    weeklyGoal: "Hafta wari hadaf: 20 safhe",
    nearbyMasjid: "Qareeb Masjid",
    addMasjid: "+ Masjid Add Karo",
    masjidName: "Masjid ka Naam",
    masjidAddress: "Pata",
    setTimings: "Namaz ke Awqat",
    save: "Save Karo",
    cancel: "Wapis Jao",
    setActive: "Active Karo",
    active: "Active",
    prayerTimings: "Namaz ke Awqat Set Karo",
    enableNotif: "Notifications On Karo",
    notifOn: "Notifications on hain",
    notifDenied: "Browser settings mein notifications on karo",
    hurry: "Waqt ho gaya",
    minsLeft: "minute baaki — masjid jao!",
    lastWeek: "Pichle 7 Din",
    prayerBreakdown: "Namaz ki Tafseel",
    greeting: "Assalamu Alaikum",
    bismillah: "بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ",
    deleteConfirm: "Is masjid ko delete karo?",
  },
  ar: {
    label: "العربية",
    dir: "rtl",
    appName: "مراقب الصلاة",
    tagline: "تابع صلواتك. قوِّ إيمانك.",
    login: "تسجيل الدخول",
    signup: "إنشاء حساب",
    logout: "تسجيل الخروج",
    email: "البريد الإلكتروني",
    password: "كلمة المرور",
    fullName: "الاسم الكامل",
    loginBtn: "دخول",
    signupBtn: "إنشاء",
    noAccount: "ليس لديك حساب؟",
    haveAccount: "لديك حساب؟",
    demoMode: "جرّب بدون تسجيل",
    dashboard: "الرئيسية",
    prayers: "الصلوات",
    quran: "القرآن",
    masjid: "المسجد",
    analytics: "إحصائيات",
    todayPrayers: "صلوات اليوم",
    imanMeter: "مقياس الإيمان",
    fajr: "الفجر",
    zuhar: "الظهر",
    asar: "العصر",
    magrib: "المغرب",
    isha: "العشاء",
    prayed: "صليت",
    missed: "فاتت",
    pending: "لم تصلِّ بعد",
    atHome: "في البيت",
    atMasjid: "في المسجد",
    markMissed: "فاتت",
    streak: "أيام متتالية",
    completion: "نسبة اليوم",
    totalToday: "صليت اليوم",
    quranPages: "صفحات القرآن",
    imanScore: "درجة الإيمان",
    strong: "قوي",
    moderate: "معقول",
    weak: "يحتاج عناية",
    imanDesc: "بناءً على صلوات وتلاوة آخر ٧ أيام",
    quranRecitation: "تلاوة القرآن الكريم",
    pagesRead: "الصفحات المقروءة اليوم",
    addPages: "أضف صفحات",
    enterPages: "كم صفحة؟",
    weeklyGoal: "الهدف الأسبوعي: ٢٠ صفحة",
    nearbyMasjid: "المساجد القريبة",
    addMasjid: "+ إضافة مسجد",
    masjidName: "اسم المسجد",
    masjidAddress: "العنوان",
    setTimings: "أوقات الصلاة",
    save: "حفظ",
    cancel: "إلغاء",
    setActive: "تفعيل",
    active: "نشط",
    prayerTimings: "تعيين أوقات الصلاة",
    enableNotif: "تفعيل الإشعارات",
    notifOn: "الإشعارات مفعّلة",
    notifDenied: "فعّل الإشعارات من إعدادات المتصفح",
    hurry: "حان وقت",
    minsLeft: "دقائق متبقية — اذهب للمسجد!",
    lastWeek: "آخر ٧ أيام",
    prayerBreakdown: "تفاصيل الصلوات",
    greeting: "السلام عليكم",
    bismillah: "بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ",
    deleteConfirm: "هل تريد حذف هذا المسجد؟",
  },
};

// ─── HELPERS ─────────────────────────────────────────────────────────────────
const today = () => new Date().toISOString().split("T")[0];

function calcImanScore(logs, quranTotal) {
  if (!logs.length) return 0;
  const last7 = logs.slice(-7);
  const possible = last7.length * 5;
  const done = last7.reduce(
    (acc, d) => acc + PRAYERS.filter((p) => d[p] && d[p] !== "missed").length,
    0,
  );
  return Math.min(
    100,
    Math.round(
      (done / (possible || 1)) * 75 + Math.min(25, (quranTotal / 20) * 25),
    ),
  );
}

function nowMinutes() {
  const n = new Date();
  return n.getHours() * 60 + n.getMinutes();
}

function timeToMinutes(t) {
  if (!t) return 0;
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [lang, setLang] = useState("ru");
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authMode, setAuthMode] = useState("login");
  const [form, setForm] = useState({ email: "", password: "", name: "" });
  const [authError, setAuthError] = useState("");
  const [authSuccess, setAuthSuccess] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [demoMode, setDemoMode] = useState(false);
  const [tab, setTab] = useState("dashboard");

  // Prayer data
  const [prayerLogs, setPrayerLogs] = useState({}); // { "2025-01-01": { fajr: "prayed", ... } }
  const [prayerTimes, setPrayerTimes] = useState({ ...DEFAULT_TIMES });
  const [masjids, setMasjids] = useState([]);
  const [activeMasjidId, setActiveMasjidId] = useState(null);
  const [quranLog, setQuranLog] = useState({}); // { "2025-01-01": 3 }
  const [history7, setHistory7] = useState([]); // last 7 day records for analytics

  // UI state
  const [notifPerm, setNotifPerm] = useState("default");
  const [showTimingModal, setShowTimingModal] = useState(false);
  const [editTimes, setEditTimes] = useState({ ...DEFAULT_TIMES });
  const [showAddMasjid, setShowAddMasjid] = useState(false);
  const [newMasjid, setNewMasjid] = useState({
    name: "",
    address: "",
    ...DEFAULT_TIMES,
  });
  const [pagesInput, setPagesInput] = useState("");
  const [countdown, setCountdown] = useState({}); // { prayer: seconds }
  const [dataLoading, setDataLoading] = useState(false);
  const timerRefs = useRef({});

  const T = LANG[lang];
  const dir = T.dir;
  const todayKey = today();

  const activeMasjid = masjids.find((m) => m.id === activeMasjidId);
  const effectiveTimes = activeMasjid
    ? {
        fajr: activeMasjid.fajr,
        zuhar: activeMasjid.zuhar,
        asar: activeMasjid.asar,
        magrib: activeMasjid.magrib,
        isha: activeMasjid.isha,
      }
    : prayerTimes;

  const todayRecord = prayerLogs[todayKey] || {};
  const todayQuranPages = quranLog[todayKey] || 0;
  const prayedToday = PRAYERS.filter(
    (p) => todayRecord[p] && todayRecord[p] !== "missed",
  ).length;
  const totalQuranPages = Object.values(quranLog).reduce((a, b) => a + b, 0);
  const imanScore = calcImanScore(history7, totalQuranPages);
  const imanLabel =
    imanScore >= 70 ? T.strong : imanScore >= 40 ? T.moderate : T.weak;
  const imanColor =
    imanScore >= 70 ? "#10b981" : imanScore >= 40 ? "#f59e0b" : "#ef4444";

  const streak = (() => {
    let s = 0;
    for (let i = 0; i < 30; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const k = d.toISOString().split("T")[0];
      const r = prayerLogs[k] || {};
      if (PRAYERS.filter((p) => r[p] && r[p] !== "missed").length >= 4) s++;
      else break;
    }
    return s;
  })();

  // ─── AUTH ─────────────────────────────────────────────────────────────────
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setAuthLoading(false);
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (user?.id && !demoMode) loadUserData(user.id);
  }, [user?.id, demoMode]);

  // ─── LOAD DATA ────────────────────────────────────────────────────────────
  async function loadUserData(uid) {
    if (!uid) return;
    setDataLoading(true);
    const thirtyDaysAgo = (() => {
      const d = new Date();
      d.setDate(d.getDate() - 30);
      return d.toISOString().split("T")[0];
    })();
    try {
      const [logsRes, masjidRes, quranRes] = await Promise.all([
        supabase
          .from("prayer_logs")
          .select("*")
          .eq("user_id", uid)
          .gte("date", thirtyDaysAgo),
        supabase
          .from("masjids")
          .select("*")
          .eq("user_id", uid)
          .order("created_at", { ascending: true }),
        supabase
          .from("quran_logs")
          .select("*")
          .eq("user_id", uid)
          .gte("date", thirtyDaysAgo),
      ]);

      if (logsRes.error) console.error("prayer_logs:", logsRes.error.message);
      if (masjidRes.error) console.error("masjids:", masjidRes.error.message);
      if (quranRes.error) console.error("quran_logs:", quranRes.error.message);

      // Build prayerLogs map
      const logsMap = {};
      (logsRes.data || []).forEach((r) => {
        if (!logsMap[r.date]) logsMap[r.date] = {};
        logsMap[r.date][r.prayer] = r.status;
      });
      setPrayerLogs(logsMap);

      // Build history7
      const h7 = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const k = d.toISOString().split("T")[0];
        h7.push({ date: k, ...(logsMap[k] || {}) });
      }
      setHistory7(h7);

      setMasjids(masjidRes.data || []);

      const qMap = {};
      (quranRes.data || []).forEach((r) => {
        qMap[r.date] = r.pages;
      });
      setQuranLog(qMap);
    } catch (e) {
      console.error("loadUserData:", e);
    }
    setDataLoading(false);
  }

  // ─── DEMO DATA ────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!demoMode) return;
    const saved = localStorage.getItem("namaz_app_v2");
    if (saved) {
      const d = JSON.parse(saved);
      setPrayerLogs(d.prayerLogs || {});
      setPrayerTimes(d.prayerTimes || DEFAULT_TIMES);
      setMasjids(d.masjids || []);
      setActiveMasjidId(d.activeMasjidId || null);
      setQuranLog(d.quranLog || {});
      rebuildHistory7(d.prayerLogs || {});
    }
  }, [demoMode]);

  function rebuildHistory7(logs) {
    const h7 = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const k = d.toISOString().split("T")[0];
      h7.push({ date: k, ...(logs[k] || {}) });
    }
    setHistory7(h7);
  }

  function demoSave(updates) {
    const data = {
      prayerLogs: updates.prayerLogs ?? prayerLogs,
      prayerTimes: updates.prayerTimes ?? prayerTimes,
      masjids: updates.masjids ?? masjids,
      activeMasjidId: updates.activeMasjidId ?? activeMasjidId,
      quranLog: updates.quranLog ?? quranLog,
    };
    localStorage.setItem("namaz_app_v2", JSON.stringify(data));
  }

  // ─── NOTIFICATIONS ────────────────────────────────────────────────────────
  useEffect(() => {
    setNotifPerm(Notification.permission);
  }, []);

  useEffect(() => {
    if (notifPerm !== "granted") return;
    Object.values(timerRefs.current).forEach(clearTimeout);
    timerRefs.current = {};

    const now = new Date();
    PRAYERS.forEach((prayer) => {
      if (todayRecord[prayer]) return;
      const prayerMin = timeToMinutes(effectiveTimes[prayer]);
      const nowMin = nowMinutes();
      const diffMs = (prayerMin - nowMin) * 60000;

      [-20, -10].forEach((offset) => {
        const ms = diffMs + offset * 60000;
        if (ms <= 0) return;
        timerRefs.current[`${prayer}${offset}`] = setTimeout(() => {
          const minsLeft = Math.abs(offset);
          new Notification(`${PRAYER_META[prayer].emoji} ${T[prayer]}`, {
            body: `${T.hurry} ${T[prayer]} — ${minsLeft} ${T.minsLeft}`,
            icon: "/favicon.ico",
          });
          if (offset === -10)
            setCountdown((prev) => ({ ...prev, [prayer]: 600 }));
        }, ms);
      });
    });
    return () => Object.values(timerRefs.current).forEach(clearTimeout);
  }, [notifPerm, effectiveTimes, prayerLogs, lang]);

  // countdown ticker
  useEffect(() => {
    const id = setInterval(() => {
      setCountdown((prev) => {
        const next = {};
        Object.entries(prev).forEach(([k, v]) => {
          if (v > 1) next[k] = v - 1;
        });
        return next;
      });
    }, 1000);
    return () => clearInterval(id);
  }, []);

  async function enableNotifications() {
    const p = await Notification.requestPermission();
    setNotifPerm(p);
    if (p === "granted")
      new Notification("✅ Namaz Monitor", {
        body: "Notifications are now active!",
      });
  }

  // ─── PRAYER ACTIONS ───────────────────────────────────────────────────────
  async function markPrayer(prayer, status) {
    const newLogs = {
      ...prayerLogs,
      [todayKey]: { ...(prayerLogs[todayKey] || {}), [prayer]: status },
    };
    setPrayerLogs(newLogs);
    rebuildHistory7(newLogs);
    if (demoMode) {
      demoSave({ prayerLogs: newLogs });
      return;
    }
    if (!user?.id) return;
    const { error: pe } = await supabase
      .from("prayer_logs")
      .upsert(
        { user_id: user.id, date: todayKey, prayer, status },
        { onConflict: "user_id,date,prayer" },
      );
    if (pe) console.error("markPrayer:", pe.message);
  }

  async function savePrayerTimes(times) {
    setPrayerTimes(times);
    setShowTimingModal(false);
    if (demoMode) demoSave({ prayerTimes: times });
  }

  // ─── MASJID ACTIONS ──────────────────────────────────────────────────────
  async function addMasjid() {
    if (!newMasjid.name.trim()) return;
    if (!demoMode && !user?.id) return;
    const entry = {
      name: newMasjid.name.trim(),
      address: newMasjid.address.trim(),
      fajr: newMasjid.fajr,
      zuhar: newMasjid.zuhar,
      asar: newMasjid.asar,
      magrib: newMasjid.magrib,
      isha: newMasjid.isha,
      user_id: user?.id,
    };
    if (demoMode) {
      const saved = { ...entry, id: `demo_${Date.now()}` };
      const updated = [...masjids, saved];
      setMasjids(updated);
      demoSave({ masjids: updated });
    } else {
      const { data, error } = await supabase
        .from("masjids")
        .insert(entry)
        .select()
        .single();
      if (error) {
        console.error("addMasjid error:", error.message);
        return;
      }
      if (data) setMasjids((prev) => [...prev, data]);
    }
    setNewMasjid({ name: "", address: "", ...DEFAULT_TIMES });
    setShowAddMasjid(false);
  }

  async function deleteMasjid(id) {
    if (!window.confirm(T.deleteConfirm)) return;
    if (!demoMode) await supabase.from("masjids").delete().eq("id", id);
    const updated = masjids.filter((m) => m.id !== id);
    setMasjids(updated);
    if (activeMasjidId === id) setActiveMasjidId(null);
    if (demoMode) demoSave({ masjids: updated });
  }

  function setActiveMasjid(id) {
    const newId = activeMasjidId === id ? null : id;
    setActiveMasjidId(newId);
    if (demoMode) demoSave({ activeMasjidId: newId });
  }

  // ─── QURAN ACTIONS ────────────────────────────────────────────────────────
  async function addQuranPages() {
    const n = parseInt(pagesInput);
    if (!n || n < 1) return;
    const newVal = todayQuranPages + n;
    const newLog = { ...quranLog, [todayKey]: newVal };
    setQuranLog(newLog);
    setPagesInput("");
    if (demoMode) {
      demoSave({ quranLog: newLog });
      return;
    }
    if (!user?.id) return;
    const { error: qe } = await supabase
      .from("quran_logs")
      .upsert(
        { user_id: user.id, date: todayKey, pages: newVal },
        { onConflict: "user_id,date" },
      );
    if (qe) console.error("addQuranPages:", qe.message);
  }

  // ─── AUTH ACTIONS ─────────────────────────────────────────────────────────
  async function handleAuth() {
    setAuthError("");
    setAuthSuccess("");
    setAuthBusy(true);
    try {
      if (authMode === "login") {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: form.email.trim(),
          password: form.password,
        });
        if (error) throw error;
        // user will be set by onAuthStateChange listener
      } else {
        if (!form.email.trim() || !form.password || form.password.length < 6) {
          throw new Error(
            "Email valid hona chahiye aur password min 6 characters ka hona chahiye.",
          );
        }
        const { data, error } = await supabase.auth.signUp({
          email: form.email.trim(),
          password: form.password,
          options: {
            data: { name: form.name.trim() || form.email.split("@")[0] },
          },
        });
        if (error) throw error;
        // If email confirmation is disabled, user auto-logs in
        // If enabled, show success message
        if (data?.user && !data?.session) {
          setAuthSuccess(
            "✅ Account ban gaya! Email check karo aur confirm karo phir login karo.",
          );
        } else if (data?.session) {
          setAuthSuccess("✅ Account ban gaya! Dashboard load ho raha hai...");
        }
      }
    } catch (e) {
      const msg = e.message || "";
      if (msg.includes("rate limit") || msg.includes("429")) {
        setAuthError("⏳ Bahut zyada attempts. 5 minute baad try karo.");
      } else if (
        msg.includes("already registered") ||
        msg.includes("already been registered")
      ) {
        setAuthError("Yeh email pehle se registered hai. Login karo.");
        setAuthMode("login");
      } else if (
        msg.includes("Invalid login credentials") ||
        msg.includes("400")
      ) {
        setAuthError("Email ya password galat hai. Dobara check karo.");
      } else {
        setAuthError(msg);
      }
    }
    setAuthBusy(false);
  }

  async function handleLogout() {
    if (!demoMode) await supabase.auth.signOut();
    setUser(null);
    setDemoMode(false);
    setPrayerLogs({});
    setMasjids([]);
    setQuranLog({});
    setPrayerTimes({ ...DEFAULT_TIMES });
    setActiveMasjidId(null);
    setHistory7([]);
  }

  // ─── CURRENT PRAYER ──────────────────────────────────────────────────────
  const currentPrayer = (() => {
    const nowMin = nowMinutes();
    let cur = null;
    PRAYERS.forEach((p) => {
      if (timeToMinutes(effectiveTimes[p]) <= nowMin) cur = p;
    });
    return cur;
  })();

  // ─── LOADING SCREEN ──────────────────────────────────────────────────────
  if (authLoading) {
    return (
      <div className="min-h-screen bg-emerald-950 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">🕌</div>
          <div className="w-8 h-8 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin mx-auto" />
        </div>
      </div>
    );
  }

  // ─── AUTH SCREEN ─────────────────────────────────────────────────────────
  if (!user && !demoMode) {
    return (
      <div dir={dir} className="min-h-screen bg-emerald-950 flex flex-col">
        {/* Islamic pattern header */}
        <div className="relative overflow-hidden bg-emerald-900 pt-16 pb-10 px-6 text-center">
          <div
            className="absolute inset-0 opacity-10"
            style={{
              backgroundImage:
                "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")",
            }}
          />
          <div className="text-5xl mb-4">🕌</div>
          <h1 className="text-3xl font-bold text-white tracking-tight">
            {T.appName}
          </h1>
          <p className="text-emerald-300 text-sm mt-2">{T.tagline}</p>
          <p className="text-emerald-400 text-base mt-3 font-arabic">
            {T.bismillah}
          </p>
        </div>

        {/* Lang selector */}
        <div className="flex justify-center gap-2 mt-6 px-6">
          {Object.entries(LANG).map(([k, v]) => (
            <button
              key={k}
              onClick={() => setLang(k)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${lang === k ? "bg-emerald-500 text-white" : "bg-emerald-900 text-emerald-300 border border-emerald-700"}`}
            >
              {v.label}
            </button>
          ))}
        </div>

        {/* Auth form */}
        <div className="flex-1 flex items-start justify-center px-6 mt-6">
          <div className="w-full max-w-sm">
            <div className="bg-emerald-900 border border-emerald-700 rounded-2xl p-6">
              <h2 className="text-xl font-semibold text-white mb-5">
                {authMode === "login" ? T.login : T.signup}
              </h2>

              {authMode === "signup" && (
                <div className="mb-4">
                  <label className="block text-emerald-300 text-xs mb-1.5">
                    {T.fullName}
                  </label>
                  <input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder={T.fullName}
                    className="w-full bg-emerald-950 border border-emerald-700 rounded-xl px-4 py-3 text-white text-sm placeholder-emerald-600 focus:outline-none focus:border-emerald-400"
                  />
                </div>
              )}
              <div className="mb-4">
                <label className="block text-emerald-300 text-xs mb-1.5">
                  {T.email}
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                  className="w-full bg-emerald-950 border border-emerald-700 rounded-xl px-4 py-3 text-white text-sm placeholder-emerald-600 focus:outline-none focus:border-emerald-400"
                />
              </div>
              <div className="mb-5">
                <label className="block text-emerald-300 text-xs mb-1.5">
                  {T.password}
                </label>
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  placeholder="••••••••"
                  className="w-full bg-emerald-950 border border-emerald-700 rounded-xl px-4 py-3 text-white text-sm placeholder-emerald-600 focus:outline-none focus:border-emerald-400"
                  onKeyDown={(e) => e.key === "Enter" && handleAuth()}
                />
              </div>

              {authError && (
                <p className="text-red-400 text-xs mb-4 bg-red-950 border border-red-800 rounded-lg px-3 py-2">
                  {authError}
                </p>
              )}
              {authSuccess && (
                <p className="text-emerald-400 text-xs mb-4 bg-emerald-950 border border-emerald-700 rounded-lg px-3 py-2">
                  {authSuccess}
                </p>
              )}

              <button
                onClick={handleAuth}
                disabled={authBusy || !!authSuccess}
                className="w-full bg-emerald-500 hover:bg-emerald-400 active:scale-95 text-white font-semibold py-3 rounded-xl transition-all text-sm disabled:opacity-50"
              >
                {authBusy
                  ? "..."
                  : authMode === "login"
                    ? T.loginBtn
                    : T.signupBtn}
              </button>

              <p className="text-center mt-4 text-emerald-400 text-xs">
                {authMode === "login" ? T.noAccount : T.haveAccount}{" "}
                <button
                  onClick={() => {
                    setAuthMode(authMode === "login" ? "signup" : "login");
                    setAuthError("");
                    setAuthSuccess("");
                  }}
                  className="text-emerald-300 underline"
                >
                  {authMode === "login" ? T.signup : T.login}
                </button>
              </p>
            </div>

            <button
              onClick={() => setDemoMode(true)}
              className="w-full mt-3 bg-transparent border border-emerald-700 text-emerald-400 text-sm py-3 rounded-xl hover:bg-emerald-900 transition-all"
            >
              {T.demoMode}
            </button>
          </div>
        </div>
        <div className="h-10" />
      </div>
    );
  }

  // ─── MAIN APP ────────────────────────────────────────────────────────────
  return (
    <div
      dir={dir}
      className="min-h-screen bg-slate-950 flex flex-col max-w-md mx-auto relative"
    >
      {/* ── HEADER ── */}
      <header className="sticky top-0 z-50 bg-emerald-900 border-b border-emerald-800">
        <div className="px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🕌</span>
            <div>
              <p className="text-emerald-200 text-[10px]">
                {T.greeting},{" "}
                {demoMode
                  ? "Demo"
                  : user?.user_metadata?.name ||
                    user?.email?.split("@")[0] ||
                    ""}
              </p>
              <p className="text-white text-sm font-semibold leading-none">
                {T.appName}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              className="bg-emerald-800 text-emerald-200 text-xs rounded-lg px-2 py-1 border border-emerald-700 focus:outline-none"
            >
              {Object.entries(LANG).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
            </select>
            <button
              onClick={handleLogout}
              className="text-emerald-300 text-xs bg-emerald-800 px-3 py-1.5 rounded-lg border border-emerald-700 hover:bg-emerald-700 transition-all"
            >
              {T.logout}
            </button>
          </div>
        </div>

        {/* Notification bar */}
        {notifPerm !== "granted" && (
          <div className="bg-amber-900 border-t border-amber-700 px-4 py-2 flex items-center justify-between">
            <p className="text-amber-200 text-xs">
              {notifPerm === "denied"
                ? T.notifDenied
                : "🔔 Prayer reminders are off"}
            </p>
            {notifPerm !== "denied" && (
              <button
                onClick={enableNotifications}
                className="bg-amber-600 text-white text-xs px-3 py-1 rounded-lg hover:bg-amber-500 transition-all"
              >
                {T.enableNotif}
              </button>
            )}
          </div>
        )}
      </header>

      {/* ── TAB CONTENT ── */}
      <main className="flex-1 overflow-y-auto pb-24">
        {/* ══════════ DASHBOARD ══════════ */}
        {tab === "dashboard" && (
          <div className="p-4 space-y-4">
            {/* Bismillah banner */}
            <div className="bg-gradient-to-r from-emerald-900 to-teal-900 rounded-2xl px-5 py-4 text-center border border-emerald-700">
              <p className="text-emerald-200 text-xl font-arabic mb-1">
                {T.bismillah}
              </p>
              <p className="text-emerald-400 text-xs">
                {new Date().toLocaleDateString(
                  lang === "ar" ? "ar-SA" : "en-US",
                  {
                    weekday: "long",
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  },
                )}
              </p>
            </div>

            {/* Iman Meter */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
              <div className="flex items-center justify-between mb-3">
                <p className="text-white text-sm font-medium">
                  ⚡ {T.imanMeter}
                </p>
                <span
                  className="text-xs font-semibold px-2.5 py-1 rounded-full"
                  style={{ background: `${imanColor}25`, color: imanColor }}
                >
                  {imanLabel}
                </span>
              </div>
              <div className="flex items-center gap-4">
                {/* Circular progress */}
                <div className="relative shrink-0">
                  <svg width="72" height="72" className="-rotate-90">
                    <circle
                      cx="36"
                      cy="36"
                      r="30"
                      fill="none"
                      stroke="#1e293b"
                      strokeWidth="6"
                    />
                    <circle
                      cx="36"
                      cy="36"
                      r="30"
                      fill="none"
                      stroke={imanColor}
                      strokeWidth="6"
                      strokeDasharray={`${2 * Math.PI * 30}`}
                      strokeDashoffset={`${2 * Math.PI * 30 * (1 - imanScore / 100)}`}
                      strokeLinecap="round"
                      style={{ transition: "stroke-dashoffset 0.8s ease" }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <p className="text-white font-bold text-lg">{imanScore}</p>
                  </div>
                </div>
                <div>
                  <p className="text-white font-semibold text-base">
                    {imanScore}%
                  </p>
                  <p className="text-slate-400 text-xs mt-0.5 leading-snug">
                    {T.imanDesc}
                  </p>
                </div>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-3">
              {[
                {
                  label: T.totalToday,
                  value: `${prayedToday}/5`,
                  color: "text-emerald-400",
                  bg: "from-emerald-950 to-emerald-900",
                  icon: "🙏",
                },
                {
                  label: T.streak,
                  value: `${streak} 🔥`,
                  color: "text-amber-400",
                  bg: "from-amber-950 to-amber-900",
                  icon: "📈",
                },
                {
                  label: T.quranPages,
                  value: totalQuranPages,
                  color: "text-violet-400",
                  bg: "from-violet-950 to-violet-900",
                  icon: "📖",
                },
                {
                  label: T.completion,
                  value: `${Math.round((prayedToday / 5) * 100)}%`,
                  color: "text-sky-400",
                  bg: "from-sky-950 to-sky-900",
                  icon: "✅",
                },
              ].map((s) => (
                <div
                  key={s.label}
                  className={`bg-gradient-to-br ${s.bg} border border-slate-800 rounded-2xl p-4`}
                >
                  <p className="text-2xl mb-1">{s.icon}</p>
                  <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
                  <p className="text-slate-400 text-xs mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>

            {/* Today prayer mini-grid */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
              <p className="text-white text-sm font-medium mb-3">
                📅 {T.todayPrayers}
              </p>
              <div className="grid grid-cols-5 gap-2">
                {PRAYERS.map((p) => {
                  const st = todayRecord[p];
                  const isCur = currentPrayer === p;
                  return (
                    <button
                      key={p}
                      onClick={() => setTab("prayers")}
                      className={`flex flex-col items-center gap-1 rounded-xl py-2 px-1 border transition-all ${isCur ? "border-emerald-500 bg-emerald-950" : "border-slate-700 bg-slate-800"}`}
                    >
                      <span className="text-lg">{PRAYER_META[p].emoji}</span>
                      <span className="text-white text-[10px] font-medium">
                        {T[p]}
                      </span>
                      <span className="text-[10px]">
                        {st === "prayed" || st === "masjid"
                          ? "✅"
                          : st === "missed"
                            ? "❌"
                            : "⏳"}
                      </span>
                      <span className="text-slate-500 text-[9px]">
                        {effectiveTimes[p]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {demoMode && (
              <div className="bg-blue-950 border border-blue-800 rounded-xl px-4 py-3">
                <p className="text-blue-300 text-xs">
                  🎮 Demo mode — data saved locally. Add Supabase credentials
                  for cloud sync.
                </p>
              </div>
            )}
          </div>
        )}

        {/* ══════════ PRAYERS ══════════ */}
        {tab === "prayers" && (
          <div className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-white text-lg font-semibold">
                {T.todayPrayers}
              </h2>
              <button
                onClick={() => {
                  setEditTimes({ ...effectiveTimes });
                  setShowTimingModal(true);
                }}
                className="text-emerald-400 text-xs bg-emerald-950 border border-emerald-800 px-3 py-1.5 rounded-lg"
              >
                ⏰ {T.setTimings}
              </button>
            </div>

            {PRAYERS.map((prayer) => {
              const st = todayRecord[prayer];
              const isCur = currentPrayer === prayer;
              const cd = countdown[prayer];
              const meta = PRAYER_META[prayer];

              return (
                <div
                  key={prayer}
                  className={`rounded-2xl border overflow-hidden transition-all ${isCur ? "border-emerald-500" : "border-slate-800"}`}
                >
                  {/* Prayer header */}
                  <div
                    className={`bg-gradient-to-r ${meta.color} px-4 py-3 flex items-center justify-between`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{meta.emoji}</span>
                      <div>
                        <p className="text-white font-semibold text-base">
                          {T[prayer]}
                        </p>
                        <p className="text-white/70 text-xs">
                          {meta.arabicName} · {effectiveTimes[prayer]}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      {st === "prayed" && (
                        <span className="bg-white/20 text-white text-xs px-2.5 py-1 rounded-full">
                          ✅ {T.prayed}
                        </span>
                      )}
                      {st === "masjid" && (
                        <span className="bg-white/20 text-white text-xs px-2.5 py-1 rounded-full">
                          🕌 {T.masjid}
                        </span>
                      )}
                      {st === "missed" && (
                        <span className="bg-red-900/60 text-red-200 text-xs px-2.5 py-1 rounded-full">
                          ❌ {T.missed}
                        </span>
                      )}
                      {!st && isCur && (
                        <span className="bg-white/20 text-white text-xs px-2.5 py-1 rounded-full animate-pulse">
                          🕐 Now
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Countdown */}
                  {cd > 0 && (
                    <div className="bg-amber-950 border-t border-amber-800 px-4 py-2 flex items-center gap-2">
                      <span className="text-amber-400 text-sm">⏰</span>
                      <span className="text-amber-300 text-sm font-mono font-bold">
                        {String(Math.floor(cd / 60)).padStart(2, "0")}:
                        {String(cd % 60).padStart(2, "0")}
                      </span>
                      <span className="text-amber-400 text-xs">
                        {T.minsLeft}
                      </span>
                    </div>
                  )}

                  {/* Action buttons */}
                  <div className="bg-slate-900 px-4 py-3 grid grid-cols-3 gap-2">
                    {[
                      { key: "prayed", label: T.atHome, icon: "🏠" },
                      { key: "masjid", label: T.atMasjid, icon: "🕌" },
                      { key: "missed", label: T.markMissed, icon: "❌" },
                    ].map((btn) => (
                      <button
                        key={btn.key}
                        onClick={() => markPrayer(prayer, btn.key)}
                        className={`flex flex-col items-center gap-1 py-2.5 rounded-xl border text-xs font-medium transition-all active:scale-95 ${
                          st === btn.key
                            ? btn.key === "missed"
                              ? "bg-red-900 border-red-700 text-red-200"
                              : "bg-emerald-800 border-emerald-600 text-white"
                            : "bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-500"
                        }`}
                      >
                        <span className="text-base">{btn.icon}</span>
                        <span>{btn.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}

            {/* Timing Modal */}
            {showTimingModal && (
              <div
                className="fixed inset-0 bg-black/70 flex items-end justify-center z-50"
                onClick={() => setShowTimingModal(false)}
              >
                <div
                  className="bg-slate-900 border border-slate-700 rounded-t-3xl p-5 w-full max-w-md"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="w-10 h-1 bg-slate-600 rounded-full mx-auto mb-5" />
                  <h3 className="text-white font-semibold text-base mb-4">
                    ⏰ {T.prayerTimings}
                  </h3>
                  {PRAYERS.map((p) => (
                    <div
                      key={p}
                      className="flex items-center justify-between mb-3"
                    >
                      <label className="text-slate-300 text-sm">
                        {PRAYER_META[p].emoji} {T[p]}
                      </label>
                      <input
                        type="time"
                        value={editTimes[p]}
                        onChange={(e) =>
                          setEditTimes({ ...editTimes, [p]: e.target.value })
                        }
                        className="bg-slate-800 border border-slate-600 text-white text-sm rounded-lg px-3 py-1.5 focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  ))}
                  <div className="flex gap-3 mt-5">
                    <button
                      onClick={() => savePrayerTimes(editTimes)}
                      className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white py-3 rounded-xl font-medium text-sm transition-all"
                    >
                      {T.save}
                    </button>
                    <button
                      onClick={() => setShowTimingModal(false)}
                      className="flex-1 bg-slate-800 border border-slate-600 text-slate-300 py-3 rounded-xl text-sm"
                    >
                      {T.cancel}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ══════════ QURAN ══════════ */}
        {tab === "quran" && (
          <div className="p-4 space-y-4">
            <h2 className="text-white text-lg font-semibold">
              📖 {T.quranRecitation}
            </h2>

            {/* Main counter */}
            <div className="bg-gradient-to-br from-violet-950 to-indigo-950 border border-violet-800 rounded-2xl p-6 text-center">
              <div className="text-6xl mb-2">📿</div>
              <p className="text-5xl font-bold text-white mb-1">
                {todayQuranPages}
              </p>
              <p className="text-violet-300 text-sm">{T.pagesRead}</p>
              <p className="text-violet-400 text-xs mt-1 font-arabic">
                {T.bismillah}
              </p>

              <div className="flex gap-3 mt-5 max-w-[240px] mx-auto">
                <input
                  type="number"
                  min="1"
                  value={pagesInput}
                  onChange={(e) => setPagesInput(e.target.value)}
                  placeholder={T.enterPages}
                  onKeyDown={(e) => e.key === "Enter" && addQuranPages()}
                  className="flex-1 bg-violet-900/50 border border-violet-700 text-white text-sm rounded-xl px-3 py-2.5 placeholder-violet-500 focus:outline-none focus:border-violet-400 text-center"
                />
                <button
                  onClick={addQuranPages}
                  className="bg-violet-600 hover:bg-violet-500 text-white px-5 rounded-xl text-sm font-medium transition-all active:scale-95"
                >
                  +
                </button>
              </div>
            </div>

            {/* Weekly progress */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
              <div className="flex items-center justify-between mb-3">
                <p className="text-white text-sm font-medium">{T.weeklyGoal}</p>
                <p className="text-violet-400 text-sm font-bold">
                  {Math.min(100, Math.round((totalQuranPages / 20) * 100))}%
                </p>
              </div>
              <div className="h-2.5 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-violet-600 to-indigo-600 rounded-full transition-all duration-700"
                  style={{
                    width: `${Math.min(100, (totalQuranPages / 20) * 100)}%`,
                  }}
                />
              </div>
              <div className="flex justify-between mt-1.5">
                <p className="text-slate-500 text-xs">
                  {totalQuranPages} pages
                </p>
                <p className="text-slate-500 text-xs">20 pages</p>
              </div>
            </div>

            {/* Last 7 days */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
              <p className="text-white text-sm font-medium mb-3">
                📅 {T.lastWeek}
              </p>
              <div className="flex items-end gap-1.5 h-20">
                {Array.from({ length: 7 }, (_, i) => {
                  const d = new Date();
                  d.setDate(d.getDate() - (6 - i));
                  const k = d.toISOString().split("T")[0];
                  const pages = quranLog[k] || 0;
                  const max = Math.max(
                    ...Array.from({ length: 7 }, (__, j) => {
                      const dd = new Date();
                      dd.setDate(dd.getDate() - j);
                      return quranLog[dd.toISOString().split("T")[0]] || 0;
                    }),
                    1,
                  );
                  return (
                    <div
                      key={k}
                      className="flex-1 flex flex-col items-center gap-1"
                    >
                      <div
                        className="w-full bg-violet-600/80 rounded-t-sm transition-all"
                        style={{
                          height: `${(pages / max) * 56}px`,
                          minHeight: pages > 0 ? 4 : 0,
                        }}
                      />
                      <p className="text-slate-500 text-[9px]">
                        {d.toLocaleDateString("en", { weekday: "narrow" })}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ══════════ MASJID ══════════ */}
        {tab === "masjid" && (
          <div className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-white text-lg font-semibold">
                🕌 {T.nearbyMasjid}
              </h2>
              <button
                onClick={() => setShowAddMasjid(true)}
                className="text-emerald-400 text-xs bg-emerald-950 border border-emerald-800 px-3 py-1.5 rounded-lg"
              >
                {T.addMasjid}
              </button>
            </div>

            {masjids.length === 0 && (
              <div className="text-center py-16">
                <div className="text-5xl mb-3">🕌</div>
                <p className="text-slate-400 text-sm">No masjids added yet.</p>
                <p className="text-slate-500 text-xs mt-1">
                  Add your local masjid and set its prayer timings.
                </p>
              </div>
            )}

            {masjids.map((m) => {
              const isActive = activeMasjidId === m.id;
              return (
                <div
                  key={m.id}
                  className={`bg-slate-900 rounded-2xl border overflow-hidden ${isActive ? "border-emerald-500" : "border-slate-800"}`}
                >
                  <div className="px-4 py-3 flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-white font-semibold text-sm">
                          {m.name}
                        </p>
                        {isActive && (
                          <span className="bg-emerald-900 text-emerald-400 text-[10px] px-2 py-0.5 rounded-full border border-emerald-700">
                            ✅ {T.active}
                          </span>
                        )}
                      </div>
                      <p className="text-slate-400 text-xs mt-0.5">
                        📍 {m.address}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setActiveMasjid(m.id)}
                        className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${isActive ? "bg-emerald-800 border-emerald-600 text-white" : "bg-slate-800 border-slate-600 text-slate-300"}`}
                      >
                        {isActive ? "✅" : T.setActive}
                      </button>
                      <button
                        onClick={() => deleteMasjid(m.id)}
                        className="text-xs bg-red-950 border border-red-800 text-red-400 px-2.5 py-1.5 rounded-lg"
                      >
                        🗑
                      </button>
                    </div>
                  </div>
                  {/* Prayer timings grid */}
                  <div className="grid grid-cols-5 border-t border-slate-800">
                    {PRAYERS.map((p) => (
                      <div
                        key={p}
                        className="py-2.5 text-center border-r border-slate-800 last:border-0"
                      >
                        <p className="text-base">{PRAYER_META[p].emoji}</p>
                        <p className="text-slate-400 text-[9px]">{T[p]}</p>
                        <p className="text-white text-xs font-medium">{m[p]}</p>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}

            {/* Add Masjid Bottom Sheet */}
            {showAddMasjid && (
              <div
                className="fixed inset-0 bg-black/70 flex items-end justify-center z-50"
                onClick={() => setShowAddMasjid(false)}
              >
                <div
                  className="bg-slate-900 border border-slate-700 rounded-t-3xl p-5 w-full max-w-md max-h-[90vh] overflow-y-auto"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="w-10 h-1 bg-slate-600 rounded-full mx-auto mb-4" />
                  <h3 className="text-white font-semibold text-base mb-4">
                    🕌 {T.addMasjid}
                  </h3>

                  <div className="mb-3">
                    <label className="text-slate-400 text-xs mb-1.5 block">
                      {T.masjidName}
                    </label>
                    <input
                      value={newMasjid.name}
                      onChange={(e) =>
                        setNewMasjid({ ...newMasjid, name: e.target.value })
                      }
                      placeholder="e.g. Jama Masjid"
                      className="w-full bg-slate-800 border border-slate-600 text-white text-sm rounded-xl px-4 py-2.5 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div className="mb-4">
                    <label className="text-slate-400 text-xs mb-1.5 block">
                      {T.masjidAddress}
                    </label>
                    <input
                      value={newMasjid.address}
                      onChange={(e) =>
                        setNewMasjid({ ...newMasjid, address: e.target.value })
                      }
                      placeholder="Street, City"
                      className="w-full bg-slate-800 border border-slate-600 text-white text-sm rounded-xl px-4 py-2.5 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <p className="text-slate-400 text-xs mb-2 font-medium">
                    ⏰ {T.setTimings}
                  </p>
                  {PRAYERS.map((p) => (
                    <div
                      key={p}
                      className="flex items-center justify-between mb-2.5"
                    >
                      <label className="text-slate-300 text-sm">
                        {PRAYER_META[p].emoji} {T[p]}
                      </label>
                      <input
                        type="time"
                        value={newMasjid[p]}
                        onChange={(e) =>
                          setNewMasjid({ ...newMasjid, [p]: e.target.value })
                        }
                        className="bg-slate-800 border border-slate-600 text-white text-sm rounded-lg px-3 py-1.5 focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  ))}

                  <div className="flex gap-3 mt-5">
                    <button
                      onClick={addMasjid}
                      className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white py-3 rounded-xl font-medium text-sm"
                    >
                      {T.save}
                    </button>
                    <button
                      onClick={() => setShowAddMasjid(false)}
                      className="flex-1 bg-slate-800 border border-slate-600 text-slate-300 py-3 rounded-xl text-sm"
                    >
                      {T.cancel}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ══════════ ANALYTICS ══════════ */}
        {tab === "analytics" && (
          <div className="p-4 space-y-4">
            <h2 className="text-white text-lg font-semibold">
              📊 {T.analytics}
            </h2>

            {/* Iman card */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
              <p className="text-slate-400 text-xs mb-3">{T.imanScore}</p>
              <div className="flex items-center gap-4">
                <div className="relative shrink-0">
                  <svg width="80" height="80" className="-rotate-90">
                    <circle
                      cx="40"
                      cy="40"
                      r="34"
                      fill="none"
                      stroke="#1e293b"
                      strokeWidth="7"
                    />
                    <circle
                      cx="40"
                      cy="40"
                      r="34"
                      fill="none"
                      stroke={imanColor}
                      strokeWidth="7"
                      strokeDasharray={`${2 * Math.PI * 34}`}
                      strokeDashoffset={`${2 * Math.PI * 34 * (1 - imanScore / 100)}`}
                      strokeLinecap="round"
                      style={{ transition: "stroke-dashoffset 1s ease" }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <p className="text-white font-bold text-lg">{imanScore}%</p>
                  </div>
                </div>
                <div>
                  <p
                    className="text-2xl font-bold"
                    style={{ color: imanColor }}
                  >
                    {imanLabel}
                  </p>
                  <p className="text-slate-400 text-xs mt-1 leading-snug">
                    {T.imanDesc}
                  </p>
                </div>
              </div>
            </div>

            {/* 7-day bar chart */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
              <p className="text-white text-sm font-medium mb-3">
                📅 {T.lastWeek}
              </p>
              <div className="flex items-end gap-2 h-24">
                {history7.map((day, i) => {
                  const count = PRAYERS.filter(
                    (p) => day[p] && day[p] !== "missed",
                  ).length;
                  const d = new Date(day.date + "T12:00:00");
                  const isToday = day.date === todayKey;
                  return (
                    <div
                      key={day.date}
                      className="flex-1 flex flex-col items-center gap-1.5"
                    >
                      <p
                        className="text-xs font-medium"
                        style={{
                          color:
                            count >= 4
                              ? "#10b981"
                              : count >= 2
                                ? "#f59e0b"
                                : "#ef4444",
                        }}
                      >
                        {count}
                      </p>
                      <div
                        className="w-full rounded-t-lg transition-all duration-700"
                        style={{
                          height: `${Math.max(4, (count / 5) * 64)}px`,
                          background:
                            count >= 4
                              ? "#10b981"
                              : count >= 2
                                ? "#f59e0b"
                                : count > 0
                                  ? "#ef4444"
                                  : "#1e293b",
                          opacity: isToday ? 1 : 0.75,
                        }}
                      />
                      <p className="text-slate-500 text-[10px]">
                        {d.toLocaleDateString("en", { weekday: "narrow" })}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Prayer breakdown */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
              <p className="text-white text-sm font-medium mb-4">
                {T.prayerBreakdown}
              </p>
              {PRAYERS.map((prayer) => {
                const total = history7.length || 1;
                const done = history7.filter(
                  (d) => d[prayer] && d[prayer] !== "missed",
                ).length;
                const pct = Math.round((done / total) * 100);
                const color =
                  pct >= 80 ? "#10b981" : pct >= 50 ? "#f59e0b" : "#ef4444";
                return (
                  <div key={prayer} className="mb-3.5">
                    <div className="flex justify-between mb-1.5">
                      <span className="text-slate-300 text-xs">
                        {PRAYER_META[prayer].emoji} {T[prayer]}
                      </span>
                      <span className="text-xs font-semibold" style={{ color }}>
                        {pct}%
                      </span>
                    </div>
                    <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${pct}%`, background: color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Quran stat */}
            <div className="bg-gradient-to-br from-violet-950 to-indigo-950 border border-violet-800 rounded-2xl p-4 flex items-center gap-4">
              <div className="text-4xl">📖</div>
              <div>
                <p className="text-violet-300 text-xs">{T.quranRecitation}</p>
                <p className="text-white text-3xl font-bold">
                  {totalQuranPages}
                </p>
                <p className="text-violet-400 text-xs">{T.quranPages} total</p>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ── BOTTOM NAV ── */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-slate-900 border-t border-slate-800 z-40">
        <div className="flex">
          {[
            { key: "dashboard", icon: "🏠", label: T.dashboard },
            { key: "prayers", icon: "🙏", label: T.prayers },
            { key: "quran", icon: "📖", label: T.quran },
            { key: "masjid", icon: "🕌", label: T.masjid },
            { key: "analytics", icon: "📊", label: T.analytics },
          ].map(({ key, icon, label }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`flex-1 flex flex-col items-center gap-0.5 py-3 transition-all ${tab === key ? "text-emerald-400" : "text-slate-500 hover:text-slate-300"}`}
            >
              <span className="text-xl">{icon}</span>
              <span className="text-[10px] font-medium">{label}</span>
              {tab === key && (
                <span className="absolute bottom-0 w-8 h-0.5 bg-emerald-500 rounded-full" />
              )}
            </button>
          ))}
        </div>
        <div className="h-safe-area-inset-bottom" />
      </nav>
    </div>
  );
}
