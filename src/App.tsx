
import { useEffect, useMemo, useState } from 'react'

type Habit = {
  id: number
  name: string
  category: string
  frequency: 'daily' | 'friday' | 'ramadan'
}

type DayRecord = {
  [habitId: number]: boolean
}

type Dua = {
  id: number
  title: string
  text: string
  meaning: string
}

type QuranEntry = {
  id: number
  date: string
  surah: string
  pages: number
  juz: number
  minutes: number
}

const categories = [
  'Salah & Worship',
  'Quran Journey',
  'Dhikr & Duas',
  'Islamic Knowledge',
  'Healthy Lifestyle',
  'Character & Good Deeds',
  'Self Improvement',
]

const initialHabits: Habit[] = [
  { id: 1, name: 'Fajr prayer', category: categories[0], frequency: 'daily' },
  { id: 2, name: 'Dhuhr prayer', category: categories[0], frequency: 'daily' },
  { id: 3, name: 'Asr prayer', category: categories[0], frequency: 'daily' },
  { id: 4, name: 'Maghrib prayer', category: categories[0], frequency: 'daily' },
  { id: 5, name: 'Isha prayer', category: categories[0], frequency: 'daily' },
  { id: 6, name: 'Witr prayer', category: categories[0], frequency: 'daily' },
  { id: 7, name: 'Tahajjud prayer', category: categories[0], frequency: 'daily' },
  { id: 8, name: 'Read Quran', category: categories[1], frequency: 'daily' },
  { id: 9, name: 'Memorise or revise Quran', category: categories[1], frequency: 'daily' },
  { id: 10, name: 'Reflect on Quran meaning', category: categories[1], frequency: 'daily' },
  { id: 11, name: 'Morning adhkar', category: categories[2], frequency: 'daily' },
  { id: 12, name: 'Evening adhkar', category: categories[2], frequency: 'daily' },
  { id: 13, name: 'Istighfar', category: categories[2], frequency: 'daily' },
  { id: 14, name: 'Send salawat', category: categories[2], frequency: 'daily' },
  { id: 15, name: 'Learn a hadith or Islamic lesson', category: categories[3], frequency: 'daily' },
  { id: 16, name: 'Learn about Allah’s names', category: categories[3], frequency: 'daily' },
  { id: 17, name: 'Walk or exercise', category: categories[4], frequency: 'daily' },
  { id: 18, name: 'Drink enough water', category: categories[4], frequency: 'daily' },
  { id: 19, name: 'Sleep at a good time', category: categories[4], frequency: 'daily' },
  { id: 20, name: 'Be kind and help someone', category: categories[5], frequency: 'daily' },
  { id: 21, name: 'Give sadaqah if able', category: categories[5], frequency: 'daily' },
  { id: 22, name: 'Avoid backbiting and hurtful words', category: categories[5], frequency: 'daily' },
  { id: 23, name: 'Limit unnecessary screen time', category: categories[6], frequency: 'daily' },
  { id: 24, name: 'Work on improving one habit', category: categories[6], frequency: 'daily' },
  { id: 25, name: 'Read Surah Al-Kahf', category: categories[1], frequency: 'friday' },
  { id: 26, name: 'Make extra dua', category: categories[2], frequency: 'friday' },
  { id: 27, name: 'Send extra salawat', category: categories[2], frequency: 'friday' },
  { id: 28, name: 'Set intention for fasting', category: categories[0], frequency: 'ramadan' },
  { id: 29, name: 'Read my Ramadan Quran portion', category: categories[1], frequency: 'ramadan' },
  { id: 30, name: 'Make dua before iftar', category: categories[2], frequency: 'ramadan' },
  { id: 31, name: 'Give extra sadaqah if able', category: categories[5], frequency: 'ramadan' },
]

const initialHabitTimes: Record<number, string> = {
  1: '05:00', 2: '12:15', 3: '15:30', 4: '17:30', 5: '19:00',
  6: '20:30', 7: '04:00', 8: '05:30', 9: '06:00', 10: '06:15',
  11: '05:15', 12: '18:00', 13: '12:30', 14: '12:45', 15: '20:00',
  16: '20:15', 17: '17:00', 18: '09:00', 19: '21:30', 20: '10:00',
  21: '12:00', 22: '08:00', 23: '20:45', 24: '20:30', 25: '09:00',
  26: '16:00', 27: '16:30', 28: '21:00', 29: '10:00', 30: '17:15',
  31: '12:00',
}
const starterDuas: Dua[] = [
  {
    id: 1,
    title: 'Dua for knowledge',
    text: 'رَبِّ زِدْنِي عِلْمًا',
    meaning: 'My Lord, increase me in knowledge.',
  },
  {
    id: 2,
    title: 'Dua for goodness',
    text: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
    meaning: 'Our Lord, give us good in this world and good in the Hereafter, and protect us from the punishment of the Fire.',
  },
]

function localDate(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function readStore<T,>(key: string, fallback: T): T {
  try {
    const saved = localStorage.getItem(key)
    return saved ? JSON.parse(saved) as T : fallback
  } catch {
    return fallback
  }
}

function App() {
   const [habits, setHabits] = useState<Habit[]>(() => {
  const saved = readStore<Habit[]>('ibadah-habits', initialHabits)
  const savedIds = new Set(saved.map(h => h.id))
  return [...initialHabits.filter(h => !savedIds.has(h.id)), ...saved]
})

const [records, setRecords] = useState<Record<string, DayRecord>>(() => readStore('ibadah-records', {}))
const [periodRecords, setPeriodRecords] = useState<Record<string, Record<number, boolean>>>(() => readStore('ibadah-period-records', {}))

  const [habitTimes, setHabitTimes] = useState<Record<number, string>>(() => ({ ...initialHabitTimes, ...readStore<Record<number, string>>('ibadah-habit-times', {}) }))
  const [selectedDate, setSelectedDate] = useState(localDate())
  const [tab, setTab] = useState('Today')
  const [ramadanMode, setRamadanMode] = useState(() => readStore('ibadah-ramadan', false))
  const [newHabit, setNewHabit] = useState('')
  const [newCategory, setNewCategory] = useState(categories[0])
  const [newFrequency, setNewFrequency] = useState<'daily' | 'friday' | 'ramadan'>('daily')
  const [quranEntries, setQuranEntries] = useState<QuranEntry[]>(() => readStore('ibadah-quran', []))
  const [surah, setSurah] = useState('')
  const [pages, setPages] = useState('1')
  const [juz, setJuz] = useState('1')
  const [minutes, setMinutes] = useState('10')
  const [dhikrName, setDhikrName] = useState('SubhanAllah')
  const [dhikrTarget, setDhikrTarget] = useState(100)
  const [dhikrCount, setDhikrCount] = useState(0)
  const [duas, setDuas] = useState<Dua[]>(() => readStore('ibadah-duas', starterDuas))
  const [duaTitle, setDuaTitle] = useState('')
  const [duaText, setDuaText] = useState('')
  const [duaMeaning, setDuaMeaning] = useState('')
  const [reflection, setReflection] = useState(() => readStore('ibadah-reflections', {} as Record<string, { grateful: string; good: string; improve: string }>))
  const [learning, setLearning] = useState(() => readStore('ibadah-learning', [] as { id: number; title: string; date: string; done: boolean }[]))
  const [lesson, setLesson] = useState('')

  useEffect(() => { localStorage.setItem('ibadah-habits', JSON.stringify(habits)) }, [habits])
  useEffect(() => { localStorage.setItem('ibadah-records', JSON.stringify(records)) }, [records])
 
useEffect(() => { localStorage.setItem('ibadah-period-records', JSON.stringify(periodRecords)) }, [periodRecords])
 useEffect(() => { localStorage.setItem('ibadah-habit-times', JSON.stringify(habitTimes)) }, [habitTimes])
  useEffect(() => { localStorage.setItem('ibadah-ramadan', JSON.stringify(ramadanMode)) }, [ramadanMode])
  useEffect(() => { localStorage.setItem('ibadah-quran', JSON.stringify(quranEntries)) }, [quranEntries])
  useEffect(() => { localStorage.setItem('ibadah-duas', JSON.stringify(duas)) }, [duas])
  useEffect(() => { localStorage.setItem('ibadah-reflections', JSON.stringify(reflection)) }, [reflection])
  useEffect(() => { localStorage.setItem('ibadah-learning', JSON.stringify(learning)) }, [learning])

  const dateObject = new Date(`${selectedDate}T12:00:00`)
  const isFriday = dateObject.getDay() === 5
  const visibleHabits = habits.filter(h => h.frequency === 'daily' || (h.frequency === 'friday' && isFriday) || (h.frequency === 'ramadan' && ramadanMode))
  const todayRecord = records[selectedDate] || {}
  const eligibleHabits = visibleHabits.filter(h => !periodRecords[selectedDate]?.[h.id])
  const completed = eligibleHabits.filter(h => todayRecord[h.id]).length
  const progress = eligibleHabits.length ? Math.round(completed / eligibleHabits.length * 100) : 0
  const todayQuran = quranEntries.filter(entry => entry.date === selectedDate)
  const totalPages = quranEntries.reduce((sum, entry) => sum + entry.pages, 0)
  const todayReflection = reflection[selectedDate] || { grateful: '', good: '', improve: '' }

  const weeklyCount = useMemo(() => {
    const start = new Date(`${selectedDate}T12:00:00`)
    start.setDate(start.getDate() - 6)
    return Object.entries(records).filter(([date]) => date >= localDate(start) && date <= selectedDate)
      .reduce((sum, [date, record]) => sum + Object.entries(record).filter(([id, done]) => done && !periodRecords[date]?.[Number(id)]).length, 0)
  }, [records, periodRecords, selectedDate])

  const monthlyCount = useMemo(() => {
    const month = selectedDate.slice(0, 7)
    return Object.entries(records).filter(([date]) => date.startsWith(month))
      .reduce((sum, [date, record]) => sum + Object.entries(record).filter(([id, done]) => done && !periodRecords[date]?.[Number(id)]).length, 0)
  }, [records, periodRecords, selectedDate])

  function toggleHabit(id: number) {
  const isCompleting = !records[selectedDate]?.[id]

  if (isCompleting) {
    try {
      const audio = new AudioContext()
      const oscillator = audio.createOscillator()
      const volume = audio.createGain()

      oscillator.type = 'sine'
      oscillator.frequency.value = 1050
      volume.gain.setValueAtTime(0.0001, audio.currentTime)
      volume.gain.exponentialRampToValueAtTime(0.05, audio.currentTime + 0.005)
      volume.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.06)

      oscillator.connect(volume)
      volume.connect(audio.destination)
      oscillator.start()
      oscillator.stop(audio.currentTime + 0.06)
      oscillator.onended = () => { void audio.close() }
    } catch {
      // Sound is optional
    }
  }
  setPeriodRecords(prev => ({
    ...prev,
    [selectedDate]: { ...(prev[selectedDate] || {}), [id]: false },
  }))
  setRecords(prev => ({
    ...prev,
    [selectedDate]: { ...(prev[selectedDate] || {}), [id]: !prev[selectedDate]?.[id] },
   }))
}

  function togglePeriod(id: number) {
    const isPeriod = !periodRecords[selectedDate]?.[id]

    setPeriodRecords(prev => ({
      ...prev,
      [selectedDate]: { ...(prev[selectedDate] || {}), [id]: isPeriod },
    }))

    if (isPeriod) {
      setRecords(prev => ({
        ...prev,
        [selectedDate]: { ...(prev[selectedDate] || {}), [id]: false },
      }))
    }
  }

  function addHabit() {
    if (!newHabit.trim()) return
    const id = Date.now()
    setHabits(prev => [...prev, { id, name: newHabit.trim(), category: newCategory, frequency: newFrequency }])
    setHabitTimes(prev => ({ ...prev, [id]: '18:00' }))
    setNewHabit('')
  }

  function addQuranEntry() {
    if (!surah.trim()) return
    setQuranEntries(prev => [...prev, {
      id: Date.now(), date: selectedDate, surah: surah.trim(),
      pages: Math.max(0, Number(pages) || 0), juz: Math.max(0, Number(juz) || 0),
      minutes: Math.max(0, Number(minutes) || 0),
    }])
    setSurah('')
    setPages('1')
    setMinutes('10')
  }

  function addDua() {
    if (!duaTitle.trim() || !duaText.trim()) return
    setDuas(prev => [...prev, { id: Date.now(), title: duaTitle.trim(), text: duaText.trim(), meaning: duaMeaning.trim() }])
    setDuaTitle('')
    setDuaText('')
    setDuaMeaning('')
  }

  function updateReflection(field: 'grateful' | 'good' | 'improve', value: string) {
    setReflection(prev => ({
      ...prev,
      [selectedDate]: { ...(prev[selectedDate] || { grateful: '', good: '', improve: '' }), [field]: value },
    }))
  }

  function addLesson() {
    if (!lesson.trim()) return
    setLearning(prev => [...prev, { id: Date.now(), title: lesson.trim(), date: selectedDate, done: false }])
    setLesson('')
  }

  const navItems = ['Today', 'Quran', 'Tasbih', 'Duas', 'Learning', 'Reflections', 'Reports', 'Settings']

  return (
    <div className="app-shell">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@500;600;700&display=swap');
        :root{font-family:'DM Sans',sans-serif;color:#344438;background:#f6f4ed;font-synthesis:none}
        *{box-sizing:border-box}
        body{margin:0;background:#f6f4ed}
        button,input,textarea,select{font:inherit}
        button{cursor:pointer}
        .app-shell{min-height:100vh;background:radial-gradient(circle at 85% 5%,#e8ecdf 0,transparent 27%),#f6f4ed}
        .topbar{max-width:1180px;margin:auto;padding:25px 28px 15px;display:flex;align-items:center;justify-content:space-between;gap:20px}
        .brand{display:flex;align-items:center;gap:13px}
        .brand-mark{width:47px;height:47px;border-radius:16px;background:#526b56;color:#f7f2df;display:grid;place-items:center;font-size:25px}
        .brand h1{font:600 25px 'Playfair Display',serif;margin:0;color:#344b3b}
        .brand p{margin:3px 0 0;color:#829080;font-size:12px;letter-spacing:1.5px;text-transform:uppercase}
        .date-control{display:flex;align-items:center;gap:9px;background:#fffdf8;border:1px solid #e6e4d9;border-radius:12px;padding:9px 12px;color:#607160}
        .date-control input{border:0;background:transparent;color:#526454;outline:none}
        .nav{max-width:1180px;margin:0 auto;padding:10px 28px 18px;display:flex;gap:7px;overflow-x:auto}
        .nav button{border:0;background:transparent;color:#788578;padding:10px 14px;border-radius:10px;white-space:nowrap;font-size:13px}
        .nav button.active{background:#526b56;color:white}
        .main{max-width:1180px;margin:auto;padding:8px 28px 50px}
        .welcome{display:flex;justify-content:space-between;align-items:end;gap:20px;margin:15px 0 22px}
        .eyebrow{font-size:11px;text-transform:uppercase;letter-spacing:2px;color:#a18b5c;font-weight:700}
        h2{font:600 31px 'Playfair Display',serif;color:#344b3b;margin:7px 0}
        .muted{color:#879185;font-size:14px}
        .quote{font:italic 15px 'Playfair Display',serif;color:#8b805f;text-align:right;max-width:260px;line-height:1.6}
        .week-day{cursor:pointer;min-height:82px;box-shadow:0 3px 10px #40564212;transition:transform .2s ease,box-shadow .2s ease;font-family:inherit}.week-day:hover{transform:translateY(-2px);box-shadow:0 6px 14px #40564220}.week-day strong{font-family:"Playfair Display",serif}.grid{display:grid;grid-template-columns:1.4fr .8fr;gap:18px}
        .card{background:#fffdf8;border:1px solid #eae7dc;border-radius:18px;padding:21px;box-shadow:0 5px 22px #495c3b08;margin-bottom:17px}
        .card h3{font:600 20px 'Playfair Display',serif;margin:0 0 15px;color:#405642}
        .progress-card{display:flex;align-items:center;gap:20px}
        .ring{width:100px;height:100px;border-radius:50%;display:grid;place-items:center;flex:none;background:conic-gradient(#18a875 var(--progress),#e4eee5 0);position:relative}
        .ring:before{content:'';position:absolute;inset:9px;background:#fffdf8;border-radius:50%}
        .ring strong{z-index:1;font-size:23px;color:#50684f}
        .progress-copy strong{font-size:16px;color:#526b56}
        .progress-copy p{font-size:13px;color:#8a9486;line-height:1.6;margin:6px 0}
        .section-head{display:flex;justify-content:space-between;align-items:center;margin:4px 0 12px}
        .section-head h3{font:600 20px 'Playfair Display',serif;margin:0}
        .habit-group{margin:18px 0 22px;padding:15px 17px;background:linear-gradient(135deg,#fff 0%,var(--group-bg) 100%);border:1px solid var(--group-border);border-radius:17px;box-shadow:0 4px 14px #495c3b0b}.habit-group:nth-of-type(1){--group-bg:#eaf4e9;--group-border:#cfe2ce;--group-title:#39734b}.habit-group:nth-of-type(2){--group-bg:#f0eafd;--group-border:#ded0f5;--group-title:#7654a6}.habit-group:nth-of-type(3){--group-bg:#e7f3fb;--group-border:#c9e2f1;--group-title:#39799b}.habit-group:nth-of-type(4){--group-bg:#fff0ed;--group-border:#f5d5ce;--group-title:#b76662}.habit-group:nth-of-type(5){--group-bg:#edf3df;--group-border:#d9e5bd;--group-title:#68813c}.habit-group:nth-of-type(6){--group-bg:#fff1e3;--group-border:#f4dcc1;--group-title:#b7783e}.habit-group:nth-of-type(7){--group-bg:#fff8dc;--group-border:#eee4b5;--group-title:#a18a32}
        .category-title{font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:var(--group-title);font-weight:800;margin-bottom:10px}
        .habit{display:flex;align-items:center;gap:12px;padding:12px 5px;border-bottom:1px solid #eeece5;transition:background .2s ease}
        .habit:last-child{border-bottom:0}
        .check{width:23px;height:23px;border:1.5px solid #cbd2c5;border-radius:7px;background:transparent;color:white;display:grid;place-items:center;flex:none;padding:0}
        .check.done{background:#18a875;border-color:#18a875;color:white;box-shadow:0 3px 9px #18a87540}
        .habit-name{font-size:14px;color:#465b49;flex:1;line-height:1.5}
        .habit-name.done{text-decoration:line-through;color:#9ba99b}.habit-time{width:108px;min-width:108px;padding:7px 6px;border:1px solid #d7e7dc;border-radius:9px;background:#f8fcf9;color:#176b53;font-size:12px;cursor:pointer}.habit-time:focus{outline:2px solid #8acbb0;border-color:#168765}
        .small-tag{font-size:10px;color:#a08d63;background:#f5f0e2;padding:4px 7px;border-radius:6px}
        .stat-row{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}
        .stat{background:#f5f5ed;border-radius:13px;padding:15px}
        .stat strong{display:block;font:600 25px 'Playfair Display',serif;color:#536d56}
        .stat span{font-size:11px;color:#879184}
        .btn{border:0;background:#526b56;color:white;padding:11px 16px;border-radius:10px;font-size:13px;font-weight:600}
        .btn.secondary{background:#edf0e7;color:#536b55}
        .btn.gold{background:#b49b65;color:white}
        .btn.danger{background:#f7e9e4;color:#a45e4b}
        .field{width:100%;border:1px solid #e4e5da;border-radius:10px;background:#fffefa;padding:11px 12px;color:#485b49;outline:none;margin:5px 0 12px}
        .field:focus{border-color:#9aac91}
        label{font-size:12px;color:#758274;font-weight:600}
        .form-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}
        .dua-card{padding:17px;border-radius:13px;background:#f5f5ed;margin:10px 0}
        .arabic{font-size:23px;line-height:1.9;text-align:right;color:#526b56}
        .dua-card h4{margin:0 0 7px;color:#536b55}
        .dua-card p{font-size:13px;color:#7f897d;line-height:1.6;margin:7px 0}
        .counter{text-align:center;padding:30px 10px}
        .counter-number{font:600 58px 'Playfair Display',serif;color:#536d56;margin:12px}
        .counter-button{width:175px;height:175px;border-radius:50%;border:10px solid #e4e9dd;background:#6e8769;color:white;font:600 22px 'Playfair Display',serif;box-shadow:0 8px 20px #536b5525}
        .counter-button:active{transform:scale(.97)}
        .empty{color:#929b8f;font-size:13px;padding:15px 0}
        .report-bars{display:flex;gap:7px;align-items:end;height:130px;margin-top:15px}
        .report-bar{flex:1;background:#e8ecdf;border-radius:7px 7px 2px 2px;position:relative;min-height:4px}
        .report-bar span{position:absolute;bottom:-22px;left:50%;transform:translateX(-50%);font-size:10px;color:#8c9688}
        .footer{text-align:center;color:#a2a797;font:italic 13px 'Playfair Display',serif;padding:20px}
        @media(max-width:760px){.topbar{padding:18px 16px;align-items:flex-start;flex-direction:column}.nav{padding:8px 16px 15px}.main{padding:8px 16px 35px}.week-day{cursor:pointer;min-height:82px;box-shadow:0 3px 10px #40564212;transition:transform .2s ease,box-shadow .2s ease;font-family:inherit}.week-day:hover{transform:translateY(-2px);box-shadow:0 6px 14px #40564220}.week-day strong{font-family:"Playfair Display",serif}.grid{grid-template-columns:1fr}.welcome{align-items:flex-start;flex-direction:column}.quote{text-align:left}.form-grid{grid-template-columns:1fr}.progress-card{gap:14px}.card{padding:17px}}
.app-shell{background:radial-gradient(circle at 5% 10%,#e0f4ed 0,transparent 28%),radial-gradient(circle at 95% 35%,#f8e9d9 0,transparent 25%),#f7f8f3}.topbar{padding-top:28px;padding-bottom:18px}.brand-mark{background:linear-gradient(145deg,#087e62,#16a085);box-shadow:0 7px 18px #087e6235}.brand h1{color:#075b49}.nav{background:#fff;border:1px solid #e6eee8;border-radius:18px;padding:9px;margin-bottom:22px;box-shadow:0 5px 20px #285b4510}.nav button{border-radius:12px;padding:11px 16px;color:#647b70;font-weight:600;transition:all .2s}.nav button:hover{background:#e9f5ef;color:#087e62}.nav button.active{background:linear-gradient(135deg,#087e62,#19a581);color:white;box-shadow:0 4px 12px #087e6235}.welcome{background:linear-gradient(120deg,#075b49 0%,#087e62 58%,#21a58a 100%);padding:28px 32px;border-radius:23px;box-shadow:0 12px 28px #075b4930;min-height:155px;position:relative;overflow:hidden}.welcome:after{content:"☾";position:absolute;right:32%;top:-35px;font-size:150px;color:#ffffff12;pointer-events:none}.welcome .eyebrow{color:#f4d995}.welcome h2{color:#fff;font-size:34px}.welcome .muted{color:#d6eee4}.welcome .quote{color:#f8e5b5;position:relative;z-index:1}.card{background:#fff;border:1px solid #e5eee7;border-radius:21px;box-shadow:0 7px 24px #315d4510;padding:23px}.card h3,.section-head h3{color:#12664f}.progress-card{background:linear-gradient(120deg,#e5f5ed,#f2f8ed);border-color:#d4eadc}.ring{box-shadow:0 5px 18px #18a87522}.ring strong{color:#087e62}.habit-group{padding:17px 18px;border-radius:19px;box-shadow:0 6px 18px #315d4510}.category-title{font-size:12px;letter-spacing:1.2px}.habit{padding:13px 7px}.habit:hover{background:#ffffff80;border-radius:10px}.check{width:25px;height:25px;border-radius:8px;border:2px solid #a8cbb0;background:#fff}.check.done{background:linear-gradient(135deg,#087e62,#20b486);border-color:#087e62}.stat{background:linear-gradient(145deg,#edf7f0,#f5f7eb);border:1px solid #e0ecdf}.stat strong{color:#087e62}.btn{background:linear-gradient(135deg,#087e62,#19a581);border-radius:12px;box-shadow:0 4px 12px #087e6225}.date-control{background:#fff;border-color:#dcebe1;border-radius:14px}.footer{color:#7e9b89}      `}</style>

      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">☾</div>
          <div>
            <h1>My Daily Ibadah</h1>
            <p>A journey of faith & growth</p>
          </div>
        </div>
        <div className="date-control">
          <span>☼</span>
          <input aria-label="Choose date" type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} />
        </div>
      </header>

      <nav className="nav">
        {navItems.map(item => <button key={item} className={tab === item ? 'active' : ''} onClick={() => setTab(item)}>{item}</button>)}
      </nav>

      <main className="main">
        {tab === 'Today' && <>
          <div className="welcome">
            <div>
              <div className="eyebrow">A little progress every day</div>
              <h2>Assalamu Alaikum 🌿</h2>
              <div className="muted">{dateObject.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</div>
            </div>
            <div className="quote">“And He is with you wherever you are.”<br />— Quran 57:4</div>
          </div>


          <div className="card" style={{ marginBottom: 18 }}>
            <div className="section-head">
              <h3>This week</h3>
              <span className="muted">Choose a day</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 7 }}>
              {Array.from({ length: 7 }, (_, i) => {
                const monday = new Date(`${selectedDate}T12:00:00`)
                monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7))
                const day = new Date(monday)
                day.setDate(monday.getDate() + i)
                const key = localDate(day)
                const chosen = selectedDate === key
                const count = Object.entries(records[key] || {}).filter(([id, done]) => done && !periodRecords[key]?.[Number(id)]).length
                return (
                  <button
                    className="week-day" key={key}
                    onClick={() => setSelectedDate(key)}
                    style={{
                      border: chosen ? '2px solid #526b56' : '1px solid #e7e8dc',
                      borderRadius: 12,
                      padding: '12px 2px',
                      background: chosen ? '#526b56' : '#f5f5ed',
                      color: chosen ? 'white' : '#657565',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 7,
                    }}
                  >
                    <span style={{ fontSize: 11 }}>{day.toLocaleDateString(undefined, { weekday: 'short' })}</span>
                    <strong style={{ fontSize: 18 }}>{day.getDate()}</strong>
                    <span style={{ fontSize: 10 }}>{count} ✓</span>
                  </button>
                )
              })}
            </div>
          </div>


          <div className="grid">
            <section>
              <div className="card progress-card">
                <div className="ring" style={{ '--progress': `${progress}%` } as React.CSSProperties}><strong>{progress}%</strong></div>
                <div className="progress-copy">
                  <strong>Your daily journey</strong>
                  <p>{completed} of {visibleHabits.length} habits checked. Take it gently, one step at a time.</p>
                  <span className="small-tag">{isFriday ? 'Friday checklist included' : 'Daily checklist'}</span>
                </div>
              </div>
              <div className="card">
                <div className="section-head"><h3>Daily checklist</h3><span className="muted">{completed}/{eligibleHabits.length}</span></div>
                {categories.map(category => {
                  const group = visibleHabits.filter(h => h.category === category)
                  if (!group.length) return null
                  return <div className="habit-group" key={category}>
                    <div className="category-title">{category}</div>
                    {group.map(habit => <div className="habit" key={habit.id}>
                      <button aria-label={`Mark ${habit.name}`} className={`check ${todayRecord[habit.id] ? 'done' : ''}`} onClick={() => toggleHabit(habit.id)}>{todayRecord[habit.id] ? '✓' : ''}</button>
                      <span className={`habit-name ${todayRecord[habit.id] ? 'done' : ''}`}>{habit.name}</span>
                    
{(category === categories[0] || category === categories[1]) && (
  <button
    type="button"
    onClick={() => togglePeriod(habit.id)}
    style={{
      padding: '5px 9px',
      borderRadius: 20,
      border: '1px solid #f0b6d0',
      background: periodRecords[selectedDate]?.[habit.id] ? '#fce7f3' : '#fff7fa',
      color: '#be5184',
      fontSize: 11,
      cursor: 'pointer',
      fontWeight: 600,
    }}
  >
    {periodRecords[selectedDate]?.[habit.id] ? 'Period ✓' : 'Period'}
  </button>
)}
  <input className="habit-time" type="time" aria-label="Activity time" value={habitTimes[habit.id] || ''} onChange={e => setHabitTimes(prev => ({ ...prev, [habit.id]: e.target.value }))} />
                      {habit.frequency !== 'daily' && <span className="small-tag">{habit.frequency}</span>}
                      <button className="btn danger" style={{ padding: '5px 8px', fontSize: 11 }} onClick={() => setHabits(prev => prev.filter(h => h.id !== habit.id))}>×</button>
                    </div>)}
                  </div>
                })}
              </div>
            </section>
            <aside>
              <div className="card">
                <h3>Today at a glance</h3>
                <div className="stat-row">
                  <div className="stat"><strong>{todayQuran.reduce((sum, entry) => sum + entry.pages, 0)}</strong><span>Quran pages</span></div>
                  <div className="stat"><strong>{todayQuran.reduce((sum, entry) => sum + entry.minutes, 0)}</strong><span>Reading minutes</span></div>
                </div>
                <p className="muted">Every sincere effort matters. Keep your intention beautiful.</p>
              </div>
              <div className="card">
                <h3>Add a personal habit</h3>
                <label>Habit name</label>
                <input className="field" value={newHabit} onChange={e => setNewHabit(e.target.value)} placeholder="e.g. Read Islamic book" />
                <label>Category</label>
                <select className="field" value={newCategory} onChange={e => setNewCategory(e.target.value)}>
                  {categories.map(c => <option key={c}>{c}</option>)}
                </select>
                <label>Frequency</label>
                <select className="field" value={newFrequency} onChange={e => setNewFrequency(e.target.value as typeof newFrequency)}>
                  <option value="daily">Every day</option><option value="friday">Friday only</option><option value="ramadan">Ramadan only</option>
                </select>
                <button className="btn" onClick={addHabit}>+ Add habit</button>
              </div>
              <div className="card">
                <h3>Ramadan mode</h3>
                <p className="muted">Show your special Ramadan checklist when you need it.</p>
                <button className={`btn ${ramadanMode ? 'gold' : 'secondary'}`} onClick={() => setRamadanMode(v => !v)}>{ramadanMode ? '✓ Ramadan mode is on' : 'Turn on Ramadan mode'}</button>
              </div>
            </aside>
          </div>
        </>}

        {tab === 'Quran' && <div className="grid">
          <section className="card">
            <div className="eyebrow">Your Quran journey</div><h2>Every page is progress</h2>
            <p className="muted">Record your reading, revision and time spent with the Quran.</p>
            <label>Surah or passage</label><input className="field" value={surah} onChange={e => setSurah(e.target.value)} placeholder="e.g. Surah Al-Baqarah" />
            <div className="form-grid">
              <div><label>Pages read</label><input className="field" type="number" min="0" value={pages} onChange={e => setPages(e.target.value)} /></div>
              <div><label>Juz (if applicable)</label><input className="field" type="number" min="0" max="30" value={juz} onChange={e => setJuz(e.target.value)} /></div>
              <div><label>Minutes spent</label><input className="field" type="number" min="0" value={minutes} onChange={e => setMinutes(e.target.value)} /></div>
            </div>
            <button className="btn" onClick={addQuranEntry}>Save Quran session</button>
            <h3 style={{ marginTop: 28 }}>Sessions for {selectedDate}</h3>
            {todayQuran.length === 0 ? <p className="empty">No sessions recorded for this date yet.</p> : todayQuran.map(entry => <div className="dua-card" key={entry.id}>
              <h4>{entry.surah}</h4><p>{entry.pages} pages · Juz {entry.juz} · {entry.minutes} minutes</p>
              <button className="btn danger" onClick={() => setQuranEntries(prev => prev.filter(e => e.id !== entry.id))}>Delete</button>
            </div>)}
          </section>
          <aside className="card"><h3>Your reading total</h3><div className="counter-number">{totalPages}</div><p className="muted">Total pages recorded</p><div className="stat"><strong>{quranEntries.length}</strong><span>Reading sessions</span></div></aside>
        </div>}

        {tab === 'Tasbih' && <div className="card" style={{ maxWidth: 650, margin: '20px auto' }}>
          <div className="eyebrow" style={{ textAlign: 'center' }}>Pause · Remember · Reflect</div><h2 style={{ textAlign: 'center' }}>Tasbih counter</h2>
          <label>Dhikr</label><input className="field" value={dhikrName} onChange={e => setDhikrName(e.target.value)} />
          <label>Personal target</label><input className="field" type="number" min="1" value={dhikrTarget} onChange={e => setDhikrTarget(Math.max(1, Number(e.target.value)))} />
          <div className="counter">
            <div className="muted">Your count</div><div className="counter-number">{dhikrCount}</div>
            <button className="counter-button" onClick={() => setDhikrCount(v => v + 1)}>{dhikrName || 'Dhikr'}<br /><span style={{ fontSize: 13 }}>Tap to count</span></button>
            <p className="muted">{dhikrCount} of {dhikrTarget} · {Math.min(100, Math.round(dhikrCount / dhikrTarget * 100))}% of target</p>
            <button className="btn secondary" onClick={() => setDhikrCount(0)}>Reset counter</button>
          </div>
        </div>}

        {tab === 'Duas' && <div className="grid">
          <section className="card"><div className="eyebrow">Words from the heart</div><h2>My dua collection</h2>
            {duas.map(dua => <div className="dua-card" key={dua.id}><h4>{dua.title}</h4><div className="arabic" dir="rtl">{dua.text}</div><p>{dua.meaning}</p><button className="btn danger" onClick={() => setDuas(prev => prev.filter(d => d.id !== dua.id))}>Remove</button></div>)}
            {duas.length === 0 && <p className="empty">Your collection is ready for your favourite duas.</p>}
          </section>
          <aside className="card"><h3>Add a dua</h3><label>Title</label><input className="field" value={duaTitle} onChange={e => setDuaTitle(e.target.value)} placeholder="Name of dua" /><label>Arabic or transliteration</label><textarea className="field" rows={4} value={duaText} onChange={e => setDuaText(e.target.value)} placeholder="Write your dua here" /><label>Meaning or notes</label><textarea className="field" rows={3} value={duaMeaning} onChange={e => setDuaMeaning(e.target.value)} placeholder="Meaning or when you want to read it" /><button className="btn" onClick={addDua}>Save dua</button></aside>
        </div>}

        {tab === 'Learning' && <div className="grid">
          <section className="card"><div className="eyebrow">Grow in understanding</div><h2>Islamic learning tracker</h2>
            {learning.filter(item => item.date === selectedDate).map(item => <div className="habit" key={item.id}><button className={`check ${item.done ? 'done' : ''}`} onClick={() => setLearning(prev => prev.map(x => x.id === item.id ? { ...x, done: !x.done } : x))}>{item.done ? '✓' : ''}</button><span className="habit-name">{item.title}</span><button className="btn danger" onClick={() => setLearning(prev => prev.filter(x => x.id !== item.id))}>×</button></div>)}
            {learning.filter(item => item.date === selectedDate).length === 0 && <p className="empty">Add a lesson or topic you want to learn today.</p>}
          </section>
          <aside className="card"><h3>Add a learning goal</h3><label>Lesson or topic</label><input className="field" value={lesson} onChange={e => setLesson(e.target.value)} placeholder="e.g. Study the names of Allah" /><button className="btn" onClick={addLesson}>Add to learning list</button><p className="muted">You can use this for a hadith, a lecture, a book chapter or a topic to explore.</p></aside>
        </div>}

        {tab === 'Reflections' && <div className="card" style={{ maxWidth: 760, margin: '15px auto' }}>
          <div className="eyebrow">A quiet moment with yourself</div><h2>Daily reflections</h2><p className="muted">Take a few minutes to notice the blessings and lessons in your day.</p>
          <label>What am I grateful for today?</label><textarea className="field" rows={3} value={todayReflection.grateful} onChange={e => updateReflection('grateful', e.target.value)} placeholder="Today I am grateful for..." />
          <label>What went well today?</label><textarea className="field" rows={3} value={todayReflection.good} onChange={e => updateReflection('good', e.target.value)} placeholder="Something good that happened..." />
          <label>What would I like to improve?</label><textarea className="field" rows={3} value={todayReflection.improve} onChange={e => updateReflection('improve', e.target.value)} placeholder="Tomorrow I hope to..." />
          <p className="muted">Your reflections are saved automatically on this device.</p>
        </div>}

        {tab === 'Reports' && <div>
          <div className="eyebrow">Look back with kindness</div><h2>Your progress reports</h2><p className="muted">A gentle overview of the habits you have checked off.</p>
          <div className="grid">
            <div className="card"><h3>Last 7 days</h3><div className="counter-number">{weeklyCount}</div><p className="muted">Habit check-ins in the 7 days ending {selectedDate}</p></div>
            <div className="card"><h3>This month</h3><div className="counter-number">{monthlyCount}</div><p className="muted">Habit check-ins during {dateObject.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</p></div>
          </div>
          <div className="card"><h3>Daily check-ins — last 7 days</h3><div className="report-bars">
            {Array.from({ length: 7 }, (_, i) => { const d = new Date(`${selectedDate}T12:00:00`); d.setDate(d.getDate() - (6 - i)); const key = localDate(d); const count = Object.entries(records[key] || {}).filter(([id, done]) => done && !periodRecords[key]?.[Number(id)]).length; const max = Math.max(1, habits.filter(h => h.frequency === 'daily').length); return <div className="report-bar" key={key} style={{ height: `${Math.max(4, Math.min(100, count / max * 100))}%` }} title={`${key}: ${count} check-ins`}><span>{d.toLocaleDateString(undefined, { weekday: 'short' })}</span></div> })}
          </div><p className="muted" style={{ marginTop: 32 }}>These reports count completed checklist items. They are a personal reflection tool, not a measure of your worth or faith.</p></div>
        </div>}

        {tab === 'Settings' && <div className="card" style={{ maxWidth: 700 }}>
          <div className="eyebrow">Your personal space</div><h2>Settings & backup</h2>
          <h3>Ramadan mode</h3><p className="muted">Turn on Ramadan-only habits in your daily checklist.</p><button className={`btn ${ramadanMode ? 'gold' : 'secondary'}`} onClick={() => setRamadanMode(v => !v)}>{ramadanMode ? 'Ramadan mode is on' : 'Turn on Ramadan mode'}</button>
          <h3 style={{ marginTop: 28 }}>Your data</h3><p className="muted">Your information is saved in this browser on this device. You can download a backup file.</p>
          <button className="btn" onClick={() => { const data = { habits, records, ramadanMode, quranEntries, duas, reflection, learning }; const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'my-daily-ibadah-backup.json'; a.click(); URL.revokeObjectURL(url) }}>Download my backup</button>
        </div>}
      </main>
      <footer className="footer">May your small daily steps bring you closer to what is good. ☾</footer>
    </div>
  )
}

export default App
