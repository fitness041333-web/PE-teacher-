import React, { useState, useEffect } from "react";
import {
  Users,
  ClipboardList,
  Award,
  CheckCircle,
  Save,
  FileText,
  Droplets,
  Settings,
  Sun,
  Calendar,
  AlertCircle,
  Plus,
  Trash2,
  Upload,
  Medal,
  Printer,
  Star,
  Dices,
  Edit3,
  LayoutGrid,
  Loader2,
  Timer,
  List,
  Trophy,
  Database,
  Activity,
  Download,
  SlidersHorizontal,
  BarChart3,
  SearchX,
  RefreshCw,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  Check,
  X,
  ArrowUpDown,
} from "lucide-react";
import { initializeApp, getApps } from "firebase/app";
import { getFirestore, doc, setDoc, getDoc } from "firebase/firestore";

// --- Firebase 雲端設定 ---
const firebaseConfig = {
  apiKey: "AIzaSyCkq5LEfhJSozFxDiWx4JVHStQ2PVFDsQk",
  authDomain: "peteacher-eeb68.firebaseapp.com",
  projectId: "peteacher-eeb68",
  storageBucket: "peteacher-eeb68.firebasestorage.app",
  messagingSenderId: "798535236567",
  appId: "1:798535236567:web:96bff2a82a9b24c97c6992",
};
const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
const db = getFirestore(app);

// --- 預設常數 ---
const TEST_CATEGORIES = [
  "🏀 籃球",
  "🏐 排球",
  "🏸 羽球",
  "🏓 桌球",
  "🪢 跳繩",
  "🏃 跑步",
  "🌟 其他",
];
const GEN_STATUSES = ["出席", "休息", "病假", "事假", "公假"];
const SWIM_STATUSES = [
  "出席",
  "生病",
  "生理期",
  "受傷",
  "公假",
  "事假",
  "忘記帶",
];
const VALID_MAKEUP_REASONS = ["生病", "生理期", "受傷"];
const FIT_LABELS = {
  flex: "坐姿體前彎",
  power: "立定跳遠",
  muscle: "仰臥起坐",
  cardio: "心肺耐力",
};
const DEFAULT_CLASSES = [
  "701",
  "702",
  "703",
  "801",
  "802",
  "803",
  "901",
  "902",
  "903",
];
const DEFAULT_FIT_STANDARDS = {
  7: {
    boy: {
      flex: { g: 35, s: 25, b: 15 },
      power: { g: 210, s: 180, b: 150 },
      muscle: { g: 45, s: 35, b: 25 },
      cardio: { g: 40, s: 30, b: 20 },
    },
    girl: {
      flex: { g: 40, s: 30, b: 20 },
      power: { g: 170, s: 140, b: 110 },
      muscle: { g: 40, s: 30, b: 20 },
      cardio: { g: 35, s: 25, b: 15 },
    },
  },
  8: {
    boy: {
      flex: { g: 36, s: 26, b: 16 },
      power: { g: 220, s: 190, b: 160 },
      muscle: { g: 48, s: 38, b: 28 },
      cardio: { g: 42, s: 32, b: 22 },
    },
    girl: {
      flex: { g: 41, s: 31, b: 21 },
      power: { g: 175, s: 145, b: 115 },
      muscle: { g: 42, s: 32, b: 22 },
      cardio: { g: 36, s: 26, b: 16 },
    },
  },
  9: {
    boy: {
      flex: { g: 37, s: 27, b: 17 },
      power: { g: 230, s: 200, b: 170 },
      muscle: { g: 50, s: 40, b: 30 },
      cardio: { g: 45, s: 35, b: 25 },
    },
    girl: {
      flex: { g: 42, s: 32, b: 22 },
      power: { g: 180, s: 150, b: 120 },
      muscle: { g: 45, s: 35, b: 25 },
      cardio: { g: 38, s: 28, b: 18 },
    },
  },
};

// --- 共用工具 ---
const sortClassNames = (arr) =>
  [...arr].sort((a, b) =>
    String(a).localeCompare(String(b), undefined, { numeric: true })
  );

const formatSwimSessionLabel = (rawKeyPart) => {
  if (!rawKeyPart) return "";
  const m = String(rawKeyPart).match(/^S(\d+)$/);
  if (m) return `第${m[1]}堂`;
  return rawKeyPart.length > 5 ? rawKeyPart.slice(5) : rawKeyPart;
};

const getAcademicYear = (sem) => String(sem || "114-1").split("-")[0];

const sanitizeForFirestore = (val) => {
  if (val === undefined) return null;
  if (typeof val === "number" && Number.isNaN(val)) return null;
  if (Array.isArray(val)) return val.map(sanitizeForFirestore);
  if (val && typeof val === "object") {
    const out = {};
    Object.entries(val).forEach(([k, v]) => {
      if (v !== undefined) out[k] = sanitizeForFirestore(v);
    });
    return out;
  }
  return val;
};

const parseShardPayload = (snap) => {
  if (!snap || !snap.exists()) return null;
  const d = snap.data();
  if (typeof d.payload === "string") {
    try {
      return JSON.parse(d.payload);
    } catch {
      return null;
    }
  }
  return d;
};

export default function App() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [activeTab, setActiveTab] = useState("settings");
  const [toastMessage, setToastMessage] = useState(null);
  const [syncStatus, setSyncStatus] = useState("synced"); // synced | saving | offline
  const [lastSyncError, setLastSyncError] = useState("");
  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    text: "",
    action: null,
  });

  // --- 核心資料狀態 ---
  const [semesterList, setSemesterList] = useState(["114-1", "114-2", "115-1"]);
  const [currentSemester, setCurrentSemester] = useState("115-1");
  const [classesListByYear, setClassesListByYear] = useState({
    114: DEFAULT_CLASSES,
    115: DEFAULT_CLASSES,
  });
  const [competitionsList, setCompetitionsList] = useState([
    "七年級大隊接力",
    "跳繩比賽",
  ]);
  const [studentsData, setStudentsData] = useState({});
  const [lessonsBySemester, setLessonsBySemester] = useState({});
  const [swimLessonListBySemester, setSwimLessonListBySemester] = useState({});
  const [testItems, setTestItems] = useState([]);
  const [genRecords, setGenRecords] = useState({});
  const [fitnessRecords, setFitnessRecords] = useState({});
  const [fitnessStandards, setFitnessStandards] = useState(
    DEFAULT_FIT_STANDARDS
  );
  const [testScores, setTestScores] = useState({});
  const [bonusRecords, setBonusRecords] = useState({});
  const [compRecords, setCompRecords] = useState({});
  const [swimRecords, setSwimRecords] = useState({});
  const [swimTimes, setSwimTimes] = useState({});
  const [runTimes, setRunTimes] = useState({});
  const [classNotes, setClassNotes] = useState({});
  const [swimSessionCountBySemester, setSwimSessionCountBySemester] = useState(
    {}
  );

  // --- UI 控制狀態 ---
  const [newSemesterInput, setNewSemesterInput] = useState("");
  const [newClassInput, setNewClassInput] = useState("");
  const [newCompInput, setNewCompInput] = useState("");
  const [manageClass, setManageClass] = useState("701");
  const [bulkStudentInput, setBulkStudentInput] = useState("");
  const [newStudentNum, setNewStudentNum] = useState("");
  const [newStudentName, setNewStudentName] = useState("");
  const [newLessonTitle, setNewLessonTitle] = useState("");
  const [newSwimLessonTitle, setNewSwimLessonTitle] = useState("");
  const [editingLesson, setEditingLesson] = useState(null);
  const [newTest, setNewTest] = useState({
    category: TEST_CATEGORIES[0],
    name: "",
    unit: "",
    type: "medal",
    gBoy: "",
    sBoy: "",
    bBoy: "",
    gGirl: "",
    sGirl: "",
    bGirl: "",
    passBoy: "",
    passGirl: "",
  });

  const todayStr = new Date().toISOString().split("T")[0];

  // 一般體育 UI 狀態
  const [genSubTab, setGenSubTab] = useState("attendance");
  const [attClass, setAttClass] = useState("");
  const [attLesson, setAttLesson] = useState("");
  const [attDate, setAttDate] = useState(todayStr);
  const [currentGenAtt, setCurrentGenAtt] = useState({});
  const [groupMode, setGroupMode] = useState("groups");
  const [groupParam, setGroupParam] = useState(4);
  const [groups, setGroups] = useState(null);
  const [gradClass, setGradClass] = useState("");
  const [gradTest, setGradTest] = useState("");
  const [currentScores, setCurrentScores] = useState({});
  const [bonusClass, setBonusClass] = useState("");
  const [compClass, setCompClass] = useState("");
  const [compItem, setCompItem] = useState("");
  const [noteClass, setNoteClass] = useState("");
  const [currentNote, setCurrentNote] = useState("");

  // 體適能 UI 狀態
  const [fitSubTab, setFitSubTab] = useState("input");
  const [fitClass, setFitClass] = useState("");
  const [currentFitData, setCurrentFitData] = useState({});
  const [bulkFitInput, setBulkFitInput] = useState("");
  const [stdGradeView, setStdGradeView] = useState("7");
  const [fitStatGrade, setFitStatGrade] = useState("7");
  const [fitStatItem, setFitStatItem] = useState("flex");

  // 成績輸出 UI 狀態
  const [reportSubTab, setReportSubTab] = useState("master");
  const [repClass, setRepClass] = useState("");
  const [threeYearClass, setThreeYearClass] = useState("");
  const [trackerTestId, setTrackerTestId] = useState("fit_flex");

  // 游泳課 UI 狀態
  const [swimSubTab, setSwimSubTab] = useState("attendance");
  const [swimClass, setSwimClass] = useState("");
  const [swimLesson, setSwimLesson] = useState("");
  const [swimDate, setSwimDate] = useState(todayStr);
  const [currentSwimAtt, setCurrentSwimAtt] = useState({});
  const [swimAttMode, setSwimAttMode] = useState("grid");
  const [swimGridKeys, setSwimGridKeys] = useState([]);
  const [swimGridData, setSwimGridData] = useState({});
  const [swimMakeupView, setSwimMakeupView] = useState("cards");

  // 跨學年升班精靈 UI 狀態
  const [promoteSourceSem, setPromoteSourceSem] = useState("");
  const [promoteRows, setPromoteRows] = useState([]);

  // 跨學期名單比對 UI 狀態
  const [compareSemA, setCompareSemA] = useState("114-2");
  const [compareSemB, setCompareSemB] = useState("115-1");

  // 選手選拔 UI 狀態
  const [swimTestClass, setSwimTestClass] = useState("");
  const [swimTestItem, setSwimTestItem] = useState("25M自由式");
  const [currentSwimTimes, setCurrentSwimTimes] = useState({});
  const [swimSelectionView, setSwimSelectionView] = useState("input");
  const [swimGradeFilter, setSwimGradeFilter] = useState("7");
  const [runTestClass, setRunTestClass] = useState("");
  const [runTestItem, setRunTestItem] = useState("100M跑");
  const [currentRunTimes, setCurrentRunTimes] = useState({});
  const [runSelectionView, setRunSelectionView] = useState("input");
  const [runGradeFilter, setRunGradeFilter] = useState("7");

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // --- 資料初始化：LocalStorage + 雲端舊檔 (master_data) + 雲端 V2 分片合併 ---
  useEffect(() => {
    const hydrateFromObject = (d) => {
      if (!d) return;
      if (d.semesterList?.length) setSemesterList(d.semesterList);
      if (d.currentSemester) setCurrentSemester(d.currentSemester);
      if (d.classesListByYear) setClassesListByYear(d.classesListByYear);
      if (d.competitionsList) setCompetitionsList(d.competitionsList);
      if (d.studentsData) setStudentsData(d.studentsData);
      if (d.lessonsBySemester) setLessonsBySemester(d.lessonsBySemester);
      if (d.swimLessonListBySemester)
        setSwimLessonListBySemester(d.swimLessonListBySemester);
      if (d.testItems) setTestItems(d.testItems);
      if (d.genRecords) setGenRecords(d.genRecords);
      if (d.fitnessRecords) setFitnessRecords(d.fitnessRecords);
      if (d.fitnessStandards) setFitnessStandards(d.fitnessStandards);
      if (d.testScores) setTestScores(d.testScores);
      if (d.bonusRecords) setBonusRecords(d.bonusRecords);
      if (d.compRecords) setCompRecords(d.compRecords);
      if (d.swimRecords) setSwimRecords(d.swimRecords);
      if (d.swimTimes) setSwimTimes(d.swimTimes);
      if (d.runTimes) setRunTimes(d.runTimes);
      if (d.classNotes) setClassNotes(d.classNotes);
      if (d.swimSessionCountBySemester)
        setSwimSessionCountBySemester(d.swimSessionCountBySemester);
    };

    try {
      const cached = localStorage.getItem("pe_teacher_app_data");
      if (cached) hydrateFromObject(JSON.parse(cached));
    } catch {}

    const fetchCloud = async () => {
      try {
        const [
          legacySnap,
          metaSnap,
          studentsSnap,
          fitnessSnap,
          scoresSnap,
          extraSnap,
          swimAllSnap,
          genAllSnap,
        ] = await Promise.all([
          getDoc(doc(db, "pe_app", "master_data")),
          getDoc(doc(db, "pe_app", "v2_meta")),
          getDoc(doc(db, "pe_app", "v2_students")),
          getDoc(doc(db, "pe_app", "v2_fitness")),
          getDoc(doc(db, "pe_app", "v2_scores")),
          getDoc(doc(db, "pe_app", "v2_extra")),
          getDoc(doc(db, "pe_app", "v2_swim")),
          getDoc(doc(db, "pe_app", "v2_gen")),
        ]);

        const base = legacySnap.exists() ? legacySnap.data() : {};
        const meta = parseShardPayload(metaSnap) || {};
        const v2Students = parseShardPayload(studentsSnap) || {};
        const v2Fitness = parseShardPayload(fitnessSnap) || {};
        const v2Scores = parseShardPayload(scoresSnap) || {};
        const v2Extra = parseShardPayload(extraSnap) || {};
        const v2SwimAll = parseShardPayload(swimAllSnap) || {};
        const v2GenAll = parseShardPayload(genAllSnap) || {};

        const finalSemesters =
          meta.semesterList || base.semesterList || ["114-1", "114-2", "115-1"];
        const finalCurrentSem =
          meta.currentSemester || base.currentSemester || finalSemesters[0];

        // 讀取各學期專屬分片 (v2_swim_115-1, v2_gen_115-1...)
        const semSwimSnaps = await Promise.all(
          finalSemesters.map((s) =>
            getDoc(doc(db, "pe_app", `v2_swim_${s}`)).catch(() => null)
          )
        );
        const semGenSnaps = await Promise.all(
          finalSemesters.map((s) =>
            getDoc(doc(db, "pe_app", `v2_gen_${s}`)).catch(() => null)
          )
        );

        let mergedSwim = { ...(base.swimRecords || {}), ...v2SwimAll };
        semSwimSnaps.forEach((snap) => {
          const d = parseShardPayload(snap);
          if (d) mergedSwim = { ...mergedSwim, ...d };
        });

        let mergedGen = { ...(base.genRecords || {}), ...v2GenAll };
        semGenSnaps.forEach((snap) => {
          const d = parseShardPayload(snap);
          if (d) mergedGen = { ...mergedGen, ...d };
        });

        // 相容舊版 classesList / lessons / swimLessonList
        let mergedClassesByYear =
          meta.classesListByYear || base.classesListByYear || {};
        if (
          Object.keys(mergedClassesByYear).length === 0 &&
          Array.isArray(base.classesList)
        ) {
          mergedClassesByYear = {
            [getAcademicYear(finalCurrentSem)]: base.classesList,
          };
        }

        let mergedLessons =
          meta.lessonsBySemester || base.lessonsBySemester || {};
        if (
          Object.keys(mergedLessons).length === 0 &&
          Array.isArray(base.lessons)
        ) {
          mergedLessons = { [finalCurrentSem]: base.lessons };
        }

        let mergedSwimLessons =
          meta.swimLessonListBySemester || base.swimLessonListBySemester || {};
        if (
          Object.keys(mergedSwimLessons).length === 0 &&
          Array.isArray(base.swimLessonList)
        ) {
          mergedSwimLessons = { [finalCurrentSem]: base.swimLessonList };
        }

        const mergedAll = {
          semesterList: finalSemesters,
          currentSemester: finalCurrentSem,
          classesListByYear: mergedClassesByYear,
          competitionsList: meta.competitionsList ||
            base.competitionsList || ["七年級大隊接力", "跳繩比賽"],
          lessonsBySemester: mergedLessons,
          swimLessonListBySemester: mergedSwimLessons,
          testItems: meta.testItems || base.testItems || [],
          fitnessStandards:
            meta.fitnessStandards ||
            base.fitnessStandards ||
            DEFAULT_FIT_STANDARDS,
          swimSessionCountBySemester:
            meta.swimSessionCountBySemester ||
            base.swimSessionCountBySemester ||
            {},
          studentsData: { ...(base.studentsData || {}), ...v2Students },
          fitnessRecords: { ...(base.fitnessRecords || {}), ...v2Fitness },
          testScores: { ...(base.testScores || {}), ...v2Scores },
          bonusRecords: {
            ...(base.bonusRecords || {}),
            ...(v2Extra.bonusRecords || {}),
          },
          compRecords: {
            ...(base.compRecords || {}),
            ...(v2Extra.compRecords || {}),
          },
          swimTimes: {
            ...(base.swimTimes || {}),
            ...(v2Extra.swimTimes || {}),
          },
          runTimes: {
            ...(base.runTimes || {}),
            ...(v2Extra.runTimes || {}),
          },
          classNotes: {
            ...(base.classNotes || {}),
            ...(v2Extra.classNotes || {}),
          },
          swimRecords: mergedSwim,
          genRecords: mergedGen,
        };

        hydrateFromObject(mergedAll);
        try {
          localStorage.setItem("pe_teacher_app_data", JSON.stringify(mergedAll));
        } catch {}
        setSyncStatus("synced");
        setLastSyncError("");
      } catch (e) {
        console.error("Cloud fetch error:", e);
        setSyncStatus("offline");
        setLastSyncError(
          `雲端讀取異常 (${e.code || "error"})：目前使用本機快取資料。`
        );
      } finally {
        setIsLoaded(true);
      }
    };

    fetchCloud();
  }, []);

  // --- V2 分片 JSON 寫入雲端（徹底避開 Firestore 40,000 索引上限） ---
  const saveToCloud = async (cloudUpdates, localOverrides = null) => {
    setSyncStatus("saving");
    setLastSyncError("");

    const nextFull = {
      semesterList,
      currentSemester,
      classesListByYear,
      competitionsList,
      lessonsBySemester,
      swimLessonListBySemester,
      testItems,
      fitnessStandards,
      swimSessionCountBySemester,
      studentsData,
      fitnessRecords,
      testScores,
      bonusRecords,
      compRecords,
      swimTimes,
      runTimes,
      classNotes,
      swimRecords,
      genRecords,
      ...(localOverrides || cloudUpdates),
    };

    try {
      localStorage.setItem("pe_teacher_app_data", JSON.stringify(nextFull));
    } catch {}

    try {
      const tasks = [];
      const metaKeys = [
        "semesterList",
        "currentSemester",
        "classesListByYear",
        "competitionsList",
        "lessonsBySemester",
        "swimLessonListBySemester",
        "testItems",
        "fitnessStandards",
        "swimSessionCountBySemester",
      ];

      if (metaKeys.some((k) => k in cloudUpdates)) {
        const metaPayload = {};
        metaKeys.forEach((k) => {
          metaPayload[k] = sanitizeForFirestore(nextFull[k]);
        });
        tasks.push(
          setDoc(doc(db, "pe_app", "v2_meta"), {
            payload: JSON.stringify(metaPayload),
            updatedAt: Date.now(),
          })
        );
      }

      if ("studentsData" in cloudUpdates) {
        tasks.push(
          setDoc(doc(db, "pe_app", "v2_students"), {
            payload: JSON.stringify(sanitizeForFirestore(nextFull.studentsData)),
            updatedAt: Date.now(),
          })
        );
      }

      if ("fitnessRecords" in cloudUpdates) {
        tasks.push(
          setDoc(doc(db, "pe_app", "v2_fitness"), {
            payload: JSON.stringify(
              sanitizeForFirestore(nextFull.fitnessRecords)
            ),
            updatedAt: Date.now(),
          })
        );
      }

      if ("testScores" in cloudUpdates) {
        tasks.push(
          setDoc(doc(db, "pe_app", "v2_scores"), {
            payload: JSON.stringify(sanitizeForFirestore(nextFull.testScores)),
            updatedAt: Date.now(),
          })
        );
      }

      const extraKeys = [
        "bonusRecords",
        "compRecords",
        "swimTimes",
        "runTimes",
        "classNotes",
      ];
      if (extraKeys.some((k) => k in cloudUpdates)) {
        const extraPayload = {};
        extraKeys.forEach((k) => {
          extraPayload[k] = sanitizeForFirestore(nextFull[k]);
        });
        tasks.push(
          setDoc(doc(db, "pe_app", "v2_extra"), {
            payload: JSON.stringify(extraPayload),
            updatedAt: Date.now(),
          })
        );
      }

      // 游泳與一般點名依學期分片寫入 (v2_swim_115-1, v2_gen_115-1)
      if ("swimRecords" in cloudUpdates) {
        const touchedSems = new Set(
          Object.keys(cloudUpdates.swimRecords || {}).map((k) => k.split("_")[0])
        );
        if (touchedSems.size === 0) touchedSems.add(currentSemester);
        touchedSems.forEach((sem) => {
          const semMap = {};
          Object.entries(nextFull.swimRecords || {}).forEach(([k, v]) => {
            if (k.startsWith(`${sem}_`)) semMap[k] = sanitizeForFirestore(v);
          });
          tasks.push(
            setDoc(doc(db, "pe_app", `v2_swim_${sem}`), {
              payload: JSON.stringify(semMap),
              updatedAt: Date.now(),
            })
          );
        });
      }

      if ("genRecords" in cloudUpdates) {
        const touchedSems = new Set(
          Object.keys(cloudUpdates.genRecords || {}).map((k) => k.split("_")[0])
        );
        if (touchedSems.size === 0) touchedSems.add(currentSemester);
        touchedSems.forEach((sem) => {
          const semMap = {};
          Object.entries(nextFull.genRecords || {}).forEach(([k, v]) => {
            if (k.startsWith(`${sem}_`)) semMap[k] = sanitizeForFirestore(v);
          });
          tasks.push(
            setDoc(doc(db, "pe_app", `v2_gen_${sem}`), {
              payload: JSON.stringify(semMap),
              updatedAt: Date.now(),
            })
          );
        });
      }

      await Promise.all(tasks);
      setSyncStatus("synced");
      return true;
    } catch (e) {
      console.error("Cloud save error:", e);
      setSyncStatus("offline");
      setLastSyncError(
        `寫入失敗 (${e.code || "error"})：${e.message || "請檢查網路或 Firebase 權限"}`
      );
      return false;
    }
  };

  // --- 學期與班級存取輔助 ---
  const curYear = getAcademicYear(currentSemester);
  const classesList = classesListByYear[curYear] || DEFAULT_CLASSES;

  const getLessons = (sem = currentSemester) => lessonsBySemester[sem] || [];
  const getSwimLessons = (sem = currentSemester) =>
    swimLessonListBySemester[sem] || [];

  const getSwimSessionCount = (sem = currentSemester) => {
    const n = parseInt(swimSessionCountBySemester[sem], 10);
    return !isNaN(n) && n >= 1 && n <= 8 ? n : 6;
  };

  const handleSetSwimSessionCount = (val) => {
    const n = Math.min(8, Math.max(1, parseInt(val, 10) || 6));
    const updated = { ...swimSessionCountBySemester, [currentSemester]: n };
    setSwimSessionCountBySemester(updated);
    saveToCloud({ swimSessionCountBySemester: updated });
    showToast(`✅ 已設定【${currentSemester}】游泳課共 ${n} 堂`);
  };

  // 智慧名單查找：本學期 -> 同學年另一學期 -> 上一學年低一年級自動升班
  const getStudentsWithSource = (cls, targetSem = currentSemester) => {
    if (!cls) return { list: [], source: "" };
    const exactKey = `${targetSem}_${cls}`;
    if (studentsData[exactKey]?.length > 0) {
      return { list: studentsData[exactKey], source: "" };
    }

    const year = getAcademicYear(targetSem);
    const otherTerm = targetSem.endsWith("-2") ? `${year}-1` : `${year}-2`;
    if (studentsData[`${otherTerm}_${cls}`]?.length > 0) {
      return {
        list: studentsData[`${otherTerm}_${cls}`],
        source: `承接同學年 ${otherTerm} 學期 ${cls} 班`,
      };
    }

    const yearNum = parseInt(year, 10);
    const m = String(cls).match(/^([89])(.*)$/);
    if (!isNaN(yearNum) && m) {
      const prevGrade = parseInt(m[1], 10) - 1;
      const prevCls = `${prevGrade}${m[2]}`;
      const prevYear = String(yearNum - 1);
      for (const prevSem of [`${prevYear}-2`, `${prevYear}-1`]) {
        if (studentsData[`${prevSem}_${prevCls}`]?.length > 0) {
          return {
            list: studentsData[`${prevSem}_${prevCls}`],
            source: `自動升班自 ${prevSem} 學期 ${prevCls} 班`,
          };
        }
      }
    }

    return { list: [], source: "" };
  };

  const getStudents = (cls, sem = currentSemester) =>
    getStudentsWithSource(cls, sem).list;

  // --- 自動同步各頁面表單狀態 ---
  useEffect(() => {
    if (!isLoaded || !attClass || !attLesson || !attDate) return;
    const key = `${currentSemester}_${attClass}_${attDate}_${attLesson}`;
    const saved = genRecords[key] || {};
    const students = getStudents(attClass);
    const next = {};
    students.forEach((s) => {
      next[s.id] = saved[s.id] || "出席";
    });
    setCurrentGenAtt(next);
  }, [attClass, attLesson, attDate, currentSemester, genRecords, isLoaded, studentsData]);

  useEffect(() => {
    if (!isLoaded || !gradClass || !gradTest) return;
    const key = `${currentSemester}_${gradClass}_${gradTest}`;
    setCurrentScores(testScores[key] || {});
  }, [gradClass, gradTest, currentSemester, testScores, isLoaded]);

  useEffect(() => {
    if (!isLoaded || !fitClass) return;
    setCurrentFitData(fitnessRecords[`${currentSemester}_${fitClass}`] || {});
  }, [fitClass, currentSemester, fitnessRecords, isLoaded]);

  useEffect(() => {
    if (!isLoaded || !noteClass) return;
    setCurrentNote(classNotes[`${currentSemester}_${noteClass}`] || "");
  }, [noteClass, currentSemester, classNotes, isLoaded]);

  useEffect(() => {
    if (!isLoaded || !swimTestClass || !swimTestItem) return;
    setCurrentSwimTimes(
      swimTimes[`${currentSemester}_${swimTestClass}_${swimTestItem}`] || {}
    );
  }, [swimTestClass, swimTestItem, currentSemester, swimTimes, isLoaded]);

  useEffect(() => {
    if (!isLoaded || !runTestClass || !runTestItem) return;
    setCurrentRunTimes(
      runTimes[`${currentSemester}_${runTestClass}_${runTestItem}`] || {}
    );
  }, [runTestClass, runTestItem, currentSemester, runTimes, isLoaded]);

  // 游泳單日模式自動載入
  useEffect(() => {
    if (!isLoaded || !swimClass || !swimDate) return;
    const key = `${currentSemester}_${swimClass}_${swimDate}`;
    const saved = swimRecords[key] || {};
    const students = getStudents(swimClass);
    const next = {};
    students.forEach((s) => {
      const raw = saved[s.id];
      if (raw) {
        next[s.id] =
          typeof raw === "object"
            ? {
                status: raw.status || "出席",
                needsReport: Boolean(raw.needsReport),
                reportSubmitted: Boolean(raw.reportSubmitted),
                makeupCompleted: Boolean(raw.makeupCompleted),
              }
            : {
                status: raw,
                needsReport: raw !== "出席",
                reportSubmitted: false,
                makeupCompleted: false,
              };
      } else {
        next[s.id] = {
          status: "出席",
          needsReport: false,
          reportSubmitted: false,
          makeupCompleted: false,
        };
      }
    });
    setCurrentSwimAtt(next);
  }, [swimClass, swimDate, currentSemester, swimRecords, isLoaded, studentsData]);

  // 游泳總表直接點名 (1~8堂) 自動組裝
  useEffect(() => {
    if (!isLoaded || !swimClass) {
      setSwimGridKeys([]);
      setSwimGridData({});
      return;
    }
    const sessionCount = getSwimSessionCount();
    const prefix = `${currentSemester}_${swimClass}_`;
    const existingKeys = Object.keys(swimRecords)
      .filter((k) => k.startsWith(prefix))
      .sort((a, b) =>
        a.slice(prefix.length).localeCompare(b.slice(prefix.length), undefined, {
          numeric: true,
        })
      );

    const keys = [...existingKeys];
    let slotIdx = 1;
    while (keys.length < sessionCount && slotIdx <= 20) {
      const candidate = `${prefix}S${slotIdx}`;
      if (!keys.includes(candidate)) keys.push(candidate);
      slotIdx++;
    }
    const finalKeys = keys.slice(0, Math.max(sessionCount, existingKeys.length));
    const students = getStudents(swimClass);
    const grid = {};

    finalKeys.forEach((k) => {
      const recMap = swimRecords[k] || {};
      grid[k] = {};
      students.forEach((s) => {
        const raw = recMap[s.id];
        if (raw) {
          grid[k][s.id] =
            typeof raw === "object"
              ? {
                  status: raw.status || "出席",
                  needsReport: Boolean(raw.needsReport),
                  reportSubmitted: Boolean(raw.reportSubmitted),
                  makeupCompleted: Boolean(raw.makeupCompleted),
                }
              : {
                  status: raw,
                  needsReport: raw !== "出席",
                  reportSubmitted: false,
                  makeupCompleted: false,
                };
        } else {
          grid[k][s.id] = {
            status: "出席",
            needsReport: false,
            reportSubmitted: false,
            makeupCompleted: false,
          };
        }
      });
    });

    setSwimGridKeys(finalKeys);
    setSwimGridData(grid);
  }, [
    swimClass,
    currentSemester,
    swimSessionCountBySemester,
    swimRecords,
    isLoaded,
    studentsData,
  ]);

  // 跨學年升班精靈自動列出來源學期班級
  useEffect(() => {
    if (!promoteSourceSem) {
      setPromoteRows([]);
      return;
    }
    const srcYear = parseInt(getAcademicYear(promoteSourceSem), 10);
    const dstYear = parseInt(getAcademicYear(currentSemester), 10);
    const yearDiff = !isNaN(srcYear) && !isNaN(dstYear) ? dstYear - srcYear : 0;

    const found = new Map();
    Object.entries(studentsData).forEach(([k, list]) => {
      if (
        k.startsWith(`${promoteSourceSem}_`) &&
        Array.isArray(list) &&
        list.length > 0
      ) {
        found.set(k.slice(promoteSourceSem.length + 1), list.length);
      }
    });

    const rows = sortClassNames(Array.from(found.keys())).map((srcCls) => {
      let targetCls = srcCls;
      let selected = true;
      const m = String(srcCls).match(/^([789])(.*)$/);
      if (m && yearDiff > 0) {
        const nextGrade = parseInt(m[1], 10) + yearDiff;
        if (nextGrade <= 9) {
          targetCls = `${nextGrade}${m[2]}`;
        } else {
          targetCls = "";
          selected = false;
        }
      }
      return { srcCls, targetCls, count: found.get(srcCls), selected };
    });
    setPromoteRows(rows);
  }, [promoteSourceSem, currentSemester, studentsData]);

  // --- 成績判定與計算工具 ---
  const getScoreDisplay = (testId, scoreStr, isBoy) => {
    const score = parseFloat(scoreStr);
    if (isNaN(score)) return null;
    const test = testItems.find((t) => t.id === testId);
    if (!test) return null;
    if (test.type === "medal" && test.thresholds) {
      const t = isBoy ? test.thresholds.boy : test.thresholds.girl;
      if (!t || isNaN(t.g))
        return { text: "⚠️無標準", class: "text-slate-400 text-xs", val: 0 };
      const isLessBetter = t.g < t.b;
      if (isLessBetter ? score <= t.g : score >= t.g)
        return { text: "🥇金牌", class: "text-yellow-600 font-black", val: 100 };
      if (isLessBetter ? score <= t.s : score >= t.s)
        return { text: "🥈銀牌", class: "text-slate-500 font-black", val: 85 };
      if (isLessBetter ? score <= t.b : score >= t.b)
        return { text: "🥉銅牌", class: "text-orange-600 font-black", val: 70 };
      return { text: "🔴待加強", class: "text-red-500 font-black", val: 40 };
    }
    if (test.type === "pass") {
      const target = isBoy ? test.passThreshold?.boy : test.passThreshold?.girl;
      return score >= (target || 0)
        ? { text: "✅合格", class: "text-green-600 font-black", val: 90 }
        : { text: "❌未達", class: "text-red-500 font-black", val: 40 };
    }
    return { text: "📝已測", class: "text-blue-500 font-bold", val: 80 };
  };

  const getFitStatus = (type, valStr, isBoy, grade) => {
    const score = parseFloat(valStr);
    if (isNaN(score) || !grade) return null;
    const stds = fitnessStandards[grade]?.[isBoy ? "boy" : "girl"]?.[type];
    if (!stds || isNaN(stds.g) || isNaN(stds.s) || isNaN(stds.b))
      return { text: "⚠️無標準", class: "text-slate-400 text-xs", val: 0 };
    const isLessBetter = stds.g < stds.b;
    if (isLessBetter ? score <= stds.g : score >= stds.g)
      return { text: "🥇金牌", class: "text-yellow-600 font-black", val: 100 };
    if (isLessBetter ? score <= stds.s : score >= stds.s)
      return { text: "🥈銀牌", class: "text-slate-500 font-black", val: 85 };
    if (isLessBetter ? score <= stds.b : score >= stds.b)
      return { text: "🥉銅牌", class: "text-orange-600 font-black", val: 70 };
    return { text: "🔴待加強", class: "text-red-500 font-black", val: 40 };
  };

  const getBestTime = (timesObj) => {
    if (!timesObj) return null;
    const vals = [parseFloat(timesObj.t1), parseFloat(timesObj.t2)].filter(
      (v) => !isNaN(v)
    );
    return vals.length > 0 ? Math.min(...vals) : null;
  };

  const getLeaveHistory = (recordsObj, cls, date, sId) => {
    const dates = [];
    Object.entries(recordsObj).forEach(([key, rec]) => {
      if (key.startsWith(`${currentSemester}_${cls}_`)) {
        const rawPart = key.split("_")[2] || "";
        const val = rec[sId];
        const status = typeof val === "object" ? val?.status : val;
        if (rawPart !== date && status && status !== "出席") {
          dates.push(`${formatSwimSessionLabel(rawPart)}(${status})`);
        }
      }
    });
    return dates;
  };

  // --- Excel 匯出 ---
  const downloadTableAsExcel = (tableId, fileName) => {
    const table = document.getElementById(tableId);
    if (!table) return showToast("❌ 找不到表格資料");
    const blob = new Blob(
      [
        `<html xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8"><style>table{border-collapse:collapse;width:100%;}th,td{border:1px solid #94a3b8;padding:8px;text-align:center;}th{background:#f1f5f9;font-weight:bold;}</style></head><body>${table.outerHTML}</body></html>`,
      ],
      { type: "application/vnd.ms-excel" }
    );
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${fileName}.xls`;
    a.click();
    showToast("✅ 成功下載 Excel 檔案！");
  };

  const exportWholeSchoolExcel = () => {
    const skillTests = testItems.filter((t) => !t.category.includes("體適能"));
    let html = `<table><thead><tr><th>班級</th><th>座號</th><th>姓名</th><th>坐姿體前彎</th><th>立定跳遠</th><th>仰臥起坐</th><th>心肺耐力</th>`;
    skillTests.forEach((t) => (html += `<th>${t.name}</th>`));
    html += `<th>秒數(${swimTestItem})</th><th>游泳缺課數</th><th>欠交心得數</th><th>一般缺課(含休息)</th><th>平時加分</th><th>班際活動</th></tr></thead><tbody>`;

    classesList.forEach((cls) => {
      getStudents(cls).forEach((s) => {
        const fit = (fitnessRecords[`${currentSemester}_${cls}`] || {})[s.id] || {};
        const bonus = (bonusRecords[`${currentSemester}_${cls}`] || {})[s.id] || 0;
        const comps = compRecords[`${currentSemester}_${s.id}`] || [];
        let absCount = 0;
        Object.entries(genRecords).forEach(([k, rec]) => {
          if (k.startsWith(`${currentSemester}_${cls}_`) && rec[s.id] && rec[s.id] !== "出席")
            absCount++;
        });
        let swimMiss = 0,
          swimRep = 0;
        Object.entries(swimRecords)
          .filter(([k]) => k.startsWith(`${currentSemester}_${cls}_`))
          .forEach(([, rec]) => {
            const raw = rec[s.id];
            if (!raw) return;
            const st = typeof raw === "object" ? raw.status : raw;
            const done = typeof raw === "object" ? raw.makeupCompleted : false;
            const needsRep = typeof raw === "object" ? raw.needsReport : st !== "出席";
            const repDone = typeof raw === "object" ? raw.reportSubmitted : false;
            if (VALID_MAKEUP_REASONS.includes(st) && !done) swimMiss++;
            if (needsRep && !repDone) swimRep++;
          });
        const swimTime =
          getBestTime((swimTimes[`${currentSemester}_${cls}_${swimTestItem}`] || {})[s.id]) || "";
        html += `<tr><td>${cls}</td><td>${s.num}</td><td>${s.name}</td><td>${fit.flex || ""}</td><td>${fit.power || ""}</td><td>${fit.muscle || ""}</td><td>${fit.cardio || ""}</td>`;
        skillTests.forEach((t) => {
          html += `<td>${testScores[`${currentSemester}_${cls}_${t.id}`]?.[s.id] || ""}</td>`;
        });
        html += `<td>${swimTime}</td><td>${swimMiss}</td><td>${swimRep}</td><td>${absCount}</td><td>${bonus}</td><td>${comps.join(", ")}</td></tr>`;
      });
    });
    html += `</tbody></table>`;
    const blob = new Blob(
      [`<html xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8"></head><body>${html}</body></html>`],
      { type: "application/vnd.ms-excel" }
    );
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `全校體育總表_${currentSemester}.xls`;
    a.click();
    showToast("✅ 全校總表匯出成功！");
  };

  // --- 系統設定事件 ---
  const handleAddSemester = () => {
    const val = newSemesterInput.trim();
    if (!val || semesterList.includes(val)) return;
    const updated = [...semesterList, val].sort((a, b) =>
      a.localeCompare(b, undefined, { numeric: true })
    );
    setSemesterList(updated);
    setCurrentSemester(val);
    setNewSemesterInput("");
    saveToCloud({ semesterList: updated, currentSemester: val });
    showToast(`✅ 新增學期 ${val} 成功`);
  };

  const handleAddClass = () => {
    const val = newClassInput.trim();
    if (!val || classesList.includes(val)) return;
    const updatedClasses = sortClassNames([...classesList, val]);
    const updatedObj = { ...classesListByYear, [curYear]: updatedClasses };
    setClassesListByYear(updatedObj);
    setNewClassInput("");
    saveToCloud({ classesListByYear: updatedObj });
    showToast(`✅ 已於 ${curYear} 學年新增並排序班級 ${val}`);
  };

  const handleSortClasses = () => {
    const sorted = sortClassNames(classesList);
    const updatedObj = { ...classesListByYear, [curYear]: sorted };
    setClassesListByYear(updatedObj);
    saveToCloud({ classesListByYear: updatedObj });
    showToast(`✅ 已將 ${curYear} 學年班級依編號排序`);
  };

  const handleMoveClass = (index, direction) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= classesList.length) return;
    const next = [...classesList];
    [next[index], next[targetIdx]] = [next[targetIdx], next[index]];
    const updatedObj = { ...classesListByYear, [curYear]: next };
    setClassesListByYear(updatedObj);
    saveToCloud({ classesListByYear: updatedObj });
  };

  const handleRemoveClass = (cls) => {
    setConfirmDialog({
      isOpen: true,
      text: `確定要從【${curYear} 學年度】移除 ${cls} 班嗎？`,
      action: () => {
        const updatedClasses = classesList.filter((c) => c !== cls);
        const updatedObj = { ...classesListByYear, [curYear]: updatedClasses };
        setClassesListByYear(updatedObj);
        if (manageClass === cls) setManageClass(updatedClasses[0] || "");
        saveToCloud({ classesListByYear: updatedObj });
      },
    });
  };

  const handleImportStudents = () => {
    if (!bulkStudentInput.trim() || !manageClass) return;
    const lines = bulkStudentInput.split("\n").filter((l) => l.trim());
    const newStudents = lines.map((line, idx) => {
      const parts = line.split(/[\t,]+| {2,}/);
      let num = idx + 1,
        name = line.trim();
      if (parts.length >= 2 && !isNaN(parseInt(parts[0], 10))) {
        num = parseInt(parts[0], 10);
        name = parts[1].trim();
      }
      return { id: `s_${Date.now()}_${idx}_${num}`, num, name };
    });
    const key = `${currentSemester}_${manageClass}`;
    const updatedData = { ...studentsData, [key]: newStudents };
    setStudentsData(updatedData);
    setBulkStudentInput("");
    saveToCloud({ studentsData: { [key]: newStudents } }, { studentsData: updatedData });
    showToast(`🎉 已匯入 ${newStudents.length} 名學生至 ${currentSemester} - ${manageClass} 班`);
  };

  const ensureEditableClassList = () => {
    const key = `${currentSemester}_${manageClass}`;
    if (studentsData[key]) return studentsData[key];
    return getStudents(manageClass).map((s) => ({ ...s }));
  };

  const handleAddSingleStudent = () => {
    if (!newStudentName.trim() || !newStudentNum || !manageClass) return;
    const key = `${currentSemester}_${manageClass}`;
    const baseList = ensureEditableClassList();
    const nextList = [
      ...baseList,
      {
        id: `s_${Date.now()}`,
        num: parseInt(newStudentNum, 10),
        name: newStudentName.trim(),
      },
    ].sort((a, b) => a.num - b.num);
    const updated = { ...studentsData, [key]: nextList };
    setStudentsData(updated);
    setNewStudentNum("");
    setNewStudentName("");
    saveToCloud({ studentsData: { [key]: nextList } }, { studentsData: updated });
  };

  const handleUpdateStudent = (id, field, value) => {
    const key = `${currentSemester}_${manageClass}`;
    const baseList = ensureEditableClassList();
    const nextList = baseList.map((s) =>
      s.id === id
        ? { ...s, [field]: field === "num" ? parseInt(value, 10) || "" : value }
        : s
    );
    const updated = { ...studentsData, [key]: nextList };
    setStudentsData(updated);
    saveToCloud({ studentsData: { [key]: nextList } }, { studentsData: updated });
  };

  const handleDeleteStudent = (id) => {
    setConfirmDialog({
      isOpen: true,
      text: "確定要移除此學生嗎？",
      action: () => {
        const key = `${currentSemester}_${manageClass}`;
        const nextList = ensureEditableClassList().filter((s) => s.id !== id);
        const updated = { ...studentsData, [key]: nextList };
        setStudentsData(updated);
        saveToCloud({ studentsData: { [key]: nextList } }, { studentsData: updated });
      },
    });
  };

  const handleSortStudents = () => {
    const key = `${currentSemester}_${manageClass}`;
    const nextList = [...ensureEditableClassList()].sort((a, b) => a.num - b.num);
    const updated = { ...studentsData, [key]: nextList };
    setStudentsData(updated);
    saveToCloud({ studentsData: { [key]: nextList } }, { studentsData: updated });
    showToast("✅ 名單已依座號排序");
  };

  const handleExecutePromote = () => {
    const selectedRows = promoteRows.filter((r) => r.selected && r.targetCls.trim());
    if (selectedRows.length === 0)
      return showToast("⚠️ 請至少勾選一個班級並確認目標班級名稱");

    setConfirmDialog({
      isOpen: true,
      text: `確定要將【${promoteSourceSem}】的 ${selectedRows.length} 個班級匯入至【${currentSemester}】嗎？`,
      action: async () => {
        const promotedMap = {};
        const newClasses = new Set(classesList);
        selectedRows.forEach((r) => {
          const srcList = studentsData[`${promoteSourceSem}_${r.srcCls}`] || [];
          const tgt = r.targetCls.trim();
          promotedMap[`${currentSemester}_${tgt}`] = srcList.map((s) => ({ ...s }));
          newClasses.add(tgt);
        });
        const updatedClassesByYear = {
          ...classesListByYear,
          [curYear]: sortClassNames(Array.from(newClasses)),
        };
        const updatedStudents = { ...studentsData, ...promotedMap };
        setStudentsData(updatedStudents);
        setClassesListByYear(updatedClassesByYear);
        const ok = await saveToCloud(
          { studentsData: promotedMap, classesListByYear: updatedClassesByYear },
          { studentsData: updatedStudents, classesListByYear: updatedClassesByYear }
        );
        showToast(
          ok
            ? `🚀 已成功將 ${selectedRows.length} 個班級匯入至 ${currentSemester}！`
            : "⚠️ 網路異常，已暫存於本機"
        );
      },
    });
  };

  const handleAddLesson = (type) => {
    if (type === "gen" && newLessonTitle.trim()) {
      const next = [...getLessons(), { id: `l_${Date.now()}`, title: newLessonTitle.trim() }];
      const updated = { ...lessonsBySemester, [currentSemester]: next };
      setLessonsBySemester(updated);
      setNewLessonTitle("");
      saveToCloud({ lessonsBySemester: updated });
      showToast("✅ 體育進度新增成功");
    } else if (type === "swim" && newSwimLessonTitle.trim()) {
      const next = [
        ...getSwimLessons(),
        { id: `sl_${Date.now()}`, title: newSwimLessonTitle.trim() },
      ];
      const updated = { ...swimLessonListBySemester, [currentSemester]: next };
      setSwimLessonListBySemester(updated);
      setNewSwimLessonTitle("");
      saveToCloud({ swimLessonListBySemester: updated });
      showToast("✅ 游泳進度新增成功");
    }
  };

  const handleRemoveLesson = (id, type) => {
    if (type === "gen") {
      const updated = {
        ...lessonsBySemester,
        [currentSemester]: getLessons().filter((l) => l.id !== id),
      };
      setLessonsBySemester(updated);
      saveToCloud({ lessonsBySemester: updated });
    } else {
      const updated = {
        ...swimLessonListBySemester,
        [currentSemester]: getSwimLessons().filter((l) => l.id !== id),
      };
      setSwimLessonListBySemester(updated);
      saveToCloud({ swimLessonListBySemester: updated });
    }
  };

  const handleStartEditLesson = (lesson, type) => {
    setEditingLesson({ id: lesson.id, type, title: lesson.title });
  };

  const handleSaveEditLesson = () => {
    if (!editingLesson || !editingLesson.title.trim()) {
      return showToast("⚠️ 進度名稱不能為空白");
    }
    const newTitle = editingLesson.title.trim();
    if (editingLesson.type === "gen") {
      const next = getLessons().map((l) =>
        l.id === editingLesson.id ? { ...l, title: newTitle } : l
      );
      const updated = { ...lessonsBySemester, [currentSemester]: next };
      setLessonsBySemester(updated);
      saveToCloud({ lessonsBySemester: updated });
    } else {
      const next = getSwimLessons().map((sl) =>
        sl.id === editingLesson.id ? { ...sl, title: newTitle } : sl
      );
      const updated = { ...swimLessonListBySemester, [currentSemester]: next };
      setSwimLessonListBySemester(updated);
      saveToCloud({ swimLessonListBySemester: updated });
    }
    setEditingLesson(null);
    showToast("✅ 進度名稱已修改並同步！");
  };

  const handleMoveLesson = (index, direction, type) => {
    const list = type === "gen" ? [...getLessons()] : [...getSwimLessons()];
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= list.length) return;
    [list[index], list[targetIdx]] = [list[targetIdx], list[index]];
    if (type === "gen") {
      const updated = { ...lessonsBySemester, [currentSemester]: list };
      setLessonsBySemester(updated);
      saveToCloud({ lessonsBySemester: updated });
    } else {
      const updated = { ...swimLessonListBySemester, [currentSemester]: list };
      setSwimLessonListBySemester(updated);
      saveToCloud({ swimLessonListBySemester: updated });
    }
  };

  const handleCopyPrevSemesterLessons = () => {
    const idx = semesterList.indexOf(currentSemester);
    const prevSem = idx > 0 ? semesterList[idx - 1] : null;
    if (!prevSem) return showToast("⚠️ 找不到前一學期可供複製");
    const prevGen = lessonsBySemester[prevSem] || [];
    const prevSwim = swimLessonListBySemester[prevSem] || [];
    if (prevGen.length === 0 && prevSwim.length === 0)
      return showToast(`⚠️ 前一學期 (${prevSem}) 尚無進度資料`);
    const nextGen = {
      ...lessonsBySemester,
      [currentSemester]: prevGen.map((l, i) => ({
        id: `l_${Date.now()}_${i}`,
        title: l.title,
      })),
    };
    const nextSwim = {
      ...swimLessonListBySemester,
      [currentSemester]: prevSwim.map((l, i) => ({
        id: `sl_${Date.now()}_${i}`,
        title: l.title,
      })),
    };
    setLessonsBySemester(nextGen);
    setSwimLessonListBySemester(nextSwim);
    saveToCloud({ lessonsBySemester: nextGen, swimLessonListBySemester: nextSwim });
    showToast(`✅ 已複製 ${prevSem} 學期進度至 ${currentSemester}`);
  };

  const handleAddComp = () => {
    const val = newCompInput.trim();
    if (!val || competitionsList.includes(val)) return;
    const updated = [...competitionsList, val];
    setCompetitionsList(updated);
    setNewCompInput("");
    saveToCloud({ competitionsList: updated });
    showToast("✅ 班際活動新增成功");
  };

  const handleRemoveComp = (cmp) => {
    setConfirmDialog({
      isOpen: true,
      text: `確定要刪除「${cmp}」嗎？`,
      action: () => {
        const updated = competitionsList.filter((c) => c !== cmp);
        setCompetitionsList(updated);
        saveToCloud({ competitionsList: updated });
      },
    });
  };

  const handleAddTest = () => {
    if (!newTest.name.trim()) return showToast("請填寫測驗名稱");
    const newItem = {
      id: `t_${Date.now()}`,
      category: newTest.category,
      name: newTest.name.trim(),
      unit: newTest.unit,
      type: newTest.type,
    };
    if (newTest.type === "medal") {
      newItem.thresholds = {
        boy: { g: parseFloat(newTest.gBoy), s: parseFloat(newTest.sBoy), b: parseFloat(newTest.bBoy) },
        girl: { g: parseFloat(newTest.gGirl), s: parseFloat(newTest.sGirl), b: parseFloat(newTest.bGirl) },
      };
    } else if (newTest.type === "pass") {
      newItem.passThreshold = { boy: parseFloat(newTest.passBoy), girl: parseFloat(newTest.passGirl) };
    }
    const updated = [...testItems, newItem];
    setTestItems(updated);
    setNewTest({
      category: TEST_CATEGORIES[0],
      name: "",
      unit: "",
      type: "medal",
      gBoy: "",
      sBoy: "",
      bBoy: "",
      gGirl: "",
      sGirl: "",
      bGirl: "",
      passBoy: "",
      passGirl: "",
    });
    saveToCloud({ testItems: updated });
    showToast("🌟 測驗新增成功");
  };

  // --- 一般體育事件 ---
  const saveGenLesson = async () => {
    if (!attClass || !attLesson || !attDate) return showToast("請選擇班級、日期與進度");
    const key = `${currentSemester}_${attClass}_${attDate}_${attLesson}`;
    const updated = { ...genRecords, [key]: currentGenAtt };
    setGenRecords(updated);
    const ok = await saveToCloud({ genRecords: { [key]: currentGenAtt } }, { genRecords: updated });
    showToast(ok ? "💾 點名紀錄已同步至雲端！" : "⚠️ 雲端寫入失敗，已暫存本機");
  };

  const handleRandomGrouping = () => {
    const presentIds = Object.keys(currentGenAtt).filter((id) => currentGenAtt[id] === "出席");
    const students = getStudents(attClass);
    if (presentIds.length === 0) return showToast("沒有出席的學生可分組！");
    const shuffled = [...presentIds].sort(() => Math.random() - 0.5);
    const p = parseInt(groupParam, 10);
    if (isNaN(p) || p <= 0) return showToast("請輸入有效數字");
    const numGroups = groupMode === "groups" ? p : Math.ceil(shuffled.length / p);
    const newGroups = Array.from({ length: numGroups }, () => []);
    shuffled.forEach((id, i) => {
      const st = students.find((s) => s.id === id);
      if (st) newGroups[i % numGroups].push(st);
    });
    setGroups(newGroups);
    showToast("🎲 分組完成！");
  };

  const saveScores = async () => {
    if (!gradClass || !gradTest) return;
    const key = `${currentSemester}_${gradClass}_${gradTest}`;
    const updated = { ...testScores, [key]: currentScores };
    setTestScores(updated);
    const ok = await saveToCloud({ testScores: { [key]: currentScores } }, { testScores: updated });
    showToast(ok ? "🏆 技能成績已同步儲存！" : "⚠️ 雲端寫入失敗，已暫存本機");
  };

  const handleBonusChange = (sId, val) => {
    const key = `${currentSemester}_${bonusClass}`;
    const updated = {
      ...bonusRecords,
      [key]: { ...(bonusRecords[key] || {}), [sId]: val },
    };
    setBonusRecords(updated);
  };

  const saveBonus = async () => {
    const ok = await saveToCloud({ bonusRecords });
    showToast(ok ? "💯 平時加分儲存成功！" : "⚠️ 雲端寫入失敗，已暫存本機");
  };

  const toggleComp = (studentId, comp) => {
    const key = `${currentSemester}_${studentId}`;
    const recs = compRecords[key] || [];
    const nextRecs = recs.includes(comp) ? recs.filter((c) => c !== comp) : [...recs, comp];
    const updated = { ...compRecords, [key]: nextRecs };
    setCompRecords(updated);
    saveToCloud({ compRecords: updated });
  };

  const saveClassNote = async () => {
    if (!noteClass) return;
    const key = `${currentSemester}_${noteClass}`;
    const updated = { ...classNotes, [key]: currentNote };
    setClassNotes(updated);
    const ok = await saveToCloud({ classNotes: updated });
    showToast(ok ? "📝 備忘錄儲存成功！" : "⚠️ 雲端寫入失敗，已暫存本機");
  };

  // --- 游泳點名事件 ---
  const saveSwimSingle = async () => {
    if (!swimClass || !swimDate) return showToast("請選擇班級與日期");
    const sKey = `${currentSemester}_${swimClass}_${swimDate}`;
    const updatedSwim = { ...swimRecords, [sKey]: currentSwimAtt };
    setSwimRecords(updatedSwim);

    const cloudPatch = { swimRecords: { [sKey]: currentSwimAtt } };
    const localPatch = { swimRecords: updatedSwim };

    if (swimLesson) {
      const gKey = `${currentSemester}_${swimClass}_${swimDate}_${swimLesson}`;
      const mappedAtt = {};
      Object.entries(currentSwimAtt).forEach(([id, v]) => {
        mappedAtt[id] = v?.status || "出席";
      });
      const updatedGen = { ...genRecords, [gKey]: mappedAtt };
      setGenRecords(updatedGen);
      cloudPatch.genRecords = { [gKey]: mappedAtt };
      localPatch.genRecords = updatedGen;
    }

    const ok = await saveToCloud(cloudPatch, localPatch);
    showToast(ok ? "🏊 游泳點名與進度儲存成功！" : "⚠️ 雲端寫入失敗，請看頂部提示");
  };

  const updateSwimGridCell = (recKey, studentId, patch) => {
    setSwimGridData((prev) => ({
      ...prev,
      [recKey]: {
        ...(prev[recKey] || {}),
        [studentId]: {
          ...(prev[recKey]?.[studentId] || {
            status: "出席",
            needsReport: false,
            reportSubmitted: false,
            makeupCompleted: false,
          }),
          ...patch,
        },
      },
    }));
  };

  const setSwimGridColumnAllPresent = (recKey) => {
    const col = {};
    getStudents(swimClass).forEach((s) => {
      col[s.id] = {
        status: "出席",
        needsReport: false,
        reportSubmitted: false,
        makeupCompleted: false,
      };
    });
    setSwimGridData((prev) => ({ ...prev, [recKey]: col }));
    showToast("✅ 已將該堂設為全班出席（請記得按下儲存）");
  };

  const saveSwimGrid = async () => {
    if (!swimClass || swimGridKeys.length === 0) return;
    const patch = {};
    swimGridKeys.forEach((k) => {
      if (swimGridData[k]) patch[k] = swimGridData[k];
    });
    const updatedSwim = { ...swimRecords, ...patch };
    setSwimRecords(updatedSwim);
    const ok = await saveToCloud({ swimRecords: patch }, { swimRecords: updatedSwim });
    showToast(
      ok
        ? `🏊 ${swimClass} 班 ${swimGridKeys.length} 堂游泳點名已同步儲存！`
        : "⚠️ 雲端寫入失敗！請查看頁面上方紅色錯誤訊息"
    );
  };

  const handleResolveSwim = (recordKey, studentId, type) => {
    setConfirmDialog({
      isOpen: true,
      text: `確定要標記這筆資料為「已完成」嗎？`,
      action: async () => {
        const existingRec = swimRecords[recordKey] || {};
        const raw = existingRec[studentId];
        const cell =
          typeof raw === "object" && raw
            ? { ...raw }
            : {
                status: raw || "生病",
                needsReport: true,
                reportSubmitted: false,
                makeupCompleted: false,
              };
        if (type === "makeup") cell.makeupCompleted = true;
        if (type === "report") cell.reportSubmitted = true;
        const newRec = { ...existingRec, [studentId]: cell };
        const updated = { ...swimRecords, [recordKey]: newRec };
        setSwimRecords(updated);
        await saveToCloud({ swimRecords: { [recordKey]: newRec } }, { swimRecords: updated });
        showToast("✅ 狀態已更新");
      },
    });
  };

  // --- 體適能事件 ---
  const updateFitStd = (grade, gender, type, medal, val) => {
    const num = parseFloat(val);
    const next = JSON.parse(JSON.stringify(fitnessStandards));
    if (!next[grade]) next[grade] = JSON.parse(JSON.stringify(DEFAULT_FIT_STANDARDS[7]));
    next[grade][gender][type][medal] = isNaN(num) ? "" : num;
    setFitnessStandards(next);
  };

  const handleFitnessImport = () => {
    if (!bulkFitInput.trim() || !fitClass) return showToast("請先選擇班級並輸入資料");
    const newData = { ...currentFitData };
    const students = getStudents(fitClass);
    bulkFitInput.split("\n").forEach((line) => {
      const parts = line.split(/[\t,]+/);
      if (parts.length >= 2) {
        const student = students.find((s) => s.num === parseInt(parts[0], 10));
        if (student) {
          newData[student.id] = {
            flex: parts[1] || "",
            power: parts[2] || "",
            muscle: parts[3] || "",
            cardio: parts[4] || "",
          };
        }
      }
    });
    setCurrentFitData(newData);
    setBulkFitInput("");
    showToast("✅ 批次解析成功，請記得儲存");
  };

  const generateFitStats = () => {
    const allBoys = [],
      allGirls = [];
    classesList
      .filter((c) => c.startsWith(fitStatGrade))
      .forEach((c) => {
        getStudents(c).forEach((s) => {
          const data = (fitnessRecords[`${currentSemester}_${c}`] || {})[s.id];
          if (data && data[fitStatItem]) {
            const val = parseFloat(data[fitStatItem]);
            if (!isNaN(val)) {
              const isBoy = s.num >= 21;
              const status = getFitStatus(fitStatItem, data[fitStatItem], isBoy, fitStatGrade);
              const entry = { ...s, className: c, score: val, status };
              if (isBoy) allBoys.push(entry);
              else allGirls.push(entry);
            }
          }
        });
      });
    const boyStds = fitnessStandards[fitStatGrade]?.boy?.[fitStatItem];
    const girlStds = fitnessStandards[fitStatGrade]?.girl?.[fitStatItem];
    allBoys.sort((a, b) => (boyStds && boyStds.g < boyStds.b ? a.score - b.score : b.score - a.score));
    allGirls.sort((a, b) => (girlStds && girlStds.g < girlStds.b ? a.score - b.score : b.score - a.score));
    const all = [...allBoys, ...allGirls];
    return {
      boysTop: allBoys.slice(0, 20),
      girlsTop: allGirls.slice(0, 20),
      golds: all.filter((x) => x.status?.text?.includes("🥇")),
      silvers: all.filter((x) => x.status?.text?.includes("🥈")),
      bronzes: all.filter((x) => x.status?.text?.includes("🥉")),
    };
  };

  const getMissingTrackerData = () => {
    const tracker = [];
    const testDef = [
      ...testItems.map((t) => ({ id: `skill_${t.id}`, type: "skill", key: t.id })),
      { id: "fit_flex", type: "fitness", key: "flex" },
      { id: "fit_power", type: "fitness", key: "power" },
      { id: "fit_muscle", type: "fitness", key: "muscle" },
      { id: "fit_cardio", type: "fitness", key: "cardio" },
      { id: "swim_time", type: "swim" },
      { id: "run_time", type: "run" },
    ].find((x) => x.id === trackerTestId) || { type: "fitness", key: "flex" };

    classesList.forEach((cls) => {
      const missing = [];
      getStudents(cls).forEach((s) => {
        let isMissing = false;
        if (testDef.type === "fitness") {
          const d = (fitnessRecords[`${currentSemester}_${cls}`] || {})[s.id];
          if (!d || !d[testDef.key] || String(d[testDef.key]).trim() === "") isMissing = true;
        } else if (testDef.type === "skill") {
          const sc = testScores[`${currentSemester}_${cls}_${testDef.key}`]?.[s.id];
          if (sc === undefined || sc === null || String(sc).trim() === "") isMissing = true;
        } else if (testDef.type === "swim") {
          if (getBestTime((swimTimes[`${currentSemester}_${cls}_${swimTestItem}`] || {})[s.id]) === null)
            isMissing = true;
        } else if (testDef.type === "run") {
          if (getBestTime((runTimes[`${currentSemester}_${cls}_${runTestItem}`] || {})[s.id]) === null)
            isMissing = true;
        }
        if (isMissing) missing.push(s);
      });
      if (missing.length > 0) tracker.push({ cls, students: missing });
    });
    return tracker;
  };

  // --- 跨學期名單比對工具 ---
  const getRosterComparison = () => {
    if (!compareSemA || !compareSemB || compareSemA === compareSemB) {
      return { pairs: [], newClassesInB: [], totalMatched: 0, totalOnlyA: 0, totalOnlyB: 0 };
    }

    const yearA = parseInt(getAcademicYear(compareSemA), 10);
    const yearB = parseInt(getAcademicYear(compareSemB), 10);
    const yearDiff = !isNaN(yearA) && !isNaN(yearB) ? yearB - yearA : 0;

    // 收集兩學期有資料的班級
    const getActiveClasses = (sem) => {
      const y = getAcademicYear(sem);
      const set = new Set(classesListByYear[y] || []);
      Object.keys(studentsData).forEach((k) => {
        if (k.startsWith(`${sem}_`) && studentsData[k]?.length > 0) {
          set.add(k.slice(sem.length + 1));
        }
      });
      return sortClassNames(Array.from(set)).filter(
        (c) => getStudents(c, sem).length > 0
      );
    };

    const classesA = getActiveClasses(compareSemA);
    const classesB = getActiveClasses(compareSemB);

    // 建立 B 學期全校姓名索引，用來偵測跨班異動（轉班）
    const allBByName = {};
    classesB.forEach((clsB) => {
      getStudents(clsB, compareSemB).forEach((s) => {
        const key = String(s.name || "").trim();
        if (!key) return;
        if (!allBByName[key]) allBByName[key] = [];
        allBByName[key].push(clsB);
      });
    });

    const pairedBSet = new Set();
    const pairs = [];
    let totalMatched = 0;
    let totalOnlyA = 0;
    let totalOnlyB = 0;

    classesA.forEach((clsA) => {
      let targetClsB = clsA;
      const m = String(clsA).match(/^([789])(.*)$/);
      if (m && yearDiff !== 0) {
        const nextGrade = parseInt(m[1], 10) + yearDiff;
        if (nextGrade >= 7 && nextGrade <= 9) {
          targetClsB = `${nextGrade}${m[2]}`;
        } else {
          // 例如九年級已畢業
          return;
        }
      }

      pairedBSet.add(targetClsB);
      const listA = getStudents(clsA, compareSemA);
      const listB = getStudents(targetClsB, compareSemB);

      const usedBIds = new Set();
      const matched = [];
      const onlyInA = [];

      listA.forEach((sa) => {
        const nameA = String(sa.name || "").trim();
        let matchB = listB.find((sb) => sb.id === sa.id && !usedBIds.has(sb.id));
        let matchType = "id";
        if (!matchB && nameA) {
          matchB = listB.find(
            (sb) =>
              String(sb.name || "").trim() === nameA && !usedBIds.has(sb.id)
          );
          matchType = "name";
        }
        if (matchB) {
          usedBIds.add(matchB.id);
          matched.push({ sa, sb: matchB, matchType });
        } else {
          const movedTo = (allBByName[nameA] || []).filter((c) => c !== targetClsB);
          onlyInA.push({ ...sa, movedTo });
        }
      });

      const onlyInB = listB.filter((sb) => !usedBIds.has(sb.id));

      totalMatched += matched.length;
      totalOnlyA += onlyInA.length;
      totalOnlyB += onlyInB.length;

      pairs.push({
        clsA,
        clsB: targetClsB,
        countA: listA.length,
        countB: listB.length,
        matched,
        onlyInA,
        onlyInB,
      });
    });

    const newClassesInB = classesB
      .filter((c) => !pairedBSet.has(c))
      .map((c) => ({ cls: c, count: getStudents(c, compareSemB).length }));

    return { pairs, newClassesInB, totalMatched, totalOnlyA, totalOnlyB };
  };

  // --- 共用選手選拔模組 (游泳 / 跑步) ---
  const renderSelectionModule = (mode) => {
    const isSwim = mode === "swim";
    const dbTimes = isSwim ? swimTimes : runTimes;
    const setDbTimes = isSwim ? setSwimTimes : setRunTimes;
    const Icon = isSwim ? Droplets : Timer;
    const selClass = isSwim ? swimTestClass : runTestClass;
    const setSelClass = isSwim ? setSwimTestClass : setRunTestClass;
    const selItem = isSwim ? swimTestItem : runTestItem;
    const setSelItem = isSwim ? setSwimTestItem : setRunTestItem;
    const curTimes = isSwim ? currentSwimTimes : currentRunTimes;
    const setCurTimes = isSwim ? setCurrentSwimTimes : setCurrentRunTimes;
    const selView = isSwim ? swimSelectionView : runSelectionView;
    const setSelView = isSwim ? setSwimSelectionView : setRunSelectionView;
    const selGrade = isSwim ? swimGradeFilter : runGradeFilter;
    const setSelGrade = isSwim ? setSwimGradeFilter : setRunGradeFilter;

    const save = async () => {
      if (!selClass || !selItem) return;
      const key = `${currentSemester}_${selClass}_${selItem}`;
      const updated = { ...dbTimes, [key]: curTimes };
      setDbTimes(updated);
      const ok = await saveToCloud({ [isSwim ? "swimTimes" : "runTimes"]: updated });
      showToast(ok ? "💾 秒數儲存成功" : "⚠️ 雲端寫入失敗");
    };

    const getTop10 = (grade, isBoy) => {
      const all = [];
      Object.entries(dbTimes).forEach(([key, recs]) => {
        const [sem, cls, item] = key.split("_");
        if (sem === currentSemester && item === selItem && cls.startsWith(grade)) {
          getStudents(cls).forEach((s) => {
            if ((isBoy && s.num >= 21) || (!isBoy && s.num <= 20)) {
              const b = getBestTime(recs[s.id]);
              if (b !== null) all.push({ ...s, className: cls, bestTime: b });
            }
          });
        }
      });
      return all.sort((a, b) => a.bestTime - b.bestTime).slice(0, 10);
    };

    const top10Boys = getStudents(selClass)
      .filter((s) => s.num >= 21)
      .map((s) => ({ ...s, bestTime: getBestTime(curTimes[s.id]) }))
      .filter((s) => s.bestTime !== null)
      .sort((a, b) => a.bestTime - b.bestTime)
      .slice(0, 10);
    const top10Girls = getStudents(selClass)
      .filter((s) => s.num <= 20)
      .map((s) => ({ ...s, bestTime: getBestTime(curTimes[s.id]) }))
      .filter((s) => s.bestTime !== null)
      .sort((a, b) => a.bestTime - b.bestTime)
      .slice(0, 10);

    return (
      <div className="space-y-6">
        <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-200 flex flex-wrap justify-between items-center gap-6">
          <div className="flex flex-wrap gap-4 flex-1 items-end">
            <div className="min-w-[120px]">
              <label className="block text-sm font-black mb-2 text-slate-700">測驗班級</label>
              <select
                className="w-full p-3 border-2 rounded-xl bg-slate-50 outline-none font-black"
                value={selClass}
                onChange={(e) => {
                  setSelClass(e.target.value);
                  setSelView("input");
                }}
              >
                <option value="">選擇</option>
                {classesList.map((c) => (
                  <option key={c} value={c}>
                    {c}班
                  </option>
                ))}
              </select>
            </div>
            <div className="min-w-[180px]">
              <label className="block text-sm font-black mb-2 text-slate-700">項目名稱</label>
              <input
                type="text"
                className="w-full p-3 border-2 rounded-xl bg-slate-50 outline-none font-black"
                value={selItem}
                onChange={(e) => setSelItem(e.target.value)}
                placeholder={isSwim ? "例: 25M自由式" : "例: 100M跑"}
              />
            </div>
          </div>
          <div className="flex gap-2 bg-slate-50 p-2 rounded-2xl border border-slate-100">
            <button
              onClick={() => setSelView("input")}
              className={`px-5 py-2.5 rounded-xl font-black flex items-center gap-2 ${
                selView === "input"
                  ? isSwim
                    ? "bg-cyan-600 text-white"
                    : "bg-red-600 text-white"
                  : "text-slate-500 hover:bg-white"
              }`}
            >
              <Edit3 size={18} /> 單班輸入
            </button>
            <button
              onClick={() => setSelView("grade")}
              className={`px-5 py-2.5 rounded-xl font-black flex items-center gap-2 ${
                selView === "grade" ? "bg-yellow-500 text-white" : "text-slate-500 hover:bg-white"
              }`}
            >
              <Trophy size={18} /> 全年級排行
            </button>
            <button
              onClick={() => setSelView("excel")}
              className={`px-5 py-2.5 rounded-xl font-black flex items-center gap-2 ${
                selView === "excel" ? "bg-green-600 text-white" : "text-slate-500 hover:bg-white"
              }`}
            >
              <List size={18} /> 導出報表
            </button>
          </div>
        </div>

        {selView === "input" && selClass && selItem && (
          <div className="grid xl:grid-cols-12 gap-8">
            <div className="xl:col-span-8 bg-white rounded-[2.5rem] shadow-xl border border-slate-200 overflow-hidden">
              <div className="p-6 bg-slate-50 border-b flex justify-between items-center">
                <h3 className="font-black text-slate-800 text-2xl flex items-center gap-3">
                  <Icon className={isSwim ? "text-cyan-500" : "text-red-500"} /> {selClass}班 - {selItem}
                </h3>
                <button
                  onClick={save}
                  className={`${
                    isSwim ? "bg-cyan-600 hover:bg-cyan-700" : "bg-red-600 hover:bg-red-700"
                  } text-white px-6 py-2.5 rounded-xl font-black flex items-center gap-2`}
                >
                  <Save size={20} /> 儲存秒數
                </button>
              </div>
              <div className="p-6 overflow-x-auto">
                <table className="w-full text-center whitespace-nowrap">
                  <thead>
                    <tr className="border-b-2">
                      <th className="p-3 text-slate-400 font-black text-left">座號/姓名</th>
                      <th className="p-3 text-slate-400 font-black">第 1 次 (秒)</th>
                      <th className="p-3 text-slate-400 font-black border-r-2">第 2 次 (秒)</th>
                      <th className="p-3 text-blue-600 font-black">最佳成績</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {getStudents(selClass).map((s) => {
                      const isBoy = s.num >= 21;
                      const t = curTimes[s.id] || { t1: "", t2: "" };
                      const best = getBestTime(t);
                      return (
                        <tr key={s.id} className="hover:bg-slate-50">
                          <td className="p-3 font-black text-slate-800 text-left">
                            <span
                              className={`inline-block w-8 py-0.5 text-xs text-center rounded-lg text-white mr-3 ${
                                isBoy ? "bg-blue-400" : "bg-pink-400"
                              }`}
                            >
                              {isBoy ? "男" : "女"}
                            </span>
                            <span className="text-slate-400 mr-2">{s.num}</span>
                            {s.name}
                          </td>
                          <td className="p-3">
                            <input
                              type="number"
                              step="0.01"
                              className="w-24 p-2 text-center bg-slate-50 border rounded-xl font-black outline-none"
                              value={t.t1}
                              onChange={(e) =>
                                setCurTimes({ ...curTimes, [s.id]: { ...t, t1: e.target.value } })
                              }
                            />
                          </td>
                          <td className="p-3 border-r-2">
                            <input
                              type="number"
                              step="0.01"
                              className="w-24 p-2 text-center bg-slate-50 border rounded-xl font-black outline-none"
                              value={t.t2}
                              onChange={(e) =>
                                setCurTimes({ ...curTimes, [s.id]: { ...t, t2: e.target.value } })
                              }
                            />
                          </td>
                          <td className="p-3 font-black text-blue-600 text-xl">{best ?? "-"}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="xl:col-span-4 space-y-6">
              {[
                { title: "女生前 10 名", data: top10Girls, bg: "bg-pink-50 border-pink-100", text: "text-pink-700" },
                { title: "男生前 10 名", data: top10Boys, bg: "bg-blue-50 border-blue-100", text: "text-blue-700" },
              ].map((panel) => (
                <div key={panel.title} className={`${panel.bg} rounded-[2rem] border p-6 shadow-sm`}>
                  <h3 className={`font-black ${panel.text} text-xl mb-4 flex items-center gap-2`}>
                    <Medal size={22} /> {panel.title}
                  </h3>
                  {panel.data.length === 0 ? (
                    <div className="text-slate-400 font-bold p-4 bg-white rounded-xl text-center">尚無紀錄</div>
                  ) : (
                    panel.data.map((r, i) => (
                      <div key={r.id} className="flex justify-between items-center bg-white p-3 rounded-xl mb-2 font-black">
                        <span>
                          <span className={`text-white w-6 py-0.5 inline-block text-center rounded-md mr-2 ${i < 3 ? "bg-yellow-400" : "bg-slate-400"}`}>
                            {i + 1}
                          </span>
                          {r.num}. {r.name}
                        </span>
                        <span className={panel.text}>{r.bestTime}</span>
                      </div>
                    ))
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {selView === "grade" && selItem && (
          <div className="bg-white rounded-[2.5rem] shadow-xl border-2 border-yellow-200 p-8">
            <div className="flex flex-wrap justify-between items-center gap-4 mb-8 border-b pb-6">
              <h3 className="font-black text-yellow-900 text-2xl flex items-center gap-3">
                <Trophy className="text-yellow-500" size={32} /> {selItem} 全年級排行 ({currentSemester})
              </h3>
              <div className="flex gap-2 bg-slate-50 p-1.5 rounded-2xl border">
                {["7", "8", "9"].map((g) => (
                  <button
                    key={g}
                    onClick={() => setSelGrade(g)}
                    className={`px-5 py-2 rounded-xl font-black ${
                      selGrade === g ? "bg-yellow-500 text-white shadow" : "text-slate-500"
                    }`}
                  >
                    {g} 年級
                  </button>
                ))}
              </div>
            </div>
            <div className="grid lg:grid-cols-2 gap-8">
              {[
                { label: "女子組 Top 10", list: getTop10(selGrade, false), color: "pink" },
                { label: "男子組 Top 10", list: getTop10(selGrade, true), color: "blue" },
              ].map((grp) => (
                <div key={grp.label} className={`bg-${grp.color}-50/50 p-6 rounded-[2rem] border border-${grp.color}-100`}>
                  <h4 className={`font-black text-${grp.color}-800 text-xl mb-4`}>{grp.label}</h4>
                  {grp.list.length === 0 ? (
                    <div className="text-center text-slate-400 font-bold bg-white p-6 rounded-2xl">尚無成績紀錄</div>
                  ) : (
                    grp.list.map((r, i) => (
                      <div key={r.id} className="flex justify-between items-center bg-white p-3.5 rounded-2xl mb-2 font-black shadow-sm">
                        <span className="flex items-center gap-2">
                          <span className="w-7 h-7 inline-flex items-center justify-center rounded-lg bg-slate-800 text-white text-sm">
                            {i + 1}
                          </span>
                          <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-600">{r.className}</span>
                          {r.name}
                        </span>
                        <span className="text-xl">{r.bestTime} 秒</span>
                      </div>
                    ))
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {selView === "excel" && selClass && selItem && (
          <div className="bg-white p-8 rounded-[2.5rem] border-2 border-green-200 shadow-xl overflow-x-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-black text-green-800 text-2xl">{selClass}班 - {selItem} 測驗報表</h3>
              <button
                onClick={() => downloadTableAsExcel(`sel-excel-${mode}`, `${selClass}班_${selItem}測驗表`)}
                className="px-6 py-2.5 bg-green-600 text-white rounded-xl font-black flex items-center gap-2"
              >
                <Download size={18} /> 下載 Excel
              </button>
            </div>
            <table id={`sel-excel-${mode}`} className="w-full text-center border-collapse whitespace-nowrap">
              <thead>
                <tr className="bg-green-50 border-b-2">
                  <th className="p-3 border-r">班級</th>
                  <th className="p-3 border-r">座號</th>
                  <th className="p-3 border-r">姓名</th>
                  <th className="p-3 border-r">性別</th>
                  <th className="p-3 border-r">第1次(秒)</th>
                  <th className="p-3 border-r">第2次(秒)</th>
                  <th className="p-3">最佳成績</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {getStudents(selClass).map((s) => {
                  const t = curTimes[s.id] || { t1: "", t2: "" };
                  return (
                    <tr key={s.id}>
                      <td className="p-3 border-r">{selClass}</td>
                      <td className="p-3 border-r">{s.num}</td>
                      <td className="p-3 border-r font-black">{s.name}</td>
                      <td className="p-3 border-r">{s.num <= 20 ? "女" : "男"}</td>
                      <td className="p-3 border-r">{t.t1}</td>
                      <td className="p-3 border-r">{t.t2}</td>
                      <td className="p-3 font-black text-blue-600">{getBestTime(t) ?? ""}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  };

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-orange-500 animate-spin" />
      </div>
    );
  }

  // 學期依學年度分組
  const semestersByYear = semesterList.reduce((acc, sem) => {
    const y = getAcademicYear(sem);
    if (!acc[y]) acc[y] = [];
    acc[y].push(sem);
    return acc;
  }, {});

  const manageClassRosterInfo = getStudentsWithSource(manageClass);

  return (
    <div className="w-full min-h-screen bg-slate-50 text-slate-800 font-sans pb-16 selection:bg-orange-100">
      {/* 強制覆寫 Vite / Vercel 預設的 #root 寬度限制，確保全站滿版顯示 */}
      <style>{`
        html, body, #root {
          width: 100% !important;
          max-width: none !important;
          margin: 0 !important;
          padding: 0 !important;
          display: block !important;
        }
      `}</style>

      {/* Toast */}
      {toastMessage && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white px-8 py-4 rounded-2xl shadow-2xl flex items-center gap-3 print:hidden">
          <CheckCircle size={22} className="text-green-400" />
          <span className="font-black text-base">{toastMessage}</span>
        </div>
      )}

      {/* 自訂確認對話框 */}
      {confirmDialog.isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm print:hidden">
          <div className="bg-white p-8 rounded-[2rem] shadow-2xl max-w-sm w-full mx-4 text-center border-2 border-slate-100">
            <div className="w-14 h-14 bg-red-100 text-red-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <AlertCircle size={28} />
            </div>
            <h3 className="text-xl font-black text-slate-800 mb-2">請確認操作</h3>
            <p className="text-slate-500 font-bold mb-6 leading-relaxed">{confirmDialog.text}</p>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirmDialog({ isOpen: false, text: "", action: null })}
                className="flex-1 py-3 rounded-xl font-black text-slate-500 bg-slate-100 hover:bg-slate-200"
              >
                取消
              </button>
              <button
                onClick={() => {
                  const fn = confirmDialog.action;
                  setConfirmDialog({ isOpen: false, text: "", action: null });
                  if (fn) fn();
                }}
                className="flex-1 py-3 rounded-xl font-black text-white bg-red-500 hover:bg-red-600 shadow-md"
              >
                確定執行
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 頂部 Header */}
      <div className="w-full pt-8 pb-16 px-4 md:px-8 lg:px-10 bg-gradient-to-r from-orange-500 to-amber-500 rounded-b-[2.5rem] mb-8 print:hidden">
        <div className="w-full flex flex-col md:flex-row items-center justify-between text-white gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <Sun size={30} />
            </div>
            <div>
              <h1 className="text-3xl font-black tracking-wide">體育教學管理系統</h1>
              <div className="text-sm font-bold opacity-90 mt-1 flex items-center gap-3">
                <span>智慧校園解決方案</span>
                <span className="bg-white/20 px-2.5 py-0.5 rounded-lg text-xs">
                  {syncStatus === "synced"
                    ? "🟢 雲端已同步"
                    : syncStatus === "saving"
                    ? "🟡 雲端儲存中..."
                    : "🔴 離線暫存"}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-white/20 px-4 py-2.5 rounded-xl font-black shadow-inner">
            <span>學期切換：</span>
            <select
              className="bg-transparent outline-none font-black text-white cursor-pointer"
              value={currentSemester}
              onChange={(e) => {
                setCurrentSemester(e.target.value);
                saveToCloud({ currentSemester: e.target.value });
              }}
            >
              {Object.keys(semestersByYear)
                .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
                .map((yr) => (
                  <optgroup key={yr} label={`${yr} 學年度`} className="text-slate-800">
                    {semestersByYear[yr].map((s) => (
                      <option key={s} value={s} className="text-slate-800">
                        {s} 學期
                      </option>
                    ))}
                  </optgroup>
                ))}
            </select>
          </div>
        </div>

        {/* 雲端寫入錯誤即時診斷條 */}
        {lastSyncError && (
          <div className="w-full mt-4 bg-red-600 text-white px-5 py-3 rounded-2xl shadow-lg flex items-center justify-between gap-4 font-bold text-sm">
            <div className="flex items-center gap-2">
              <AlertCircle size={20} className="shrink-0" />
              <span>{lastSyncError}</span>
            </div>
            <button
              onClick={() => setLastSyncError("")}
              className="px-3 py-1 bg-white/20 hover:bg-white/30 rounded-lg text-xs font-black shrink-0"
            >
              關閉
            </button>
          </div>
        )}
      </div>

      {/* 主導覽與內容 */}
      <div className="w-full px-4 md:px-8 lg:px-10 -mt-12">
        <nav className="flex gap-2 mb-8 bg-white p-2 rounded-3xl shadow-xl border border-slate-100 overflow-x-auto print:hidden">
          {[
            { id: "settings", label: "系統設定", icon: Settings, color: "text-slate-600", activeBg: "bg-slate-800" },
            { id: "general", label: "一般體育", icon: Medal, color: "text-orange-600", activeBg: "bg-orange-500" },
            { id: "fitness", label: "體適能專區", icon: Activity, color: "text-rose-600", activeBg: "bg-rose-500" },
            { id: "swimming", label: "專屬游泳", icon: Droplets, color: "text-cyan-600", activeBg: "bg-cyan-500" },
            { id: "reports", label: "成績與輸出", icon: Database, color: "text-indigo-600", activeBg: "bg-indigo-500" },
          ].map((m) => (
            <button
              key={m.id}
              onClick={() => {
                setActiveTab(m.id);
                setSwimTestClass("");
                setRunTestClass("");
              }}
              className={`flex-1 min-w-[120px] flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl font-black transition-all ${
                activeTab === m.id ? `${m.activeBg} text-white shadow-lg` : `hover:bg-slate-50 ${m.color}`
              }`}
            >
              <m.icon size={20} /> {m.label}
            </button>
          ))}
        </nav>

        <main>
          {/* ========================================== */}
          {/* 1. 系統設定 */}
          {/* ========================================== */}
          {activeTab === "settings" && (
            <div className="space-y-6 print:hidden">
              <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-200">
                <h2 className="text-2xl font-black text-slate-800 mb-6 flex items-center gap-2">
                  <Settings className="text-slate-500" /> 基礎名單與學年管理
                </h2>
                <div className="grid lg:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <div className="bg-slate-50 p-5 rounded-2xl">
                      <label className="block font-black mb-3 text-slate-700">學期切換 / 新增學期</label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          className="flex-1 p-3 border rounded-xl font-bold outline-none focus:border-slate-400"
                          value={newSemesterInput}
                          onChange={(e) => setNewSemesterInput(e.target.value)}
                          placeholder="例：115-2"
                        />
                        <button
                          onClick={handleAddSemester}
                          className="px-6 bg-slate-800 text-white rounded-xl font-black hover:bg-black"
                        >
                          新增學期
                        </button>
                      </div>
                    </div>

                    <div className="bg-slate-50 p-5 rounded-2xl">
                      <div className="flex flex-wrap justify-between items-center gap-2 mb-3">
                        <label className="font-black text-slate-700">
                          【{curYear} 學年度】班級清單與順序管理
                        </label>
                        <button
                          onClick={handleSortClasses}
                          className="text-xs bg-white hover:bg-slate-800 hover:text-white text-slate-700 px-3 py-1.5 rounded-xl border border-slate-200 font-black transition-colors flex items-center gap-1 shadow-sm"
                        >
                          <ArrowUpDown size={14} /> 依編號自動排序
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-2 mb-3">
                        {classesList.map((c, idx) => (
                          <span
                            key={c}
                            className="bg-white px-2.5 py-1.5 rounded-xl border font-bold text-slate-700 flex items-center gap-1 shadow-sm"
                          >
                            <button
                              onClick={() => handleMoveClass(idx, -1)}
                              disabled={idx === 0}
                              className="p-0.5 text-slate-400 hover:text-slate-800 disabled:opacity-25"
                              title="往前移"
                            >
                              <ChevronLeft size={15} />
                            </button>
                            <span className="px-1">{c}</span>
                            <button
                              onClick={() => handleMoveClass(idx, 1)}
                              disabled={idx === classesList.length - 1}
                              className="p-0.5 text-slate-400 hover:text-slate-800 disabled:opacity-25"
                              title="往後移"
                            >
                              <ChevronRight size={15} />
                            </button>
                            <Trash2
                              size={15}
                              className="cursor-pointer text-slate-300 hover:text-red-500 ml-1"
                              onClick={() => handleRemoveClass(c)}
                            />
                          </span>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          className="flex-1 p-3 border rounded-xl font-bold outline-none focus:border-slate-400"
                          placeholder="新增班級 (例: 704)"
                          value={newClassInput}
                          onChange={(e) => setNewClassInput(e.target.value)}
                        />
                        <button
                          onClick={handleAddClass}
                          className="px-6 bg-slate-800 text-white rounded-xl font-black hover:bg-black"
                        >
                          新增班級
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-900 p-6 rounded-3xl text-white shadow-lg">
                    <label className="block font-black mb-3 text-lg flex items-center gap-2">
                      <Upload size={20} /> Excel 名單批次匯入 ({currentSemester})
                    </label>
                    <select
                      className="w-full p-3 mb-3 bg-white/10 border border-white/20 rounded-xl outline-none font-black text-white"
                      value={manageClass}
                      onChange={(e) => setManageClass(e.target.value)}
                    >
                      {classesList.map((c) => (
                        <option key={c} value={c} className="text-slate-800">
                          {c}班
                        </option>
                      ))}
                    </select>
                    <textarea
                      className="w-full h-32 p-3 bg-white/10 border border-white/20 rounded-xl mb-3 text-sm font-mono outline-none focus:border-white/50"
                      placeholder="座號 姓名 (Excel 兩欄複製貼入)"
                      value={bulkStudentInput}
                      onChange={(e) => setBulkStudentInput(e.target.value)}
                    />
                    <button
                      onClick={handleImportStudents}
                      className="w-full py-3.5 bg-orange-500 rounded-xl font-black text-lg hover:bg-orange-600 transition-colors"
                    >
                      覆蓋匯入至 {currentSemester} - {manageClass} 班
                    </button>
                  </div>
                </div>
              </div>

              {/* 直覺式跨學年升班／名單複製選擇器 */}
              <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-indigo-200">
                <div className="flex flex-wrap justify-between items-center gap-4 mb-5">
                  <div>
                    <h3 className="text-xl font-black text-indigo-900 flex items-center gap-2">
                      <RefreshCw size={22} className="text-indigo-600" /> 跨學年升班 / 名單複製選擇器
                    </h3>
                    <p className="text-sm font-bold text-slate-500 mt-1">
                      直接選擇來源學期，自行勾選並確認升班後班級名稱，保留學生編號以利串連三年成績。
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 bg-indigo-50 p-2.5 rounded-2xl border border-indigo-100">
                    <span className="text-sm font-black text-indigo-800">來源學期：</span>
                    <select
                      className="p-2 bg-white border border-indigo-200 rounded-xl font-black text-indigo-900 outline-none"
                      value={promoteSourceSem}
                      onChange={(e) => setPromoteSourceSem(e.target.value)}
                    >
                      <option value="">請選擇來源學期</option>
                      {semesterList
                        .filter((s) => s !== currentSemester)
                        .map((s) => (
                          <option key={s} value={s}>
                            {s} 學期
                          </option>
                        ))}
                    </select>
                    <ArrowRight size={18} className="text-indigo-500" />
                    <span className="px-3 py-2 bg-indigo-600 text-white rounded-xl font-black text-sm">
                      目標：{currentSemester}
                    </span>
                  </div>
                </div>

                {promoteSourceSem &&
                  (promoteRows.length === 0 ? (
                    <div className="p-6 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200 font-bold text-slate-400">
                      【{promoteSourceSem}】學期尚無已匯入的班級名單。
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {promoteRows.map((row, idx) => (
                          <div
                            key={row.srcCls}
                            className={`p-4 rounded-2xl border-2 flex items-center justify-between gap-3 ${
                              row.selected
                                ? "bg-indigo-50/40 border-indigo-300"
                                : "bg-slate-50 border-slate-100 opacity-60"
                            }`}
                          >
                            <label className="flex items-center gap-3 cursor-pointer">
                              <input
                                type="checkbox"
                                className="w-5 h-5 accent-indigo-600 cursor-pointer"
                                checked={row.selected}
                                onChange={() => {
                                  const next = [...promoteRows];
                                  next[idx] = { ...next[idx], selected: !next[idx].selected };
                                  setPromoteRows(next);
                                }}
                              />
                              <div>
                                <div className="font-black text-slate-800 text-lg">{row.srcCls} 班</div>
                                <div className="text-xs font-bold text-slate-500">共 {row.count} 人</div>
                              </div>
                            </label>
                            <ArrowRight size={18} className="text-indigo-400 shrink-0" />
                            <input
                              type="text"
                              value={row.targetCls}
                              onChange={(e) => {
                                const next = [...promoteRows];
                                next[idx] = { ...next[idx], targetCls: e.target.value };
                                setPromoteRows(next);
                              }}
                              placeholder="目標班級"
                              className="w-24 p-2 text-center bg-white border-2 border-indigo-200 rounded-xl font-black text-indigo-800 outline-none"
                            />
                          </div>
                        ))}
                      </div>
                      <div className="flex justify-end">
                        <button
                          onClick={handleExecutePromote}
                          className="px-8 py-3.5 bg-indigo-600 text-white rounded-xl font-black shadow-md hover:bg-indigo-700 flex items-center gap-2"
                        >
                          <CheckCircle size={20} /> 確認匯入所選班級至 {currentSemester}
                        </button>
                      </div>
                    </div>
                  ))}
              </div>

              {/* 跨學期名單比對檢查工具 */}
              {(() => {
                const cmp = getRosterComparison();
                return (
                  <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-teal-200 space-y-5">
                    <div className="flex flex-wrap justify-between items-center gap-4">
                      <div>
                        <h3 className="text-xl font-black text-teal-900 flex items-center gap-2">
                          <Users size={22} className="text-teal-600" /> 跨學期名單比對檢查（確認三年成績串聯）
                        </h3>
                        <p className="text-sm font-bold text-slate-500 mt-1">
                          自動比對兩學期同屆班級名單（如 701 ➔ 801），只要姓名相同即可順利串聯；若有錯字可直接在下方「名單微調區」修正。
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 bg-teal-50 p-2.5 rounded-2xl border border-teal-100">
                        <select
                          className="p-2 bg-white border border-teal-200 rounded-xl font-black text-teal-900 outline-none"
                          value={compareSemA}
                          onChange={(e) => setCompareSemA(e.target.value)}
                        >
                          <option value="">選擇舊學期</option>
                          {semesterList.map((s) => (
                            <option key={s} value={s}>
                              {s} 學期
                            </option>
                          ))}
                        </select>
                        <ArrowRight size={18} className="text-teal-500" />
                        <select
                          className="p-2 bg-white border border-teal-200 rounded-xl font-black text-teal-900 outline-none"
                          value={compareSemB}
                          onChange={(e) => setCompareSemB(e.target.value)}
                        >
                          <option value="">選擇新學期</option>
                          {semesterList.map((s) => (
                            <option key={s} value={s}>
                              {s} 學期
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {compareSemA && compareSemB && compareSemA !== compareSemB ? (
                      cmp.pairs.length === 0 ? (
                        <div className="p-6 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200 font-bold text-slate-400">
                          【{compareSemA}】尚無可比對的班級名單。
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {/* 總覽統計列 */}
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                            <div className="bg-slate-50 p-3 rounded-2xl border">
                              <div className="text-2xl font-black text-slate-800">{cmp.pairs.length}</div>
                              <div className="text-xs font-bold text-slate-500">已配對班級數</div>
                            </div>
                            <div className="bg-green-50 p-3 rounded-2xl border border-green-200">
                              <div className="text-2xl font-black text-green-600">{cmp.totalMatched}</div>
                              <div className="text-xs font-bold text-green-700">✅ 吻合可串聯人數</div>
                            </div>
                            <div className="bg-amber-50 p-3 rounded-2xl border border-amber-200">
                              <div className="text-2xl font-black text-amber-600">{cmp.totalOnlyA}</div>
                              <div className="text-xs font-bold text-amber-700">⚠️ 僅在 {compareSemA}</div>
                            </div>
                            <div className="bg-blue-50 p-3 rounded-2xl border border-blue-200">
                              <div className="text-2xl font-black text-blue-600">{cmp.totalOnlyB}</div>
                              <div className="text-xs font-bold text-blue-700">🆕 僅在 {compareSemB}</div>
                            </div>
                          </div>

                          {/* 各班比對卡片 */}
                          <div className="grid md:grid-cols-2 gap-4">
                            {cmp.pairs.map((p) => {
                              const isPerfect = p.onlyInA.length === 0 && p.onlyInB.length === 0 && p.countB > 0;
                              return (
                                <div
                                  key={`${p.clsA}_${p.clsB}`}
                                  className={`p-4 rounded-2xl border-2 space-y-3 ${
                                    isPerfect
                                      ? "bg-green-50/40 border-green-200"
                                      : "bg-amber-50/30 border-amber-200"
                                  }`}
                                >
                                  <div className="flex flex-wrap justify-between items-center gap-2">
                                    <div className="font-black text-slate-800 text-lg flex items-center gap-2">
                                      <span>{p.clsA}班 ({compareSemA})</span>
                                      <ArrowRight size={16} className="text-slate-400" />
                                      <span>{p.clsB}班 ({compareSemB})</span>
                                    </div>
                                    {isPerfect ? (
                                      <span className="text-xs font-black bg-green-500 text-white px-2.5 py-1 rounded-full">
                                        ✅ 完全吻合 ({p.matched.length}人)
                                      </span>
                                    ) : p.countB === 0 ? (
                                      <span className="text-xs font-black bg-slate-500 text-white px-2.5 py-1 rounded-full">
                                        {compareSemB} 尚無 {p.clsB} 班名單
                                      </span>
                                    ) : (
                                      <span className="text-xs font-black bg-amber-500 text-white px-2.5 py-1 rounded-full">
                                        吻合 {p.matched.length} 人 / 差異 {p.onlyInA.length + p.onlyInB.length} 人
                                      </span>
                                    )}
                                  </div>

                                  {p.onlyInA.length > 0 && (
                                    <div className="bg-white p-3 rounded-xl border border-amber-100 text-xs space-y-1.5">
                                      <div className="font-black text-amber-800">
                                        ⚠️ 僅在 {compareSemA} {p.clsA}班（可能轉出、轉班或姓名錯字）：
                                      </div>
                                      <div className="flex flex-wrap gap-1.5">
                                        {p.onlyInA.map((s) => (
                                          <span
                                            key={s.id}
                                            className="bg-amber-50 text-amber-900 px-2 py-1 rounded-lg border border-amber-200 font-bold"
                                          >
                                            {s.num}. {s.name}
                                            {s.movedTo?.length > 0 && (
                                              <span className="ml-1 text-indigo-600 font-black">
                                                (🔄 發現於 {s.movedTo.join("/")}班)
                                              </span>
                                            )}
                                          </span>
                                        ))}
                                      </div>
                                    </div>
                                  )}

                                  {p.onlyInB.length > 0 && (
                                    <div className="bg-white p-3 rounded-xl border border-blue-100 text-xs space-y-1.5">
                                      <div className="font-black text-blue-800">
                                        🆕 僅在 {compareSemB} {p.clsB}班（可能轉入或姓名錯字）：
                                      </div>
                                      <div className="flex flex-wrap gap-1.5">
                                        {p.onlyInB.map((s) => (
                                          <span
                                            key={s.id}
                                            className="bg-blue-50 text-blue-900 px-2 py-1 rounded-lg border border-blue-200 font-bold"
                                          >
                                            {s.num}. {s.name}
                                          </span>
                                        ))}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>

                          {cmp.newClassesInB.length > 0 && (
                            <div className="text-xs font-bold text-slate-500 bg-slate-50 p-3 rounded-xl border">
                              ℹ️ 【{compareSemB}】另有新進班級（如七年級新生）：
                              {cmp.newClassesInB.map((c) => `${c.cls}班(${c.count}人)`).join("、")}
                            </div>
                          )}
                        </div>
                      )
                    ) : (
                      <div className="p-4 text-center bg-slate-50 rounded-2xl text-sm font-bold text-slate-400">
                        請選擇兩個不同的學期進行比對
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* 名單微調 & 進度設定 */}
              <div className="grid lg:grid-cols-2 gap-8">
                {/* 學生名單手動修改區 */}
                <div className="bg-white rounded-[2rem] shadow-sm border border-slate-200 flex flex-col">
                  <div className="bg-slate-50 p-5 rounded-t-[2rem] border-b space-y-2">
                    <div className="flex flex-wrap justify-between items-center gap-2">
                      <h3 className="font-black text-slate-800 flex items-center gap-2">
                        <Edit3 size={20} className="text-slate-500" />
                        名單微調區：{currentSemester} - {manageClass}班
                      </h3>
                      <div className="flex gap-2 items-center">
                        <button
                          onClick={handleSortStudents}
                          className="text-xs bg-slate-200 hover:bg-slate-800 hover:text-white text-slate-700 px-3 py-1 rounded-full transition-colors font-bold flex items-center gap-1"
                        >
                          <Users size={13} /> 依座號排序
                        </button>
                        <span className="text-xs bg-slate-800 text-white px-3 py-1 rounded-full font-bold">
                          共 {manageClassRosterInfo.list.length} 人
                        </span>
                      </div>
                    </div>
                    {manageClassRosterInfo.source && (
                      <div className="text-xs font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 px-3 py-1.5 rounded-xl">
                        ✨ {manageClassRosterInfo.source}（修改後將自動儲存為本學期專屬名單）
                      </div>
                    )}
                  </div>
                  <div className="p-5 overflow-y-auto max-h-[380px]">
                    {manageClassRosterInfo.list.length > 0 ? (
                      <div className="grid gap-2.5">
                        {manageClassRosterInfo.list.map((s) => (
                          <div
                            key={s.id}
                            className="flex items-center gap-2.5 p-1.5 hover:bg-slate-50 rounded-xl"
                          >
                            <input
                              type="number"
                              className="w-16 p-2 text-center border rounded-lg outline-none font-black bg-slate-50"
                              value={s.num}
                              onChange={(e) =>
                                handleUpdateStudent(s.id, "num", e.target.value)
                              }
                            />
                            <input
                              type="text"
                              className="flex-1 p-2 border rounded-lg outline-none font-bold bg-slate-50"
                              value={s.name}
                              onChange={(e) =>
                                handleUpdateStudent(s.id, "name", e.target.value)
                              }
                            />
                            <button
                              onClick={() => handleDeleteStudent(s.id)}
                              className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg"
                            >
                              <Trash2 size={17} />
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center text-slate-400 py-8 font-bold">
                        本班尚無學生，請由上方批次匯入或下方手動新增
                      </div>
                    )}
                    <div className="flex items-center gap-2.5 p-2.5 border-2 border-dashed border-slate-200 rounded-xl mt-3">
                      <input
                        type="number"
                        placeholder="座號"
                        className="w-16 p-2 text-center border rounded-lg outline-none font-black"
                        value={newStudentNum}
                        onChange={(e) => setNewStudentNum(e.target.value)}
                      />
                      <input
                        type="text"
                        placeholder="新增姓名"
                        className="flex-1 p-2 border rounded-lg outline-none font-bold"
                        value={newStudentName}
                        onChange={(e) => setNewStudentName(e.target.value)}
                      />
                      <button
                        onClick={handleAddSingleStudent}
                        className="p-2 bg-slate-100 text-slate-600 rounded-lg font-black hover:bg-slate-800 hover:text-white transition-colors"
                      >
                        <Plus size={20} />
                      </button>
                    </div>
                  </div>
                </div>

                {/* 班際活動 & 學期獨立進度設定 */}
                <div className="space-y-6">
                  <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-200">
                    <label className="block font-black text-slate-800 flex items-center gap-2 text-lg mb-4">
                      <Star size={20} className="text-yellow-500 fill-yellow-500" />
                      班際活動清單設定
                    </label>
                    <div className="flex flex-wrap gap-2 mb-4">
                      {competitionsList.map((cmp) => (
                        <div
                          key={cmp}
                          className="flex items-center gap-1 bg-yellow-50 px-3 py-1.5 rounded-lg border border-yellow-200"
                        >
                          <span className="font-black text-yellow-800">{cmp}</span>
                          <button
                            onClick={() => handleRemoveComp(cmp)}
                            className="text-yellow-400 hover:text-red-500 ml-1"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        className="flex-1 p-3 border rounded-xl outline-none font-bold"
                        placeholder="新增活動 (例: 八年級足壘球)"
                        value={newCompInput}
                        onChange={(e) => setNewCompInput(e.target.value)}
                      />
                      <button
                        onClick={handleAddComp}
                        className="px-6 bg-yellow-500 text-white rounded-xl font-black"
                      >
                        新增
                      </button>
                    </div>
                  </div>

                  <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-200">
                    <div className="flex flex-wrap justify-between items-center gap-2 mb-4">
                      <label className="font-black text-slate-800 flex items-center gap-2 text-lg">
                        <ClipboardList size={20} className="text-blue-500" />
                        進度清單設定 ({currentSemester} 學期)
                      </label>
                      <button
                        onClick={handleCopyPrevSemesterLessons}
                        className="text-xs bg-indigo-50 text-indigo-700 hover:bg-indigo-600 hover:text-white px-3 py-1.5 rounded-xl font-black transition-colors border border-indigo-200"
                      >
                        複製前一學期進度
                      </button>
                    </div>
                    <div className="space-y-3">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="一般體育進度 (如: 排球低手)"
                          className="flex-1 p-2.5 border rounded-xl outline-none font-bold"
                          value={newLessonTitle}
                          onChange={(e) => setNewLessonTitle(e.target.value)}
                        />
                        <button
                          onClick={() => handleAddLesson("gen")}
                          className="px-5 bg-blue-500 text-white rounded-xl font-black"
                        >
                          新增
                        </button>
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="游泳課進度 (如: 捷泳打水)"
                          className="flex-1 p-2.5 border rounded-xl outline-none font-bold"
                          value={newSwimLessonTitle}
                          onChange={(e) => setNewSwimLessonTitle(e.target.value)}
                        />
                        <button
                          onClick={() => handleAddLesson("swim")}
                          className="px-5 bg-cyan-500 text-white rounded-xl font-black"
                        >
                          新增
                        </button>
                      </div>
                      <div className="max-h-[280px] overflow-y-auto space-y-2 pt-3 border-t">
                        {getLessons().map((l, idx, arr) => {
                          const isEditing =
                            editingLesson?.id === l.id &&
                            editingLesson?.type === "gen";
                          return (
                            <div
                              key={l.id}
                              className="flex justify-between items-center gap-2 p-2.5 bg-slate-50 rounded-xl border"
                            >
                              {isEditing ? (
                                <div className="flex items-center gap-2 flex-1">
                                  <span className="bg-blue-100 text-blue-700 text-xs px-2 py-0.5 rounded font-black shrink-0">
                                    體育
                                  </span>
                                  <input
                                    type="text"
                                    autoFocus
                                    className="flex-1 px-2.5 py-1.5 bg-white border-2 border-blue-400 rounded-lg font-bold outline-none text-sm"
                                    value={editingLesson.title}
                                    onChange={(e) =>
                                      setEditingLesson({
                                        ...editingLesson,
                                        title: e.target.value,
                                      })
                                    }
                                    onKeyDown={(e) => {
                                      if (e.key === "Enter") handleSaveEditLesson();
                                      if (e.key === "Escape") setEditingLesson(null);
                                    }}
                                  />
                                  <button
                                    onClick={handleSaveEditLesson}
                                    className="p-1.5 bg-green-500 text-white rounded-lg hover:bg-green-600"
                                    title="儲存修改"
                                  >
                                    <Check size={16} />
                                  </button>
                                  <button
                                    onClick={() => setEditingLesson(null)}
                                    className="p-1.5 bg-slate-200 text-slate-600 rounded-lg hover:bg-slate-300"
                                    title="取消"
                                  >
                                    <X size={16} />
                                  </button>
                                </div>
                              ) : (
                                <>
                                  <div className="flex items-center min-w-0">
                                    <span className="bg-blue-100 text-blue-700 text-xs px-2 py-0.5 rounded mr-2 font-black shrink-0">
                                      體育
                                    </span>
                                    <span className="font-bold truncate">
                                      {l.title}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-1 shrink-0">
                                    <button
                                      onClick={() => handleMoveLesson(idx, -1, "gen")}
                                      disabled={idx === 0}
                                      className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-25"
                                      title="上移"
                                    >
                                      <ChevronUp size={16} />
                                    </button>
                                    <button
                                      onClick={() => handleMoveLesson(idx, 1, "gen")}
                                      disabled={idx === arr.length - 1}
                                      className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-25"
                                      title="下移"
                                    >
                                      <ChevronDown size={16} />
                                    </button>
                                    <button
                                      onClick={() => handleStartEditLesson(l, "gen")}
                                      className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
                                      title="修改名稱"
                                    >
                                      <Edit3 size={15} />
                                    </button>
                                    <button
                                      onClick={() => handleRemoveLesson(l.id, "gen")}
                                      className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg"
                                      title="刪除"
                                    >
                                      <Trash2 size={15} />
                                    </button>
                                  </div>
                                </>
                              )}
                            </div>
                          );
                        })}
                        {getSwimLessons().map((sl, idx, arr) => {
                          const isEditing =
                            editingLesson?.id === sl.id &&
                            editingLesson?.type === "swim";
                          return (
                            <div
                              key={sl.id}
                              className="flex justify-between items-center gap-2 p-2.5 bg-slate-50 rounded-xl border"
                            >
                              {isEditing ? (
                                <div className="flex items-center gap-2 flex-1">
                                  <span className="bg-cyan-100 text-cyan-700 text-xs px-2 py-0.5 rounded font-black shrink-0">
                                    游泳
                                  </span>
                                  <input
                                    type="text"
                                    autoFocus
                                    className="flex-1 px-2.5 py-1.5 bg-white border-2 border-cyan-400 rounded-lg font-bold outline-none text-sm"
                                    value={editingLesson.title}
                                    onChange={(e) =>
                                      setEditingLesson({
                                        ...editingLesson,
                                        title: e.target.value,
                                      })
                                    }
                                    onKeyDown={(e) => {
                                      if (e.key === "Enter") handleSaveEditLesson();
                                      if (e.key === "Escape") setEditingLesson(null);
                                    }}
                                  />
                                  <button
                                    onClick={handleSaveEditLesson}
                                    className="p-1.5 bg-green-500 text-white rounded-lg hover:bg-green-600"
                                    title="儲存修改"
                                  >
                                    <Check size={16} />
                                  </button>
                                  <button
                                    onClick={() => setEditingLesson(null)}
                                    className="p-1.5 bg-slate-200 text-slate-600 rounded-lg hover:bg-slate-300"
                                    title="取消"
                                  >
                                    <X size={16} />
                                  </button>
                                </div>
                              ) : (
                                <>
                                  <div className="flex items-center min-w-0">
                                    <span className="bg-cyan-100 text-cyan-700 text-xs px-2 py-0.5 rounded mr-2 font-black shrink-0">
                                      游泳
                                    </span>
                                    <span className="font-bold truncate">
                                      {sl.title}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-1 shrink-0">
                                    <button
                                      onClick={() => handleMoveLesson(idx, -1, "swim")}
                                      disabled={idx === 0}
                                      className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-25"
                                      title="上移"
                                    >
                                      <ChevronUp size={16} />
                                    </button>
                                    <button
                                      onClick={() => handleMoveLesson(idx, 1, "swim")}
                                      disabled={idx === arr.length - 1}
                                      className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-25"
                                      title="下移"
                                    >
                                      <ChevronDown size={16} />
                                    </button>
                                    <button
                                      onClick={() => handleStartEditLesson(sl, "swim")}
                                      className="p-1.5 text-slate-400 hover:text-cyan-600 hover:bg-cyan-50 rounded-lg"
                                      title="修改名稱"
                                    >
                                      <Edit3 size={15} />
                                    </button>
                                    <button
                                      onClick={() => handleRemoveLesson(sl.id, "swim")}
                                      className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg"
                                      title="刪除"
                                    >
                                      <Trash2 size={15} />
                                    </button>
                                  </div>
                                </>
                              )}
                            </div>
                          );
                        })}
                        {getLessons().length === 0 && getSwimLessons().length === 0 && (
                          <div className="text-center text-slate-400 text-sm font-bold py-4">
                            本學期尚未建立進度單元
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 一般專項測驗設定 */}
              <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-purple-200">
                <h2 className="text-2xl font-black mb-5 flex items-center gap-2">
                  <Award className="text-purple-500" /> 一般專項測驗設定 (不含體適能)
                </h2>
                <div className="bg-purple-50/50 p-5 rounded-3xl border border-purple-100 mb-6 space-y-4">
                  <div className="flex flex-wrap gap-3">
                    <select
                      className="p-3 border rounded-xl font-black bg-white"
                      value={newTest.category}
                      onChange={(e) => setNewTest({ ...newTest, category: e.target.value })}
                    >
                      {TEST_CATEGORIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                    <input
                      type="text"
                      className="flex-1 min-w-[200px] p-3 border rounded-xl font-black"
                      placeholder="測驗名稱 (如: 籃球三步上籃)"
                      value={newTest.name}
                      onChange={(e) => setNewTest({ ...newTest, name: e.target.value })}
                    />
                    <select
                      className="p-3 border rounded-xl font-black bg-white"
                      value={newTest.type}
                      onChange={(e) => setNewTest({ ...newTest, type: e.target.value })}
                    >
                      <option value="medal">🥇金銀銅判定</option>
                      <option value="pass">✅及格制判定</option>
                      <option value="raw">🔢純數值給分</option>
                    </select>
                  </div>

                  {newTest.type === "medal" && (
                    <div className="grid md:grid-cols-2 gap-4">
                      {[
                        { label: "男生標準", keys: ["gBoy", "sBoy", "bBoy"], bg: "bg-blue-50/60 border-blue-100" },
                        { label: "女生標準", keys: ["gGirl", "sGirl", "bGirl"], bg: "bg-pink-50/60 border-pink-100" },
                      ].map((g) => (
                        <div key={g.label} className={`${g.bg} p-4 rounded-2xl border`}>
                          <div className="font-black text-slate-700 mb-3">{g.label}</div>
                          <div className="grid grid-cols-3 gap-2">
                            {["🥇金", "🥈銀", "🥉銅"].map((m, i) => (
                              <input
                                key={m}
                                type="number"
                                placeholder={m}
                                className="p-2 border rounded-lg text-center font-black bg-white"
                                value={newTest[g.keys[i]]}
                                onChange={(e) => setNewTest({ ...newTest, [g.keys[i]]: e.target.value })}
                              />
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {newTest.type === "pass" && (
                    <div className="grid md:grid-cols-2 gap-4">
                      <input
                        type="number"
                        placeholder="男生及格線"
                        className="p-3 border rounded-xl font-black bg-white"
                        value={newTest.passBoy}
                        onChange={(e) => setNewTest({ ...newTest, passBoy: e.target.value })}
                      />
                      <input
                        type="number"
                        placeholder="女生及格線"
                        className="p-3 border rounded-xl font-black bg-white"
                        value={newTest.passGirl}
                        onChange={(e) => setNewTest({ ...newTest, passGirl: e.target.value })}
                      />
                    </div>
                  )}

                  <div className="flex justify-end">
                    <button
                      onClick={handleAddTest}
                      className="px-8 py-3 bg-purple-600 text-white rounded-xl font-black shadow hover:bg-purple-700 flex items-center gap-2"
                    >
                      <Save size={18} /> 儲存測驗設定
                    </button>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {testItems
                    .filter((t) => !t.category.includes("體適能"))
                    .map((t) => (
                      <div key={t.id} className="p-4 border-2 rounded-2xl bg-white flex justify-between items-start">
                        <div>
                          <span className="bg-purple-100 text-purple-800 text-xs px-2 py-0.5 rounded font-black">
                            {t.category}
                          </span>
                          <h4 className="font-black text-lg mt-1">{t.name}</h4>
                          <div className="text-xs text-slate-400 font-bold mt-1">
                            {t.type === "medal" ? "金銀銅制" : t.type === "pass" ? "及格制" : "純數值"}
                          </div>
                        </div>
                        <button
                          onClick={() =>
                            setConfirmDialog({
                              isOpen: true,
                              text: `確定要刪除「${t.name}」測驗嗎？`,
                              action: () => {
                                const u = testItems.filter((x) => x.id !== t.id);
                                setTestItems(u);
                                saveToCloud({ testItems: u });
                              },
                            })
                          }
                          className="text-slate-300 hover:text-red-500 p-1"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}

          {/* ========================================== */}
          {/* 2. 一般體育 */}
          {/* ========================================== */}
          {activeTab === "general" && (
            <div className="space-y-6">
              <div className="flex flex-wrap gap-2 p-2 rounded-3xl shadow-sm bg-white print:hidden border border-slate-200">
                {[
                  { id: "attendance", label: "點名與分組", icon: ClipboardList, color: "text-orange-600", active: "bg-orange-500 text-white" },
                  { id: "selection", label: "田徑接力選拔", icon: Timer, color: "text-red-600", active: "bg-red-500 text-white" },
                  { id: "grading", label: "專項技能測驗", icon: Award, color: "text-blue-600", active: "bg-blue-500 text-white" },
                  { id: "bonus", label: "平時加分", icon: Plus, color: "text-green-600", active: "bg-green-500 text-white" },
                  { id: "competitions", label: "班際活動", icon: Star, color: "text-yellow-600", active: "bg-yellow-500 text-white" },
                  { id: "notes", label: "班級備忘錄", icon: FileText, color: "text-purple-600", active: "bg-purple-500 text-white" },
                  { id: "overview", label: "授課進度表", icon: LayoutGrid, color: "text-indigo-600", active: "bg-indigo-500 text-white" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setGenSubTab(tab.id)}
                    className={`flex-1 min-w-[110px] flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-black transition-all ${
                      genSubTab === tab.id ? `${tab.active} shadow-md` : `hover:bg-slate-50 ${tab.color}`
                    }`}
                  >
                    <tab.icon size={18} /> {tab.label}
                  </button>
                ))}
              </div>

              {genSubTab === "attendance" && (
                <div className="space-y-6">
                  <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-200 flex flex-wrap gap-4 items-end">
                    <div className="flex-1 min-w-[120px]">
                      <label className="block text-sm font-black text-slate-500 mb-2">班級</label>
                      <select
                        className="w-full p-3 border-2 border-slate-100 rounded-xl bg-slate-50 font-black text-lg"
                        value={attClass}
                        onChange={(e) => {
                          setAttClass(e.target.value);
                          setGroups(null);
                        }}
                      >
                        <option value="">請選擇</option>
                        {classesList.map((c) => (
                          <option key={c} value={c}>{c}班</option>
                        ))}
                      </select>
                    </div>
                    <div className="flex-1 min-w-[140px]">
                      <label className="block text-sm font-black text-slate-500 mb-2">上課日期</label>
                      <input
                        type="date"
                        className="w-full p-3 border-2 border-slate-100 rounded-xl bg-slate-50 font-black text-lg"
                        value={attDate}
                        onChange={(e) => setAttDate(e.target.value)}
                      />
                    </div>
                    <div className="flex-[2] min-w-[200px]">
                      <label className="block text-sm font-black text-slate-500 mb-2">進度單元 ({currentSemester})</label>
                      <select
                        className="w-full p-3 border-2 border-slate-100 rounded-xl bg-slate-50 font-black text-lg"
                        value={attLesson}
                        onChange={(e) => setAttLesson(e.target.value)}
                      >
                        <option value="">選擇進度</option>
                        {getLessons().map((l) => (
                          <option key={l.id} value={l.id}>{l.title}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {attClass && attLesson &&
                    (getStudents(attClass).length === 0 ? (
                      <div className="p-10 bg-amber-50 rounded-[2rem] border-2 border-amber-200 text-center space-y-4">
                        <AlertCircle className="w-14 h-14 text-amber-500 mx-auto" />
                        <h3 className="text-xl font-black text-amber-900">【{attClass} 班】尚未建立學生名單</h3>
                        <button
                          onClick={() => {
                            setActiveTab("settings");
                            setManageClass(attClass);
                          }}
                          className="px-6 py-3 bg-slate-800 text-white rounded-xl font-black"
                        >
                          前往系統設定匯入
                        </button>
                      </div>
                    ) : (
                      <div className="bg-white rounded-[2.5rem] shadow-xl border border-slate-200 overflow-hidden">
                        <div className="p-6 bg-gradient-to-r from-orange-50 to-amber-50 border-b flex flex-wrap justify-between items-center gap-4">
                          <h3 className="font-black text-slate-800 text-2xl flex items-center gap-3">
                            <span className="bg-orange-500 text-white px-4 py-1 rounded-xl">{attClass}班</span>
                            {getLessons().find((l) => l.id === attLesson)?.title}
                            <span className="text-base text-orange-600">({attDate})</span>
                          </h3>
                          <div className="flex flex-wrap items-center gap-2 bg-white p-2 rounded-2xl border">
                            <select
                              className="p-2 font-black bg-slate-50 rounded-xl"
                              value={groupMode}
                              onChange={(e) => setGroupMode(e.target.value)}
                            >
                              <option value="groups">分成幾組</option>
                              <option value="size">每組幾人</option>
                            </select>
                            <input
                              type="number"
                              className="w-16 p-2 text-center bg-slate-50 border rounded-xl font-black"
                              value={groupParam}
                              onChange={(e) => setGroupParam(e.target.value)}
                            />
                            <button
                              onClick={handleRandomGrouping}
                              className="bg-orange-100 text-orange-700 px-4 py-2 rounded-xl font-black hover:bg-orange-500 hover:text-white flex items-center gap-1.5"
                            >
                              <Dices size={18} /> 隨機分組
                            </button>
                          </div>
                        </div>

                        {groups && (
                          <div className="p-6 bg-slate-50 border-b grid grid-cols-2 lg:grid-cols-4 gap-4">
                            {groups.map((grp, idx) => (
                              <div key={idx} className="bg-white p-4 rounded-2xl border">
                                <div className="text-xs font-black text-white bg-slate-800 inline-block px-3 py-1 rounded-lg mb-2">
                                  第 {idx + 1} 組
                                </div>
                                <div className="flex flex-wrap gap-1.5">
                                  {grp.map((s) => (
                                    <span key={s.id} className="bg-orange-50 text-orange-800 text-xs px-2 py-1 rounded-lg font-black">
                                      {s.num} {s.name}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="divide-y divide-slate-100">
                          {getStudents(attClass).map((student) => {
                            const historyDates = getLeaveHistory(genRecords, attClass, attDate, student.id);
                            return (
                              <div key={student.id} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:bg-orange-50/20">
                                <div className="flex items-center gap-3">
                                  <span className="w-10 h-10 rounded-xl flex items-center justify-center font-black bg-slate-100 text-slate-600">
                                    {student.num}
                                  </span>
                                  <span className="font-black text-lg">{student.name}</span>
                                </div>
                                <div className="flex flex-wrap items-center gap-3">
                                  {currentGenAtt[student.id] && currentGenAtt[student.id] !== "出席" && (
                                    <span className="text-xs font-bold bg-orange-50 text-orange-700 px-3 py-1 rounded-xl border border-orange-200">
                                      歷史請假：{historyDates.length ? historyDates.join(", ") : "無"}
                                    </span>
                                  )}
                                  <div className="flex flex-wrap gap-1.5 bg-slate-50 p-1.5 rounded-2xl border">
                                    {GEN_STATUSES.map((st) => {
                                      const active = (currentGenAtt[student.id] || "出席") === st;
                                      return (
                                        <button
                                          key={st}
                                          onClick={() => setCurrentGenAtt({ ...currentGenAtt, [student.id]: st })}
                                          className={`px-4 py-2 rounded-xl text-sm font-black transition-all ${
                                            active
                                              ? st === "出席"
                                                ? "bg-green-500 text-white shadow"
                                                : st === "休息"
                                                ? "bg-orange-500 text-white shadow"
                                                : "bg-red-500 text-white shadow"
                                              : "text-slate-500 hover:bg-white"
                                          }`}
                                        >
                                          {st}
                                        </button>
                                      );
                                    })}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                        <div className="p-6 bg-slate-50 flex justify-end">
                          <button
                            onClick={saveGenLesson}
                            className="flex items-center gap-2 px-10 py-3.5 bg-green-600 text-white rounded-2xl font-black shadow-lg hover:bg-green-700 text-lg"
                          >
                            <Save size={22} /> 儲存點名紀錄
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              )}

              {genSubTab === "selection" && renderSelectionModule("run")}

              {genSubTab === "grading" && (
                <div className="space-y-6">
                  <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-blue-100 flex flex-wrap gap-4 items-end">
                    <div className="flex-1 min-w-[140px]">
                      <label className="block text-sm font-black text-blue-900 mb-2">測驗班級</label>
                      <select
                        className="w-full p-3 border-2 border-blue-50 rounded-xl bg-blue-50/50 font-black text-lg"
                        value={gradClass}
                        onChange={(e) => setGradClass(e.target.value)}
                      >
                        <option value="">選擇班級</option>
                        {classesList.map((c) => (
                          <option key={c} value={c}>{c}班</option>
                        ))}
                      </select>
                    </div>
                    <div className="flex-[2] min-w-[200px]">
                      <label className="block text-sm font-black text-blue-900 mb-2">專項技能項目</label>
                      <select
                        className="w-full p-3 border-2 border-blue-50 rounded-xl bg-blue-50/50 font-black text-lg"
                        value={gradTest}
                        onChange={(e) => setGradTest(e.target.value)}
                      >
                        <option value="">選擇項目</option>
                        {testItems
                          .filter((t) => !t.category.includes("體適能"))
                          .map((t) => (
                            <option key={t.id} value={t.id}>{t.category} - {t.name}</option>
                          ))}
                      </select>
                    </div>
                  </div>

                  {gradClass && gradTest && (
                    <div className="bg-white rounded-[2rem] shadow-xl border border-blue-100 overflow-hidden">
                      <div className="p-6 bg-blue-50 border-b flex justify-between items-center">
                        <h3 className="font-black text-blue-900 text-2xl">
                          {gradClass}班 - {testItems.find((t) => t.id === gradTest)?.name}
                        </h3>
                        <button
                          onClick={saveScores}
                          className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-xl font-black shadow"
                        >
                          <Save size={20} /> 儲存技能成績
                        </button>
                      </div>
                      <div className="grid md:grid-cols-2 lg:grid-cols-3 divide-y md:divide-x border-b">
                        {getStudents(gradClass).map((s) => {
                          const score = currentScores[s.id] || "";
                          const isBoy = s.num >= 21;
                          const disp = getScoreDisplay(gradTest, score, isBoy);
                          return (
                            <div key={s.id} className="p-4 flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <span className={`w-9 h-9 rounded-xl flex items-center justify-center font-black text-white ${isBoy ? "bg-blue-400" : "bg-pink-400"}`}>
                                  {s.num}
                                </span>
                                <span className="font-black">{s.name}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <input
                                  type="number"
                                  step="0.1"
                                  className="w-20 p-2 text-center bg-slate-50 border rounded-lg font-black text-lg"
                                  value={score}
                                  onChange={(e) => setCurrentScores({ ...currentScores, [s.id]: e.target.value })}
                                />
                                <span className={`w-16 text-center text-xs ${disp?.class || ""}`}>{disp?.text || ""}</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {genSubTab === "bonus" && (
                <div className="space-y-6">
                  <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-green-100">
                    <label className="block text-sm font-black text-green-800 mb-2">登記班級</label>
                    <select
                      className="w-full max-w-xs p-3 border-2 border-green-50 rounded-xl bg-green-50/50 font-black text-lg"
                      value={bonusClass}
                      onChange={(e) => setBonusClass(e.target.value)}
                    >
                      <option value="">選擇班級</option>
                      {classesList.map((c) => (
                        <option key={c} value={c}>{c}班</option>
                      ))}
                    </select>
                  </div>
                  {bonusClass && (
                    <div className="bg-white rounded-[2rem] shadow-xl border border-green-100 overflow-hidden">
                      <div className="p-6 bg-green-50 border-b flex justify-between items-center">
                        <h3 className="font-black text-green-900 text-2xl">{bonusClass}班 平時加扣分</h3>
                        <button onClick={saveBonus} className="px-6 py-2.5 bg-green-600 text-white rounded-xl font-black flex items-center gap-2">
                          <Save size={18} /> 儲存加分
                        </button>
                      </div>
                      <div className="grid md:grid-cols-2 lg:grid-cols-3 divide-y md:divide-x">
                        {getStudents(bonusClass).map((s) => {
                          const val = (bonusRecords[`${currentSemester}_${bonusClass}`] || {})[s.id] || 0;
                          return (
                            <div key={s.id} className="p-4 flex items-center justify-between">
                              <span className="font-black">
                                <span className="text-slate-400 mr-2">{s.num}.</span>
                                {s.name}
                              </span>
                              <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-xl border">
                                <button onClick={() => handleBonusChange(s.id, val - 1)} className="w-8 h-8 rounded-lg bg-white font-black hover:text-red-500">-1</button>
                                <input
                                  type="number"
                                  value={val}
                                  onChange={(e) => handleBonusChange(s.id, parseInt(e.target.value, 10) || 0)}
                                  className="w-12 text-center bg-transparent font-black text-green-600 text-lg"
                                />
                                <button onClick={() => handleBonusChange(s.id, val + 1)} className="w-8 h-8 rounded-lg bg-white font-black hover:text-green-600">+1</button>
                                <button onClick={() => handleBonusChange(s.id, val + 5)} className="w-10 h-8 rounded-lg bg-green-100 text-green-700 font-black">+5</button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {genSubTab === "competitions" && (
                <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-yellow-200 space-y-6">
                  <div className="flex flex-wrap gap-4">
                    <select
                      className="flex-1 p-3.5 border-2 border-yellow-100 rounded-xl bg-yellow-50/50 font-black text-lg"
                      value={compClass}
                      onChange={(e) => setCompClass(e.target.value)}
                    >
                      <option value="">選擇班級</option>
                      {classesList.map((c) => (
                        <option key={c} value={c}>{c}班</option>
                      ))}
                    </select>
                    <select
                      className="flex-[2] p-3.5 border-2 border-yellow-100 rounded-xl bg-yellow-50/50 font-black text-lg"
                      value={compItem}
                      onChange={(e) => setCompItem(e.target.value)}
                    >
                      <option value="">選擇班際活動</option>
                      {competitionsList.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  {compClass && compItem && (
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3">
                      {getStudents(compClass).map((s) => {
                        const isPart = (compRecords[`${currentSemester}_${s.id}`] || []).includes(compItem);
                        return (
                          <button
                            key={s.id}
                            onClick={() => toggleComp(s.id, compItem)}
                            className={`p-4 rounded-2xl border-2 flex flex-col items-center gap-2 transition-all ${
                              isPart ? "bg-amber-50 border-amber-400 shadow-md" : "bg-slate-50 border-transparent hover:bg-white"
                            }`}
                          >
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black ${isPart ? "bg-amber-400 text-white" : "bg-white text-slate-400"}`}>
                              {isPart ? <CheckCircle size={20} /> : s.num}
                            </div>
                            <span className="font-black">{s.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {genSubTab === "notes" && (
                <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-purple-200 space-y-6">
                  <div className="flex justify-between items-center gap-4">
                    <select
                      className="w-60 p-3.5 border-2 border-purple-100 rounded-xl bg-purple-50/50 font-black text-lg"
                      value={noteClass}
                      onChange={(e) => setNoteClass(e.target.value)}
                    >
                      <option value="">選擇班級</option>
                      {classesList.map((c) => (
                        <option key={c} value={c}>{c}班</option>
                      ))}
                    </select>
                    {noteClass && (
                      <button onClick={saveClassNote} className="px-6 py-3 bg-purple-600 text-white rounded-xl font-black flex items-center gap-2">
                        <Save size={18} /> 儲存備忘錄
                      </button>
                    )}
                  </div>
                  {noteClass && (
                    <textarea
                      className="w-full h-64 p-5 bg-purple-50/30 border-2 border-purple-100 rounded-2xl outline-none focus:border-purple-400 text-lg font-bold resize-none"
                      placeholder="記錄班級特殊狀況、受傷名單或提醒事項..."
                      value={currentNote}
                      onChange={(e) => setCurrentNote(e.target.value)}
                    />
                  )}
                </div>
              )}

              {genSubTab === "overview" && (
                <div className="bg-white rounded-[2.5rem] shadow-xl border border-slate-200 overflow-hidden">
                  <div className="p-6 border-b bg-slate-50">
                    <h3 className="font-black text-2xl flex items-center gap-2">
                      <LayoutGrid className="text-indigo-500" /> 一般體育授課進度矩陣 ({currentSemester})
                    </h3>
                  </div>
                  <div className="p-6 overflow-x-auto">
                    <table className="w-full text-center border-collapse">
                      <thead>
                        <tr>
                          <th className="p-3 border-b-2 text-left text-slate-500">單元進度 \ 班級</th>
                          {classesList.map((c) => (
                            <th key={c} className="p-3 border-b-2 font-black text-indigo-700">{c}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {getLessons().map((lesson, idx) => (
                          <tr key={lesson.id}>
                            <td className="p-4 text-left font-black border-r">
                              <span className="text-slate-400 mr-2">{idx + 1}.</span>
                              {lesson.title}
                            </td>
                            {classesList.map((c) => {
                              const done = Object.keys(genRecords).some(
                                (k) => k.startsWith(`${currentSemester}_${c}_`) && k.endsWith(`_${lesson.id}`)
                              );
                              return (
                                <td key={c} className="p-4 border-r last:border-0">
                                  {done ? <CheckCircle className="mx-auto text-green-500" size={24} /> : <span className="text-slate-200">-</span>}
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ========================================== */}
          {/* 3. 體適能專區 */}
          {/* ========================================== */}
          {activeTab === "fitness" && (
            <div className="space-y-6">
              <div className="flex flex-wrap gap-2 p-2 rounded-3xl shadow-sm bg-white border border-slate-200">
                {[
                  { id: "input", label: "成績登記與匯入", icon: Activity, color: "text-rose-600", active: "bg-rose-500 text-white" },
                  { id: "stats", label: "統計與排行", icon: BarChart3, color: "text-yellow-600", active: "bg-yellow-500 text-white" },
                  { id: "standards", label: "體適能標準後台", icon: SlidersHorizontal, color: "text-pink-600", active: "bg-pink-500 text-white" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setFitSubTab(tab.id)}
                    className={`flex-1 min-w-[140px] flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-black ${
                      fitSubTab === tab.id ? `${tab.active} shadow-md` : `hover:bg-slate-50 ${tab.color}`
                    }`}
                  >
                    <tab.icon size={18} /> {tab.label}
                  </button>
                ))}
              </div>

              {fitSubTab === "input" && (
                <div className="bg-white p-6 md:p-8 rounded-[2.5rem] shadow-xl border border-rose-100">
                  <div className="flex flex-wrap items-center justify-between gap-4 mb-6 border-b pb-5">
                    <h2 className="text-2xl font-black text-rose-900 flex items-center gap-3">
                      <Activity className="text-rose-500" /> 體適能成績輸入 ({currentSemester})
                    </h2>
                    <div className="flex gap-3">
                      <select
                        className="p-3 bg-rose-50 border border-rose-200 rounded-xl font-black text-rose-800"
                        value={fitClass}
                        onChange={(e) => setFitClass(e.target.value)}
                      >
                        <option value="">選擇評分班級</option>
                        {classesList.map((c) => (
                          <option key={c} value={c}>{c}班</option>
                        ))}
                      </select>
                      {fitClass && (
                        <button
                          onClick={async () => {
                            const key = `${currentSemester}_${fitClass}`;
                            const u = { ...fitnessRecords, [key]: currentFitData };
                            setFitnessRecords(u);
                            const ok = await saveToCloud({ fitnessRecords: { [key]: currentFitData } }, { fitnessRecords: u });
                            showToast(ok ? "💾 體適能成績儲存成功！" : "⚠️ 雲端寫入失敗");
                          }}
                          className="px-6 py-3 bg-rose-600 text-white rounded-xl font-black shadow flex items-center gap-2"
                        >
                          <Save size={18} /> 儲存本班成績
                        </button>
                      )}
                    </div>
                  </div>

                  {fitClass ? (
                    <div className="grid lg:grid-cols-4 gap-6">
                      <div className="lg:col-span-3 overflow-x-auto border rounded-3xl">
                        <table className="w-full text-center whitespace-nowrap">
                          <thead>
                            <tr className="bg-slate-50 border-b">
                              <th className="p-4 text-left font-black border-r">學生</th>
                              <th className="p-4 font-black text-rose-800 border-r">坐姿體前彎</th>
                              <th className="p-4 font-black text-rose-800 border-r">立定跳遠</th>
                              <th className="p-4 font-black text-rose-800 border-r">仰臥起坐</th>
                              <th className="p-4 font-black text-rose-800">心肺耐力</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y">
                            {getStudents(fitClass).map((s) => {
                              const data = currentFitData[s.id] || { flex: "", power: "", muscle: "", cardio: "" };
                              const isBoy = s.num >= 21;
                              const grade = fitClass.charAt(0);
                              return (
                                <tr key={s.id} className="hover:bg-rose-50/30">
                                  <td className="p-3 text-left font-black border-r">
                                    <span className="text-slate-400 mr-2">{s.num}.</span>
                                    {s.name}
                                    <span className={`ml-2 px-1.5 py-0.5 rounded text-xs text-white ${isBoy ? "bg-blue-400" : "bg-pink-400"}`}>
                                      {isBoy ? "男" : "女"}
                                    </span>
                                  </td>
                                  {["flex", "power", "muscle", "cardio"].map((f) => {
                                    const st = getFitStatus(f, data[f], isBoy, grade);
                                    return (
                                      <td key={f} className="p-2.5 border-r last:border-0">
                                        <div className="flex items-center justify-center gap-1.5">
                                          <input
                                            type="number"
                                            step="0.1"
                                            className="w-20 p-2 text-center border rounded-xl font-black"
                                            value={data[f]}
                                            onChange={(e) =>
                                              setCurrentFitData({
                                                ...currentFitData,
                                                [s.id]: { ...data, [f]: e.target.value },
                                              })
                                            }
                                          />
                                          <span className={`w-16 text-xs ${st?.class || "text-slate-300"}`}>
                                            {st?.text || "-"}
                                          </span>
                                        </div>
                                      </td>
                                    );
                                  })}
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>

                      <div className="space-y-4">
                        <div className="bg-slate-900 p-5 rounded-3xl text-white">
                          <div className="font-black mb-2 flex items-center gap-2">
                            <Upload size={18} className="text-rose-400" /> Excel 批次匯入
                          </div>
                          <p className="text-xs text-slate-400 mb-3">座號 | 前彎 | 跳遠 | 仰臥 | 心肺</p>
                          <textarea
                            className="w-full h-40 bg-white/10 border border-white/20 rounded-xl p-3 text-xs font-mono mb-3"
                            placeholder="1 35 180 40 45"
                            value={bulkFitInput}
                            onChange={(e) => setBulkFitInput(e.target.value)}
                          />
                          <button onClick={handleFitnessImport} className="w-full py-3 bg-rose-500 rounded-xl font-black">
                            解析匯入
                          </button>
                        </div>
                        <button
                          onClick={() => downloadTableAsExcel("temp-fit-table", `體適能_${currentSemester}_${fitClass}`)}
                          className="w-full py-3.5 bg-green-600 text-white rounded-2xl font-black flex items-center justify-center gap-2"
                        >
                          <Download size={18} /> 下載本班 Excel
                        </button>
                        <table id="temp-fit-table" className="hidden">
                          <thead>
                            <tr><th>座號</th><th>姓名</th><th>坐姿體前彎</th><th>立定跳遠</th><th>仰臥起坐</th><th>心肺耐力</th></tr>
                          </thead>
                          <tbody>
                            {getStudents(fitClass).map((s) => {
                              const d = currentFitData[s.id] || {};
                              return (
                                <tr key={s.id}>
                                  <td>{s.num}</td><td>{s.name}</td><td>{d.flex || ""}</td><td>{d.power || ""}</td><td>{d.muscle || ""}</td><td>{d.cardio || ""}</td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ) : (
                    <div className="py-24 text-center text-slate-400 font-black">請在右上方選擇評分班級</div>
                  )}
                </div>
              )}

              {fitSubTab === "stats" && (() => {
                const stats = generateFitStats();
                return (
                  <div className="bg-white p-6 md:p-8 rounded-[2.5rem] shadow-xl border border-yellow-200 space-y-8">
                    <div className="flex flex-wrap justify-between items-center gap-4 border-b pb-5">
                      <h2 className="text-2xl font-black text-yellow-900 flex items-center gap-2">
                        <Trophy className="text-yellow-500" /> 體適能統計與排行榜
                      </h2>
                      <div className="flex gap-2">
                        <select value={fitStatGrade} onChange={(e) => setFitStatGrade(e.target.value)} className="p-2.5 border rounded-xl font-black">
                          <option value="7">七年級</option><option value="8">八年級</option><option value="9">九年級</option>
                        </select>
                        <select value={fitStatItem} onChange={(e) => setFitStatItem(e.target.value)} className="p-2.5 border rounded-xl font-black">
                          <option value="flex">坐姿體前彎</option><option value="power">立定跳遠</option><option value="muscle">仰臥起坐</option><option value="cardio">心肺耐力</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid md:grid-cols-3 gap-4">
                      {[
                        { title: "🥇 金牌得主", list: stats.golds, cls: "bg-yellow-50 border-yellow-200" },
                        { title: "🥈 銀牌得主", list: stats.silvers, cls: "bg-slate-50 border-slate-200" },
                        { title: "🥉 銅牌得主", list: stats.bronzes, cls: "bg-orange-50 border-orange-200" },
                      ].map((m) => (
                        <div key={m.title} className={`${m.cls} p-5 rounded-2xl border`}>
                          <div className="font-black text-lg mb-3">{m.title} ({m.list.length}人)</div>
                          <div className="flex flex-wrap gap-1.5">
                            {m.list.length ? m.list.map((g, i) => (
                              <span key={i} className="text-xs font-bold bg-white px-2 py-1 rounded border">{g.className} {g.name}</span>
                            )) : <span className="text-slate-400 text-xs font-bold">無人達標</span>}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                      {[
                        { title: "男生 Top 20", list: stats.boysTop, cls: "bg-blue-50/50 border-blue-100 text-blue-700" },
                        { title: "女生 Top 20", list: stats.girlsTop, cls: "bg-pink-50/50 border-pink-100 text-pink-700" },
                      ].map((p) => (
                        <div key={p.title} className={`${p.cls} p-5 rounded-3xl border`}>
                          <h3 className="font-black text-xl mb-4">{p.title}</h3>
                          {p.list.map((r, i) => (
                            <div key={i} className="flex justify-between items-center bg-white p-3 rounded-xl mb-2 text-slate-800 font-black">
                              <span>{i + 1}. [{r.className}] {r.name}</span>
                              <span>{r.score}</span>
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}

              {fitSubTab === "standards" && (
                <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-pink-100 space-y-6">
                  <div className="flex flex-wrap justify-between items-center gap-4 border-b pb-5">
                    <h2 className="text-2xl font-black text-pink-900 flex items-center gap-2">
                      <SlidersHorizontal className="text-pink-500" /> 體適能標準後台
                    </h2>
                    <div className="flex gap-2">
                      {["7", "8", "9"].map((g) => (
                        <button
                          key={g}
                          onClick={() => setStdGradeView(g)}
                          className={`px-5 py-2 rounded-xl font-black ${stdGradeView === g ? "bg-pink-500 text-white" : "bg-pink-50 text-pink-700"}`}
                        >
                          {g} 年級
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="grid lg:grid-cols-2 gap-6">
                    {[
                      { gender: "boy", title: `${stdGradeView} 年級男生標準`, cls: "bg-blue-50/40 border-blue-100" },
                      { gender: "girl", title: `${stdGradeView} 年級女生標準`, cls: "bg-pink-50/40 border-pink-100" },
                    ].map((blk) => (
                      <div key={blk.gender} className={`${blk.cls} p-5 rounded-3xl border space-y-3`}>
                        <h3 className="font-black text-xl">{blk.title}</h3>
                        {[
                          { key: "flex", label: "坐姿體前彎" },
                          { key: "power", label: "立定跳遠" },
                          { key: "muscle", label: "仰臥起坐" },
                          { key: "cardio", label: "心肺耐力" },
                        ].map((item) => {
                          const stds = fitnessStandards[stdGradeView]?.[blk.gender]?.[item.key] || { g: "", s: "", b: "" };
                          return (
                            <div key={item.key} className="bg-white p-3.5 rounded-2xl flex items-center justify-between gap-3">
                              <span className="font-black w-24 text-sm">{item.label}</span>
                              {["g", "s", "b"].map((m, idx) => (
                                <input
                                  key={m}
                                  type="number"
                                  placeholder={["金", "銀", "銅"][idx]}
                                  className="w-20 p-2 text-center border rounded-lg font-black"
                                  value={stds[m]}
                                  onChange={(e) => updateFitStd(stdGradeView, blk.gender, item.key, m, e.target.value)}
                                />
                              ))}
                            </div>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-center">
                    <button
                      onClick={() => {
                        saveToCloud({ fitnessStandards });
                        showToast("💾 體適能標準已更新至雲端");
                      }}
                      className="px-10 py-3.5 bg-pink-600 text-white rounded-2xl font-black text-lg shadow flex items-center gap-2"
                    >
                      <Save size={20} /> 儲存標準設定
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ========================================== */}
          {/* 4. 專屬游泳 */}
          {/* ========================================== */}
          {activeTab === "swimming" && (
            <div className="space-y-6">
              <div className="flex flex-wrap gap-2 p-2 rounded-3xl shadow-sm bg-white print:hidden border border-slate-200">
                {[
                  { id: "attendance", label: "岸上點名紀錄", icon: ClipboardList, color: "text-cyan-600", active: "bg-cyan-500 text-white" },
                  { id: "selection", label: "選手選拔計時", icon: Trophy, color: "text-blue-600", active: "bg-blue-500 text-white" },
                  { id: "makeup", label: "期末補游總表", icon: Droplets, color: "text-teal-600", active: "bg-teal-500 text-white" },
                  { id: "overview", label: "授課進度表", icon: LayoutGrid, color: "text-indigo-600", active: "bg-indigo-500 text-white" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setSwimSubTab(tab.id)}
                    className={`flex-1 min-w-[120px] flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-black ${
                      swimSubTab === tab.id ? `${tab.active} shadow-md` : `hover:bg-slate-50 ${tab.color}`
                    }`}
                  >
                    <tab.icon size={18} /> {tab.label}
                  </button>
                ))}
              </div>

              {swimSubTab === "attendance" && (
                <div className="space-y-6">
                  <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-cyan-100 flex flex-wrap gap-4 items-end justify-between">
                    <div className="flex flex-wrap gap-4 items-end flex-1">
                      <div className="min-w-[130px]">
                        <label className="block text-sm font-black text-cyan-900 mb-2">班級</label>
                        <select
                          className="w-full p-3 border-2 border-cyan-50 rounded-xl bg-cyan-50/50 font-black text-lg"
                          value={swimClass}
                          onChange={(e) => setSwimClass(e.target.value)}
                        >
                          <option value="">選擇班級</option>
                          {classesList.map((c) => (
                            <option key={c} value={c}>{c}班</option>
                          ))}
                        </select>
                      </div>

                      <div className="min-w-[140px]">
                        <label className="block text-sm font-black text-cyan-900 mb-2">本學期堂數 (1~8堂)</label>
                        <select
                          className="w-full p-3 border-2 border-cyan-50 rounded-xl bg-cyan-50/50 font-black text-lg"
                          value={getSwimSessionCount()}
                          onChange={(e) => handleSetSwimSessionCount(e.target.value)}
                        >
                          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                            <option key={n} value={n}>共 {n} 堂課</option>
                          ))}
                        </select>
                      </div>

                      {swimAttMode === "single" && (
                        <>
                          <div className="min-w-[140px]">
                            <label className="block text-sm font-black text-cyan-900 mb-2">上課日期</label>
                            <input
                              type="date"
                              className="w-full p-3 border-2 border-cyan-50 rounded-xl bg-cyan-50/50 font-black text-lg"
                              value={swimDate}
                              onChange={(e) => setSwimDate(e.target.value)}
                            />
                          </div>
                          <div className="min-w-[160px]">
                            <label className="block text-sm font-black text-cyan-900 mb-2">本節進度</label>
                            <select
                              className="w-full p-3 border-2 border-cyan-50 rounded-xl bg-cyan-50/50 font-black text-lg"
                              value={swimLesson}
                              onChange={(e) => setSwimLesson(e.target.value)}
                            >
                              <option value="">無/純測驗</option>
                              {getSwimLessons().map((l) => (
                                <option key={l.id} value={l.id}>{l.title}</option>
                              ))}
                            </select>
                          </div>
                        </>
                      )}
                    </div>

                    <div className="flex gap-2 bg-slate-50 p-1.5 rounded-2xl border">
                      <button
                        onClick={() => setSwimAttMode("grid")}
                        className={`px-4 py-2.5 rounded-xl font-black text-sm flex items-center gap-1.5 ${
                          swimAttMode === "grid" ? "bg-cyan-600 text-white shadow" : "text-slate-500"
                        }`}
                      >
                        <LayoutGrid size={16} /> 總表直接點名
                      </button>
                      <button
                        onClick={() => setSwimAttMode("single")}
                        className={`px-4 py-2.5 rounded-xl font-black text-sm flex items-center gap-1.5 ${
                          swimAttMode === "single" ? "bg-cyan-600 text-white shadow" : "text-slate-500"
                        }`}
                      >
                        <Calendar size={16} /> 單日模式
                      </button>
                    </div>
                  </div>

                  {swimClass &&
                    (getStudents(swimClass).length === 0 ? (
                      <div className="p-10 bg-amber-50 rounded-[2rem] border-2 border-amber-200 text-center space-y-4">
                        <AlertCircle className="w-14 h-14 text-amber-500 mx-auto" />
                        <h3 className="text-xl font-black text-amber-900">【{swimClass} 班】尚未建立學生名單</h3>
                        <button
                          onClick={() => {
                            setActiveTab("settings");
                            setManageClass(swimClass);
                          }}
                          className="px-6 py-3 bg-slate-800 text-white rounded-xl font-black"
                        >
                          前往系統設定匯入
                        </button>
                      </div>
                    ) : swimAttMode === "grid" ? (
                      <div className="bg-white rounded-[2.5rem] shadow-xl border border-cyan-100 overflow-hidden">
                        <div className="p-6 bg-gradient-to-r from-cyan-50 to-blue-50 border-b flex flex-wrap justify-between items-center gap-4">
                          <div className="flex items-center gap-3 flex-wrap">
                            <span className="bg-cyan-600 text-white px-4 py-1.5 rounded-xl font-black text-xl">
                              {swimClass} 班
                            </span>
                            <h3 className="font-black text-cyan-900 text-2xl">游泳課總表直接點名</h3>
                            <span className="text-xs font-bold text-cyan-700 bg-white px-3 py-1 rounded-xl border">
                              共 {swimGridKeys.length} 堂 · 下拉即完成點名
                            </span>
                          </div>
                          <button
                            onClick={saveSwimGrid}
                            className="flex items-center gap-2 px-7 py-3 bg-cyan-600 text-white rounded-2xl font-black shadow-lg hover:bg-cyan-700"
                          >
                            <Save size={20} /> 儲存全班游泳總表
                          </button>
                        </div>

                        <div className="overflow-x-auto">
                          <table className="w-full text-center border-collapse whitespace-nowrap">
                            <thead>
                              <tr className="bg-slate-50 border-b-2">
                                <th className="p-4 text-left font-black text-slate-600 sticky left-0 z-20 bg-slate-50 border-r-2 min-w-[140px]">
                                  座號 / 姓名
                                </th>
                                {swimGridKeys.map((k, idx) => {
                                  const rawPart = k.slice(`${currentSemester}_${swimClass}_`.length);
                                  const isSlot = /^S\d+$/.test(rawPart);
                                  return (
                                    <th key={k} className="p-3 font-black text-cyan-900 border-r min-w-[125px]">
                                      <div>第 {idx + 1} 堂</div>
                                      <div className="text-xs font-bold text-slate-400">
                                        {isSlot ? "未定日期" : rawPart}
                                      </div>
                                      <button
                                        onClick={() => setSwimGridColumnAllPresent(k)}
                                        className="mt-1 px-2 py-0.5 text-[11px] bg-cyan-50 text-cyan-700 hover:bg-cyan-600 hover:text-white rounded border border-cyan-200 font-bold"
                                      >
                                        全班出席
                                      </button>
                                    </th>
                                  );
                                })}
                                <th className="p-4 font-black text-slate-700 bg-slate-100 min-w-[130px]">出缺統計</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y">
                              {getStudents(swimClass).map((student) => {
                                let presentCount = 0,
                                  makeupCount = 0,
                                  reportCount = 0;
                                swimGridKeys.forEach((k) => {
                                  const c = swimGridData[k]?.[student.id];
                                  const st = c?.status || "出席";
                                  if (st === "出席") presentCount++;
                                  if (VALID_MAKEUP_REASONS.includes(st) && !c?.makeupCompleted) makeupCount++;
                                  if (c?.needsReport && !c?.reportSubmitted) reportCount++;
                                });

                                return (
                                  <tr key={student.id} className="hover:bg-cyan-50/20">
                                    <td className="p-3 text-left font-black sticky left-0 z-10 bg-white border-r-2">
                                      <span className="text-slate-400 mr-2">{student.num}.</span>
                                      {student.name}
                                    </td>
                                    {swimGridKeys.map((k) => {
                                      const cell = swimGridData[k]?.[student.id] || {
                                        status: "出席",
                                        needsReport: false,
                                        reportSubmitted: false,
                                        makeupCompleted: false,
                                      };
                                      const isPresent = cell.status === "出席";
                                      return (
                                        <td key={k} className="p-2 border-r">
                                          <div className="flex flex-col items-center gap-1">
                                            <select
                                              value={cell.status}
                                              onChange={(e) => {
                                                const newSt = e.target.value;
                                                updateSwimGridCell(k, student.id, {
                                                  status: newSt,
                                                  needsReport: newSt !== "出席",
                                                });
                                              }}
                                              className={`w-full px-2 py-1.5 rounded-xl text-sm font-black border-2 outline-none ${
                                                isPresent
                                                  ? "bg-green-50 text-green-700 border-green-200"
                                                  : "bg-red-50 text-red-600 border-red-200"
                                              }`}
                                            >
                                              {SWIM_STATUSES.map((st) => (
                                                <option key={st} value={st}>{st}</option>
                                              ))}
                                            </select>
                                            {!isPresent && (
                                              <button
                                                onClick={() =>
                                                  updateSwimGridCell(k, student.id, {
                                                    needsReport: !cell.needsReport,
                                                  })
                                                }
                                                className={`text-[11px] px-2 py-0.5 rounded font-bold border ${
                                                  cell.needsReport
                                                    ? "bg-red-500 text-white border-red-500"
                                                    : "bg-slate-100 text-slate-400"
                                                }`}
                                              >
                                                {cell.needsReport ? "📝 需心得" : "免心得"}
                                              </button>
                                            )}
                                          </div>
                                        </td>
                                      );
                                    })}
                                    <td className="p-2.5 bg-slate-50 text-xs font-black">
                                      <div className="text-green-600">出席 {presentCount}/{swimGridKeys.length}</div>
                                      {makeupCount > 0 && <div className="text-cyan-700">補游 {makeupCount} 堂</div>}
                                      {reportCount > 0 && <div className="text-red-500">欠心得 {reportCount} 篇</div>}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                        <div className="p-5 bg-slate-50 flex flex-wrap items-center justify-between gap-4 border-t">
                          <span className="text-sm font-bold text-slate-500">
                            目前狀態：
                            {syncStatus === "synced" ? "🟢 雲端已同步" : syncStatus === "saving" ? "🟡 雲端儲存中..." : "🔴 離線暫存"}
                          </span>
                          <button
                            onClick={saveSwimGrid}
                            className="flex items-center gap-2 px-9 py-3.5 bg-cyan-600 text-white rounded-2xl font-black shadow-lg hover:bg-cyan-700 text-lg"
                          >
                            <Save size={22} /> 儲存全班游泳總表
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-white rounded-[2.5rem] shadow-xl border border-cyan-100 overflow-hidden">
                        <div className="p-6 bg-cyan-50 border-b flex justify-between items-center">
                          <h3 className="font-black text-cyan-900 text-2xl">
                            {swimClass}班 單日點名 ({swimDate})
                          </h3>
                          <button
                            onClick={saveSwimSingle}
                            className="px-6 py-2.5 bg-cyan-600 text-white rounded-xl font-black flex items-center gap-2"
                          >
                            <Save size={18} /> 儲存單日點名
                          </button>
                        </div>
                        <div className="divide-y">
                          {getStudents(swimClass).map((s) => {
                            const rec = currentSwimAtt[s.id] || {
                              status: "出席",
                              needsReport: false,
                              reportSubmitted: false,
                              makeupCompleted: false,
                            };
                            const hist = getLeaveHistory(swimRecords, swimClass, swimDate, s.id);
                            return (
                              <div key={s.id} className="p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
                                <div className="flex items-center gap-3">
                                  <span className="w-10 h-10 rounded-xl flex items-center justify-center font-black bg-cyan-50 text-cyan-800">
                                    {s.num}
                                  </span>
                                  <span className="font-black text-lg w-24">{s.name}</span>
                                </div>
                                <div className="flex flex-wrap gap-1.5 bg-slate-50 p-1.5 rounded-2xl border">
                                  {SWIM_STATUSES.map((st) => {
                                    const active = rec.status === st;
                                    return (
                                      <button
                                        key={st}
                                        onClick={() =>
                                          setCurrentSwimAtt({
                                            ...currentSwimAtt,
                                            [s.id]: {
                                              ...rec,
                                              status: st,
                                              needsReport: st !== "出席",
                                            },
                                          })
                                        }
                                        className={`px-3.5 py-2 rounded-xl text-sm font-black ${
                                          active
                                            ? st === "出席"
                                              ? "bg-green-500 text-white shadow"
                                              : "bg-red-500 text-white shadow"
                                            : "text-slate-500 hover:bg-white"
                                        }`}
                                      >
                                        {st}
                                      </button>
                                    );
                                  })}
                                </div>
                                <label className="flex items-center gap-2 font-black text-sm cursor-pointer">
                                  <input
                                    type="checkbox"
                                    className="w-5 h-5 accent-red-500"
                                    checked={Boolean(rec.needsReport)}
                                    disabled={rec.status === "出席"}
                                    onChange={() =>
                                      setCurrentSwimAtt({
                                        ...currentSwimAtt,
                                        [s.id]: { ...rec, needsReport: !rec.needsReport },
                                      })
                                    }
                                  />
                                  <span className={rec.needsReport ? "text-red-600" : "text-slate-400"}>需補心得</span>
                                </label>
                                {rec.status !== "出席" && (
                                  <span className="text-xs font-bold bg-pink-50 text-pink-700 px-3 py-1 rounded-xl">
                                    歷史：{hist.length ? hist.join(", ") : "無"}
                                  </span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                        <div className="p-5 bg-slate-50 flex justify-end border-t">
                          <button
                            onClick={saveSwimSingle}
                            className="px-9 py-3.5 bg-cyan-600 text-white rounded-2xl font-black shadow-lg text-lg flex items-center gap-2"
                          >
                            <Save size={22} /> 儲存點名紀錄
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              )}

              {swimSubTab === "selection" && renderSelectionModule("swim")}

              {swimSubTab === "makeup" && (
                <div className="bg-white rounded-[2.5rem] shadow-xl border border-cyan-100 overflow-hidden">
                  <div className="p-6 border-b bg-cyan-50 flex flex-wrap justify-between items-center gap-4">
                    <h3 className="font-black text-cyan-900 text-2xl flex items-center gap-2">
                      <Droplets className="text-cyan-500" /> 期末補游與心得總表 ({currentSemester})
                    </h3>
                    <div className="flex gap-2 print:hidden">
                      <button
                        onClick={() => setSwimMakeupView("cards")}
                        className={`px-4 py-2 rounded-xl font-black ${swimMakeupView === "cards" ? "bg-cyan-600 text-white" : "bg-white text-cyan-700"}`}
                      >
                        互動卡片
                      </button>
                      <button
                        onClick={() => setSwimMakeupView("excel")}
                        className={`px-4 py-2 rounded-xl font-black ${swimMakeupView === "excel" ? "bg-green-600 text-white" : "bg-white text-green-700"}`}
                      >
                        跨班 Excel
                      </button>
                      {swimMakeupView === "cards" && (
                        <button onClick={() => window.print()} className="px-4 py-2 rounded-xl font-black bg-slate-800 text-white flex items-center gap-1.5">
                          <Printer size={16} /> 列印
                        </button>
                      )}
                    </div>
                  </div>

                  {swimMakeupView === "cards" ? (
                    <div className="p-6 bg-slate-50 space-y-6">
                      {classesList.map((cls) => {
                        const list = [];
                        getStudents(cls).forEach((s) => {
                          const missDates = [],
                            reportDates = [];
                          Object.entries(swimRecords)
                            .filter(([k]) => k.startsWith(`${currentSemester}_${cls}_`))
                            .forEach(([key, rec]) => {
                              const rawDate = key.slice(`${currentSemester}_${cls}_`.length);
                              const label = formatSwimSessionLabel(rawDate);
                              const raw = rec[s.id];
                              if (!raw) return;
                              const st = typeof raw === "object" ? raw.status : raw;
                              const done = typeof raw === "object" ? raw.makeupCompleted : false;
                              const needsRep = typeof raw === "object" ? raw.needsReport : st !== "出席";
                              const repDone = typeof raw === "object" ? raw.reportSubmitted : false;
                              if (VALID_MAKEUP_REASONS.includes(st) && !done)
                                missDates.push({ key, label: `${label}(${st})` });
                              if (needsRep && !repDone) reportDates.push({ key, label });
                            });
                          if (missDates.length || reportDates.length)
                            list.push({ ...s, missDates, reportDates });
                        });
                        if (list.length === 0) return null;
                        return (
                          <div key={cls} className="bg-white rounded-3xl border overflow-hidden shadow-sm" style={{ pageBreakAfter: "always" }}>
                            <div className="bg-slate-800 text-white px-6 py-3 font-black text-lg">
                              {cls} 班 游泳補救名單
                            </div>
                            <table className="w-full text-left">
                              <thead className="bg-slate-50 border-b">
                                <tr>
                                  <th className="px-5 py-3 w-1/4">座號 / 姓名</th>
                                  <th className="px-5 py-3 text-cyan-800">應補游 (點擊消帳)</th>
                                  <th className="px-5 py-3 text-red-800">欠交心得 (點擊消帳)</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y">
                                {list.map((item) => (
                                  <tr key={item.id}>
                                    <td className="px-5 py-4 font-black">{item.num}. {item.name}</td>
                                    <td className="px-5 py-4">
                                      <div className="flex flex-wrap gap-1.5">
                                        {item.missDates.map((m) => (
                                          <button
                                            key={m.key}
                                            onClick={() => handleResolveSwim(m.key, item.id, "makeup")}
                                            className="bg-cyan-50 text-cyan-700 px-2.5 py-1 rounded-lg border border-cyan-200 hover:bg-cyan-600 hover:text-white text-xs font-bold"
                                          >
                                            {m.label}
                                          </button>
                                        ))}
                                      </div>
                                    </td>
                                    <td className="px-5 py-4">
                                      <div className="flex flex-wrap gap-1.5">
                                        {item.reportDates.map((r) => (
                                          <button
                                            key={r.key}
                                            onClick={() => handleResolveSwim(r.key, item.id, "report")}
                                            className="bg-red-50 text-red-600 px-2.5 py-1 rounded-lg border border-red-200 hover:bg-red-500 hover:text-white text-xs font-bold"
                                          >
                                            {r.label}
                                          </button>
                                        ))}
                                      </div>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="p-6 overflow-x-auto">
                      <div className="flex justify-end mb-4">
                        <button
                          onClick={() => downloadTableAsExcel("makeup-excel-table", `補游總表_${currentSemester}`)}
                          className="px-5 py-2.5 bg-green-600 text-white rounded-xl font-black flex items-center gap-2"
                        >
                          <Download size={18} /> 下載補游 Excel
                        </button>
                      </div>
                      <table id="makeup-excel-table" className="w-full text-center border-collapse whitespace-nowrap">
                        <thead>
                          <tr className="bg-green-50 border-b-2">
                            <th className="p-3 border-r">班級</th>
                            <th className="p-3 border-r">座號</th>
                            <th className="p-3 border-r">姓名</th>
                            <th className="p-3 border-r">應補堂數</th>
                            <th className="p-3 border-r">缺課明細</th>
                            <th className="p-3 border-r">欠心得數</th>
                            <th className="p-3">欠心得明細</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y">
                          {classesList.flatMap((cls) =>
                            getStudents(cls)
                              .map((s) => {
                                const miss = [],
                                  rep = [];
                                Object.entries(swimRecords)
                                  .filter(([k]) => k.startsWith(`${currentSemester}_${cls}_`))
                                  .forEach(([key, rec]) => {
                                    const label = formatSwimSessionLabel(key.slice(`${currentSemester}_${cls}_`.length));
                                    const raw = rec[s.id];
                                    if (!raw) return;
                                    const st = typeof raw === "object" ? raw.status : raw;
                                    const done = typeof raw === "object" ? raw.makeupCompleted : false;
                                    const needsRep = typeof raw === "object" ? raw.needsReport : st !== "出席";
                                    const repDone = typeof raw === "object" ? raw.reportSubmitted : false;
                                    if (VALID_MAKEUP_REASONS.includes(st) && !done) miss.push(`${label}(${st})`);
                                    if (needsRep && !repDone) rep.push(label);
                                  });
                                if (!miss.length && !rep.length) return null;
                                return (
                                  <tr key={`${cls}_${s.id}`}>
                                    <td className="p-3 border-r">{cls}</td>
                                    <td className="p-3 border-r">{s.num}</td>
                                    <td className="p-3 border-r font-black">{s.name}</td>
                                    <td className="p-3 border-r font-black text-cyan-600">{miss.length || ""}</td>
                                    <td className="p-3 border-r text-left">{miss.join(", ")}</td>
                                    <td className="p-3 border-r font-black text-red-500">{rep.length || ""}</td>
                                    <td className="p-3 text-left">{rep.join(", ")}</td>
                                  </tr>
                                );
                              })
                              .filter(Boolean)
                          )}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {swimSubTab === "overview" && (
                <div className="bg-white rounded-[2.5rem] shadow-xl border border-slate-200 overflow-hidden">
                  <div className="p-6 border-b bg-slate-50">
                    <h3 className="font-black text-2xl flex items-center gap-2">
                      <LayoutGrid className="text-cyan-500" /> 游泳課授課進度矩陣 ({currentSemester})
                    </h3>
                  </div>
                  <div className="p-6 overflow-x-auto">
                    <table className="w-full text-center border-collapse">
                      <thead>
                        <tr>
                          <th className="p-3 border-b-2 text-left text-slate-500">單元進度 \ 班級</th>
                          {classesList.map((c) => (
                            <th key={c} className="p-3 border-b-2 font-black text-cyan-700">{c}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {getSwimLessons().map((lesson, idx) => (
                          <tr key={lesson.id}>
                            <td className="p-4 text-left font-black border-r">
                              <span className="text-slate-400 mr-2">{idx + 1}.</span>
                              {lesson.title}
                            </td>
                            {classesList.map((c) => {
                              const done = Object.keys(genRecords).some(
                                (k) => k.startsWith(`${currentSemester}_${c}_`) && k.endsWith(`_${lesson.id}`)
                              );
                              return (
                                <td key={c} className="p-4 border-r last:border-0">
                                  {done ? <CheckCircle className="mx-auto text-green-500" size={24} /> : <span className="text-slate-200">-</span>}
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ========================================== */}
          {/* 5. 成績與輸出中心 */}
          {/* ========================================== */}
          {activeTab === "reports" && (
            <div className="space-y-6">
              <div className="flex flex-wrap gap-2 p-2 rounded-3xl shadow-sm bg-white print:hidden border border-slate-200">
                {[
                  { id: "master", label: "全班成績總表", icon: Database, color: "text-indigo-600", active: "bg-indigo-500 text-white" },
                  { id: "threeYear", label: "三年歷程總表", icon: Trophy, color: "text-purple-600", active: "bg-purple-500 text-white" },
                  { id: "cards", label: "個人成績小卡", icon: FileText, color: "text-pink-600", active: "bg-pink-500 text-white" },
                  { id: "missing", label: "缺漏追蹤器", icon: SearchX, color: "text-rose-600", active: "bg-rose-500 text-white" },
                  { id: "school", label: "全校總表匯出", icon: Download, color: "text-green-600", active: "bg-green-500 text-white" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setReportSubTab(tab.id)}
                    className={`flex-1 min-w-[120px] flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-black ${
                      reportSubTab === tab.id ? `${tab.active} shadow-md` : `hover:bg-slate-50 ${tab.color}`
                    }`}
                  >
                    <tab.icon size={18} /> {tab.label}
                  </button>
                ))}
              </div>

              {/* 全班成績總表 */}
              {reportSubTab === "master" && (
                <div className="bg-white rounded-[2.5rem] shadow-xl border border-indigo-100 overflow-hidden">
                  <div className="p-6 border-b bg-indigo-50 flex flex-wrap justify-between items-center gap-4">
                    <h2 className="text-2xl font-black text-indigo-900">
                      學期成績結算大總表 ({currentSemester})
                    </h2>
                    <div className="flex gap-3">
                      <select
                        className="p-3 bg-white border rounded-xl font-black"
                        value={repClass}
                        onChange={(e) => setRepClass(e.target.value)}
                      >
                        <option value="">選擇班級</option>
                        {classesList.map((c) => (
                          <option key={c} value={c}>{c}班</option>
                        ))}
                      </select>
                      {repClass && (
                        <button
                          onClick={() => downloadTableAsExcel("super-master-table", `${repClass}班_體育總表_${currentSemester}`)}
                          className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-black flex items-center gap-2"
                        >
                          <Download size={18} /> 下載 Excel
                        </button>
                      )}
                    </div>
                  </div>
                  {repClass && (
                    <div className="p-6 overflow-x-auto">
                      <table id="super-master-table" className="w-full text-center border-collapse whitespace-nowrap text-sm">
                        <thead>
                          <tr className="bg-slate-100 border-b-2">
                            <th className="p-3 sticky left-0 bg-slate-100 border-r">座號/姓名</th>
                            <th className="p-3 text-rose-700">前彎</th>
                            <th className="p-3 text-rose-700">跳遠</th>
                            <th className="p-3 text-rose-700">仰臥</th>
                            <th className="p-3 text-rose-700 border-r">心肺</th>
                            {testItems.filter((t) => !t.category.includes("體適能")).map((t) => (
                              <th key={t.id} className="p-3 text-blue-700">{t.name}</th>
                            ))}
                            <th className="p-3 text-cyan-700 border-l">游泳秒數</th>
                            <th className="p-3 text-cyan-700">游泳缺課</th>
                            <th className="p-3 text-cyan-700 border-r">欠心得</th>
                            <th className="p-3 text-orange-700">一般缺/休</th>
                            <th className="p-3 text-orange-700">加分</th>
                            <th className="p-3 text-orange-700">班際活動</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y">
                          {getStudents(repClass).map((s) => {
                            const fit = (fitnessRecords[`${currentSemester}_${repClass}`] || {})[s.id] || {};
                            const bonus = (bonusRecords[`${currentSemester}_${repClass}`] || {})[s.id] || 0;
                            const comps = compRecords[`${currentSemester}_${s.id}`] || [];
                            let abs = 0,
                              rest = 0,
                              sMiss = 0,
                              sRep = 0;
                            Object.entries(genRecords).forEach(([k, rec]) => {
                              if (k.startsWith(`${currentSemester}_${repClass}_`)) {
                                if (rec[s.id] === "休息") rest++;
                                else if (rec[s.id] && rec[s.id] !== "出席") abs++;
                              }
                            });
                            Object.entries(swimRecords)
                              .filter(([k]) => k.startsWith(`${currentSemester}_${repClass}_`))
                              .forEach(([, rec]) => {
                                const raw = rec[s.id];
                                if (!raw) return;
                                const st = typeof raw === "object" ? raw.status : raw;
                                const done = typeof raw === "object" ? raw.makeupCompleted : false;
                                const needsRep = typeof raw === "object" ? raw.needsReport : st !== "出席";
                                const repDone = typeof raw === "object" ? raw.reportSubmitted : false;
                                if (VALID_MAKEUP_REASONS.includes(st) && !done) sMiss++;
                                if (needsRep && !repDone) sRep++;
                              });
                            const sTime = getBestTime((swimTimes[`${currentSemester}_${repClass}_${swimTestItem}`] || {})[s.id]) ?? "-";
                            return (
                              <tr key={s.id} className="hover:bg-slate-50">
                                <td className="p-3 font-black text-left sticky left-0 bg-white border-r">{s.num}. {s.name}</td>
                                <td className="p-3">{fit.flex || "-"}</td>
                                <td className="p-3">{fit.power || "-"}</td>
                                <td className="p-3">{fit.muscle || "-"}</td>
                                <td className="p-3 border-r">{fit.cardio || "-"}</td>
                                {testItems.filter((t) => !t.category.includes("體適能")).map((t) => (
                                  <td key={t.id} className="p-3">
                                    {testScores[`${currentSemester}_${repClass}_${t.id}`]?.[s.id] || "-"}
                                  </td>
                                ))}
                                <td className="p-3 border-l font-black text-cyan-700">{sTime}</td>
                                <td className="p-3">{sMiss || "-"}</td>
                                <td className="p-3 border-r text-red-500">{sRep || "-"}</td>
                                <td className="p-3">假:{abs} 休:{rest}</td>
                                <td className="p-3 font-black text-orange-600">{bonus}</td>
                                <td className="p-3 text-left">{comps.join(", ") || "-"}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* 三年歷程總表 */}
              {reportSubTab === "threeYear" && (() => {
                const curYearNum = parseInt(curYear, 10) || 114;
                const clsMatch = String(threeYearClass).match(/^([789])(.*)$/);
                const curGrade = clsMatch ? parseInt(clsMatch[1], 10) : 7;
                const suffix = clsMatch ? clsMatch[2] : "";
                const entryYear = curYearNum - (curGrade - 7);
                const cohortSlots = threeYearClass
                  ? [
                      { label: "七上", sem: `${entryYear}-1`, cls: `7${suffix}` },
                      { label: "七下", sem: `${entryYear}-2`, cls: `7${suffix}` },
                      { label: "八上", sem: `${entryYear + 1}-1`, cls: `8${suffix}` },
                      { label: "八下", sem: `${entryYear + 1}-2`, cls: `8${suffix}` },
                      { label: "九上", sem: `${entryYear + 2}-1`, cls: `9${suffix}` },
                      { label: "九下", sem: `${entryYear + 2}-2`, cls: `9${suffix}` },
                    ]
                  : [];

                const findSid = (student, slot) => {
                  const roster = getStudentsWithSource(slot.cls, slot.sem).list;
                  if (roster.some((x) => x.id === student.id)) return student.id;
                  return roster.find((x) => x.name === student.name)?.id || student.id;
                };

                return (
                  <div className="bg-white rounded-[2.5rem] shadow-xl border border-purple-100 overflow-hidden">
                    <div className="p-6 border-b bg-purple-50 flex flex-wrap justify-between items-center gap-4">
                      <div>
                        <h2 className="text-2xl font-black text-purple-900 flex items-center gap-2">
                          <Trophy className="text-purple-500" /> 學生三年體育歷程總表
                        </h2>
                        <p className="text-xs font-bold text-purple-600 mt-1">
                          自動串連七上～九下共 6 學期（{entryYear}～{entryYear + 2} 學年度）紀錄
                        </p>
                      </div>
                      <div className="flex gap-3">
                        <select
                          className="p-3 bg-white border rounded-xl font-black"
                          value={threeYearClass}
                          onChange={(e) => setThreeYearClass(e.target.value)}
                        >
                          <option value="">選擇目前班級</option>
                          {classesList.map((c) => (
                            <option key={c} value={c}>{c}班 ({currentSemester})</option>
                          ))}
                        </select>
                        {threeYearClass && (
                          <button
                            onClick={() => downloadTableAsExcel("three-year-master-table", `${threeYearClass}班_三年體育總表`)}
                            className="px-5 py-2.5 bg-purple-600 text-white rounded-xl font-black flex items-center gap-2"
                          >
                            <Download size={18} /> 下載三年總表 Excel
                          </button>
                        )}
                      </div>
                    </div>

                    {threeYearClass && (
                      <div className="p-6 overflow-x-auto">
                        <table id="three-year-master-table" className="w-full text-center border-collapse whitespace-nowrap text-xs">
                          <thead>
                            <tr className="bg-purple-100 border-b-2">
                              <th rowSpan="2" className="p-3 font-black sticky left-0 z-20 bg-purple-100 border-r-2">座號 / 姓名</th>
                              {cohortSlots.map((slot) => (
                                <th key={slot.sem} colSpan="4" className="p-2.5 font-black border-r-2">
                                  {slot.label} ({slot.sem} · {slot.cls}班)
                                </th>
                              ))}
                            </tr>
                            <tr className="bg-purple-50 border-b-2">
                              {cohortSlots.map((slot) => (
                                <React.Fragment key={slot.sem}>
                                  <th className="p-2 text-rose-700 border-r">體適能(彎/跳/仰/心)</th>
                                  <th className="p-2 text-cyan-700 border-r">游泳(秒/缺)</th>
                                  <th className="p-2 text-orange-700 border-r">一般缺/加分</th>
                                  <th className="p-2 text-blue-700 border-r-2">專項/活動</th>
                                </React.Fragment>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y">
                            {getStudents(threeYearClass).map((s) => (
                              <tr key={s.id} className="hover:bg-purple-50/20">
                                <td className="p-3 font-black text-left sticky left-0 z-10 bg-white border-r-2">
                                  {s.num}. {s.name}
                                </td>
                                {cohortSlots.map((slot) => {
                                  const sid = findSid(s, slot);
                                  const fit = (fitnessRecords[`${slot.sem}_${slot.cls}`] || {})[sid] || {};
                                  const fitStr =
                                    fit.flex || fit.power || fit.muscle || fit.cardio
                                      ? `${fit.flex || "-"}/${fit.power || "-"}/${fit.muscle || "-"}/${fit.cardio || "-"}`
                                      : "-";
                                  let swimMiss = 0,
                                    genAbs = 0;
                                  Object.entries(swimRecords)
                                    .filter(([k]) => k.startsWith(`${slot.sem}_${slot.cls}_`))
                                    .forEach(([, rec]) => {
                                      const raw = rec[sid];
                                      if (!raw) return;
                                      const st = typeof raw === "object" ? raw.status : raw;
                                      const done = typeof raw === "object" ? raw.makeupCompleted : false;
                                      if (VALID_MAKEUP_REASONS.includes(st) && !done) swimMiss++;
                                    });
                                  const sTime = getBestTime((swimTimes[`${slot.sem}_${slot.cls}_${swimTestItem}`] || {})[sid]) ?? "-";
                                  Object.entries(genRecords).forEach(([k, rec]) => {
                                    if (k.startsWith(`${slot.sem}_${slot.cls}_`) && rec[sid] && rec[sid] !== "出席") genAbs++;
                                  });
                                  const bonus = (bonusRecords[`${slot.sem}_${slot.cls}`] || {})[sid] || 0;
                                  const skills = testItems
                                    .filter((t) => !t.category.includes("體適能"))
                                    .map((t) => {
                                      const v = testScores[`${slot.sem}_${slot.cls}_${t.id}`]?.[sid];
                                      return v ? `${t.name}:${v}` : null;
                                    })
                                    .filter(Boolean);
                                  const comps = compRecords[`${slot.sem}_${sid}`] || [];
                                  return (
                                    <React.Fragment key={slot.sem}>
                                      <td className="p-2 border-r font-bold">{fitStr}</td>
                                      <td className="p-2 border-r text-cyan-700 font-bold">{sTime} / {swimMiss}缺</td>
                                      <td className="p-2 border-r text-orange-600 font-bold">{genAbs}缺 / +{bonus}</td>
                                      <td className="p-2 border-r-2 text-slate-600">{[...skills, ...comps].join(" / ") || "-"}</td>
                                    </React.Fragment>
                                  );
                                })}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* 個人成績小卡 */}
              {reportSubTab === "cards" && (
                <div className="space-y-6">
                  <div className="bg-white p-6 rounded-[2rem] shadow-sm border flex flex-wrap justify-between items-center gap-4 print:hidden">
                    <select
                      className="w-48 p-3 border rounded-xl font-black"
                      value={repClass}
                      onChange={(e) => setRepClass(e.target.value)}
                    >
                      <option value="">選擇列印班級</option>
                      {classesList.map((c) => (
                        <option key={c} value={c}>{c}班</option>
                      ))}
                    </select>
                    {repClass && (
                      <button onClick={() => window.print()} className="px-6 py-3 bg-slate-800 text-white rounded-xl font-black flex items-center gap-2">
                        <Printer size={18} /> 列印 {repClass} 班全部卡片
                      </button>
                    )}
                  </div>

                  {repClass && (
                    <div className="space-y-8 print:space-y-0">
                      {getStudents(repClass).map((s) => {
                        const isBoy = s.num >= 21;
                        const grade = repClass.charAt(0);
                        const fit = (fitnessRecords[`${currentSemester}_${repClass}`] || {})[s.id] || {};
                        const bonus = (bonusRecords[`${currentSemester}_${repClass}`] || {})[s.id] || 0;
                        const r = 45,
                          cx = 70,
                          cy = 70;
                        const vFlex = getFitStatus("flex", fit.flex, isBoy, grade)?.val || 10;
                        const vPower = getFitStatus("power", fit.power, isBoy, grade)?.val || 10;
                        const vMuscle = getFitStatus("muscle", fit.muscle, isBoy, grade)?.val || 10;
                        const vCardio = getFitStatus("cardio", fit.cardio, isBoy, grade)?.val || 10;
                        const pts = [
                          `${cx},${cy - (vFlex / 100) * r}`,
                          `${cx + (vPower / 100) * r},${cy}`,
                          `${cx},${cy + (vMuscle / 100) * r}`,
                          `${cx - (vCardio / 100) * r},${cy}`,
                        ].join(" ");
                        return (
                          <div key={s.id} className="bg-white p-8 rounded-[2.5rem] shadow-xl border print:shadow-none print:rounded-none" style={{ pageBreakAfter: "always" }}>
                            <div className="flex flex-wrap justify-between items-center gap-6 border-b pb-6 mb-6">
                              <div className="flex items-center gap-4">
                                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-3xl font-black text-white ${isBoy ? "bg-blue-500" : "bg-pink-500"}`}>
                                  {s.num}
                                </div>
                                <div>
                                  <h2 className="text-3xl font-black">{s.name}</h2>
                                  <div className="text-sm font-bold text-slate-500">{currentSemester} · {repClass}班 · 加分 +{bonus}</div>
                                </div>
                              </div>
                              <svg width="140" height="140" viewBox="0 0 140 140">
                                <polygon points={`${cx},${cy - r} ${cx + r},${cy} ${cx},${cy + r} ${cx - r},${cy}`} fill="#fff1f2" stroke="#fecdd3" />
                                <polygon points={pts} fill="rgba(244,63,94,0.45)" stroke="#e11d48" strokeWidth="2" />
                                <text x={cx} y={cy - r - 5} fontSize="10" textAnchor="middle" fill="#881337">柔軟</text>
                                <text x={cx + r + 5} y={cy + 3} fontSize="10" fill="#881337">爆發</text>
                                <text x={cx} y={cy + r + 12} fontSize="10" textAnchor="middle" fill="#881337">肌耐</text>
                                <text x={cx - r - 5} y={cy + 3} fontSize="10" textAnchor="end" fill="#881337">心肺</text>
                              </svg>
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-center">
                              {Object.entries(FIT_LABELS).map(([k, lbl]) => (
                                <div key={k} className="bg-rose-50/50 p-3 rounded-2xl border border-rose-100">
                                  <div className="text-xs text-slate-500 font-bold">{lbl}</div>
                                  <div className="text-2xl font-black text-rose-700">{fit[k] || "-"}</div>
                                  <div className="text-xs font-black">{getFitStatus(k, fit[k], isBoy, grade)?.text || "未測"}</div>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* 缺漏追蹤器 */}
              {reportSubTab === "missing" && (() => {
                const trackerData = getMissingTrackerData();
                return (
                  <div className="bg-white rounded-[2.5rem] shadow-xl border border-rose-100 p-8 space-y-6">
                    <div className="flex flex-wrap justify-between items-center gap-4 border-b pb-5">
                      <h2 className="text-2xl font-black text-rose-900 flex items-center gap-2">
                        <SearchX className="text-rose-500" /> 學期成績缺漏掃描器
                      </h2>
                      <select
                        className="p-3 border-2 border-rose-200 bg-rose-50 rounded-xl font-black text-rose-800"
                        value={trackerTestId}
                        onChange={(e) => setTrackerTestId(e.target.value)}
                      >
                        <option value="fit_flex">體適能 - 坐姿體前彎</option>
                        <option value="fit_power">體適能 - 立定跳遠</option>
                        <option value="fit_muscle">體適能 - 仰臥起坐</option>
                        <option value="fit_cardio">體適能 - 心肺耐力</option>
                        {testItems.filter((t) => !t.category.includes("體適能")).map((t) => (
                          <option key={t.id} value={`skill_${t.id}`}>技能測驗 - {t.name}</option>
                        ))}
                        <option value="swim_time">游泳計時 - {swimTestItem}</option>
                        <option value="run_time">跑步計時 - {runTestItem}</option>
                      </select>
                    </div>
                    {trackerData.length === 0 ? (
                      <div className="py-16 text-center text-green-600 bg-green-50 rounded-3xl font-black text-xl">
                        🎉 全校此項目的成績皆已登錄完畢！
                      </div>
                    ) : (
                      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
                        {trackerData.map((cData) => (
                          <div key={cData.cls} className="bg-rose-50/30 rounded-3xl border border-rose-100 p-5">
                            <h3 className="font-black text-rose-800 text-xl mb-3 flex justify-between">
                              <span>{cData.cls} 班</span>
                              <span className="text-xs bg-rose-500 text-white px-2.5 py-1 rounded-full">
                                {cData.students.length} 人未完成
                              </span>
                            </h3>
                            <div className="space-y-2 max-h-60 overflow-y-auto">
                              {cData.students.map((s) => (
                                <div key={s.id} className="bg-white p-2.5 rounded-xl border flex justify-between font-bold text-sm">
                                  <span>{s.num}. {s.name}</span>
                                  <span className="text-red-500 text-xs">缺成績</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* 全校總表匯出 */}
              {reportSubTab === "school" && (
                <div className="bg-white rounded-[2.5rem] shadow-xl border border-green-200 p-12 text-center space-y-6">
                  <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                    <Download size={48} className="text-green-600" />
                  </div>
                  <h2 className="text-3xl font-black">全校學期成績大匯總 ({currentSemester})</h2>
                  <p className="text-slate-500 font-bold max-w-xl mx-auto">
                    一鍵匯出全校所有班級的體適能、專項技能、游泳計時、出缺席、加分與班際活動至單一 Excel 檔案。
                  </p>
                  <button
                    onClick={exportWholeSchoolExcel}
                    className="bg-green-600 hover:bg-green-700 text-white font-black text-xl px-10 py-4 rounded-2xl shadow-xl inline-flex items-center gap-3"
                  >
                    <Download size={24} /> 一鍵下載全校 Excel 總表
                  </button>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
