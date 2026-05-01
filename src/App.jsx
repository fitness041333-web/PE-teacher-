import React, { useState, useEffect } from 'react';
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
  Copy,
  SlidersHorizontal,
  BarChart3,
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc, getDoc } from 'firebase/firestore';

// --- Firebase 雲端設定 ---
const firebaseConfig = {
  apiKey: 'AIzaSyCkq5LEfhJSozFxDiWx4JVHStQ2PVFDsQk',
  authDomain: 'peteacher-eeb68.firebaseapp.com',
  projectId: 'peteacher-eeb68',
  storageBucket: 'peteacher-eeb68.firebasestorage.app',
  messagingSenderId: '798535236567',
  appId: '1:798535236567:web:96bff2a82a9b24c97c6992',
};
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// --- 預設常數 ---
const TEST_CATEGORIES = [
  '🏀 籃球',
  '🏐 排球',
  '🏸 羽球',
  '🏓 桌球',
  '🪢 跳繩',
  '🏃 跑步',
  '🌟 其他',
];
const GEN_STATUSES = ['出席', '休息', '病假', '事假', '公假'];
const SWIM_STATUSES = [
  '出席',
  '生病',
  '生理期',
  '受傷',
  '公假',
  '事假',
  '忘記帶',
];
const VALID_MAKEUP_REASONS = ['生病', '生理期', '受傷'];
const FIT_LABELS = {
  flex: '坐姿體前彎',
  power: '立定跳遠',
  muscle: '仰臥起坐',
  cardio: '心肺耐力',
};

export default function App() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [activeTab, setActiveTab] = useState('settings');
  const [toastMessage, setToastMessage] = useState(null);

  // --- 核心資料狀態 ---
  const [semesterList, setSemesterList] = useState(['114-1']);
  const [currentSemester, setCurrentSemester] = useState('114-1');
  const [classesList, setClassesList] = useState([
    '701',
    '702',
    '703',
    '801',
    '802',
    '803',
    '901',
    '902',
    '903',
  ]);
  const [competitionsList, setCompetitionsList] = useState([
    '七年級大隊接力',
    '跳繩比賽',
  ]);
  const [studentsData, setStudentsData] = useState({});
  const [lessons, setLessons] = useState([]);
  const [swimLessonList, setSwimLessonList] = useState([
    { id: 'sl1', title: '水性適應' },
  ]);
  const [testItems, setTestItems] = useState([]);
  const [genRecords, setGenRecords] = useState({});
  const [fitnessRecords, setFitnessRecords] = useState({});
  const [fitnessStandards, setFitnessStandards] = useState({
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
  });
  const [testScores, setTestScores] = useState({});
  const [bonusRecords, setBonusRecords] = useState({});
  const [compRecords, setCompRecords] = useState({});
  const [swimRecords, setSwimRecords] = useState({});
  const [swimTimes, setSwimTimes] = useState({});
  const [runTimes, setRunTimes] = useState({});
  const [classNotes, setClassNotes] = useState({});

  // --- UI 控制狀態 ---
  const [newSemesterInput, setNewSemesterInput] = useState('');
  const [newClassInput, setNewClassInput] = useState('');
  const [newCompInput, setNewCompInput] = useState('');
  const [manageClass, setManageClass] = useState('701');
  const [bulkStudentInput, setBulkStudentInput] = useState('');
  const [newStudentNum, setNewStudentNum] = useState('');
  const [newStudentName, setNewStudentName] = useState('');
  const [newLessonTitle, setNewLessonTitle] = useState('');
  const [newSwimLessonTitle, setNewSwimLessonTitle] = useState('');
  const [newTest, setNewTest] = useState({
    category: TEST_CATEGORIES[0],
    name: '',
    unit: '',
    type: 'medal',
    gBoy: '',
    sBoy: '',
    bBoy: '',
    gGirl: '',
    sGirl: '',
    bGirl: '',
    passBoy: '',
    passGirl: '',
  });

  const todayStr = new Date().toISOString().split('T')[0];

  // 一般體育 UI 狀態
  const [genSubTab, setGenSubTab] = useState('attendance');
  const [attClass, setAttClass] = useState('');
  const [attLesson, setAttLesson] = useState('');
  const [attDate, setAttDate] = useState(todayStr);
  const [currentGenAtt, setCurrentGenAtt] = useState({});
  const [groupMode, setGroupMode] = useState('groups');
  const [groupParam, setGroupParam] = useState(4);
  const [groups, setGroups] = useState(null);
  const [gradClass, setGradClass] = useState('');
  const [gradTest, setGradTest] = useState('');
  const [currentScores, setCurrentScores] = useState({});
  const [bonusClass, setBonusClass] = useState('');
  const [compClass, setCompClass] = useState('');
  const [compItem, setCompItem] = useState('');
  const [noteClass, setNoteClass] = useState('');
  const [currentNote, setCurrentNote] = useState('');

  // 體適能 UI 狀態
  const [fitSubTab, setFitSubTab] = useState('input');
  const [fitClass, setFitClass] = useState('');
  const [currentFitData, setCurrentFitData] = useState({});
  const [bulkFitInput, setBulkFitInput] = useState('');
  const [stdGradeView, setStdGradeView] = useState('7');
  const [fitStatGrade, setFitStatGrade] = useState('7');
  const [fitStatItem, setFitStatItem] = useState('flex');

  // 成績輸出 UI 狀態
  const [reportSubTab, setReportSubTab] = useState('master');
  const [repClass, setRepClass] = useState('');
  const [masterClass, setMasterClass] = useState('');

  // 游泳課 UI 狀態
  const [swimSubTab, setSwimSubTab] = useState('attendance');
  const [swimClass, setSwimClass] = useState('');
  const [swimLesson, setSwimLesson] = useState('');
  const [swimDate, setSwimDate] = useState(todayStr);
  const [currentSwimAtt, setCurrentSwimAtt] = useState({});
  const [swimMakeupView, setSwimMakeupView] = useState('cards');

  // 共用的選拔視圖控制
  const [selClass, setSelClass] = useState('');
  const [selItem, setSelItem] = useState('');
  const [currentTimes, setCurrentTimes] = useState({});
  const [selView, setSelView] = useState('input');
  const [selGradeFilter, setSelGradeFilter] = useState('7');

  const [swimTestClass, setSwimTestClass] = useState('');
  const [swimTestItem, setSwimTestItem] = useState('25M自由式');
  const [currentSwimTimes, setCurrentSwimTimes] = useState({});
  const [swimSelectionView, setSwimSelectionView] = useState('input');
  const [swimGradeFilter, setSwimGradeFilter] = useState('7');

  // --- Firebase 同步 ---
  useEffect(() => {
    const fetchData = async () => {
      try {
        const docSnap = await getDoc(doc(db, 'pe_app', 'master_data'));
        if (docSnap.exists()) {
          const data = docSnap.data();
          if (data.semesterList) setSemesterList(data.semesterList);
          if (data.currentSemester) setCurrentSemester(data.currentSemester);
          if (data.classesList) setClassesList(data.classesList);
          if (data.competitionsList) setCompetitionsList(data.competitionsList);
          if (data.studentsData) setStudentsData(data.studentsData);
          if (data.lessons) setLessons(data.lessons);
          if (data.swimLessonList) setSwimLessonList(data.swimLessonList);
          if (data.testItems) setTestItems(data.testItems);
          if (data.genRecords) setGenRecords(data.genRecords);
          if (data.fitnessRecords) setFitnessRecords(data.fitnessRecords);
          if (data.fitnessStandards) setFitnessStandards(data.fitnessStandards);
          if (data.testScores) setTestScores(data.testScores);
          if (data.bonusRecords) setBonusRecords(data.bonusRecords);
          if (data.compRecords) setCompRecords(data.compRecords);
          if (data.swimRecords) setSwimRecords(data.swimRecords);
          if (data.swimTimes) setSwimTimes(data.swimTimes);
          if (data.runTimes) setRunTimes(data.runTimes);
          if (data.classNotes) setClassNotes(data.classNotes);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoaded(true);
      }
    };
    fetchData();
  }, []);

  const saveToCloud = async (updates) => {
    try {
      await setDoc(doc(db, 'pe_app', 'master_data'), updates, { merge: true });
    } catch (e) {}
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };
  const getStudents = (cls) => studentsData[`${currentSemester}_${cls}`] || [];

  // ==========================================
  // 工具函數：成績與狀態判定
  // ==========================================
  const getScoreDisplay = (testId, scoreStr, isBoy) => {
    const score = parseFloat(scoreStr);
    if (isNaN(score)) return null;
    const test = testItems.find((t) => t.id === testId);
    if (!test) return null;
    if (test.type === 'medal' && test.thresholds) {
      const t = isBoy ? test.thresholds.boy : test.thresholds.girl;
      if (!t || isNaN(t.g))
        return {
          text: '⚠️無標準',
          class: 'text-slate-400 text-xs font-bold',
          val: 0,
        };
      const isLessBetter = t.g < t.b;
      if (isLessBetter ? score <= t.g : score >= t.g)
        return {
          text: '🥇金牌',
          class: 'text-yellow-600 font-black',
          val: 100,
        };
      if (isLessBetter ? score <= t.s : score >= t.s)
        return { text: '🥈銀牌', class: 'text-slate-500 font-black', val: 85 };
      if (isLessBetter ? score <= t.b : score >= t.b)
        return { text: '🥉銅牌', class: 'text-orange-600 font-black', val: 70 };
      return { text: '🔴待加強', class: 'text-red-500 font-black', val: 40 };
    }
    if (test.type === 'pass') {
      const target = isBoy ? test.passThreshold?.boy : test.passThreshold?.girl;
      return score >= (target || 0)
        ? { text: '✅合格', class: 'text-green-600 font-black', val: 90 }
        : { text: '❌未達', class: 'text-red-500 font-black', val: 40 };
    }
    return { text: '📝已測', class: 'text-blue-500 font-bold', val: 80 };
  };

  // 體適能專用判定
  const getFitStatus = (type, valStr, isBoy, grade) => {
    const score = parseFloat(valStr);
    if (isNaN(score) || !grade) return null;
    const stds = fitnessStandards[grade]?.[isBoy ? 'boy' : 'girl']?.[type];
    if (!stds || isNaN(stds.g) || isNaN(stds.s) || isNaN(stds.b))
      return {
        text: '⚠️無標準',
        class: 'text-slate-400 text-xs font-bold',
        val: 0,
      };

    // 依據設定的門檻動態判斷越小越好還是越大越好
    const isLessBetter = stds.g < stds.b;
    if (isLessBetter) {
      if (score <= stds.g)
        return {
          text: '🥇金牌',
          class: 'text-yellow-600 font-black',
          val: 100,
        };
      if (score <= stds.s)
        return { text: '🥈銀牌', class: 'text-slate-500 font-black', val: 85 };
      if (score <= stds.b)
        return { text: '🥉銅牌', class: 'text-orange-600 font-black', val: 70 };
    } else {
      if (score >= stds.g)
        return {
          text: '🥇金牌',
          class: 'text-yellow-600 font-black',
          val: 100,
        };
      if (score >= stds.s)
        return { text: '🥈銀牌', class: 'text-slate-500 font-black', val: 85 };
      if (score >= stds.b)
        return { text: '🥉銅牌', class: 'text-orange-600 font-black', val: 70 };
    }
    return { text: '🔴待加強', class: 'text-red-500 font-black', val: 40 };
  };

  const getBestTime = (timesObj) => {
    if (!timesObj) return null;
    const vals = [parseFloat(timesObj.t1), parseFloat(timesObj.t2)].filter(
      (v) => !isNaN(v)
    );
    return vals.length > 0 ? Math.min(...vals) : null;
  };

  const copyTableToExcel = (tableId) => {
    const el = document.getElementById(tableId);
    if (el && window.getSelection) {
      const sel = window.getSelection();
      sel.removeAllRanges();
      const range = document.createRange();
      range.selectNodeContents(el);
      sel.addRange(range);
      document.execCommand('copy');
      sel.removeAllRanges();
      showToast('📋 已複製，可貼上至 Excel！');
    }
  };

  // ==========================================
  // 事件處理函數
  // ==========================================
  const handleAddSemester = () => {
    if (!newSemesterInput.trim()) return;
    const updated = [...semesterList, newSemesterInput.trim()];
    setSemesterList(updated);
    setCurrentSemester(newSemesterInput.trim());
    setNewSemesterInput('');
    saveToCloud({
      semesterList: updated,
      currentSemester: newSemesterInput.trim(),
    });
    showToast('✅ 新增學期成功');
  };
  const handleAddClass = () => {
    if (!newClassInput.trim() || classesList.includes(newClassInput.trim()))
      return;
    const updated = [...classesList, newClassInput.trim()];
    setClassesList(updated);
    setNewClassInput('');
    saveToCloud({ classesList: updated });
    showToast('✅ 班級新增成功');
  };
  const handleRemoveClass = (cls) => {
    if (!window.confirm(`確定要刪除 ${cls} 班的選項嗎？`)) return;
    const updated = classesList.filter((c) => c !== cls);
    setClassesList(updated);
    if (manageClass === cls) setManageClass(updated[0] || '');
    saveToCloud({ classesList: updated });
  };
  const handleImportStudents = () => {
    if (!bulkStudentInput.trim() || !manageClass) return;
    const lines = bulkStudentInput.split('\n').filter((l) => l.trim());
    const newStudents = lines.map((line, idx) => {
      const parts = line.split(/[\t,]+| {2,}/);
      let num = idx + 1,
        name = line.trim();
      if (parts.length >= 2 && !isNaN(parseInt(parts[0]))) {
        num = parseInt(parts[0]);
        name = parts[1].trim();
      }
      return { id: `s_${Date.now()}_${num}`, num, name };
    });
    const updatedData = {
      ...studentsData,
      [`${currentSemester}_${manageClass}`]: newStudents,
    };
    setStudentsData(updatedData);
    setBulkStudentInput('');
    saveToCloud({ studentsData: updatedData });
    showToast('🎉 匯入成功');
  };
  const handleDeleteStudent = (id) => {
    if (!window.confirm('移除學生？')) return;
    const key = `${currentSemester}_${manageClass}`;
    const updated = {
      ...studentsData,
      [key]: (studentsData[key] || []).filter((s) => s.id !== id),
    };
    setStudentsData(updated);
    saveToCloud({ studentsData: updated });
  };
  const handleAddSingleStudent = () => {
    if (!newStudentName.trim() || !newStudentNum) return;
    const key = `${currentSemester}_${manageClass}`;
    const updated = {
      ...studentsData,
      [key]: [
        ...(studentsData[key] || []),
        {
          id: `s_${Date.now()}`,
          num: parseInt(newStudentNum),
          name: newStudentName.trim(),
        },
      ].sort((a, b) => a.num - b.num),
    };
    setStudentsData(updated);
    setNewStudentNum('');
    setNewStudentName('');
    saveToCloud({ studentsData: updated });
  };
  const handleUpdateStudent = (id, field, value) => {
    const key = `${currentSemester}_${manageClass}`;
    const updatedList = (studentsData[key] || []).map((s) =>
      s.id === id
        ? { ...s, [field]: field === 'num' ? parseInt(value) || '' : value }
        : s
    );
    const updatedData = {
      ...studentsData,
      [key]: updatedList.sort((a, b) => a.num - b.num),
    };
    setStudentsData(updatedData);
    saveToCloud({ studentsData: updatedData });
  };
  const handleAddComp = () => {
    if (!newCompInput.trim() || competitionsList.includes(newCompInput.trim()))
      return;
    const updated = [...competitionsList, newCompInput.trim()];
    setCompetitionsList(updated);
    setNewCompInput('');
    saveToCloud({ competitionsList: updated });
    showToast('✅ 班際活動新增成功');
  };
  const handleRemoveComp = (cmp) => {
    if (!window.confirm(`確定要刪除 ${cmp} 的選項嗎？`)) return;
    const updated = competitionsList.filter((c) => c !== cmp);
    setCompetitionsList(updated);
    saveToCloud({ competitionsList: updated });
  };
  const handleAddLesson = (type) => {
    if (type === 'gen' && newLessonTitle.trim()) {
      const updated = [
        ...lessons,
        { id: `l_${Date.now()}`, title: newLessonTitle.trim() },
      ];
      setLessons(updated);
      setNewLessonTitle('');
      saveToCloud({ lessons: updated });
      showToast('✅ 體育進度新增成功');
    } else if (type === 'swim' && newSwimLessonTitle.trim()) {
      const updated = [
        ...swimLessonList,
        { id: `sl_${Date.now()}`, title: newSwimLessonTitle.trim() },
      ];
      setSwimLessonList(updated);
      setNewSwimLessonTitle('');
      saveToCloud({ swimLessonList: updated });
      showToast('✅ 游泳進度新增成功');
    }
  };
  const handleRemoveLesson = (id, type) => {
    if (type === 'gen') {
      const u = lessons.filter((l) => l.id !== id);
      setLessons(u);
      saveToCloud({ lessons: u });
    } else {
      const u = swimLessonList.filter((l) => l.id !== id);
      setSwimLessonList(u);
      saveToCloud({ swimLessonList: u });
    }
  };

  const handleAddTest = () => {
    if (!newTest.name.trim()) return showToast('請填寫名稱');
    const newItem = {
      id: `t_${Date.now()}`,
      category: newTest.category,
      name: newTest.name.trim(),
      unit: newTest.unit,
      type: newTest.type,
    };
    if (newTest.type === 'medal')
      newItem.thresholds = {
        boy: {
          g: parseFloat(newTest.gBoy),
          s: parseFloat(newTest.sBoy),
          b: parseFloat(newTest.bBoy),
        },
        girl: {
          g: parseFloat(newTest.gGirl),
          s: parseFloat(newTest.sGirl),
          b: parseFloat(newTest.bGirl),
        },
      };
    else if (newTest.type === 'pass')
      newItem.passThreshold = {
        boy: parseFloat(newTest.passBoy),
        girl: parseFloat(newTest.passGirl),
      };
    const updated = [...testItems, newItem];
    setTestItems(updated);
    setNewTest({
      category: TEST_CATEGORIES[0],
      name: '',
      unit: '',
      type: 'medal',
      gBoy: '',
      sBoy: '',
      bBoy: '',
      gGirl: '',
      sGirl: '',
      bGirl: '',
      passBoy: '',
      passGirl: '',
    });
    saveToCloud({ testItems: updated });
    showToast('🌟 測驗新增成功');
  };
  const handleRemoveTest = (id) => {
    const updated = testItems.filter((t) => t.id !== id);
    setTestItems(updated);
    saveToCloud({ testItems: updated });
  };

  const handleRandomGrouping = () => {
    const presentIds = Object.keys(currentGenAtt).filter(
      (id) => currentGenAtt[id] === '出席'
    );
    const students = getStudents(attClass);
    if (presentIds.length === 0) return showToast('沒有出席的學生可分組！');
    let shuffled = [...presentIds];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    let numGroups = 4;
    const p = parseInt(groupParam);
    if (isNaN(p) || p <= 0) return showToast('請輸入有效數字');
    if (groupMode === 'groups') {
      numGroups = p;
    } else {
      numGroups = Math.ceil(shuffled.length / p);
    }
    const newGroups = Array.from({ length: numGroups }, () => []);
    shuffled.forEach((id, i) => {
      const student = students.find((s) => s.id === id);
      if (student) newGroups[i % numGroups].push(student);
    });
    setGroups(newGroups);
    showToast('🎲 分組完成！');
  };
  const handleBonusChange = (sId, val) => {
    const key = `${currentSemester}_${bonusClass}`;
    const classBonus = { ...(bonusRecords[key] || {}) };
    classBonus[sId] = val;
    const updated = { ...bonusRecords, [key]: classBonus };
    setBonusRecords(updated);
  };
  const saveBonus = () => {
    saveToCloud({ bonusRecords });
    showToast('💯 加分儲存成功！');
  };

  const loadGenLesson = () => {
    if (!attClass || !attLesson || !attDate)
      return showToast('請選擇班級、日期與進度');
    const key = `${currentSemester}_${attClass}_${attDate}_${attLesson}`;
    if (genRecords[key]) setCurrentGenAtt(genRecords[key]);
    else {
      const init = {};
      getStudents(attClass).forEach((s) => (init[s.id] = '出席'));
      setCurrentGenAtt(init);
      showToast('✅ 名單載入成功');
    }
  };
  const saveGenLesson = () => {
    const key = `${currentSemester}_${attClass}_${attDate}_${attLesson}`;
    const updated = { ...genRecords, [key]: currentGenAtt };
    setGenRecords(updated);
    saveToCloud({ genRecords: updated });
    showToast('💾 點名紀錄儲存成功！');
  };

  const loadScores = () => {
    if (!gradClass || !gradTest) return showToast('請先選擇班級與測驗項目');
    const key = `${currentSemester}_${gradClass}_${gradTest}`;
    setCurrentScores(testScores[key] || {});
    showToast('✅ 測驗表載入成功！');
  };
  const saveScores = () => {
    const key = `${currentSemester}_${gradClass}_${gradTest}`;
    const updated = { ...testScores, [key]: currentScores };
    setTestScores(updated);
    saveToCloud({ testScores: updated });
    showToast('🏆 測驗成績儲存成功！');
  };

  const toggleComp = (studentId, comp) => {
    const key = `${currentSemester}_${studentId}`;
    const recs = compRecords[key] || [];
    const updatedRecs = recs.includes(comp)
      ? recs.filter((c) => c !== comp)
      : [...recs, comp];
    const updated = { ...compRecords, [key]: updatedRecs };
    setCompRecords(updated);
    saveToCloud({ compRecords: updated });
  };
  const saveClassNote = () => {
    const key = `${currentSemester}_${noteClass}`;
    const updated = { ...classNotes, [key]: currentNote };
    setClassNotes(updated);
    saveToCloud({ classNotes: updated });
    showToast('📝 備忘錄儲存成功！');
  };

  const loadSwimLesson = () => {
    if (!swimClass || !swimDate) return showToast('請選擇班級與日期');
    const key = `${currentSemester}_${swimClass}_${swimDate}`;
    if (swimRecords[key]) setCurrentSwimAtt(swimRecords[key]);
    else {
      const init = {};
      getStudents(swimClass).forEach(
        (s) =>
          (init[s.id] = {
            status: '出席',
            needsReport: false,
            reportSubmitted: false,
            makeupCompleted: false,
          })
      );
      setCurrentSwimAtt(init);
      showToast('✅ 游泳名單載入成功');
    }
  };
  const saveSwimLesson = () => {
    const sKey = `${currentSemester}_${swimClass}_${swimDate}`;
    const updatedSwim = { ...swimRecords, [sKey]: currentSwimAtt };
    setSwimRecords(updatedSwim);
    let updatedGen = genRecords;
    if (swimLesson) {
      const genKey = `${currentSemester}_${swimClass}_${swimDate}_${swimLesson}`;
      const mappedAtt = {};
      Object.keys(currentSwimAtt).forEach(
        (id) => (mappedAtt[id] = currentSwimAtt[id].status)
      );
      updatedGen = { ...genRecords, [genKey]: mappedAtt };
      setGenRecords(updatedGen);
    }
    saveToCloud({ swimRecords: updatedSwim, genRecords: updatedGen });
    showToast('🏊 游泳點名與進度儲存成功！');
  };

  const handleResolveSwim = (recordKey, studentId, type) => {
    if (!window.confirm(`確定要標記這筆資料為「已完成」嗎？`)) return;
    const updated = { ...swimRecords };
    const newRecord = {
      ...updated[recordKey],
      [studentId]: { ...updated[recordKey][studentId] },
    };
    if (type === 'makeup') newRecord[studentId].makeupCompleted = true;
    if (type === 'report') newRecord[studentId].reportSubmitted = true;
    updated[recordKey] = newRecord;
    setSwimRecords(updated);
    saveToCloud({ swimRecords: updated });
    showToast('✅ 狀態已更新');
  };

  const getLeaveHistory = (recordsObj, cls, date, sId) => {
    let dates = [];
    Object.entries(recordsObj).forEach(([key, rec]) => {
      if (key.startsWith(`${currentSemester}_${cls}_`)) {
        const dStr = key.split('_')[2];
        if (
          dStr !== date &&
          rec[sId] &&
          rec[sId].status !== '出席' &&
          rec[sId] !== '出席'
        )
          dates.push(`${dStr.slice(5)}(${rec[sId].status || rec[sId]})`);
      }
    });
    return dates;
  };

  const updateFitStd = (grade, gender, type, medal, val) => {
    const num = parseFloat(val);
    const newStds = JSON.parse(JSON.stringify(fitnessStandards));
    if (!newStds[grade])
      newStds[grade] = {
        boy: {
          flex: { g: '', s: '', b: '' },
          power: { g: '', s: '', b: '' },
          muscle: { g: '', s: '', b: '' },
          cardio: { g: '', s: '', b: '' },
        },
        girl: {
          flex: { g: '', s: '', b: '' },
          power: { g: '', s: '', b: '' },
          muscle: { g: '', s: '', b: '' },
          cardio: { g: '', s: '', b: '' },
        },
      };
    newStds[grade][gender][type][medal] = isNaN(num) ? '' : num;
    setFitnessStandards(newStds);
  };

  const handleFitnessImport = () => {
    if (!bulkFitInput.trim() || !fitClass)
      return showToast('請先選擇班級並輸入資料');
    const lines = bulkFitInput.split('\n');
    const newData = { ...currentFitData };
    const students = getStudents(fitClass);
    lines.forEach((line) => {
      const parts = line.split(/[\t,]+/);
      if (parts.length >= 2) {
        const student = students.find((s) => s.num === parseInt(parts[0]));
        if (student)
          newData[student.id] = {
            flex: parts[1] || '',
            power: parts[2] || '',
            muscle: parts[3] || '',
            cardio: parts[4] || '',
          };
      }
    });
    setCurrentFitData(newData);
    setBulkFitInput('');
    showToast('✅ 批次解析成功，請記得儲存');
  };

  const generateFitStats = () => {
    let allBoys = [],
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
              const status = getFitStatus(
                fitStatItem,
                data[fitStatItem],
                isBoy,
                fitStatGrade
              );
              if (isBoy)
                allBoys.push({ ...s, className: c, score: val, status });
              else allGirls.push({ ...s, className: c, score: val, status });
            }
          }
        });
      });
    const boyStds = fitnessStandards[fitStatGrade]?.boy?.[fitStatItem];
    const isBoyLessBetter = boyStds ? boyStds.g < boyStds.b : false;
    allBoys.sort((a, b) =>
      isBoyLessBetter ? a.score - b.score : b.score - a.score
    );
    const girlStds = fitnessStandards[fitStatGrade]?.girl?.[fitStatItem];
    const isGirlLessBetter = girlStds ? girlStds.g < girlStds.b : false;
    allGirls.sort((a, b) =>
      isGirlLessBetter ? a.score - b.score : b.score - a.score
    );
    const all = [...allBoys, ...allGirls];
    return {
      boysTop: allBoys.slice(0, 20),
      girlsTop: allGirls.slice(0, 20),
      golds: all.filter((x) => x.status?.text?.includes('🥇')),
      silvers: all.filter((x) => x.status?.text?.includes('🥈')),
      bronzes: all.filter((x) => x.status?.text?.includes('🥉')),
    };
  };

  // --- 共用選拔模組 (游泳/跑步) ---
  const renderSelectionModule = (mode) => {
    const isSwim = mode === 'swim';
    const mainColor = isSwim ? 'cyan' : 'red';
    const dbTimes = isSwim ? swimTimes : runTimes;
    const setDbTimes = isSwim ? setSwimTimes : setRunTimes;
    const Icon = isSwim ? Droplets : Timer;

    const selClassState = isSwim ? swimTestClass : selClass;
    const setSelClassState = isSwim ? setSwimTestClass : setSelClass;
    const selItemState = isSwim ? swimTestItem : selItem;
    const setSelItemState = isSwim ? setSwimTestItem : setSelItem;
    const currentTimesState = isSwim ? currentSwimTimes : currentTimes;
    const setCurrentTimesState = isSwim ? setCurrentSwimTimes : setCurrentTimes;
    const selViewState = isSwim ? swimSelectionView : selView;
    const setSelViewState = isSwim ? setSwimSelectionView : setSelView;
    const selGradeFilterState = isSwim ? swimGradeFilter : selGradeFilter;
    const setSelGradeFilterState = isSwim
      ? setSwimGradeFilter
      : setSelGradeFilter;

    const load = () => {
      if (!selClassState || !selItemState) return showToast('請選擇班級與項目');
      setCurrentTimesState(
        dbTimes[`${currentSemester}_${selClassState}_${selItemState}`] || {}
      );
      showToast('✅ 載入成功');
    };
    const save = () => {
      if (!selClassState || !selItemState) return;
      const key = `${currentSemester}_${selClassState}_${selItemState}`;
      const updated = { ...dbTimes, [key]: currentTimesState };
      setDbTimes(updated);
      saveToCloud({ [isSwim ? 'swimTimes' : 'runTimes']: updated });
      showToast('💾 儲存成功');
    };

    const getTop10 = (grade, isBoy) => {
      let all = [];
      Object.entries(dbTimes).forEach(([key, recs]) => {
        const [sem, cls, item] = key.split('_');
        if (
          sem === currentSemester &&
          item === selItemState &&
          cls.startsWith(grade)
        ) {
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

    const top10Boys = getStudents(selClassState)
      .filter((s) => s.num >= 21)
      .map((s) => ({ ...s, bestTime: getBestTime(currentTimesState[s.id]) }))
      .filter((s) => s.bestTime !== null)
      .sort((a, b) => a.bestTime - b.bestTime)
      .slice(0, 10);
    const top10Girls = getStudents(selClassState)
      .filter((s) => s.num <= 20)
      .map((s) => ({ ...s, bestTime: getBestTime(currentTimesState[s.id]) }))
      .filter((s) => s.bestTime !== null)
      .sort((a, b) => a.bestTime - b.bestTime)
      .slice(0, 10);

    return (
      <div className="space-y-6">
        <div
          className={`bg-white p-6 rounded-[2rem] shadow-sm border border-${mainColor}-100 flex flex-wrap justify-between items-center gap-6`}
        >
          <div className="flex flex-wrap gap-4 flex-1 items-end">
            <div className="min-w-[120px]">
              <label className="block text-sm font-black mb-2 text-slate-700">
                測驗班級
              </label>
              <select
                className={`w-full p-3 border-2 rounded-xl bg-${mainColor}-50/50 outline-none font-black`}
                value={selClassState}
                onChange={(e) => {
                  setSelClassState(e.target.value);
                  setCurrentTimesState({});
                  setSelViewState('input');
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
              <label className="block text-sm font-black mb-2 text-slate-700">
                項目名稱
              </label>
              <input
                type="text"
                className={`w-full p-3 border-2 rounded-xl bg-${mainColor}-50/50 outline-none font-black`}
                value={selItemState}
                onChange={(e) => {
                  setSelItemState(e.target.value);
                  setCurrentTimesState({});
                }}
                placeholder={isSwim ? '例: 25M自由式' : '例: 100M跑'}
              />
            </div>
            <button
              onClick={load}
              className={`px-8 py-3.5 bg-${mainColor}-600 text-white rounded-xl font-black shadow-md hover:bg-${mainColor}-700 transition-colors`}
            >
              載入測驗單
            </button>
          </div>
          <div className="flex gap-2 bg-slate-50 p-2 rounded-2xl border border-slate-100">
            <button
              onClick={() => setSelViewState('input')}
              className={`px-5 py-3 rounded-xl font-black transition-all flex items-center gap-2 ${
                selViewState === 'input'
                  ? `bg-${mainColor}-600 text-white`
                  : 'text-slate-500 hover:bg-white'
              }`}
            >
              <Edit3 size={18} />
              單班輸入
            </button>
            <button
              onClick={() => setSelViewState('grade')}
              className={`px-5 py-3 rounded-xl font-black transition-all flex items-center gap-2 ${
                selViewState === 'grade'
                  ? 'bg-yellow-500 text-white'
                  : 'text-slate-500 hover:bg-white'
              }`}
            >
              <Trophy size={18} />
              全年級排行
            </button>
            <button
              onClick={() => setSelViewState('excel')}
              className={`px-5 py-3 rounded-xl font-black transition-all flex items-center gap-2 ${
                selViewState === 'excel'
                  ? 'bg-green-600 text-white'
                  : 'text-slate-500 hover:bg-white'
              }`}
            >
              <List size={18} />
              導出報表
            </button>
          </div>
        </div>

        {selViewState === 'input' && selClassState && selItemState && (
          <div className="grid xl:grid-cols-12 gap-8 animate-fade-in">
            <div
              className={`xl:col-span-8 bg-white rounded-[2.5rem] shadow-xl border border-${mainColor}-100 overflow-hidden flex flex-col`}
            >
              <div
                className={`p-6 bg-gradient-to-r from-${mainColor}-50 to-white border-b border-${mainColor}-100 flex justify-between items-center`}
              >
                <h3
                  className={`font-black text-${mainColor}-900 text-2xl flex items-center gap-3`}
                >
                  <Icon className={`text-${mainColor}-500`} /> {selClassState}班
                  - {selItemState} 計時測驗
                </h3>
                <button
                  onClick={save}
                  className={`bg-${mainColor}-600 text-white px-6 py-2.5 rounded-xl font-black flex items-center gap-2 hover:bg-${mainColor}-700 active:scale-95 transition-all`}
                >
                  <Save size={20} />
                  儲存秒數
                </button>
              </div>
              <div className="p-6 overflow-x-auto flex-1">
                <table className="w-full text-center whitespace-nowrap">
                  <thead>
                    <tr className="border-b-2">
                      <th className="p-3 text-slate-400 font-black text-left">
                        座號/姓名
                      </th>
                      <th className="p-3 text-slate-400 font-black">
                        第 1 次 (秒)
                      </th>
                      <th className="p-3 text-slate-400 font-black border-r-2">
                        第 2 次 (秒)
                      </th>
                      <th
                        className={`p-3 text-${mainColor}-600 font-black text-lg`}
                      >
                        最佳成績
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {getStudents(selClassState).map((s) => {
                      const isBoy = s.num >= 21;
                      const t = currentTimesState[s.id] || { t1: '', t2: '' };
                      const best = getBestTime(t);
                      return (
                        <tr
                          key={s.id}
                          className={`hover:bg-${mainColor}-50/20`}
                        >
                          <td className="p-3 font-black text-slate-800 text-left">
                            <span
                              className={`inline-block w-8 py-0.5 text-sm text-center rounded-lg text-white mr-3 ${
                                isBoy ? 'bg-blue-400' : 'bg-pink-400'
                              }`}
                            >
                              {isBoy ? '男' : '女'}
                            </span>
                            <span className="text-slate-400 mr-2">{s.num}</span>
                            {s.name}
                          </td>
                          <td className="p-3">
                            <input
                              type="number"
                              step="0.01"
                              className={`w-24 p-2 text-center bg-slate-50 border rounded-xl font-black outline-none focus:border-${mainColor}-400 focus:bg-white`}
                              value={t.t1}
                              onChange={(e) =>
                                setCurrentTimesState({
                                  ...currentTimesState,
                                  [s.id]: { ...t, t1: e.target.value },
                                })
                              }
                            />
                          </td>
                          <td className="p-3 border-r-2">
                            <input
                              type="number"
                              step="0.01"
                              className={`w-24 p-2 text-center bg-slate-50 border rounded-xl font-black outline-none focus:border-${mainColor}-400 focus:bg-white`}
                              value={t.t2}
                              onChange={(e) =>
                                setCurrentTimesState({
                                  ...currentTimesState,
                                  [s.id]: { ...t, t2: e.target.value },
                                })
                              }
                            />
                          </td>
                          <td
                            className={`p-3 font-black text-${mainColor}-600 text-2xl`}
                          >
                            {best || '-'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="xl:col-span-4 space-y-8">
              <div className="bg-pink-50 rounded-[2.5rem] border border-pink-100 p-6 shadow-sm">
                <h3 className="font-black text-pink-800 text-2xl mb-5 flex items-center gap-2">
                  <Medal size={28} className="text-pink-500" /> 女生前 10 名
                </h3>
                {top10Girls.length === 0 ? (
                  <div className="text-slate-400 font-bold p-4 bg-white rounded-xl text-center">
                    尚無紀錄
                  </div>
                ) : (
                  top10Girls.map((r, i) => (
                    <div
                      key={r.id}
                      className="flex justify-between items-center bg-white p-3 rounded-xl mb-2 shadow-sm font-black"
                    >
                      <span className="text-slate-700">
                        <span
                          className={`text-white w-7 py-0.5 inline-block text-center rounded-lg mr-3 shadow-sm ${
                            i < 3 ? 'bg-yellow-400' : 'bg-slate-400'
                          }`}
                        >
                          {i + 1}
                        </span>
                        {r.num}. {r.name}
                      </span>
                      <span className="text-pink-600 text-xl">
                        {r.bestTime}
                      </span>
                    </div>
                  ))
                )}
              </div>
              <div className="bg-blue-50 rounded-[2.5rem] border border-blue-100 p-6 shadow-sm">
                <h3 className="font-black text-blue-800 text-2xl mb-5 flex items-center gap-2">
                  <Medal size={28} className="text-blue-500" /> 男生前 10 名
                </h3>
                {top10Boys.length === 0 ? (
                  <div className="text-slate-400 font-bold p-4 bg-white rounded-xl text-center">
                    尚無紀錄
                  </div>
                ) : (
                  top10Boys.map((r, i) => (
                    <div
                      key={r.id}
                      className="flex justify-between items-center bg-white p-3 rounded-xl mb-2 shadow-sm font-black"
                    >
                      <span className="text-slate-700">
                        <span
                          className={`text-white w-7 py-0.5 inline-block text-center rounded-lg mr-3 shadow-sm ${
                            i < 3 ? 'bg-yellow-400' : 'bg-slate-400'
                          }`}
                        >
                          {i + 1}
                        </span>
                        {r.num}. {r.name}
                      </span>
                      <span className="text-blue-600 text-xl">
                        {r.bestTime}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {selViewState === 'grade' && selItemState && (
          <div className="bg-white rounded-[2.5rem] shadow-xl border-2 border-yellow-200 p-8 animate-fade-in">
            <div className="flex justify-between items-center mb-8 border-b-2 border-yellow-50 pb-6">
              <h3 className="font-black text-yellow-900 text-3xl flex items-center gap-3">
                <Trophy className="text-yellow-500 fill-yellow-500" size={36} />{' '}
                {selItemState} 全年級排行 ({currentSemester})
              </h3>
              <div className="flex gap-2 bg-slate-50 p-2 rounded-2xl border">
                {['7', '8', '9'].map((g) => (
                  <button
                    key={g}
                    onClick={() => setSelGradeFilterState(g)}
                    className={`px-6 py-2.5 rounded-xl font-black text-lg transition-all ${
                      selGradeFilterState === g
                        ? 'bg-yellow-500 text-white shadow-md'
                        : 'text-slate-500 hover:bg-white'
                    }`}
                  >
                    {g} 年級
                  </button>
                ))}
              </div>
            </div>
            <div className="grid lg:grid-cols-2 gap-10">
              <div className="bg-pink-50/50 p-6 rounded-[2rem] border-2 border-pink-100 shadow-sm">
                <h3 className="font-black text-pink-800 text-2xl mb-6 flex items-center gap-2">
                  <Medal size={28} /> 女子組 Top 10
                </h3>
                <div className="space-y-3">
                  {getTop10(selGradeFilterState, false).length === 0 ? (
                    <div className="text-center text-slate-400 font-bold bg-white p-6 rounded-2xl border-dashed border-2">
                      尚無成績紀錄
                    </div>
                  ) : (
                    getTop10(selGradeFilterState, false).map((r, i) => (
                      <div
                        key={r.id}
                        className="flex justify-between items-center bg-white p-4 rounded-2xl shadow-sm font-black border border-pink-50"
                      >
                        <span className="text-slate-800 flex items-center gap-3 text-lg">
                          <span
                            className={`inline-flex justify-center items-center w-8 h-8 text-white rounded-xl shadow-sm ${
                              i === 0
                                ? 'bg-yellow-400 text-yellow-900'
                                : i === 1
                                ? 'bg-slate-300 text-slate-700'
                                : i === 2
                                ? 'bg-orange-400 text-orange-900'
                                : 'bg-pink-300'
                            }`}
                          >
                            {i + 1}
                          </span>
                          <span className="text-sm text-pink-600 bg-pink-100 px-2 py-0.5 rounded-lg">
                            {r.className}
                          </span>{' '}
                          {r.name}
                        </span>
                        <span className="text-pink-600 text-2xl">
                          {r.bestTime}{' '}
                          <span className="text-sm text-pink-400">秒</span>
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
              <div className="bg-blue-50/50 p-6 rounded-[2rem] border-2 border-blue-100 shadow-sm">
                <h3 className="font-black text-blue-800 text-2xl mb-6 flex items-center gap-2">
                  <Medal size={28} /> 男子組 Top 10
                </h3>
                <div className="space-y-3">
                  {getTop10(selGradeFilterState, true).length === 0 ? (
                    <div className="text-center text-slate-400 font-bold bg-white p-6 rounded-2xl border-dashed border-2">
                      尚無成績紀錄
                    </div>
                  ) : (
                    getTop10(selGradeFilterState, true).map((r, i) => (
                      <div
                        key={r.id}
                        className="flex justify-between items-center bg-white p-4 rounded-2xl shadow-sm font-black border border-blue-50"
                      >
                        <span className="text-slate-800 flex items-center gap-3 text-lg">
                          <span
                            className={`inline-flex justify-center items-center w-8 h-8 text-white rounded-xl shadow-sm ${
                              i === 0
                                ? 'bg-yellow-400 text-yellow-900'
                                : i === 1
                                ? 'bg-slate-300 text-slate-700'
                                : i === 2
                                ? 'bg-orange-400 text-orange-900'
                                : 'bg-blue-400'
                            }`}
                          >
                            {i + 1}
                          </span>
                          <span className="text-sm text-blue-600 bg-blue-100 px-2 py-0.5 rounded-lg">
                            {r.className}
                          </span>{' '}
                          {r.name}
                        </span>
                        <span className="text-blue-600 text-2xl">
                          {r.bestTime}{' '}
                          <span className="text-sm text-blue-400">秒</span>
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {selViewState === 'excel' && selClassState && selItemState && (
          <div className="bg-white p-8 rounded-[2.5rem] border-2 border-green-200 shadow-xl overflow-x-auto animate-fade-in">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-black text-green-800 text-2xl flex items-center gap-3">
                <List size={28} /> {selClassState}班 - {selItemState} 測驗報表
              </h3>
              <button
                onClick={() => copyTableToExcel(`sel-excel-${mode}`)}
                className="flex items-center gap-2 px-6 py-2.5 bg-green-100 text-green-700 rounded-xl font-black hover:bg-green-600 hover:text-white transition-colors border border-green-200"
              >
                <Copy size={18} /> 複製表格至 Excel
              </button>
            </div>
            <table
              id={`sel-excel-${mode}`}
              className="w-full text-center border-collapse text-lg whitespace-nowrap"
            >
              <thead>
                <tr className="bg-green-50 border-b-4 border-green-200">
                  <th className="p-4 border-r font-black text-green-900">
                    班級
                  </th>
                  <th className="p-4 border-r font-black text-green-900">
                    座號
                  </th>
                  <th className="p-4 border-r font-black text-green-900">
                    姓名
                  </th>
                  <th className="p-4 border-r-2 border-green-200 font-black text-green-900">
                    性別
                  </th>
                  <th className="p-4 border-r font-black text-green-900">
                    第1次(秒)
                  </th>
                  <th className="p-4 border-r-2 border-green-200 font-black text-green-900">
                    第2次(秒)
                  </th>
                  <th className="p-4 font-black text-blue-800">最佳成績</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-green-50">
                {getStudents(selClassState).map((s) => {
                  const t = currentTimesState[s.id] || { t1: '', t2: '' };
                  const best = getBestTime(t);
                  return (
                    <tr key={s.id} className="hover:bg-green-50/50">
                      <td className="p-3 font-bold border-r text-slate-600">
                        {selClassState}
                      </td>
                      <td className="p-3 font-bold border-r text-slate-600">
                        {s.num}
                      </td>
                      <td className="p-3 font-black border-r text-slate-800">
                        {s.name}
                      </td>
                      <td className="p-3 font-bold border-r-2 border-green-100 text-slate-600">
                        {s.num <= 20 ? '女' : '男'}
                      </td>
                      <td className="p-3 font-bold border-r text-slate-700">
                        {t.t1}
                      </td>
                      <td className="p-3 font-bold border-r-2 border-green-100 text-slate-700">
                        {t.t2}
                      </td>
                      <td className="p-3 font-black text-blue-600 bg-blue-50/20 text-xl">
                        {best || ''}
                      </td>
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

  if (!isLoaded)
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-orange-500 animate-spin" />
      </div>
    );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans pb-16 selection:bg-orange-100">
      {toastMessage && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white px-8 py-4 rounded-2xl shadow-2xl flex items-center gap-3 animate-bounce print:hidden">
          <CheckCircle size={24} className="text-green-400" />{' '}
          <span className="font-black text-lg">{toastMessage}</span>
        </div>
      )}

      <div className="pt-8 pb-16 px-4 md:px-8 bg-gradient-to-r from-orange-500 to-amber-500 rounded-b-[3rem] mb-8 print:hidden">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between text-white gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <Sun size={32} />
            </div>
            <div>
              <h1 className="text-3xl font-black tracking-wide">
                體育教學管理系統
              </h1>
              <div className="text-sm font-bold opacity-80 mt-1">
                智慧校園解決方案
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 bg-white/20 p-2 rounded-xl font-black shadow-inner">
            學期切換：
            <select
              className="bg-transparent outline-none font-black text-white cursor-pointer"
              value={currentSemester}
              onChange={(e) => {
                setCurrentSemester(e.target.value);
                saveToCloud({ currentSemester: e.target.value });
              }}
            >
              {semesterList.map((s) => (
                <option key={s} value={s} className="text-slate-800">
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-8 -mt-12">
        <nav className="flex gap-2 mb-8 bg-white p-2 rounded-3xl shadow-xl border border-slate-100 overflow-x-auto print:hidden">
          {[
            {
              id: 'settings',
              label: '系統設定',
              icon: Settings,
              color: 'text-slate-600',
              activeBg: 'bg-slate-800',
            },
            {
              id: 'general',
              label: '一般體育',
              icon: Medal,
              color: 'text-orange-600',
              activeBg: 'bg-orange-500',
            },
            {
              id: 'fitness',
              label: '體適能專區',
              icon: Activity,
              color: 'text-rose-600',
              activeBg: 'bg-rose-500',
            },
            {
              id: 'swimming',
              label: '專屬游泳',
              icon: Droplets,
              color: 'text-cyan-600',
              activeBg: 'bg-cyan-500',
            },
            {
              id: 'reports',
              label: '成績與輸出',
              icon: Database,
              color: 'text-indigo-600',
              activeBg: 'bg-indigo-500',
            },
          ].map((m) => (
            <button
              key={m.id}
              onClick={() => {
                setActiveTab(m.id);
                setSelClass('');
                setSelItem('');
                setSelView('input');
              }}
              className={`flex-1 min-w-[120px] flex items-center justify-center gap-2 px-6 py-4 rounded-2xl font-black transition-all ${
                activeTab === m.id
                  ? `${m.activeBg} text-white shadow-lg`
                  : `hover:bg-slate-50 ${m.color}`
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
          {activeTab === 'settings' && (
            <div className="space-y-6 print:hidden animate-fade-in">
              <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-200">
                <h2 className="text-2xl font-black text-slate-800 mb-6 flex items-center gap-2">
                  <Settings className="text-slate-500" /> 基礎名單管理
                </h2>
                <div className="grid lg:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <div className="bg-slate-50 p-5 rounded-2xl">
                      <label className="block font-black mb-3 text-slate-700">
                        學期切換 / 新增
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          className="flex-1 p-3 border rounded-xl font-bold outline-none focus:border-slate-400"
                          value={newSemesterInput}
                          onChange={(e) => setNewSemesterInput(e.target.value)}
                          placeholder="例：114-2"
                        />
                        <button
                          onClick={handleAddSemester}
                          className="px-6 bg-slate-800 text-white rounded-xl font-black shadow-sm"
                        >
                          新增
                        </button>
                      </div>
                    </div>
                    <div className="bg-slate-50 p-5 rounded-2xl">
                      <label className="block font-black mb-3 text-slate-700">
                        班級清單管理
                      </label>
                      <div className="flex flex-wrap gap-2 mb-3">
                        {classesList.map((c) => (
                          <span
                            key={c}
                            className="bg-white px-3 py-1.5 rounded-lg border font-bold text-slate-600 flex items-center gap-1 shadow-sm"
                          >
                            {c}
                            <Trash2
                              size={16}
                              className="cursor-pointer hover:text-red-500 ml-1"
                              onClick={() => handleRemoveClass(c)}
                            />
                          </span>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          className="flex-1 p-3 border rounded-xl font-bold outline-none focus:border-slate-400"
                          placeholder="新增班級 (例: 101)"
                          value={newClassInput}
                          onChange={(e) => setNewClassInput(e.target.value)}
                        />
                        <button
                          onClick={handleAddClass}
                          className="px-6 bg-slate-800 text-white rounded-xl font-black shadow-sm"
                        >
                          新增
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="bg-slate-900 p-6 rounded-3xl text-white shadow-lg">
                    <label className="block font-black mb-3 text-lg flex items-center gap-2">
                      <Upload size={20} /> Excel 名單批次匯入
                    </label>
                    <select
                      className="w-full p-3 mb-3 bg-white/10 border border-white/20 rounded-xl outline-none font-black text-white"
                      value={manageClass}
                      onChange={(e) => setManageClass(e.target.value)}
                    >
                      {classesList.map((c) => (
                        <option key={c} value={c}>
                          {c}班
                        </option>
                      ))}
                    </select>
                    <textarea
                      className="w-full h-32 p-3 bg-white/10 border border-white/20 rounded-xl mb-3 text-sm font-mono outline-none focus:border-white/50 transition-colors"
                      placeholder="座號 姓名 (Excel兩欄複製貼入)"
                      value={bulkStudentInput}
                      onChange={(e) => setBulkStudentInput(e.target.value)}
                    ></textarea>
                    <button
                      onClick={handleImportStudents}
                      className="w-full py-4 bg-orange-500 rounded-xl font-black text-lg hover:bg-orange-600 active:scale-95 transition-all"
                    >
                      覆蓋匯入至 {manageClass} 班
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid lg:grid-cols-2 gap-8">
                {/* 學生名單手動修改區 */}
                <div className="bg-white rounded-[2rem] shadow-sm border border-slate-200 flex flex-col">
                  <h3 className="font-black text-slate-800 mb-3 flex justify-between items-center bg-slate-50 p-5 rounded-t-[2rem] border-b">
                    <span className="flex items-center gap-2">
                      <Edit3 size={20} className="text-slate-500" />
                      名單微調區：{currentSemester} - {manageClass}班
                    </span>
                    <span className="text-sm bg-slate-800 text-white px-3 py-1 rounded-full shadow-sm">
                      共 {getStudents(manageClass).length} 人
                    </span>
                  </h3>
                  <div className="p-5 overflow-y-auto max-h-[350px]">
                    {getStudents(manageClass).length > 0 ? (
                      <div className="grid gap-3">
                        {getStudents(manageClass).map((s) => (
                          <div
                            key={s.id}
                            className="flex items-center gap-3 p-2 hover:bg-slate-50 rounded-xl border border-transparent hover:border-slate-200 transition-colors"
                          >
                            <input
                              type="number"
                              className="w-16 p-2 text-center border rounded-lg outline-none font-black focus:border-slate-400 bg-slate-50"
                              value={s.num}
                              onChange={(e) =>
                                handleUpdateStudent(s.id, 'num', e.target.value)
                              }
                            />
                            <input
                              type="text"
                              className="flex-1 p-2 border rounded-lg outline-none font-bold focus:border-slate-400 bg-slate-50"
                              value={s.name}
                              onChange={(e) =>
                                handleUpdateStudent(
                                  s.id,
                                  'name',
                                  e.target.value
                                )
                              }
                            />
                            <button
                              onClick={() => handleDeleteStudent(s.id)}
                              className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        ))}
                        <div className="flex items-center gap-3 p-3 border-2 border-dashed border-slate-200 rounded-xl mt-2">
                          <input
                            type="number"
                            placeholder="座號"
                            className="w-16 p-2 text-center border rounded-lg outline-none font-black focus:border-slate-400"
                            value={newStudentNum}
                            onChange={(e) => setNewStudentNum(e.target.value)}
                          />
                          <input
                            type="text"
                            placeholder="新增姓名"
                            className="flex-1 p-2 border rounded-lg outline-none font-bold focus:border-slate-400"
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
                    ) : (
                      <div className="text-center text-slate-400 py-10 font-bold">
                        請由上方進行批次匯入
                      </div>
                    )}
                  </div>
                </div>

                {/* 班際與進度設定區 */}
                <div className="space-y-6">
                  <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-200">
                    <label className="block font-black text-slate-800 flex items-center gap-2 text-lg mb-4">
                      <Star
                        size={20}
                        className="text-yellow-500 fill-yellow-500"
                      />{' '}
                      班際活動清單設定
                    </label>
                    <div className="flex flex-wrap gap-2 mb-4">
                      {competitionsList.map((cmp) => (
                        <div
                          key={cmp}
                          className="flex items-center gap-1 bg-yellow-50 px-3 py-1.5 rounded-lg border border-yellow-200 shadow-sm"
                        >
                          <span className="font-black text-yellow-800">
                            {cmp}
                          </span>
                          <button
                            onClick={() => handleRemoveComp(cmp)}
                            className="text-yellow-400 hover:text-red-500 ml-1"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        className="flex-1 p-3 border rounded-xl outline-none focus:border-yellow-400 font-bold"
                        placeholder="新增活動 (例: 八年級足壘球)"
                        value={newCompInput}
                        onChange={(e) => setNewCompInput(e.target.value)}
                      />
                      <button
                        onClick={handleAddComp}
                        className="px-6 bg-yellow-500 text-white rounded-xl font-black shadow-sm"
                      >
                        新增
                      </button>
                    </div>
                  </div>

                  <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-200">
                    <label className="block font-black text-slate-800 flex items-center gap-2 text-lg mb-4">
                      <ClipboardList size={20} className="text-blue-500" />{' '}
                      體育進度清單設定
                    </label>
                    <div className="space-y-4">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="一般體育進度 (如: 排球低手)"
                          className="flex-1 p-3 border rounded-xl outline-none focus:border-blue-400 font-black"
                          value={newLessonTitle}
                          onChange={(e) => setNewLessonTitle(e.target.value)}
                        />
                        <button
                          onClick={() => handleAddLesson('gen')}
                          className="px-5 bg-blue-500 text-white rounded-xl font-black"
                        >
                          新增
                        </button>
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="游泳課進度 (如: 捷泳打水)"
                          className="flex-1 p-3 border rounded-xl outline-none focus:border-cyan-400 font-black"
                          value={newSwimLessonTitle}
                          onChange={(e) =>
                            setNewSwimLessonTitle(e.target.value)
                          }
                        />
                        <button
                          onClick={() => handleAddLesson('swim')}
                          className="px-5 bg-cyan-500 text-white rounded-xl font-black"
                        >
                          新增
                        </button>
                      </div>
                      <div className="max-h-[150px] overflow-y-auto space-y-2 mt-4 pt-4 border-t">
                        {lessons.map((l) => (
                          <div
                            key={l.id}
                            className="flex justify-between items-center p-3 bg-slate-50 rounded-xl border"
                          >
                            <div>
                              <span className="bg-blue-100 text-blue-700 text-xs px-2 py-0.5 rounded mr-2 font-black">
                                體育
                              </span>
                              <span className="font-bold text-slate-700">
                                {l.title}
                              </span>
                            </div>
                            <button
                              onClick={() => handleRemoveLesson(l.id, 'gen')}
                              className="text-slate-300 hover:text-red-500"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        ))}
                        {swimLessonList.map((sl) => (
                          <div
                            key={sl.id}
                            className="flex justify-between items-center p-3 bg-slate-50 rounded-xl border"
                          >
                            <div>
                              <span className="bg-cyan-100 text-cyan-700 text-xs px-2 py-0.5 rounded mr-2 font-black">
                                游泳
                              </span>
                              <span className="font-bold text-slate-700">
                                {sl.title}
                              </span>
                            </div>
                            <button
                              onClick={() => handleRemoveLesson(sl.id, 'swim')}
                              className="text-slate-300 hover:text-red-500"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 一般測驗設定 */}
              <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-purple-200">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-black flex items-center gap-2">
                    <Award className="text-purple-500" /> 一般專項測驗設定
                    (不含體適能)
                  </h2>
                  <span className="text-xs font-bold text-purple-600 bg-purple-50 px-3 py-1.5 rounded-lg border border-purple-100">
                    💡 體適能標準請前往「體適能專區」進行設定
                  </span>
                </div>
                <div className="bg-purple-50/50 p-6 rounded-[2rem] border border-purple-100 mb-8">
                  <div className="flex flex-wrap gap-4 mb-6">
                    <select
                      className="p-3 border rounded-xl font-black outline-none focus:border-purple-400 bg-white"
                      value={newTest.category}
                      onChange={(e) =>
                        setNewTest({ ...newTest, category: e.target.value })
                      }
                    >
                      {TEST_CATEGORIES.filter((c) => c !== '📊 體適能').map(
                        (c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        )
                      )}
                    </select>
                    <input
                      type="text"
                      className="flex-2 min-w-[200px] p-3 border rounded-xl font-black outline-none focus:border-purple-400"
                      placeholder="測驗名稱 (如: 籃球三步上籃)"
                      value={newTest.name}
                      onChange={(e) =>
                        setNewTest({ ...newTest, name: e.target.value })
                      }
                    />
                    <select
                      className="p-3 border rounded-xl font-black outline-none focus:border-purple-400 bg-white"
                      value={newTest.type}
                      onChange={(e) =>
                        setNewTest({ ...newTest, type: e.target.value })
                      }
                    >
                      <option value="medal">🥇金銀銅判定</option>
                      <option value="pass">✅及格制判定</option>
                      <option value="raw">🔢純數值給分</option>
                    </select>
                  </div>

                  {newTest.type === 'medal' && (
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="bg-blue-50/50 p-5 rounded-2xl border border-blue-100 shadow-sm">
                        <div className="font-black text-blue-800 flex items-center gap-2 mb-4">
                          <Users size={18} />
                          男生給分標準 (請輸入數值)
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="flex-1 text-center">
                            <div className="text-2xl mb-1">🥇</div>
                            <input
                              type="number"
                              className="w-full p-2 border rounded-lg text-center font-black focus:border-blue-400 outline-none"
                              placeholder="金"
                              value={newTest.gBoy}
                              onChange={(e) =>
                                setNewTest({ ...newTest, gBoy: e.target.value })
                              }
                            />
                          </div>
                          <div className="flex-1 text-center">
                            <div className="text-2xl mb-1">🥈</div>
                            <input
                              type="number"
                              className="w-full p-2 border rounded-lg text-center font-black focus:border-blue-400 outline-none"
                              placeholder="銀"
                              value={newTest.sBoy}
                              onChange={(e) =>
                                setNewTest({ ...newTest, sBoy: e.target.value })
                              }
                            />
                          </div>
                          <div className="flex-1 text-center">
                            <div className="text-2xl mb-1">🥉</div>
                            <input
                              type="number"
                              className="w-full p-2 border rounded-lg text-center font-black focus:border-blue-400 outline-none"
                              placeholder="銅"
                              value={newTest.bBoy}
                              onChange={(e) =>
                                setNewTest({ ...newTest, bBoy: e.target.value })
                              }
                            />
                          </div>
                        </div>
                      </div>
                      <div className="bg-pink-50/50 p-5 rounded-2xl border border-pink-100 shadow-sm">
                        <div className="font-black text-pink-800 flex items-center gap-2 mb-4">
                          <Users size={18} />
                          女生給分標準 (請輸入數值)
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="flex-1 text-center">
                            <div className="text-2xl mb-1">🥇</div>
                            <input
                              type="number"
                              className="w-full p-2 border rounded-lg text-center font-black focus:border-pink-400 outline-none"
                              placeholder="金"
                              value={newTest.gGirl}
                              onChange={(e) =>
                                setNewTest({
                                  ...newTest,
                                  gGirl: e.target.value,
                                })
                              }
                            />
                          </div>
                          <div className="flex-1 text-center">
                            <div className="text-2xl mb-1">🥈</div>
                            <input
                              type="number"
                              className="w-full p-2 border rounded-lg text-center font-black focus:border-pink-400 outline-none"
                              placeholder="銀"
                              value={newTest.sGirl}
                              onChange={(e) =>
                                setNewTest({
                                  ...newTest,
                                  sGirl: e.target.value,
                                })
                              }
                            />
                          </div>
                          <div className="flex-1 text-center">
                            <div className="text-2xl mb-1">🥉</div>
                            <input
                              type="number"
                              className="w-full p-2 border rounded-lg text-center font-black focus:border-pink-400 outline-none"
                              placeholder="銅"
                              value={newTest.bGirl}
                              onChange={(e) =>
                                setNewTest({
                                  ...newTest,
                                  bGirl: e.target.value,
                                })
                              }
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                  {newTest.type === 'pass' && (
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="bg-blue-50/50 p-5 rounded-2xl border border-blue-100 flex items-center gap-4">
                        <div className="font-black text-blue-800 w-24">
                          男生及格線
                        </div>
                        <input
                          type="number"
                          className="flex-1 p-3 border rounded-xl text-center font-black text-lg outline-none"
                          value={newTest.passBoy}
                          onChange={(e) =>
                            setNewTest({ ...newTest, passBoy: e.target.value })
                          }
                        />
                      </div>
                      <div className="bg-pink-50/50 p-5 rounded-2xl border border-pink-100 flex items-center gap-4">
                        <div className="font-black text-pink-800 w-24">
                          女生及格線
                        </div>
                        <input
                          type="number"
                          className="flex-1 p-3 border rounded-xl text-center font-black text-lg outline-none"
                          value={newTest.passGirl}
                          onChange={(e) =>
                            setNewTest({ ...newTest, passGirl: e.target.value })
                          }
                        />
                      </div>
                    </div>
                  )}
                  {newTest.type === 'raw' && (
                    <div className="p-4 text-center font-bold text-slate-500">
                      純數值給分不需設定門檻，將直接顯示您輸入的數字。
                    </div>
                  )}

                  <div className="mt-6 flex justify-end">
                    <button
                      onClick={handleAddTest}
                      className="px-10 py-4 bg-purple-600 text-white rounded-xl font-black text-lg shadow-lg hover:bg-purple-700 active:scale-95 transition-all flex items-center gap-2"
                    >
                      <Save size={20} /> 儲存測驗設定
                    </button>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {testItems
                    .filter((t) => !t.category.includes('體適能'))
                    .map((t) => (
                      <div
                        key={t.id}
                        className="p-5 border-2 rounded-2xl bg-white shadow-sm flex flex-col justify-between group hover:border-purple-200 transition-colors"
                      >
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <span className="bg-purple-100 text-purple-800 text-xs px-2.5 py-1 rounded-lg font-black mb-2 inline-block">
                              {t.category}
                            </span>
                            <h4 className="font-black text-lg text-slate-800">
                              {t.name}
                            </h4>
                          </div>
                          <button
                            onClick={() => handleRemoveTest(t.id)}
                            className="text-slate-300 hover:text-red-500 p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <Trash2 size={20} />
                          </button>
                        </div>
                        <div className="bg-slate-50 rounded-xl p-3 text-xs font-bold text-slate-500 flex flex-col gap-1">
                          <div className="flex justify-between items-center">
                            <span className="px-2 py-0.5 bg-slate-200 text-slate-700 rounded">
                              {t.type === 'medal'
                                ? '金銀銅'
                                : t.type === 'pass'
                                ? '及格制'
                                : '純給分'}
                            </span>
                            <span>單位: {t.unit || '無'}</span>
                          </div>
                          {t.type === 'medal' && (
                            <div className="mt-2 text-[10px] text-slate-400">
                              男: {t.thresholds?.boy?.g}/{t.thresholds?.boy?.s}/
                              {t.thresholds?.boy?.b} | 女:{' '}
                              {t.thresholds?.girl?.g}/{t.thresholds?.girl?.s}/
                              {t.thresholds?.girl?.b}
                            </div>
                          )}
                          {t.type === 'pass' && (
                            <div className="mt-2 text-[10px] text-slate-400">
                              男及格: {t.passThreshold?.boy} | 女及格:{' '}
                              {t.passThreshold?.girl}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}

          {/* ========================================== */}
          {/* 2. 💪 體適能專區 (獨立大模組) */}
          {/* ========================================== */}
          {activeTab === 'fitness' && (
            <div className="space-y-6 animate-fade-in">
              <div
                className={`flex flex-wrap gap-2 mb-6 p-2 rounded-[1.5rem] shadow-sm bg-white print:hidden border border-slate-200`}
              >
                {[
                  {
                    id: 'input',
                    label: '成績登記與匯入',
                    icon: Activity,
                    color: 'text-rose-600',
                    active: 'bg-rose-500 text-white shadow-md',
                  },
                  {
                    id: 'stats',
                    label: '統計與排行',
                    icon: BarChart3,
                    color: 'text-yellow-600',
                    active: 'bg-yellow-500 text-white shadow-md',
                  },
                  {
                    id: 'standards',
                    label: '體適能標準後台',
                    icon: SlidersHorizontal,
                    color: 'text-pink-600',
                    active: 'bg-pink-500 text-white shadow-md',
                  },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setFitSubTab(tab.id)}
                    className={`flex-1 min-w-[150px] flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl font-black transition-all ${
                      fitSubTab === tab.id
                        ? tab.active
                        : `hover:bg-slate-50 ${tab.color}`
                    }`}
                  >
                    <tab.icon size={18} /> {tab.label}
                  </button>
                ))}
              </div>

              {/* 體適能：成績輸入 */}
              {fitSubTab === 'input' && (
                <div className="bg-white p-6 md:p-8 rounded-[2.5rem] shadow-xl border border-rose-100">
                  <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-8 border-b-2 border-rose-50 pb-6">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-rose-100 text-rose-600 rounded-2xl">
                        <Activity size={32} />
                      </div>
                      <div>
                        <h2 className="text-3xl font-black text-rose-900 tracking-wide">
                          體適能成績輸入
                        </h2>
                        <p className="text-sm font-bold text-rose-500 mt-1">
                          獨立輸入表單 · 自動等級判定 · 關聯雷達圖
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-3 bg-rose-50 p-2 rounded-2xl border border-rose-100">
                      <select
                        className="p-3 bg-white border border-rose-200 rounded-xl font-black text-lg outline-none text-rose-800 min-w-[150px]"
                        value={fitClass}
                        onChange={(e) => {
                          setFitClass(e.target.value);
                          setCurrentFitData({});
                        }}
                      >
                        <option value="">選擇評分班級</option>
                        {classesList.map((c) => (
                          <option key={c} value={c}>
                            {c}班
                          </option>
                        ))}
                      </select>
                      <button
                        onClick={() => {
                          if (!fitClass) return showToast('請先選擇班級');
                          setCurrentFitData(
                            fitnessRecords[`${currentSemester}_${fitClass}`] ||
                              {}
                          );
                          showToast('✅ 名單與歷史紀錄載入成功');
                        }}
                        className="px-8 bg-rose-600 text-white rounded-xl font-black shadow-md hover:bg-rose-700 transition-colors"
                      >
                        載入名單
                      </button>
                    </div>
                  </div>

                  {fitClass ? (
                    <div className="grid lg:grid-cols-4 gap-8">
                      <div className="lg:col-span-3 space-y-6">
                        {/* 未完成測驗提示 */}
                        {(() => {
                          const missingList = getStudents(fitClass)
                            .map((s) => {
                              const d = currentFitData[s.id] || {};
                              const m = [];
                              if (!d.flex) m.push('前彎');
                              if (!d.power) m.push('跳遠');
                              if (!d.muscle) m.push('仰臥');
                              if (!d.cardio) m.push('心肺');
                              return m.length > 0 ? { ...s, missing: m } : null;
                            })
                            .filter(Boolean);
                          if (missingList.length === 0)
                            return (
                              <div className="p-4 bg-green-50 border-2 border-green-200 text-green-700 rounded-2xl font-black flex items-center gap-2">
                                <CheckCircle /> 全班皆已完成體適能測驗！
                              </div>
                            );
                          return (
                            <div className="p-5 bg-yellow-50 border-2 border-yellow-200 rounded-2xl shadow-sm animate-fade-in">
                              <h4 className="font-black text-yellow-800 flex items-center gap-2 mb-3">
                                <AlertCircle size={20} /> 尚未完成測驗名單 (
                                {missingList.length}人)
                              </h4>
                              <div className="flex flex-wrap gap-2">
                                {missingList.map((m) => (
                                  <span
                                    key={m.id}
                                    className="bg-white px-3 py-1.5 rounded-lg border border-yellow-200 text-sm font-bold text-yellow-900 shadow-sm"
                                  >
                                    {m.num} {m.name}{' '}
                                    <span className="text-yellow-600 ml-1">
                                      (缺: {m.missing.join(', ')})
                                    </span>
                                  </span>
                                ))}
                              </div>
                            </div>
                          );
                        })()}

                        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 p-5 bg-gradient-to-r from-rose-50 to-pink-50 rounded-2xl border border-rose-100">
                          <div className="text-rose-800 font-bold flex items-center gap-2">
                            <Award size={20} />
                            輸入數值後，旁邊將自動依據該年級的男女標準顯示對應獎牌。
                          </div>
                          <button
                            onClick={() => {
                              const u = {
                                ...fitnessRecords,
                                [`${currentSemester}_${fitClass}`]:
                                  currentFitData,
                              };
                              setFitnessRecords(u);
                              saveToCloud({ fitnessRecords: u });
                              showToast('💾 體適能成績全部儲存成功！');
                            }}
                            className="flex items-center gap-2 px-8 py-3.5 bg-rose-600 text-white rounded-xl font-black shadow-lg hover:bg-rose-700 active:scale-95 transition-all text-lg"
                          >
                            <Save size={22} />
                            儲存本班成績
                          </button>
                        </div>

                        <div className="overflow-x-auto bg-white border border-slate-200 rounded-[2rem] shadow-sm">
                          <table className="w-full text-center border-collapse whitespace-nowrap">
                            <thead>
                              <tr className="bg-slate-50 border-b-2 border-slate-200">
                                <th className="p-5 font-black text-left text-slate-600 border-r">
                                  學生名單
                                </th>
                                <th className="p-5 font-black text-rose-800 border-r">
                                  坐姿體前彎
                                </th>
                                <th className="p-5 font-black text-rose-800 border-r">
                                  立定跳遠
                                </th>
                                <th className="p-5 font-black text-rose-800 border-r">
                                  仰臥起坐
                                </th>
                                <th className="p-5 font-black text-rose-800">
                                  心肺耐力
                                </th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {getStudents(fitClass).map((s) => {
                                const data = currentFitData[s.id] || {
                                  flex: '',
                                  power: '',
                                  muscle: '',
                                  cardio: '',
                                };
                                const update = (f, v) =>
                                  setCurrentFitData({
                                    ...currentFitData,
                                    [s.id]: { ...data, [f]: v },
                                  });
                                const isBoy = s.num >= 21;
                                const grade = fitClass.charAt(0);
                                return (
                                  <tr
                                    key={s.id}
                                    className="hover:bg-rose-50/40 transition-colors"
                                  >
                                    <td className="p-4 text-left font-black border-r">
                                      <span className="w-6 inline-block text-slate-400 text-right mr-2">
                                        {s.num}.
                                      </span>
                                      <span className="text-lg text-slate-800">
                                        {s.name}
                                      </span>
                                      <span
                                        className={`ml-3 px-2 py-0.5 rounded-lg text-xs text-white font-bold shadow-sm ${
                                          isBoy ? 'bg-blue-400' : 'bg-pink-400'
                                        }`}
                                      >
                                        {isBoy ? '男' : '女'}
                                      </span>
                                    </td>
                                    {['flex', 'power', 'muscle', 'cardio'].map(
                                      (f) => {
                                        const st = getFitStatus(
                                          f,
                                          data[f],
                                          isBoy,
                                          grade
                                        );
                                        return (
                                          <td
                                            key={f}
                                            className="p-3 border-r last:border-0"
                                          >
                                            <div className="flex items-center justify-center gap-2">
                                              <input
                                                type="number"
                                                step="0.1"
                                                className="w-20 p-2.5 text-center border-2 border-slate-200 rounded-xl font-black text-lg focus:border-rose-400 focus:bg-rose-50 transition-colors outline-none"
                                                value={data[f]}
                                                onChange={(e) =>
                                                  update(f, e.target.value)
                                                }
                                              />
                                              <div
                                                className={`w-[80px] text-sm flex items-center justify-center rounded-lg h-10 ${
                                                  st?.class ||
                                                  'text-transparent'
                                                }`}
                                              >
                                                {st?.text || '-'}
                                              </div>
                                            </div>
                                          </td>
                                        );
                                      }
                                    )}
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>
                      {/* 批次匯入/導出區 */}
                      <div className="space-y-6">
                        <div className="bg-slate-900 p-6 rounded-[2rem] text-white shadow-lg">
                          <div className="flex items-center gap-2 font-black text-lg mb-2">
                            <Upload className="text-rose-400" /> Excel 批次匯入
                          </div>
                          <p className="text-xs text-slate-400 mb-4 leading-relaxed bg-white/10 p-2 rounded-lg">
                            請在 Excel 依序排列五個欄位：
                            <br />
                            <span className="text-white font-mono">
                              座號 | 前彎 | 跳遠 | 仰臥 | 心肺
                            </span>
                            <br />
                            然後將整塊數字複製貼到下方框內。
                          </p>
                          <textarea
                            className="w-full h-48 bg-white/5 border border-white/20 rounded-xl p-4 text-sm mb-4 font-mono outline-none focus:border-rose-400 transition-colors resize-none"
                            placeholder="1  35  180  40  45&#10;2  30  160  35  40..."
                            value={bulkFitInput}
                            onChange={(e) => setBulkFitInput(e.target.value)}
                          ></textarea>
                          <button
                            onClick={handleFitnessImport}
                            className="w-full py-4 bg-rose-500 rounded-xl font-black hover:bg-rose-600 transition-colors text-lg"
                          >
                            解析匯入
                          </button>
                        </div>

                        <div className="bg-white p-6 rounded-[2rem] border-2 border-slate-100 shadow-sm text-center">
                          <div className="flex justify-center items-center gap-2 font-black text-lg mb-2 text-slate-700">
                            <Download className="text-green-500" /> 匯出 Excel
                            表格
                          </div>
                          <p className="text-xs text-slate-500 mb-6">
                            系統將產生乾淨的表格供您複製到 Excel 進行後續作業。
                          </p>
                          <button
                            onClick={() => {
                              const tableHTML = `<table><tr><th>座號</th><th>姓名</th><th>坐姿體前彎</th><th>立定跳遠</th><th>仰臥起坐</th><th>心肺耐力</th></tr>${getStudents(
                                fitClass
                              )
                                .map((s) => {
                                  const d = currentFitData[s.id] || {};
                                  return `<tr><td>${s.num}</td><td>${
                                    s.name
                                  }</td><td>${d.flex || ''}</td><td>${
                                    d.power || ''
                                  }</td><td>${d.muscle || ''}</td><td>${
                                    d.cardio || ''
                                  }</td></tr>`;
                                })
                                .join('')}</table>`;
                              const blob = new Blob([tableHTML], {
                                type: 'application/vnd.ms-excel',
                              });
                              const url = URL.createObjectURL(blob);
                              const a = document.createElement('a');
                              a.href = url;
                              a.download = `體適能_${currentSemester}_${fitClass}.xls`;
                              a.click();
                              showToast('✅ 已下載 Excel 檔案');
                            }}
                            className="w-full py-3.5 bg-slate-100 rounded-xl font-black text-slate-600 hover:bg-slate-200 transition-colors border border-slate-200"
                          >
                            下載本班 Excel
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="py-32 flex flex-col items-center justify-center text-slate-300 bg-slate-50 rounded-[2rem] border-2 border-dashed border-slate-200">
                      <Activity size={64} className="mb-4 opacity-50" />
                      <h3 className="text-2xl font-black text-slate-400">
                        請在右上方選擇要處理的班級
                      </h3>
                    </div>
                  )}
                </div>
              )}

              {/* 體適能：統計與排行 */}
              {fitSubTab === 'stats' &&
                (() => {
                  const stats = generateFitStats();
                  return (
                    <div className="bg-white p-6 md:p-8 rounded-[2.5rem] shadow-xl border border-yellow-200 animate-fade-in">
                      <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-8 border-b-2 border-yellow-50 pb-6">
                        <h2 className="text-3xl font-black text-yellow-900 tracking-wide flex items-center gap-3">
                          <Trophy className="text-yellow-500" size={36} />{' '}
                          體適能統計與排行榜
                        </h2>
                        <div className="flex gap-2 bg-slate-50 p-2 rounded-2xl border border-slate-100">
                          <select
                            value={fitStatGrade}
                            onChange={(e) => setFitStatGrade(e.target.value)}
                            className="p-3 border border-slate-200 rounded-xl font-black outline-none text-slate-700 bg-white"
                          >
                            <option value="7">七年級</option>
                            <option value="8">八年級</option>
                            <option value="9">九年級</option>
                          </select>
                          <select
                            value={fitStatItem}
                            onChange={(e) => setFitStatItem(e.target.value)}
                            className="p-3 border border-slate-200 rounded-xl font-black outline-none text-slate-700 bg-white"
                          >
                            <option value="flex">坐姿體前彎</option>
                            <option value="power">立定跳遠</option>
                            <option value="muscle">仰臥起坐</option>
                            <option value="cardio">心肺耐力</option>
                          </select>
                        </div>
                      </div>

                      {/* 獎牌榜 */}
                      <div className="mb-10 space-y-4">
                        <h3 className="text-2xl font-black text-slate-800 flex items-center gap-2">
                          <Medal className="text-yellow-500" /> 獎牌總榜 (
                          {fitStatGrade}年級 - {FIT_LABELS[fitStatItem]})
                        </h3>
                        <div className="grid md:grid-cols-3 gap-6">
                          <div className="bg-yellow-50 p-5 rounded-[1.5rem] border border-yellow-200 shadow-sm">
                            <div className="font-black text-yellow-800 text-xl mb-3 flex items-center gap-2">
                              🥇 金牌得主{' '}
                              <span className="bg-yellow-200 text-yellow-900 px-2 py-0.5 rounded-lg text-sm">
                                {stats.golds.length} 人
                              </span>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {stats.golds.length > 0 ? (
                                stats.golds.map((g, i) => (
                                  <span
                                    key={i}
                                    className="text-sm font-bold bg-white px-2.5 py-1 rounded-lg border border-yellow-100 shadow-sm text-slate-700"
                                  >
                                    {g.className} {g.name}
                                  </span>
                                ))
                              ) : (
                                <span className="text-slate-400 font-bold text-sm">
                                  無人達標
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="bg-slate-50 p-5 rounded-[1.5rem] border border-slate-200 shadow-sm">
                            <div className="font-black text-slate-600 text-xl mb-3 flex items-center gap-2">
                              🥈 銀牌得主{' '}
                              <span className="bg-slate-200 text-slate-800 px-2 py-0.5 rounded-lg text-sm">
                                {stats.silvers.length} 人
                              </span>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {stats.silvers.length > 0 ? (
                                stats.silvers.map((g, i) => (
                                  <span
                                    key={i}
                                    className="text-sm font-bold bg-white px-2.5 py-1 rounded-lg border border-slate-200 shadow-sm text-slate-700"
                                  >
                                    {g.className} {g.name}
                                  </span>
                                ))
                              ) : (
                                <span className="text-slate-400 font-bold text-sm">
                                  無人達標
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="bg-orange-50 p-5 rounded-[1.5rem] border border-orange-200 shadow-sm">
                            <div className="font-black text-orange-800 text-xl mb-3 flex items-center gap-2">
                              🥉 銅牌得主{' '}
                              <span className="bg-orange-200 text-orange-900 px-2 py-0.5 rounded-lg text-sm">
                                {stats.bronzes.length} 人
                              </span>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {stats.bronzes.length > 0 ? (
                                stats.bronzes.map((g, i) => (
                                  <span
                                    key={i}
                                    className="text-sm font-bold bg-white px-2.5 py-1 rounded-lg border border-orange-100 shadow-sm text-slate-700"
                                  >
                                    {g.className} {g.name}
                                  </span>
                                ))
                              ) : (
                                <span className="text-slate-400 font-bold text-sm">
                                  無人達標
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Top 20 排行榜 */}
                      <div className="grid md:grid-cols-2 gap-8">
                        <div className="bg-blue-50/50 p-6 rounded-[2rem] border border-blue-100 shadow-sm">
                          <h3 className="font-black text-blue-900 text-2xl mb-6 flex items-center gap-2">
                            <Trophy size={24} className="text-blue-500" /> 男生
                            Top 20
                          </h3>
                          <div className="space-y-2">
                            {stats.boysTop.length === 0 ? (
                              <div className="p-6 text-center text-slate-400 font-bold border-2 border-dashed border-blue-100 rounded-xl bg-white">
                                尚無成績資料
                              </div>
                            ) : (
                              stats.boysTop.map((r, i) => (
                                <div
                                  key={i}
                                  className="flex justify-between items-center bg-white p-3 rounded-xl border border-blue-50 shadow-sm hover:border-blue-200 transition-colors"
                                >
                                  <span className="font-black text-slate-800 flex items-center gap-3 text-lg">
                                    <span
                                      className={`inline-flex items-center justify-center w-8 h-8 rounded-xl text-white shadow-sm ${
                                        i === 0
                                          ? 'bg-yellow-400 text-yellow-900'
                                          : i === 1
                                          ? 'bg-slate-300 text-slate-700'
                                          : i === 2
                                          ? 'bg-orange-400 text-orange-900'
                                          : 'bg-blue-400'
                                      }`}
                                    >
                                      {i + 1}
                                    </span>
                                    <span className="text-blue-700 bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-lg text-sm">
                                      {r.className}
                                    </span>{' '}
                                    {r.name}
                                  </span>
                                  <span className="font-black text-blue-600 text-2xl flex items-center gap-2">
                                    {r.score}{' '}
                                    <span className="text-xl">
                                      {r.status?.text?.replace(
                                        /金牌|銀牌|銅牌|待加強|無標準/,
                                        ''
                                      )}
                                    </span>
                                  </span>
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                        <div className="bg-pink-50/50 p-6 rounded-[2rem] border border-pink-100 shadow-sm">
                          <h3 className="font-black text-pink-900 text-2xl mb-6 flex items-center gap-2">
                            <Trophy size={24} className="text-pink-500" /> 女生
                            Top 20
                          </h3>
                          <div className="space-y-2">
                            {stats.girlsTop.length === 0 ? (
                              <div className="p-6 text-center text-slate-400 font-bold border-2 border-dashed border-pink-100 rounded-xl bg-white">
                                尚無成績資料
                              </div>
                            ) : (
                              stats.girlsTop.map((r, i) => (
                                <div
                                  key={i}
                                  className="flex justify-between items-center bg-white p-3 rounded-xl border border-pink-50 shadow-sm hover:border-pink-200 transition-colors"
                                >
                                  <span className="font-black text-slate-800 flex items-center gap-3 text-lg">
                                    <span
                                      className={`inline-flex items-center justify-center w-8 h-8 rounded-xl text-white shadow-sm ${
                                        i === 0
                                          ? 'bg-yellow-400 text-yellow-900'
                                          : i === 1
                                          ? 'bg-slate-300 text-slate-700'
                                          : i === 2
                                          ? 'bg-orange-400 text-orange-900'
                                          : 'bg-pink-400'
                                      }`}
                                    >
                                      {i + 1}
                                    </span>
                                    <span className="text-pink-700 bg-pink-50 border border-pink-100 px-2 py-0.5 rounded-lg text-sm">
                                      {r.className}
                                    </span>{' '}
                                    {r.name}
                                  </span>
                                  <span className="font-black text-pink-600 text-2xl flex items-center gap-2">
                                    {r.score}{' '}
                                    <span className="text-xl">
                                      {r.status?.text?.replace(
                                        /金牌|銀牌|銅牌|待加強|無標準/,
                                        ''
                                      )}
                                    </span>
                                  </span>
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })()}

              {/* 體適能：標準後台設定 */}
              {fitSubTab === 'standards' && (
                <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-pink-100 animate-fade-in">
                  <div className="flex flex-col md:flex-row items-center justify-between gap-6 border-b-2 border-pink-50 pb-6 mb-8">
                    <div>
                      <h2 className="text-3xl font-black text-pink-900 flex items-center gap-3">
                        <SlidersHorizontal className="text-pink-500" />{' '}
                        體適能標準後台
                      </h2>
                      <p className="text-pink-600 font-bold mt-2">
                        設定七、八、九年級的男女金銀銅門檻，這將連動所有等級顯示與雷達圖大小。
                      </p>
                    </div>
                    <div className="flex gap-2 bg-pink-50 p-2 rounded-2xl border border-pink-100">
                      {['7', '8', '9'].map((g) => (
                        <button
                          key={g}
                          onClick={() => setStdGradeView(g)}
                          className={`px-6 py-3 rounded-xl font-black text-lg transition-all ${
                            stdGradeView === g
                              ? 'bg-pink-500 text-white shadow-md'
                              : 'text-pink-700 hover:bg-white'
                          }`}
                        >
                          {g} 年級
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid lg:grid-cols-2 gap-8">
                    {/* 男生標準設定 */}
                    <div className="bg-blue-50/30 p-6 rounded-[2rem] border-2 border-blue-100">
                      <h3 className="font-black text-blue-800 text-2xl mb-6 flex items-center gap-2">
                        <Users className="text-blue-500" /> {stdGradeView}{' '}
                        年級男生標準
                      </h3>
                      <div className="space-y-4">
                        {[
                          { key: 'flex', label: '坐姿體前彎 (大為佳)' },
                          { key: 'power', label: '立定跳遠 (大為佳)' },
                          { key: 'muscle', label: '仰臥起坐 (大為佳)' },
                          { key: 'cardio', label: '心肺耐力 (小為佳)' },
                        ].map((item) => {
                          const stds = fitnessStandards[stdGradeView]?.boy?.[
                            item.key
                          ] || { g: '', s: '', b: '' };
                          return (
                            <div
                              key={item.key}
                              className="bg-white p-4 rounded-2xl shadow-sm border border-blue-50 flex flex-col md:flex-row md:items-center justify-between gap-4"
                            >
                              <span className="font-black text-slate-700 whitespace-nowrap w-32">
                                {item.label}
                              </span>
                              <div className="flex items-center gap-3 flex-1">
                                <div className="flex items-center bg-yellow-50 px-2 rounded-lg border border-yellow-100 flex-1">
                                  <span className="text-lg">🥇</span>
                                  <input
                                    type="number"
                                    className="w-full p-2 bg-transparent text-center font-black outline-none text-yellow-700"
                                    placeholder="金"
                                    value={stds.g}
                                    onChange={(e) =>
                                      updateFitStd(
                                        stdGradeView,
                                        'boy',
                                        item.key,
                                        'g',
                                        e.target.value
                                      )
                                    }
                                  />
                                </div>
                                <div className="flex items-center bg-slate-50 px-2 rounded-lg border border-slate-200 flex-1">
                                  <span className="text-lg">🥈</span>
                                  <input
                                    type="number"
                                    className="w-full p-2 bg-transparent text-center font-black outline-none text-slate-600"
                                    placeholder="銀"
                                    value={stds.s}
                                    onChange={(e) =>
                                      updateFitStd(
                                        stdGradeView,
                                        'boy',
                                        item.key,
                                        's',
                                        e.target.value
                                      )
                                    }
                                  />
                                </div>
                                <div className="flex items-center bg-orange-50 px-2 rounded-lg border border-orange-100 flex-1">
                                  <span className="text-lg">🥉</span>
                                  <input
                                    type="number"
                                    className="w-full p-2 bg-transparent text-center font-black outline-none text-orange-700"
                                    placeholder="銅"
                                    value={stds.b}
                                    onChange={(e) =>
                                      updateFitStd(
                                        stdGradeView,
                                        'boy',
                                        item.key,
                                        'b',
                                        e.target.value
                                      )
                                    }
                                  />
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* 女生標準設定 */}
                    <div className="bg-pink-50/30 p-6 rounded-[2rem] border-2 border-pink-100">
                      <h3 className="font-black text-pink-800 text-2xl mb-6 flex items-center gap-2">
                        <Users className="text-pink-500" /> {stdGradeView}{' '}
                        年級女生標準
                      </h3>
                      <div className="space-y-4">
                        {[
                          { key: 'flex', label: '坐姿體前彎 (大為佳)' },
                          { key: 'power', label: '立定跳遠 (大為佳)' },
                          { key: 'muscle', label: '仰臥起坐 (大為佳)' },
                          { key: 'cardio', label: '心肺耐力 (小為佳)' },
                        ].map((item) => {
                          const stds = fitnessStandards[stdGradeView]?.girl?.[
                            item.key
                          ] || { g: '', s: '', b: '' };
                          return (
                            <div
                              key={item.key}
                              className="bg-white p-4 rounded-2xl shadow-sm border border-pink-50 flex flex-col md:flex-row md:items-center justify-between gap-4"
                            >
                              <span className="font-black text-slate-700 whitespace-nowrap w-32">
                                {item.label}
                              </span>
                              <div className="flex items-center gap-3 flex-1">
                                <div className="flex items-center bg-yellow-50 px-2 rounded-lg border border-yellow-100 flex-1">
                                  <span className="text-lg">🥇</span>
                                  <input
                                    type="number"
                                    className="w-full p-2 bg-transparent text-center font-black outline-none text-yellow-700"
                                    placeholder="金"
                                    value={stds.g}
                                    onChange={(e) =>
                                      updateFitStd(
                                        stdGradeView,
                                        'girl',
                                        item.key,
                                        'g',
                                        e.target.value
                                      )
                                    }
                                  />
                                </div>
                                <div className="flex items-center bg-slate-50 px-2 rounded-lg border border-slate-200 flex-1">
                                  <span className="text-lg">🥈</span>
                                  <input
                                    type="number"
                                    className="w-full p-2 bg-transparent text-center font-black outline-none text-slate-600"
                                    placeholder="銀"
                                    value={stds.s}
                                    onChange={(e) =>
                                      updateFitStd(
                                        stdGradeView,
                                        'girl',
                                        item.key,
                                        's',
                                        e.target.value
                                      )
                                    }
                                  />
                                </div>
                                <div className="flex items-center bg-orange-50 px-2 rounded-lg border border-orange-100 flex-1">
                                  <span className="text-lg">🥉</span>
                                  <input
                                    type="number"
                                    className="w-full p-2 bg-transparent text-center font-black outline-none text-orange-700"
                                    placeholder="銅"
                                    value={stds.b}
                                    onChange={(e) =>
                                      updateFitStd(
                                        stdGradeView,
                                        'girl',
                                        item.key,
                                        'b',
                                        e.target.value
                                      )
                                    }
                                  />
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 flex justify-center">
                    <button
                      onClick={() => {
                        saveToCloud({ fitnessStandards });
                        showToast('💾 體適能標準已更新至雲端');
                      }}
                      className="px-12 py-4 bg-pink-600 text-white rounded-2xl font-black text-xl shadow-lg hover:bg-pink-700 active:scale-95 transition-all flex items-center gap-2"
                    >
                      <Save size={24} /> 儲存標準設定
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ========================================== */}
          {/* 3. 一般體育課 */}
          {/* ========================================== */}
          {activeTab === 'general' && (
            <div className="space-y-6 animate-fade-in">
              <div
                className={`flex flex-wrap gap-2 mb-6 p-2 rounded-[1.5rem] shadow-sm bg-white print:hidden border border-slate-200`}
              >
                {[
                  {
                    id: 'attendance',
                    label: '點名與分組',
                    icon: ClipboardList,
                    color: 'text-orange-600',
                    active: 'bg-orange-500 text-white shadow-md',
                  },
                  {
                    id: 'selection',
                    label: '田徑接力選拔',
                    icon: Timer,
                    color: 'text-red-600',
                    active: 'bg-red-500 text-white shadow-md',
                  },
                  {
                    id: 'grading',
                    label: '專項技能測驗',
                    icon: Award,
                    color: 'text-blue-600',
                    active: 'bg-blue-500 text-white shadow-md',
                  },
                  {
                    id: 'bonus',
                    label: '平時加分',
                    icon: Plus,
                    color: 'text-green-600',
                    active: 'bg-green-500 text-white shadow-md',
                  },
                  {
                    id: 'competitions',
                    label: '班際活動',
                    icon: Star,
                    color: 'text-yellow-600',
                    active: 'bg-yellow-500 text-white shadow-md',
                  },
                  {
                    id: 'notes',
                    label: '班級備忘錄',
                    icon: FileText,
                    color: 'text-purple-600',
                    active: 'bg-purple-500 text-white shadow-md',
                  },
                  {
                    id: 'overview',
                    label: '授課進度表',
                    icon: LayoutGrid,
                    color: 'text-indigo-600',
                    active: 'bg-indigo-500 text-white shadow-md',
                  },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setGenSubTab(tab.id);
                      setSelClass('');
                    }}
                    className={`flex-1 min-w-[100px] flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl font-black transition-all ${
                      genSubTab === tab.id
                        ? tab.active
                        : `hover:bg-slate-50 ${tab.color}`
                    }`}
                  >
                    <tab.icon size={18} /> {tab.label}
                  </button>
                ))}
              </div>

              {/* 一般體育: 點名與分組 */}
              {genSubTab === 'attendance' && (
                <div className="space-y-6 print:hidden animate-fade-in">
                  <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-200 flex flex-wrap gap-4 items-end">
                    <div className="flex-1 min-w-[120px]">
                      <label className="block text-sm font-black text-slate-500 mb-2">
                        班級
                      </label>
                      <select
                        className="w-full p-3 border-2 border-slate-100 rounded-xl bg-slate-50 outline-none focus:border-orange-400 font-black text-lg"
                        value={attClass}
                        onChange={(e) => {
                          setAttClass(e.target.value);
                          setCurrentGenAtt({});
                          setGroups(null);
                        }}
                      >
                        <option value="">請選擇</option>
                        {classesList.map((c) => (
                          <option key={c} value={c}>
                            {c}班
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex-1 min-w-[140px]">
                      <label className="block text-sm font-black text-slate-500 mb-2">
                        上課日期
                      </label>
                      <input
                        type="date"
                        className="w-full p-3 border-2 border-slate-100 rounded-xl bg-slate-50 outline-none focus:border-orange-400 font-black text-lg"
                        value={attDate}
                        onChange={(e) => setAttDate(e.target.value)}
                      />
                    </div>
                    <div className="flex-[2] min-w-[200px]">
                      <label className="block text-sm font-black text-slate-500 mb-2">
                        進度單元
                      </label>
                      <select
                        className="w-full p-3 border-2 border-slate-100 rounded-xl bg-slate-50 outline-none focus:border-orange-400 font-black text-lg"
                        value={attLesson}
                        onChange={(e) => {
                          setAttLesson(e.target.value);
                          setCurrentGenAtt({});
                        }}
                      >
                        <option value="">選擇進度</option>
                        {lessons.map((l) => (
                          <option key={l.id} value={l.id}>
                            {l.title}
                          </option>
                        ))}
                      </select>
                    </div>
                    <button
                      onClick={loadGenLesson}
                      className="px-8 py-3.5 bg-slate-800 text-white rounded-xl font-black shadow-md hover:bg-slate-900 active:scale-95 text-lg transition-all"
                    >
                      載入名單
                    </button>
                  </div>
                  {Object.keys(currentGenAtt).length > 0 && attClass && (
                    <div className="bg-white rounded-[2.5rem] shadow-xl border border-slate-200 overflow-hidden">
                      <div className="p-6 bg-gradient-to-r from-orange-50 to-amber-50 border-b border-orange-100">
                        <div className="flex flex-col lg:flex-row justify-between lg:items-center gap-6">
                          <div>
                            <h3 className="font-black text-slate-800 text-2xl flex items-center gap-3">
                              <span className="bg-orange-500 text-white px-4 py-1.5 rounded-xl shadow-sm">
                                {attClass}班
                              </span>
                              {lessons.find((l) => l.id === attLesson)?.title}
                              <span className="text-base text-orange-600 font-bold ml-2">
                                ({attDate})
                              </span>
                            </h3>
                            {lessons.find((l) => l.id === attLesson)?.desc && (
                              <p className="text-sm font-bold text-slate-500 mt-3 bg-white px-4 py-2 rounded-xl inline-block border shadow-sm">
                                📝{' '}
                                {lessons.find((l) => l.id === attLesson).desc}
                              </p>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-3 bg-white p-3 rounded-2xl border border-slate-100 shadow-sm">
                            <select
                              className="p-2.5 outline-none font-black text-slate-600 bg-slate-50 rounded-xl"
                              value={groupMode}
                              onChange={(e) => setGroupMode(e.target.value)}
                            >
                              <option value="groups">分成幾組</option>
                              <option value="size">每組幾人</option>
                            </select>
                            <input
                              type="number"
                              className="w-20 p-2.5 text-center bg-slate-50 border border-slate-200 rounded-xl outline-none font-black text-lg focus:border-orange-400"
                              value={groupParam}
                              onChange={(e) => setGroupParam(e.target.value)}
                            />
                            <button
                              onClick={handleRandomGrouping}
                              className="bg-orange-100 text-orange-700 px-5 py-2.5 rounded-xl font-black hover:bg-orange-500 hover:text-white transition-all flex items-center gap-2"
                            >
                              <Dices size={20} /> 隨機打散分組
                            </button>
                          </div>
                        </div>
                      </div>

                      {groups && (
                        <div className="p-6 bg-slate-50 border-b border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-4">
                          {groups.map((group, idx) => (
                            <div
                              key={idx}
                              className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200"
                            >
                              <div className="text-sm font-black text-white bg-slate-800 inline-block px-3 py-1 rounded-lg mb-3 shadow-sm">
                                第 {idx + 1} 組
                              </div>
                              <div className="flex flex-wrap gap-2">
                                {group.map((s) => (
                                  <span
                                    key={s.id}
                                    className="bg-orange-50 border border-orange-100 text-orange-800 text-sm px-2.5 py-1.5 rounded-xl font-black"
                                  >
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
                          const historyDates = getLeaveHistory(
                            genRecords,
                            attClass,
                            attDate,
                            student.id
                          );

                          return (
                            <div
                              key={student.id}
                              className="p-5 flex flex-col md:flex-row md:items-center justify-between hover:bg-orange-50/20 gap-4 transition-colors"
                            >
                              <div className="flex items-center gap-4">
                                <span className="w-12 h-12 rounded-2xl flex items-center justify-center font-black text-xl bg-slate-50 border border-slate-200 text-slate-600 shadow-inner">
                                  {student.num}
                                </span>
                                <span className="font-black text-slate-800 text-xl">
                                  {student.name}
                                </span>
                              </div>
                              <div className="flex flex-wrap items-center gap-4">
                                {currentGenAtt[student.id] !== '出席' &&
                                  currentGenAtt[student.id] !== undefined && (
                                    <div className="bg-orange-50 p-2 rounded-xl border border-orange-200 flex items-center gap-2 animate-fade-in shadow-sm">
                                      <span className="text-orange-600 font-bold text-xs whitespace-nowrap">
                                        💡 歷史請假：
                                      </span>
                                      <span className="text-orange-800 font-black text-xs">
                                        {historyDates.length > 0
                                          ? historyDates.join(', ')
                                          : '無'}
                                      </span>
                                    </div>
                                  )}
                                <div className="flex flex-wrap gap-2 bg-slate-50 p-2.5 rounded-2xl border border-slate-100">
                                  {GEN_STATUSES.map((status) => {
                                    const isActive =
                                      currentGenAtt[student.id] === status;
                                    let btnClass =
                                      'text-slate-500 hover:bg-white border-transparent';
                                    if (isActive)
                                      btnClass =
                                        status === '出席'
                                          ? 'bg-white text-green-600 shadow-md border-green-200'
                                          : status === '休息'
                                          ? 'bg-white text-orange-500 shadow-md border-orange-200'
                                          : 'bg-white text-red-500 shadow-md border-red-200';
                                    return (
                                      <button
                                        key={status}
                                        onClick={() =>
                                          setCurrentGenAtt({
                                            ...currentGenAtt,
                                            [student.id]: status,
                                          })
                                        }
                                        className={`px-6 py-2.5 rounded-xl text-sm font-black transition-all border ${btnClass}`}
                                      >
                                        {status}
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
                          className="flex items-center gap-2 px-10 py-4 bg-green-500 text-white rounded-2xl font-black shadow-lg hover:bg-green-600 active:scale-95 text-lg transition-all"
                        >
                          <Save size={24} /> 儲存點名紀錄
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {genSubTab === 'selection' && renderSelectionModule('run')}

              {/* 一般體育: 技能測驗 */}
              {genSubTab === 'grading' && (
                <div className="space-y-6 print:hidden animate-fade-in">
                  <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-blue-100 flex flex-wrap gap-4 items-end">
                    <div className="flex-1 min-w-[120px]">
                      <label className="block text-sm font-black text-blue-900 mb-2">
                        測驗班級
                      </label>
                      <select
                        className="w-full p-3 border-2 border-blue-50 rounded-xl bg-blue-50/50 outline-none focus:border-blue-400 font-black text-lg text-slate-700"
                        value={gradClass}
                        onChange={(e) => {
                          setGradClass(e.target.value);
                          setCurrentScores({});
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
                    <div className="flex-[2] min-w-[180px]">
                      <label className="block text-sm font-black text-blue-900 mb-2">
                        專項技能項目
                      </label>
                      <select
                        className="w-full p-3 border-2 border-blue-50 rounded-xl bg-blue-50/50 outline-none focus:border-blue-400 font-black text-lg text-slate-700"
                        value={gradTest}
                        onChange={(e) => {
                          setGradTest(e.target.value);
                          setCurrentScores({});
                        }}
                      >
                        <option value="">選擇項目</option>
                        {testItems
                          .filter((t) => !t.category.includes('體適能'))
                          .map((test) => (
                            <option key={test.id} value={test.id}>
                              {test.category} - {test.name}
                            </option>
                          ))}
                      </select>
                    </div>
                    <button
                      onClick={loadScores}
                      className="px-8 py-3 bg-blue-600 text-white rounded-xl font-black shadow-md hover:bg-blue-700 active:scale-95 text-lg"
                    >
                      載入評分表
                    </button>
                  </div>

                  {gradClass && gradTest && (
                    <div className="bg-white rounded-[2rem] shadow-xl border border-blue-100 overflow-hidden">
                      <div className="p-6 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-blue-100 flex justify-between items-center">
                        <h3 className="font-black text-blue-900 text-2xl flex items-center gap-3">
                          <span className="bg-blue-600 text-white px-4 py-1.5 rounded-xl shadow-sm text-xl">
                            {gradClass}班
                          </span>
                          {testItems.find((t) => t.id === gradTest)?.name}
                        </h3>
                        <div className="text-sm font-bold text-blue-700 bg-white px-4 py-2 rounded-xl shadow-sm border border-blue-100">
                          💡 輸入成績後，將根據後台「男女標準」自動判定等級。
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 divide-y md:divide-y-0 md:divide-x border-b border-slate-100">
                        {getStudents(gradClass).map((student) => {
                          const score = currentScores[student.id] || '';
                          const displayObj = getScoreDisplay(
                            gradTest,
                            score,
                            student.num >= 21
                          );
                          const isBoy = student.num >= 21;
                          return (
                            <div
                              key={student.id}
                              className="p-5 flex items-center justify-between hover:bg-blue-50/30 transition-colors border-b border-slate-50"
                            >
                              <div className="flex items-center gap-4">
                                <span
                                  className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-lg text-white shadow-sm ${
                                    isBoy ? 'bg-blue-400' : 'bg-pink-400'
                                  }`}
                                >
                                  {student.num}
                                </span>
                                <span className="font-black text-slate-800 text-lg">
                                  {student.name}
                                </span>
                              </div>
                              <div className="flex items-center gap-2 bg-slate-50 p-1.5 rounded-xl border border-slate-100 shadow-inner">
                                <input
                                  type="number"
                                  step="0.1"
                                  className="w-20 p-2.5 text-center bg-white border border-slate-200 rounded-lg focus:border-blue-400 outline-none font-black text-xl transition-all"
                                  value={score}
                                  onChange={(e) =>
                                    setCurrentScores({
                                      ...currentScores,
                                      [student.id]: e.target.value,
                                    })
                                  }
                                />
                                <span
                                  className={`w-20 text-center text-sm font-black ${
                                    displayObj?.class || ''
                                  }`}
                                >
                                  {displayObj?.text || ''}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      <div className="p-6 bg-slate-50 flex justify-end">
                        <button
                          onClick={saveScores}
                          className="flex items-center gap-2 px-10 py-4 bg-blue-600 text-white rounded-2xl font-black shadow-lg text-lg hover:bg-blue-700 active:scale-95 transition-all"
                        >
                          <Save size={24} /> 儲存技能成績
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* 一般體育: 加分 */}
              {genSubTab === 'bonus' && (
                <div className="space-y-6 print:hidden animate-fade-in">
                  <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-green-100 flex gap-4 items-end">
                    <div className="flex-1">
                      <label className="block text-sm font-black text-green-800 mb-2">
                        登記班級
                      </label>
                      <select
                        className="w-full p-3 border-2 border-green-50 rounded-xl bg-green-50/50 outline-none font-black text-lg focus:border-green-400"
                        value={bonusClass}
                        onChange={(e) => setBonusClass(e.target.value)}
                      >
                        <option value="">選擇班級</option>
                        {classesList.map((c) => (
                          <option key={c} value={c}>
                            {c}班
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  {bonusClass && (
                    <div className="bg-white rounded-[2rem] shadow-xl border border-green-100 overflow-hidden">
                      <div className="p-6 bg-gradient-to-r from-green-50 to-emerald-50 border-b border-green-100 flex justify-between items-center">
                        <h3 className="font-black text-green-900 text-2xl flex items-center gap-3">
                          <span className="bg-green-600 text-white px-4 py-1.5 rounded-xl shadow-sm text-xl">
                            {bonusClass}班
                          </span>
                          平時加扣分登記板
                        </h3>
                        <button
                          onClick={saveBonus}
                          className="flex items-center gap-2 px-6 py-2.5 bg-green-600 text-white rounded-xl font-black shadow-md hover:bg-green-700 active:scale-95 transition-all"
                        >
                          <Save size={20} /> 快速儲存
                        </button>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 divide-y md:divide-y-0 md:divide-x border-b border-slate-100">
                        {getStudents(bonusClass).map((student) => {
                          const val =
                            (bonusRecords[`${currentSemester}_${bonusClass}`] ||
                              {})[student.id] || 0;
                          return (
                            <div
                              key={student.id}
                              className="p-5 flex items-center justify-between hover:bg-green-50/20 transition-colors border-b border-slate-50"
                            >
                              <div className="flex items-center gap-4">
                                <span className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-lg bg-slate-100 border text-slate-600 shadow-sm">
                                  {student.num}
                                </span>
                                <span className="font-black text-slate-800 text-lg">
                                  {student.name}
                                </span>
                              </div>
                              <div className="flex items-center bg-slate-50 p-1.5 rounded-2xl border border-slate-200 shadow-inner">
                                <button
                                  onClick={() =>
                                    handleBonusChange(student.id, val - 1)
                                  }
                                  className="w-10 h-10 rounded-xl bg-white text-slate-400 font-black shadow-sm hover:text-red-500 hover:bg-red-50 transition-colors text-lg"
                                >
                                  -1
                                </button>
                                <input
                                  type="number"
                                  value={val}
                                  onChange={(e) =>
                                    handleBonusChange(
                                      student.id,
                                      parseInt(e.target.value) || 0
                                    )
                                  }
                                  className="w-16 text-center bg-transparent outline-none font-black text-2xl text-green-600"
                                />
                                <button
                                  onClick={() =>
                                    handleBonusChange(student.id, val + 1)
                                  }
                                  className="w-10 h-10 rounded-xl bg-white text-slate-400 font-black shadow-sm hover:text-green-600 hover:bg-green-50 transition-colors text-lg"
                                >
                                  +1
                                </button>
                                <button
                                  onClick={() =>
                                    handleBonusChange(student.id, val + 5)
                                  }
                                  className="w-12 h-10 rounded-xl bg-green-100 text-green-700 font-black ml-2 hover:bg-green-500 hover:text-white transition-colors text-lg shadow-sm"
                                >
                                  +5
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* 一般體育: 班際活動 */}
              {genSubTab === 'competitions' && (
                <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-yellow-200 animate-fade-in">
                  <div className="flex flex-wrap gap-6 items-end mb-8">
                    <div className="flex-1">
                      <label className="block text-sm font-black mb-2 text-yellow-800">
                        班級
                      </label>
                      <select
                        className="w-full p-3.5 border-2 border-yellow-100 rounded-xl bg-yellow-50/50 font-black text-lg outline-none focus:border-yellow-400"
                        value={compClass}
                        onChange={(e) => setCompClass(e.target.value)}
                      >
                        <option value="">選擇班級</option>
                        {classesList.map((c) => (
                          <option key={c} value={c}>
                            {c}班
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex-[2]">
                      <label className="block text-sm font-black mb-2 text-yellow-800">
                        班際活動項目
                      </label>
                      <select
                        className="w-full p-3.5 border-2 border-yellow-100 rounded-xl bg-yellow-50/50 font-black text-lg outline-none focus:border-yellow-400"
                        value={compItem}
                        onChange={(e) => setCompItem(e.target.value)}
                      >
                        <option value="">選擇活動</option>
                        {competitionsList.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  {compClass && compItem && (
                    <div className="w-full bg-gradient-to-b from-yellow-50 to-amber-50 rounded-3xl p-8 border border-yellow-200 shadow-inner">
                      <h3 className="font-black text-amber-900 mb-6 text-2xl flex items-center gap-3">
                        <Star
                          size={28}
                          className="text-yellow-500 fill-yellow-500"
                        />{' '}
                        點擊勾選 {compClass}班 參與「{compItem}」的同學
                      </h3>
                      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                        {getStudents(compClass).map((s) => {
                          const isPart = (
                            compRecords[`${currentSemester}_${s.id}`] || []
                          ).includes(compItem);
                          return (
                            <button
                              key={s.id}
                              onClick={() => toggleComp(s.id, compItem)}
                              className={`p-4 rounded-2xl border-2 flex flex-col items-center justify-center gap-3 transition-all ${
                                isPart
                                  ? 'bg-white border-amber-400 shadow-md transform scale-105'
                                  : 'bg-white/50 border-transparent hover:border-yellow-200 hover:bg-white'
                              }`}
                            >
                              <div
                                className={`w-12 h-12 rounded-full flex items-center justify-center border-4 transition-colors ${
                                  isPart
                                    ? 'bg-amber-400 border-amber-200 text-white'
                                    : 'border-slate-100 bg-slate-50 text-slate-300'
                                }`}
                              >
                                {isPart ? (
                                  <CheckCircle size={24} />
                                ) : (
                                  <span className="font-black">{s.num}</span>
                                )}
                              </div>
                              <span
                                className={`font-black text-lg ${
                                  isPart ? 'text-amber-900' : 'text-slate-500'
                                }`}
                              >
                                {s.name}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* 一般體育: 班級備忘錄 */}
              {genSubTab === 'notes' && (
                <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-purple-200 animate-fade-in">
                  <div className="flex flex-wrap gap-6 items-end mb-8">
                    <div className="flex-1">
                      <label className="block text-sm font-black mb-2 text-purple-800">
                        選擇班級
                      </label>
                      <select
                        className="w-full p-3.5 border-2 border-purple-100 rounded-xl bg-purple-50/50 font-black text-lg outline-none focus:border-purple-400"
                        value={noteClass}
                        onChange={(e) => {
                          const c = e.target.value;
                          setNoteClass(c);
                          if (c)
                            setCurrentNote(
                              classNotes[`${currentSemester}_${c}`] || ''
                            );
                        }}
                      >
                        <option value="">選擇班級</option>
                        {classesList.map((c) => (
                          <option key={c} value={c}>
                            {c}班
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  {noteClass && (
                    <div className="w-full bg-gradient-to-b from-purple-50 to-pink-50 rounded-3xl p-8 border border-purple-200 shadow-inner">
                      <div className="flex justify-between items-center mb-6">
                        <h3 className="font-black text-purple-900 text-2xl flex items-center gap-3">
                          <FileText size={28} className="text-purple-500" />{' '}
                          {noteClass}班 專屬備忘錄
                        </h3>
                        <button
                          onClick={saveClassNote}
                          className="px-6 py-2.5 bg-purple-600 text-white rounded-xl font-black shadow-md hover:bg-purple-700 transition-all flex items-center gap-2"
                        >
                          <Save size={20} />
                          儲存備忘錄
                        </button>
                      </div>
                      <textarea
                        className="w-full h-64 p-5 bg-white border-2 border-purple-100 rounded-2xl outline-none focus:border-purple-400 text-lg font-bold text-slate-700 resize-none shadow-sm leading-relaxed"
                        placeholder="在這裡記錄班級的特殊狀況、需要提醒的事項，或是受傷名單..."
                        value={currentNote}
                        onChange={(e) => setCurrentNote(e.target.value)}
                      ></textarea>
                    </div>
                  )}
                </div>
              )}

              {/* 一般體育: 進度總表 */}
              {genSubTab === 'overview' && (
                <div className="bg-white rounded-[2.5rem] shadow-xl border border-slate-200 overflow-hidden animate-fade-in print:hidden">
                  <div className="p-8 border-b bg-slate-50 flex justify-between items-center">
                    <h3 className="font-black text-slate-800 flex items-center gap-3 text-2xl">
                      <LayoutGrid size={28} className="text-indigo-500" />{' '}
                      一般體育授課進度矩陣{' '}
                      <span className="text-slate-400 text-lg">
                        ({currentSemester})
                      </span>
                    </h3>
                  </div>
                  <div className="p-8 overflow-x-auto">
                    <table className="w-full text-center border-collapse">
                      <thead>
                        <tr>
                          <th className="p-4 border-b-2 border-slate-200 font-black text-slate-500 text-left">
                            單元進度 \ 班級
                          </th>
                          {classesList.map((c) => (
                            <th
                              key={c}
                              className="p-4 border-b-2 border-slate-200 font-black text-indigo-700 text-lg"
                            >
                              {c}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {lessons.map((lesson, idx) => (
                          <tr
                            key={lesson.id}
                            className="hover:bg-slate-50/50 transition-colors"
                          >
                            <td className="p-5 text-left font-black text-slate-800 text-lg border-r">
                              <span className="text-slate-400 font-bold text-sm mr-3">
                                {idx + 1}.
                              </span>
                              {lesson.title}
                            </td>
                            {classesList.map((c) => {
                              const isCompleted = Object.keys(genRecords).some(
                                (k) =>
                                  k.startsWith(`${currentSemester}_${c}_`) &&
                                  k.endsWith(`_${lesson.id}`)
                              );
                              return (
                                <td
                                  key={c}
                                  className="p-5 border-r last:border-0"
                                >
                                  {isCompleted ? (
                                    <CheckCircle
                                      className="mx-auto text-green-500"
                                      size={28}
                                    />
                                  ) : (
                                    <span className="text-slate-200 font-black text-2xl">
                                      -
                                    </span>
                                  )}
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
          {/* 5. 專屬游泳課 */}
          {/* ========================================== */}
          {activeTab === 'swimming' && (
            <div className="space-y-6 animate-fade-in">
              <div
                className={`flex flex-wrap gap-2 mb-6 p-2 rounded-[1.5rem] shadow-sm bg-white print:hidden border border-slate-200`}
              >
                {[
                  {
                    id: 'attendance',
                    label: '岸上點名紀錄',
                    icon: ClipboardList,
                    color: 'text-cyan-600',
                    active: 'bg-cyan-500 text-white shadow-md',
                  },
                  {
                    id: 'selection',
                    label: '選手選拔計時',
                    icon: Trophy,
                    color: 'text-blue-600',
                    active: 'bg-blue-500 text-white shadow-md',
                  },
                  {
                    id: 'makeup',
                    label: '期末補游總表',
                    icon: Droplets,
                    color: 'text-teal-600',
                    active: 'bg-teal-500 text-white shadow-md',
                  },
                  {
                    id: 'overview',
                    label: '授課進度表',
                    icon: LayoutGrid,
                    color: 'text-indigo-600',
                    active: 'bg-indigo-500 text-white shadow-md',
                  },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setSwimSubTab(tab.id);
                      setSelClass('');
                    }}
                    className={`flex-1 min-w-[120px] flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl font-black transition-all ${
                      swimSubTab === tab.id
                        ? tab.active
                        : `hover:bg-slate-50 ${tab.color}`
                    }`}
                  >
                    <tab.icon size={18} /> {tab.label}
                  </button>
                ))}
              </div>

              {/* 游泳點名 */}
              {swimSubTab === 'attendance' && (
                <div className="space-y-6">
                  <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-cyan-100 flex flex-wrap gap-4 items-end">
                    <div className="flex-1 min-w-[120px]">
                      <label className="block text-sm font-black text-cyan-900 mb-2">
                        班級
                      </label>
                      <select
                        className="w-full p-3 border-2 border-cyan-50 rounded-xl bg-cyan-50/50 outline-none focus:border-cyan-400 font-black text-lg"
                        value={swimClass}
                        onChange={(e) => {
                          setSwimClass(e.target.value);
                          setCurrentSwimAtt({});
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
                    <div className="flex-1 min-w-[140px]">
                      <label className="block text-sm font-black text-cyan-900 mb-2">
                        上課日期
                      </label>
                      <input
                        type="date"
                        className="w-full p-3 border-2 border-cyan-50 rounded-xl bg-cyan-50/50 outline-none focus:border-cyan-400 font-black text-lg"
                        value={swimDate}
                        onChange={(e) => setSwimDate(e.target.value)}
                      />
                    </div>
                    <div className="flex-[2] min-w-[180px]">
                      <label className="block text-sm font-black text-cyan-900 mb-2">
                        本節進度
                      </label>
                      <select
                        className="w-full p-3 border-2 border-cyan-50 rounded-xl bg-cyan-50/50 outline-none focus:border-cyan-400 font-black text-lg"
                        value={swimLesson}
                        onChange={(e) => {
                          setSwimLesson(e.target.value);
                          setCurrentSwimAtt({});
                        }}
                      >
                        <option value="">無/純測驗</option>
                        {swimLessonList.map((l) => (
                          <option key={l.id} value={l.id}>
                            {l.title}
                          </option>
                        ))}
                      </select>
                    </div>
                    <button
                      onClick={loadSwimLesson}
                      className="px-8 py-3.5 bg-cyan-600 text-white rounded-xl font-black shadow-md hover:bg-cyan-700 active:scale-95 text-lg transition-all"
                    >
                      載入名單
                    </button>
                  </div>

                  {Object.keys(currentSwimAtt).length > 0 && swimClass && (
                    <div className="bg-white rounded-[2.5rem] shadow-xl border border-cyan-100 overflow-hidden">
                      <div className="p-6 bg-gradient-to-r from-cyan-50 to-blue-50 border-b border-cyan-100 flex justify-between items-center">
                        <div className="flex items-center gap-4">
                          <span className="bg-cyan-600 text-white px-4 py-1.5 rounded-xl font-black text-xl shadow-sm">
                            {swimClass} 班
                          </span>
                          <h3 className="font-black text-cyan-900 text-2xl">
                            岸上點名板{' '}
                            <span className="text-cyan-700 text-lg opacity-80">
                              ({swimDate})
                            </span>
                          </h3>
                          {swimLesson && (
                            <span className="bg-white text-cyan-700 px-4 py-1.5 rounded-xl border shadow-sm font-black ml-2">
                              {
                                swimLessonList.find((l) => l.id === swimLesson)
                                  ?.title
                              }
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="divide-y divide-cyan-50">
                        {getStudents(swimClass).map((student) => {
                          const rec = currentSwimAtt[student.id];
                          const history = getLeaveHistory(
                            swimRecords,
                            swimClass,
                            swimDate,
                            student.id
                          );
                          return (
                            <div
                              key={student.id}
                              className="p-5 flex flex-col xl:flex-row xl:items-center justify-between hover:bg-cyan-50/20 gap-4 transition-colors"
                            >
                              <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6 flex-1">
                                <div className="flex items-center gap-4">
                                  <span className="w-12 h-12 rounded-2xl flex items-center justify-center font-black text-xl bg-white shadow-sm border border-cyan-100 text-cyan-800">
                                    {student.num}
                                  </span>
                                  <span className="font-black text-slate-800 text-xl w-24">
                                    {student.name}
                                  </span>
                                </div>
                                <div className="flex flex-wrap gap-2 bg-slate-50 p-2.5 rounded-2xl border border-slate-100 flex-1 justify-center">
                                  {SWIM_STATUSES.map((st) => {
                                    const isActive = rec.status === st;
                                    let btnCls =
                                      'text-slate-500 hover:bg-white border-transparent';
                                    if (isActive)
                                      btnCls =
                                        st === '出席'
                                          ? 'bg-white text-green-600 shadow-md border-green-200'
                                          : 'bg-white text-red-500 shadow-md border-red-200';
                                    return (
                                      <button
                                        key={st}
                                        onClick={() =>
                                          setCurrentSwimAtt({
                                            ...currentSwimAtt,
                                            [student.id]: {
                                              status: st,
                                              needsReport: st !== '出席',
                                              reportSubmitted:
                                                rec.reportSubmitted,
                                              makeupCompleted:
                                                rec.makeupCompleted,
                                            },
                                          })
                                        }
                                        className={`px-5 py-2.5 rounded-xl text-sm font-black transition-all border ${btnCls}`}
                                      >
                                        {st}
                                      </button>
                                    );
                                  })}
                                </div>
                                <label
                                  className={`flex items-center gap-3 cursor-pointer px-6 py-3 rounded-2xl border-2 transition-all ${
                                    rec.needsReport
                                      ? 'bg-red-50 border-red-200'
                                      : 'bg-slate-50 border-slate-100 opacity-50'
                                  }`}
                                >
                                  <input
                                    type="checkbox"
                                    className="w-6 h-6 rounded accent-red-500 cursor-pointer"
                                    checked={rec.needsReport || false}
                                    onChange={() =>
                                      setCurrentSwimAtt({
                                        ...currentSwimAtt,
                                        [student.id]: {
                                          ...rec,
                                          needsReport: !rec.needsReport,
                                        },
                                      })
                                    }
                                    disabled={rec.status === '出席'}
                                  />
                                  <span
                                    className={`text-lg font-black ${
                                      rec.needsReport
                                        ? 'text-red-600'
                                        : 'text-slate-400'
                                    }`}
                                  >
                                    需補心得
                                  </span>
                                </label>
                              </div>
                              {rec.status !== '出席' && (
                                <div className="bg-pink-50 p-3 rounded-2xl border border-pink-200 flex items-center gap-2 animate-fade-in xl:ml-6 shadow-sm">
                                  <span className="text-pink-600 font-bold text-sm whitespace-nowrap">
                                    💡 歷史請假紀錄：
                                  </span>
                                  <span className="text-pink-800 font-black text-sm">
                                    {history.length > 0
                                      ? history.join(', ')
                                      : '無'}
                                  </span>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                      <div className="p-6 bg-slate-50 flex justify-end border-t border-cyan-50">
                        <button
                          onClick={() => {
                            const sKey = `${currentSemester}_${swimClass}_${swimDate}`;
                            const updatedSwim = {
                              ...swimRecords,
                              [sKey]: currentSwimAtt,
                            };
                            setSwimRecords(updatedSwim);

                            let updatedGen = genRecords;
                            if (swimLesson) {
                              const genKey = `${currentSemester}_${swimClass}_${swimDate}_${swimLesson}`;
                              const mappedAtt = {};
                              Object.keys(currentSwimAtt).forEach(
                                (id) =>
                                  (mappedAtt[id] = currentSwimAtt[id].status)
                              );
                              updatedGen = {
                                ...genRecords,
                                [genKey]: mappedAtt,
                              };
                              setGenRecords(updatedGen);
                            }
                            saveToCloud({
                              swimRecords: updatedSwim,
                              genRecords: updatedGen,
                            });
                            showToast('🏊 游泳點名與進度儲存成功！');
                          }}
                          className="flex items-center gap-2 px-10 py-4 bg-cyan-600 text-white rounded-2xl font-black shadow-lg hover:bg-cyan-700 active:scale-95 text-xl transition-all"
                        >
                          <Save size={24} /> 儲存點名紀錄
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {swimSubTab === 'selection' && renderSelectionModule('swim')}

              {/* 補游總表與明細 (互動卡片 + Excel) */}
              {swimSubTab === 'makeup' && (
                <div className="bg-white rounded-[2.5rem] shadow-xl border border-cyan-100 overflow-hidden">
                  <div className="p-8 border-b-2 bg-gradient-to-r from-cyan-50 to-blue-50 border-cyan-100 flex flex-wrap justify-between items-center gap-6">
                    <h3 className="font-black text-cyan-900 text-2xl flex items-center gap-3">
                      <Droplets size={32} className="text-cyan-500" />{' '}
                      期末補游與心得明細總表{' '}
                      <span className="text-cyan-700 text-lg opacity-70">
                        ({currentSemester})
                      </span>
                    </h3>
                    <div className="flex gap-3 bg-white p-2 rounded-2xl border border-cyan-100 shadow-sm print:hidden">
                      <button
                        onClick={() => setSwimMakeupView('cards')}
                        className={`px-6 py-3 rounded-xl font-black transition-all flex items-center gap-2 ${
                          swimMakeupView === 'cards'
                            ? 'bg-cyan-600 text-white shadow-md'
                            : 'text-cyan-700 hover:bg-cyan-50'
                        }`}
                      >
                        <LayoutGrid size={20} /> 互動班級卡片
                      </button>
                      <button
                        onClick={() => setSwimMakeupView('excel')}
                        className={`px-6 py-3 rounded-xl font-black transition-all flex items-center gap-2 ${
                          swimMakeupView === 'excel'
                            ? 'bg-green-600 text-white shadow-md'
                            : 'text-green-700 hover:bg-green-50'
                        }`}
                      >
                        <List size={20} /> 跨班 Excel 表
                      </button>
                      {swimMakeupView === 'cards' && (
                        <button
                          onClick={() => window.print()}
                          className="px-6 py-3 rounded-xl font-black flex items-center gap-2 bg-slate-800 text-white hover:bg-black shadow-md"
                        >
                          <Printer size={20} /> 列印班級追討單
                        </button>
                      )}
                    </div>
                  </div>

                  {swimMakeupView === 'cards' ? (
                    <div className="p-8 bg-slate-50 space-y-10">
                      <div className="bg-blue-50 border border-blue-200 text-blue-800 p-4 rounded-2xl font-bold flex items-center gap-3 print:hidden shadow-sm">
                        <AlertCircle size={24} className="text-blue-500" />{' '}
                        提示：學生完成補游或繳交心得後，直接點擊下方對應的日期標籤即可消除欠債紀錄！列印時，各班會自動換頁。
                      </div>
                      {classesList.map((cls) => {
                        const makeupList = [];
                        getStudents(cls).forEach((student) => {
                          let missDates = [],
                            reportDates = [];
                          Object.entries(swimRecords)
                            .filter(([k]) =>
                              k.startsWith(`${currentSemester}_${cls}`)
                            )
                            .forEach(([key, rec]) => {
                              const dateStr = key.split('_')[2].slice(5);
                              const data = rec[student.id];
                              if (
                                data &&
                                VALID_MAKEUP_REASONS.includes(data.status) &&
                                !data.makeupCompleted
                              )
                                missDates.push({
                                  key,
                                  dateStr: `${dateStr}(${data.status})`,
                                });
                              if (
                                data &&
                                data.needsReport &&
                                !data.reportSubmitted
                              )
                                reportDates.push({ key, dateStr });
                            });
                          if (missDates.length > 0 || reportDates.length > 0)
                            makeupList.push({
                              ...student,
                              missDates,
                              reportDates,
                            });
                        });
                        if (makeupList.length === 0) return null;
                        return (
                          <div
                            key={cls}
                            className="border border-slate-200 rounded-3xl overflow-hidden shadow-md print:border-none print:shadow-none print:p-0 bg-white"
                            style={{ pageBreakAfter: 'always' }}
                          >
                            <div className="bg-slate-800 px-6 py-4 font-black text-white text-xl flex justify-between items-center print:bg-white print:text-black print:border-b-2 print:border-black">
                              <span>{cls} 班 游泳補救名單</span>
                              <span className="text-sm font-normal print:hidden">
                                點擊標籤消除紀錄
                              </span>
                            </div>
                            <table className="w-full text-left">
                              <thead className="bg-slate-50 border-b border-slate-200">
                                <tr>
                                  <th className="px-6 py-4 font-black text-slate-500 w-1/4 border-r">
                                    座號 / 姓名
                                  </th>
                                  <th className="px-6 py-4 font-black text-cyan-800 w-[37.5%] border-r">
                                    應補游明細 (點擊消除)
                                  </th>
                                  <th className="px-6 py-4 font-black text-red-800 w-[37.5%]">
                                    欠交心得明細 (點擊消除)
                                  </th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100">
                                {makeupList.map((item) => (
                                  <tr
                                    key={item.id}
                                    className="hover:bg-slate-50/50"
                                  >
                                    <td className="px-6 py-5 font-black text-slate-800 text-lg border-r">
                                      <span className="text-slate-400 mr-2">
                                        {item.num}.
                                      </span>{' '}
                                      {item.name}
                                    </td>
                                    <td className="px-6 py-5 border-r">
                                      {item.missDates.length > 0 ? (
                                        <div>
                                          <div className="text-cyan-700 font-black text-xl mb-3 flex items-center gap-2">
                                            <Droplets size={18} />{' '}
                                            {item.missDates.length} 堂
                                          </div>
                                          {/* 螢幕顯示互動按鈕 */}
                                          <div className="flex flex-wrap gap-2 print:hidden">
                                            {item.missDates.map((m) => (
                                              <button
                                                key={m.key}
                                                onClick={() =>
                                                  handleResolveSwim(
                                                    m.key,
                                                    item.id,
                                                    'makeup'
                                                  )
                                                }
                                                className="bg-cyan-50 text-cyan-700 px-3 py-1.5 rounded-lg border border-cyan-200 hover:bg-cyan-500 hover:text-white transition-all font-bold text-sm shadow-sm active:scale-95 flex items-center gap-1"
                                                title="點擊標記為已補游"
                                              >
                                                {m.dateStr}
                                              </button>
                                            ))}
                                          </div>
                                          {/* 列印顯示純文字 */}
                                          <div className="hidden print:flex flex-wrap gap-2">
                                            {item.missDates.map((m) => (
                                              <span
                                                key={m.key}
                                                className="text-cyan-900 font-bold text-lg border border-cyan-200 px-2 py-0.5 rounded"
                                              >
                                                {m.dateStr}
                                              </span>
                                            ))}
                                          </div>
                                        </div>
                                      ) : (
                                        <span className="text-slate-300 font-bold">
                                          無
                                        </span>
                                      )}
                                    </td>
                                    <td className="px-6 py-5">
                                      {item.reportDates.length > 0 ? (
                                        <div>
                                          <div className="text-red-600 font-black text-xl mb-3 flex items-center gap-2">
                                            <FileText size={18} />{' '}
                                            {item.reportDates.length} 篇
                                          </div>
                                          {/* 螢幕顯示互動按鈕 */}
                                          <div className="flex flex-wrap gap-2 print:hidden">
                                            {item.reportDates.map((r) => (
                                              <button
                                                key={r.key}
                                                onClick={() =>
                                                  handleResolveSwim(
                                                    r.key,
                                                    item.id,
                                                    'report'
                                                  )
                                                }
                                                className="bg-red-50 text-red-600 px-3 py-1.5 rounded-lg border border-red-200 hover:bg-red-500 hover:text-white transition-all font-bold text-sm shadow-sm active:scale-95 flex items-center gap-1"
                                                title="點擊標記為已繳交"
                                              >
                                                {r.dateStr}
                                              </button>
                                            ))}
                                          </div>
                                          {/* 列印顯示純文字 */}
                                          <div className="hidden print:flex flex-wrap gap-2">
                                            {item.reportDates.map((r) => (
                                              <span
                                                key={r.key}
                                                className="text-red-900 font-bold text-lg border border-red-200 px-2 py-0.5 rounded"
                                              >
                                                {r.dateStr}
                                              </span>
                                            ))}
                                          </div>
                                        </div>
                                      ) : (
                                        <span className="text-green-500 font-black bg-green-50 px-3 py-1.5 rounded-lg text-sm border border-green-100">
                                          已結清
                                        </span>
                                      )}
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
                    <div className="p-8 overflow-x-auto animate-fade-in bg-slate-50">
                      <div className="flex justify-between items-center mb-6">
                        <span className="font-bold text-green-700 bg-green-100 px-4 py-2 rounded-xl">
                          跨班總表 (適合教務處或大統整)
                        </span>
                        <button
                          onClick={() =>
                            copyTableToClipboard('makeup-excel-table')
                          }
                          className="flex items-center gap-2 px-6 py-2.5 bg-green-600 text-white rounded-xl font-black hover:bg-green-700 shadow-md transition-colors"
                        >
                          <Copy size={18} /> 複製表格至 Excel
                        </button>
                      </div>
                      <div className="bg-white border rounded-3xl overflow-hidden shadow-sm">
                        <table
                          id="makeup-excel-table"
                          className="w-full text-center border-collapse whitespace-nowrap text-lg"
                        >
                          <thead>
                            <tr className="bg-green-50 border-b-4 border-green-200">
                              <th className="p-4 font-black text-green-900 border-r">
                                班級
                              </th>
                              <th className="p-4 font-black text-green-900 border-r">
                                座號
                              </th>
                              <th className="p-4 font-black text-green-900 border-r-2 border-green-200">
                                姓名
                              </th>
                              <th className="p-4 font-black text-cyan-800 border-r">
                                應補堂數
                              </th>
                              <th className="p-4 font-black text-cyan-800 border-r-2 border-cyan-100 text-left">
                                缺課日期與原因
                              </th>
                              <th className="p-4 font-black text-red-800 border-r">
                                欠交心得
                              </th>
                              <th className="p-4 font-black text-red-800 text-left">
                                欠交明細
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y-2 divide-slate-100">
                            {classesList.flatMap((cls) => {
                              return getStudents(cls)
                                .map((student) => {
                                  let missStrs = [],
                                    reportStrs = [];
                                  Object.entries(swimRecords)
                                    .filter(([k]) =>
                                      k.startsWith(`${currentSemester}_${cls}`)
                                    )
                                    .forEach(([key, rec]) => {
                                      const date = key.split('_')[2];
                                      const data = rec[student.id];
                                      if (
                                        data &&
                                        VALID_MAKEUP_REASONS.includes(
                                          data.status
                                        ) &&
                                        !data.makeupCompleted
                                      )
                                        missStrs.push(
                                          `${date.slice(5)}(${data.status})`
                                        );
                                      if (
                                        data &&
                                        data.needsReport &&
                                        !data.reportSubmitted
                                      )
                                        reportStrs.push(date.slice(5));
                                    });
                                  if (
                                    missStrs.length === 0 &&
                                    reportStrs.length === 0
                                  )
                                    return null;
                                  return (
                                    <tr
                                      key={student.id}
                                      className="hover:bg-green-50/30"
                                    >
                                      <td className="p-4 font-bold text-slate-600 border-r">
                                        {cls}
                                      </td>
                                      <td className="p-4 font-bold text-slate-600 border-r">
                                        {student.num}
                                      </td>
                                      <td className="p-4 font-black text-slate-900 border-r-2 border-green-100">
                                        {student.name}
                                      </td>
                                      <td className="p-4 font-black text-cyan-600 border-r bg-cyan-50/10">
                                        {missStrs.length > 0
                                          ? missStrs.length
                                          : ''}
                                      </td>
                                      <td className="p-4 font-bold text-slate-600 border-r-2 border-cyan-100 text-left bg-cyan-50/10">
                                        {missStrs.join(', ')}
                                      </td>
                                      <td className="p-4 font-black text-red-500 border-r bg-red-50/10">
                                        {reportStrs.length > 0
                                          ? reportStrs.length
                                          : ''}
                                      </td>
                                      <td className="p-4 font-bold text-slate-600 text-left bg-red-50/10">
                                        {reportStrs.join(', ')}
                                      </td>
                                    </tr>
                                  );
                                })
                                .filter(Boolean);
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* 游泳進度總表 */}
              {swimSubTab === 'overview' && (
                <div className="bg-white rounded-[2.5rem] shadow-xl border border-slate-200 overflow-hidden animate-fade-in print:hidden">
                  <div className="p-8 border-b bg-slate-50 flex justify-between items-center">
                    <h3 className="font-black text-slate-800 flex items-center gap-3 text-2xl">
                      <LayoutGrid size={28} className="text-cyan-500" />{' '}
                      游泳課授課進度矩陣{' '}
                      <span className="text-slate-400 text-lg">
                        ({currentSemester})
                      </span>
                    </h3>
                  </div>
                  <div className="p-8 overflow-x-auto">
                    <table className="w-full text-center border-collapse">
                      <thead>
                        <tr>
                          <th className="p-4 border-b-2 border-slate-200 font-black text-slate-500 text-left">
                            單元進度 \ 班級
                          </th>
                          {classesList.map((c) => (
                            <th
                              key={c}
                              className="p-4 border-b-2 border-slate-200 font-black text-cyan-700 text-lg"
                            >
                              {c}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {swimLessonList.map((lesson, idx) => (
                          <tr
                            key={lesson.id}
                            className="hover:bg-slate-50/50 transition-colors"
                          >
                            <td className="p-5 text-left font-black text-slate-800 text-lg border-r">
                              <span className="text-slate-400 font-bold text-sm mr-3">
                                {idx + 1}.
                              </span>
                              {lesson.title}
                            </td>
                            {classesList.map((c) => {
                              const isCompleted = Object.keys(genRecords).some(
                                (k) =>
                                  k.startsWith(`${currentSemester}_${c}_`) &&
                                  k.endsWith(`_${lesson.id}`)
                              );
                              return (
                                <td
                                  key={c}
                                  className="p-5 border-r last:border-0"
                                >
                                  {isCompleted ? (
                                    <CheckCircle
                                      className="mx-auto text-green-500"
                                      size={28}
                                    />
                                  ) : (
                                    <span className="text-slate-200 font-black text-2xl">
                                      -
                                    </span>
                                  )}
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
          {/* 6. 📊 成績與輸出 中心 */}
          {/* ========================================== */}
          {activeTab === 'reports' && (
            <div className="space-y-6 animate-fade-in">
              <div
                className={`flex flex-wrap gap-2 mb-6 p-2 rounded-[1.5rem] shadow-sm bg-white print:hidden border border-slate-200`}
              >
                {[
                  {
                    id: 'master',
                    label: '全班超級總表',
                    icon: Database,
                    color: 'text-indigo-600',
                    active: 'bg-indigo-500 text-white shadow-md',
                  },
                  {
                    id: 'cards',
                    label: '個人成績小卡',
                    icon: FileText,
                    color: 'text-purple-600',
                    active: 'bg-purple-500 text-white shadow-md',
                  },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setReportSubTab(tab.id)}
                    className={`flex-1 min-w-[120px] flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl font-black transition-all ${
                      reportSubTab === tab.id
                        ? tab.active
                        : `hover:bg-slate-50 ${tab.color}`
                    }`}
                  >
                    <tab.icon size={18} /> {tab.label}
                  </button>
                ))}
              </div>

              {/* 超級大總表 */}
              {reportSubTab === 'master' && (
                <div className="bg-white rounded-[2.5rem] shadow-xl border border-indigo-100 overflow-hidden">
                  <div className="p-8 border-b-2 bg-gradient-to-r from-indigo-50 to-blue-50 border-indigo-100 flex flex-wrap justify-between items-center gap-6">
                    <h2 className="text-2xl font-black text-indigo-900 flex items-center gap-3">
                      <Database size={32} className="text-indigo-500" />{' '}
                      學期成績結算超級大總表{' '}
                      <span className="text-indigo-700 text-lg opacity-70">
                        ({currentSemester})
                      </span>
                    </h2>
                    <div className="flex gap-3 bg-white p-2 rounded-2xl border border-indigo-100 shadow-sm">
                      <select
                        className="p-3 border-none bg-transparent font-black outline-none text-indigo-900 text-lg min-w-[150px]"
                        value={repClass}
                        onChange={(e) => setRepClass(e.target.value)}
                      >
                        <option value="">選擇檢視班級</option>
                        {classesList.map((c) => (
                          <option key={c} value={c}>
                            {c}班
                          </option>
                        ))}
                      </select>
                      {repClass && (
                        <button
                          onClick={() =>
                            copyTableToClipboard('super-master-table')
                          }
                          className="px-6 py-2 bg-indigo-600 text-white rounded-xl font-black shadow-md hover:bg-indigo-700 transition-all flex items-center gap-2"
                        >
                          <Copy size={18} /> 複製表格至 Excel
                        </button>
                      )}
                    </div>
                  </div>

                  {repClass ? (
                    <div className="p-8 overflow-x-auto bg-slate-50">
                      <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
                        <table
                          id="super-master-table"
                          className="w-full text-center border-collapse whitespace-nowrap text-base"
                        >
                          <thead>
                            <tr className="bg-slate-100 border-b-4 border-slate-200">
                              <th className="p-4 font-black sticky left-0 z-20 bg-slate-100 border-r-2 text-slate-700">
                                學生
                              </th>
                              <th
                                className="p-4 font-black text-rose-800 bg-rose-100"
                                colSpan="4"
                              >
                                體適能成績 (含獎牌)
                              </th>
                              {testItems.filter(
                                (t) => !t.category.includes('體適能')
                              ).length > 0 && (
                                <th
                                  className="p-4 font-black text-blue-800 bg-blue-100"
                                  colSpan={
                                    testItems.filter(
                                      (t) => !t.category.includes('體適能')
                                    ).length
                                  }
                                >
                                  專項技能
                                </th>
                              )}
                              <th
                                className="p-4 font-black text-cyan-800 bg-cyan-100"
                                colSpan="3"
                              >
                                游泳狀況
                              </th>
                              <th
                                className="p-4 font-black text-orange-800 bg-orange-100"
                                colSpan="3"
                              >
                                體育出缺 & 表現
                              </th>
                            </tr>
                            <tr className="bg-white border-b-2 border-slate-100 text-sm">
                              <th className="p-3 border-r-2 sticky left-0 z-20 bg-white shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)] text-slate-500">
                                座號/姓名
                              </th>

                              <th className="p-3 text-rose-600 bg-rose-50 border-r border-white/50">
                                前彎
                              </th>
                              <th className="p-3 text-rose-600 bg-rose-50 border-r border-white/50">
                                跳遠
                              </th>
                              <th className="p-3 text-rose-600 bg-rose-50 border-r border-white/50">
                                仰臥
                              </th>
                              <th className="p-3 text-rose-600 bg-rose-50 border-r-2 border-rose-200">
                                心肺
                              </th>

                              {testItems
                                .filter((t) => !t.category.includes('體適能'))
                                .map((t, i, arr) => (
                                  <th
                                    key={t.id}
                                    className={`p-3 bg-blue-50 text-blue-700 border-r border-white/50 ${
                                      i === arr.length - 1
                                        ? 'border-r-2 border-blue-200'
                                        : ''
                                    }`}
                                  >
                                    {t.name}
                                  </th>
                                ))}

                              <th className="p-3 text-cyan-700 bg-cyan-50 border-r border-white/50">
                                秒數({swimTestItem})
                              </th>
                              <th className="p-3 text-cyan-700 bg-cyan-50 border-r border-white/50">
                                游泳缺課
                              </th>
                              <th className="p-3 text-cyan-700 bg-cyan-50 border-r-2 border-cyan-200">
                                欠心得
                              </th>

                              <th className="p-3 text-orange-700 bg-orange-50 border-r border-white/50">
                                一般請假/休息
                              </th>
                              <th className="p-3 text-orange-700 bg-orange-50 border-r border-white/50">
                                平時加分
                              </th>
                              <th className="p-3 text-orange-700 bg-orange-50">
                                班際活動
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y-2 divide-slate-50">
                            {getStudents(repClass).map((s) => {
                              const isBoy = s.num >= 21;
                              const grade = repClass.charAt(0);
                              const fit =
                                (fitnessRecords[
                                  `${currentSemester}_${repClass}`
                                ] || {})[s.id] || {};
                              const bonus =
                                (bonusRecords[
                                  `${currentSemester}_${repClass}`
                                ] || {})[s.id] || 0;
                              const comps =
                                compRecords[`${currentSemester}_${s.id}`] || [];

                              // 體育出缺
                              let absDates = [],
                                restDates = [];
                              Object.entries(genRecords).forEach(
                                ([key, rec]) => {
                                  if (
                                    key.startsWith(
                                      `${currentSemester}_${repClass}_`
                                    )
                                  ) {
                                    const st = rec[s.id];
                                    const dateStr = key.split('_')[2].slice(5);
                                    if (st === '休息') restDates.push(dateStr);
                                    else if (st && st !== '出席')
                                      absDates.push(dateStr);
                                  }
                                }
                              );

                              // 游泳出缺
                              let sMiss = [],
                                sRep = [];
                              Object.entries(swimRecords)
                                .filter(([k]) =>
                                  k.startsWith(`${currentSemester}_${repClass}`)
                                )
                                .forEach(([key, rec]) => {
                                  const date = key.split('_')[2].slice(5);
                                  const data = rec[s.id];
                                  if (
                                    data &&
                                    VALID_MAKEUP_REASONS.includes(
                                      data.status
                                    ) &&
                                    !data.makeupCompleted
                                  )
                                    sMiss.push(date);
                                  if (
                                    data &&
                                    data.needsReport &&
                                    !data.reportSubmitted
                                  )
                                    sRep.push(date);
                                });
                              const swimTime =
                                getBestTime(
                                  (swimTimes[
                                    `${currentSemester}_${repClass}_${swimTestItem}`
                                  ] || {})[s.id]
                                ) || '-';

                              return (
                                <tr
                                  key={s.id}
                                  className="hover:bg-slate-100 transition-colors"
                                >
                                  <td className="p-3 font-black border-r-2 text-left sticky left-0 z-10 bg-white shadow-[2px_0_5px_-2px_rgba(0,0,0,0.05)] text-lg">
                                    <span className="text-slate-400 mr-2 text-sm">
                                      {s.num}
                                    </span>
                                    {s.name}
                                  </td>

                                  <td className="p-3 bg-rose-50/30 border-r border-rose-50 font-bold text-slate-700">
                                    {fit.flex}{' '}
                                    <span className="text-xl ml-1">
                                      {getFitStatus(
                                        'flex',
                                        fit.flex,
                                        isBoy,
                                        grade
                                      )?.text?.replace(
                                        /金牌|銀牌|銅牌|待加強|無標準/,
                                        ''
                                      ) || ''}
                                    </span>
                                  </td>
                                  <td className="p-3 bg-rose-50/30 border-r border-rose-50 font-bold text-slate-700">
                                    {fit.power}{' '}
                                    <span className="text-xl ml-1">
                                      {getFitStatus(
                                        'power',
                                        fit.power,
                                        isBoy,
                                        grade
                                      )?.text?.replace(
                                        /金牌|銀牌|銅牌|待加強|無標準/,
                                        ''
                                      ) || ''}
                                    </span>
                                  </td>
                                  <td className="p-3 bg-rose-50/30 border-r border-rose-50 font-bold text-slate-700">
                                    {fit.muscle}{' '}
                                    <span className="text-xl ml-1">
                                      {getFitStatus(
                                        'muscle',
                                        fit.muscle,
                                        isBoy,
                                        grade
                                      )?.text?.replace(
                                        /金牌|銀牌|銅牌|待加強|無標準/,
                                        ''
                                      ) || ''}
                                    </span>
                                  </td>
                                  <td className="p-3 bg-rose-50/30 border-r-2 border-rose-100 font-bold text-slate-700">
                                    {fit.cardio}{' '}
                                    <span className="text-xl ml-1">
                                      {getFitStatus(
                                        'cardio',
                                        fit.cardio,
                                        isBoy,
                                        grade
                                      )?.text?.replace(
                                        /金牌|銀牌|銅牌|待加強|無標準/,
                                        ''
                                      ) || ''}
                                    </span>
                                  </td>

                                  {testItems
                                    .filter(
                                      (t) => !t.category.includes('體適能')
                                    )
                                    .map((t, i, arr) => {
                                      const sc =
                                        testScores[
                                          `${currentSemester}_${repClass}_${t.id}`
                                        ]?.[s.id] || '';
                                      const d = getScoreDisplay(
                                        t.id,
                                        sc,
                                        isBoy
                                      );
                                      return (
                                        <td
                                          key={t.id}
                                          className={`p-3 bg-blue-50/20 font-bold text-slate-700 border-r border-blue-50 ${
                                            i === arr.length - 1
                                              ? 'border-r-2 border-blue-200'
                                              : ''
                                          }`}
                                        >
                                          {sc}{' '}
                                          <span className="text-xl ml-1">
                                            {d?.text?.replace(
                                              /金牌|銀牌|銅牌|合格|未達|已測|無標準/,
                                              ''
                                            ) || ''}
                                          </span>
                                        </td>
                                      );
                                    })}

                                  <td className="p-3 bg-cyan-50/30 font-black text-cyan-700 border-r border-cyan-50">
                                    {swimTime}
                                  </td>
                                  <td className="p-3 bg-cyan-50/30 border-r border-cyan-50 text-left">
                                    {sMiss.length > 0 ? (
                                      <div className="text-cyan-700 font-bold">
                                        {sMiss.length}堂{' '}
                                        <span className="text-xs text-cyan-500">
                                          ({sMiss.join(',')})
                                        </span>
                                      </div>
                                    ) : (
                                      <span className="text-slate-300">-</span>
                                    )}
                                  </td>
                                  <td className="p-3 bg-cyan-50/30 border-r-2 border-cyan-100 text-left">
                                    {sRep.length > 0 ? (
                                      <div className="text-red-500 font-bold">
                                        {sRep.length}篇{' '}
                                        <span className="text-xs text-red-400">
                                          ({sRep.join(',')})
                                        </span>
                                      </div>
                                    ) : (
                                      <span className="text-slate-300">-</span>
                                    )}
                                  </td>

                                  <td className="p-3 bg-orange-50/30 border-r border-orange-50 text-left">
                                    <div className="font-bold text-slate-600">
                                      假:{absDates.length} 休:{restDates.length}
                                    </div>
                                    {(absDates.length > 0 ||
                                      restDates.length > 0) && (
                                      <div className="text-xs text-slate-400">
                                        ({[...absDates, ...restDates].join(',')}
                                        )
                                      </div>
                                    )}
                                  </td>
                                  <td className="p-3 bg-orange-50/30 font-black text-orange-600 border-r border-orange-50 text-xl">
                                    {bonus}
                                  </td>
                                  <td className="p-3 bg-orange-50/30 text-left">
                                    {comps.length > 0 ? (
                                      <div className="text-sm font-bold text-amber-700">
                                        {comps.join(', ')}
                                      </div>
                                    ) : (
                                      <span className="text-slate-300">-</span>
                                    )}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ) : (
                    <div className="py-24 text-center text-slate-300 bg-slate-50 m-8 rounded-3xl border-2 border-dashed border-slate-200">
                      <Database size={64} className="mb-4 opacity-50 mx-auto" />
                      <h3 className="text-2xl font-black text-slate-400">
                        請在右上方選擇檢視班級
                      </h3>
                    </div>
                  )}
                </div>
              )}

              {/* 個人小卡渲染 */}
              {reportSubTab === 'cards' && (
                <div className="space-y-8 animate-fade-in">
                  <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-purple-100 flex flex-wrap justify-between items-center gap-4 print:hidden">
                    <div className="flex items-center gap-4">
                      <label className="font-black text-purple-900 text-xl whitespace-nowrap">
                        列印個人成績雷達圖小卡
                      </label>
                      <select
                        className="w-40 p-3 border-2 border-purple-100 rounded-xl bg-purple-50 outline-none font-black text-lg text-purple-800 focus:border-purple-400"
                        value={repClass}
                        onChange={(e) => setRepClass(e.target.value)}
                      >
                        <option value="">選擇班級</option>
                        {classesList.map((c) => (
                          <option key={c} value={c}>
                            {c}班
                          </option>
                        ))}
                      </select>
                    </div>
                    {repClass && (
                      <button
                        onClick={() => window.print()}
                        className="px-8 py-3.5 bg-slate-800 text-white rounded-xl font-black shadow-lg hover:bg-slate-900 flex items-center gap-2 text-lg active:scale-95 transition-all"
                      >
                        <Printer size={22} /> 列印 {repClass} 班全部卡片
                      </button>
                    )}
                  </div>

                  {repClass ? (
                    <div className="space-y-12 print:space-y-0">
                      {getStudents(repClass).map((student) => {
                        const isBoy = student.num >= 21;
                        const grade = repClass.charAt(0);
                        const fit =
                          (fitnessRecords[`${currentSemester}_${repClass}`] ||
                            {})[student.id] || {};
                        const bonus =
                          (bonusRecords[`${currentSemester}_${repClass}`] ||
                            {})[student.id] || 0;

                        // 動態雷達圖真實數據換算 (0~100)
                        const radarMap = {
                          flex:
                            getFitStatus('flex', fit.flex, isBoy, grade)?.val ||
                            10,
                          power:
                            getFitStatus('power', fit.power, isBoy, grade)
                              ?.val || 10,
                          muscle:
                            getFitStatus('muscle', fit.muscle, isBoy, grade)
                              ?.val || 10,
                          cardio:
                            getFitStatus('cardio', fit.cardio, isBoy, grade)
                              ?.val || 10,
                        };
                        const r = 45,
                          cx = 70,
                          cy = 70; // 小卡上的雷達圖大小
                        const pts = [
                          `${cx},${cy - (radarMap.flex / 100) * r}`,
                          `${cx + (radarMap.power / 100) * r},${cy}`,
                          `${cx},${cy + (radarMap.muscle / 100) * r}`,
                          `${cx - (radarMap.cardio / 100) * r},${cy}`,
                        ];

                        // 體育出缺席
                        let att = 0,
                          absDates = [],
                          restDates = [];
                        Object.entries(genRecords).forEach(([key, rec]) => {
                          if (
                            key.startsWith(`${currentSemester}_${repClass}_`)
                          ) {
                            const st = rec[student.id];
                            const d = key.split('_')[2].slice(5);
                            if (st === '出席') att++;
                            else if (st === '休息') restDates.push(d);
                            else if (st && st !== '出席') absDates.push(d);
                          }
                        });

                        const comps =
                          compRecords[`${currentSemester}_${student.id}`] || [];

                        return (
                          <div
                            key={student.id}
                            className="bg-white p-8 md:p-10 rounded-[3rem] shadow-xl border-2 border-slate-100 print:shadow-none print:border print:border-slate-300 print:rounded-none relative overflow-hidden"
                            style={{ pageBreakAfter: 'always' }}
                          >
                            {/* 裝飾背景 */}
                            <div className="absolute top-0 right-0 w-64 h-64 rounded-bl-full opacity-5 bg-gradient-to-bl from-purple-500 to-indigo-500"></div>

                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-10 border-b-2 border-slate-100 pb-8 relative z-10">
                              <div className="flex items-center gap-6">
                                <div
                                  className={`w-24 h-24 rounded-[1.5rem] flex items-center justify-center text-5xl font-black text-white shadow-lg ${
                                    isBoy ? 'bg-blue-500' : 'bg-pink-500'
                                  }`}
                                >
                                  {student.num}
                                </div>
                                <div>
                                  <h2 className="text-5xl font-black text-slate-800 tracking-wider mb-2">
                                    {student.name}
                                  </h2>
                                  <div className="flex items-center gap-3">
                                    <span className="text-xl font-bold text-slate-500 bg-slate-100 px-4 py-1.5 rounded-xl">
                                      {currentSemester}
                                    </span>
                                    <span className="text-xl font-bold text-indigo-600 bg-indigo-50 px-4 py-1.5 rounded-xl border border-indigo-100">
                                      {repClass} 班
                                    </span>
                                  </div>
                                </div>
                              </div>

                              {/* 體適能雷達圖 */}
                              <div className="flex items-center gap-8 bg-slate-50 p-4 rounded-3xl border border-slate-100">
                                <div className="text-center">
                                  <svg
                                    width="160"
                                    height="150"
                                    viewBox="0 0 140 140"
                                  >
                                    {/* 雷達底網 */}
                                    <polygon
                                      points={`${cx},${cy - r} ${
                                        cx + r
                                      },${cy} ${cx},${cy + r} ${cx - r},${cy}`}
                                      fill="#fff1f2"
                                      stroke="#fecdd3"
                                      strokeWidth="1"
                                    />
                                    <polygon
                                      points={`${cx},${cy - r * 0.85} ${
                                        cx + r * 0.85
                                      },${cy} ${cx},${cy + r * 0.85} ${
                                        cx - r * 0.85
                                      },${cy}`}
                                      fill="none"
                                      stroke="#ffe4e6"
                                      strokeWidth="1"
                                      strokeDasharray="2,2"
                                    />
                                    <polygon
                                      points={`${cx},${cy - r * 0.7} ${
                                        cx + r * 0.7
                                      },${cy} ${cx},${cy + r * 0.7} ${
                                        cx - r * 0.7
                                      },${cy}`}
                                      fill="none"
                                      stroke="#ffe4e6"
                                      strokeWidth="1"
                                      strokeDasharray="2,2"
                                    />
                                    <polygon
                                      points={`${cx},${cy - r * 0.4} ${
                                        cx + r * 0.4
                                      },${cy} ${cx},${cy + r * 0.4} ${
                                        cx - r * 0.4
                                      },${cy}`}
                                      fill="none"
                                      stroke="#ffe4e6"
                                      strokeWidth="1"
                                      strokeDasharray="2,2"
                                    />
                                    <line
                                      x1={cx}
                                      y1={cy - r}
                                      x2={cx}
                                      y2={cy + r}
                                      stroke="#fecdd3"
                                      strokeWidth="0.5"
                                    />
                                    <line
                                      x1={cx - r}
                                      y1={cy}
                                      x2={cx + r}
                                      y2={cy}
                                      stroke="#fecdd3"
                                      strokeWidth="0.5"
                                    />

                                    {/* 數據多邊形 */}
                                    <polygon
                                      points={pts.join(' ')}
                                      fill="rgba(244, 63, 94, 0.5)"
                                      stroke="#e11d48"
                                      strokeWidth="2.5"
                                      strokeLinejoin="round"
                                    />
                                    {pts.map((p, i) => {
                                      const [x, y] = p.split(',');
                                      return (
                                        <circle
                                          key={i}
                                          cx={x}
                                          cy={y}
                                          r="3.5"
                                          fill="#be123c"
                                        />
                                      );
                                    })}

                                    {/* 標籤 */}
                                    <text
                                      x={cx}
                                      y={cy - r - 6}
                                      fontSize="10"
                                      fontWeight="black"
                                      fill="#881337"
                                      textAnchor="middle"
                                    >
                                      柔軟度
                                    </text>
                                    <text
                                      x={cx + r + 6}
                                      y={cy + 4}
                                      fontSize="10"
                                      fontWeight="black"
                                      fill="#881337"
                                      textAnchor="start"
                                    >
                                      爆發力
                                    </text>
                                    <text
                                      x={cx}
                                      y={cy + r + 14}
                                      fontSize="10"
                                      fontWeight="black"
                                      fill="#881337"
                                      textAnchor="middle"
                                    >
                                      肌耐力
                                    </text>
                                    <text
                                      x={cx - r - 6}
                                      y={cy + 4}
                                      fontSize="10"
                                      fontWeight="black"
                                      fill="#881337"
                                      textAnchor="end"
                                    >
                                      心肺
                                    </text>
                                  </svg>
                                  <div className="text-xs font-black text-rose-500 mt-1 tracking-widest">
                                    體適能核心指標雷達圖
                                  </div>
                                </div>
                                {bonus > 0 && (
                                  <div className="text-center bg-white p-4 rounded-2xl shadow-sm border border-orange-100">
                                    <div className="text-4xl font-black text-orange-500">
                                      +{bonus}
                                    </div>
                                    <div className="text-xs font-bold text-slate-400 mt-1">
                                      平時加分
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className="grid lg:grid-cols-2 gap-8 relative z-10">
                              {/* 左半部：體適能與技能 */}
                              <div className="space-y-6">
                                <div className="bg-rose-50/50 p-6 rounded-[2rem] border-2 border-rose-100">
                                  <h3 className="font-black text-rose-900 mb-5 flex items-center gap-2 text-xl">
                                    <Activity
                                      size={24}
                                      className="text-rose-500"
                                    />{' '}
                                    體適能檢測詳情
                                  </h3>
                                  <div className="grid grid-cols-2 gap-4 text-center">
                                    {[
                                      {
                                        n: '坐姿體前彎',
                                        v: fit.flex,
                                        k: 'flex',
                                      },
                                      {
                                        n: '立定跳遠',
                                        v: fit.power,
                                        k: 'power',
                                      },
                                      {
                                        n: '仰臥起坐',
                                        v: fit.muscle,
                                        k: 'muscle',
                                      },
                                      {
                                        n: '心肺耐力',
                                        v: fit.cardio,
                                        k: 'cardio',
                                      },
                                    ].map((item) => {
                                      const st = getFitStatus(
                                        item.k,
                                        item.v,
                                        isBoy,
                                        grade
                                      );
                                      return (
                                        <div
                                          key={item.n}
                                          className="bg-white p-4 rounded-2xl shadow-sm border border-rose-50 flex flex-col justify-between"
                                        >
                                          <div className="text-xs font-bold text-slate-400 mb-2">
                                            {item.n}
                                          </div>
                                          <div className="text-3xl font-black text-rose-700">
                                            {item.v || '-'}
                                          </div>
                                          <div
                                            className={`mt-2 text-sm font-black rounded-lg py-1 ${
                                              st?.class ||
                                              'text-slate-300 bg-slate-50'
                                            }`}
                                          >
                                            {st?.text || '尚未測驗'}
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>

                                <div className="bg-blue-50/50 p-6 rounded-[2rem] border-2 border-blue-100">
                                  <h3 className="font-black text-blue-900 mb-5 flex items-center gap-2 text-xl">
                                    <Award
                                      size={24}
                                      className="text-blue-500"
                                    />{' '}
                                    專項技能測驗
                                  </h3>
                                  <div className="grid grid-cols-2 gap-4">
                                    {testItems
                                      .filter(
                                        (t) => !t.category.includes('體適能')
                                      )
                                      .map((t) => {
                                        const sc =
                                          testScores[
                                            `${currentSemester}_${repClass}_${t.id}`
                                          ]?.[student.id];
                                        const d = sc
                                          ? getScoreDisplay(t.id, sc, isBoy)
                                          : null;
                                        return (
                                          <div
                                            key={t.id}
                                            className="bg-white p-4 rounded-2xl shadow-sm border border-blue-50 flex flex-col justify-between items-center text-center"
                                          >
                                            <span className="font-bold text-slate-500 text-xs mb-2">
                                              {t.name}
                                            </span>
                                            <span className="font-black text-blue-700 text-2xl">
                                              {sc || '-'}
                                            </span>
                                            {d && (
                                              <div
                                                className={`mt-2 text-sm font-black rounded-lg px-2 py-1 ${d.class}`}
                                              >
                                                {d.text}
                                              </div>
                                            )}
                                          </div>
                                        );
                                      })}
                                    {testItems.filter(
                                      (t) => !t.category.includes('體適能')
                                    ).length === 0 && (
                                      <div className="col-span-2 text-slate-400 font-bold text-sm text-center">
                                        無專項技能測驗紀錄
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>

                              {/* 右半部：出缺席與活動 */}
                              <div className="space-y-6">
                                <div className="bg-slate-50 p-6 rounded-[2rem] border-2 border-slate-100 h-full flex flex-col">
                                  <h3 className="font-black text-slate-700 mb-5 flex items-center gap-2 text-xl">
                                    <ClipboardList
                                      size={24}
                                      className="text-slate-400"
                                    />{' '}
                                    日常出缺席與狀態
                                  </h3>
                                  <div className="grid grid-cols-2 gap-4 text-center mb-6">
                                    <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
                                      <div className="text-5xl font-black text-green-500 mb-1">
                                        {att}
                                      </div>
                                      <div className="text-sm font-black text-slate-400">
                                        出席次數
                                      </div>
                                    </div>
                                    <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
                                      <div className="text-5xl font-black text-red-400 mb-1">
                                        {absDates.length + restDates.length}
                                      </div>
                                      <div className="text-sm font-black text-slate-400">
                                        缺席與休息
                                      </div>
                                    </div>
                                  </div>
                                  <div className="flex-1 bg-white rounded-2xl p-5 border border-slate-100 shadow-inner">
                                    <div className="text-sm font-black text-slate-500 mb-3">
                                      📅 缺課明細紀錄：
                                    </div>
                                    {absDates.length > 0 ||
                                    restDates.length > 0 ? (
                                      <div className="flex flex-wrap gap-2">
                                        {[...absDates, ...restDates].map(
                                          (d, i) => (
                                            <span
                                              key={i}
                                              className="bg-slate-100 text-slate-600 px-3 py-1.5 rounded-lg text-sm font-bold border border-slate-200"
                                            >
                                              {d}
                                            </span>
                                          )
                                        )}
                                      </div>
                                    ) : (
                                      <div className="text-green-500 font-black text-lg pt-2 text-center">
                                        全勤，表現優良！
                                      </div>
                                    )}
                                  </div>

                                  <div className="mt-6 pt-6 border-t-2 border-slate-200">
                                    <h3 className="font-black text-amber-900 mb-4 flex items-center gap-2 text-xl">
                                      <Star
                                        size={24}
                                        className="text-amber-500 fill-amber-500"
                                      />{' '}
                                      班際活動參與
                                    </h3>
                                    {comps.length > 0 ? (
                                      <div className="flex flex-wrap gap-2">
                                        {comps.map((comp, i) => (
                                          <span
                                            key={i}
                                            className="bg-amber-50 px-4 py-2 rounded-xl text-sm font-black text-amber-700 border border-amber-200 shadow-sm flex items-center gap-1"
                                          >
                                            <CheckCircle size={16} />
                                            {comp}
                                          </span>
                                        ))}
                                      </div>
                                    ) : (
                                      <div className="text-slate-400 font-bold text-sm">
                                        無紀錄
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="py-24 text-center text-slate-300 bg-slate-50 m-8 rounded-3xl border-2 border-dashed border-slate-200">
                      <FileText size={64} className="mb-4 opacity-50 mx-auto" />
                      <h3 className="text-2xl font-black text-slate-400">
                        請在右上方選擇要列印的班級
                      </h3>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
