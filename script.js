'use strict';

/* 1. FCFS simulation: no DOM or timers are needed for the scheduling logic. */
class FCFSSimulator {
  constructor(processes) {
    // Sort by arrival time; insertion order breaks ties (FIFO).
    this.pending = processes.map((p, order) => ({ ...p, order }))
      .sort((a, b) => a.arrival - b.arrival || a.order - b.order);
    this.queue = [];
    this.current = null;
    this.completed = [];
    this.timeline = [];
    this.time = 0;
    this.busyTime = 0;
    this.admitAndDispatch();
  }

  admitAndDispatch() {
    // Arrivals join the back; only an idle CPU may take the front.
    while (this.pending.length && this.pending[0].arrival <= this.time) {
      this.queue.push(this.pending.shift());
    }
    if (!this.current && this.queue.length) {
      this.current = this.queue.shift();
      this.current.remaining = this.current.burst;
    }
  }

  get finished() {
    return !this.current && !this.pending.length && !this.queue.length;
  }

  step() {
    if (this.finished) return;
    // Execute exactly one simulated time unit [time, time + 1).
    const process = this.current;
    const last = this.timeline[this.timeline.length - 1];
    if (last && last.process === process) {
      last.end++;
    } else {
      this.timeline.push({ process, start: this.time, end: this.time + 1 });
    }
    this.time++;
    if (process) {
      this.busyTime++;
      process.remaining--;
      if (process.remaining === 0) {
        const completion = this.time;
        const turnaround = completion - process.arrival;
        const waiting = turnaround - process.burst;
        this.completed.push({ ...process, completion, turnaround, waiting });
        this.current = null;
      }
    }
    // Prepare the CPU and queue at the new time boundary.
    this.admitAndDispatch();
  }

  get utilization() {
    return this.time ? 100 * this.busyTime / this.time : 0;
  }
}

/* 2. Demo workloads: each scenario illustrates a different FCFS behavior. */
const DEMO_SCENARIOS = {
  mixed: {
    title: 'Mixed Scenario',
    description: 'Combines simultaneous arrivals, waiting, and a later idle interval.',
    data: [['P1', 0, 5], ['P2', 1, 3], ['P3', 1, 2], ['P4', 12, 2]]
  },
  basic: {
    title: 'Basic FCFS',
    description: 'Processes arrive at different times and execute in arrival order.',
    data: [['P1', 0, 4], ['P2', 1, 3], ['P3', 2, 2]]
  },
  simultaneous: {
    title: 'Simultaneous Arrivals',
    description: 'All processes arrive at time 0. Ties are resolved in insertion order, not by burst time or process ID.',
    data: [['P3', 0, 4], ['P1', 0, 1], ['P2', 0, 2]]
  },
  idle: {
    title: 'CPU Idle Time',
    description: 'The CPU waits before the first arrival and between processes. Idle time reduces CPU utilization.',
    data: [['P1', 3, 2], ['P2', 8, 1], ['P3', 12, 2]]
  },
  convoy: {
    title: 'Convoy Effect',
    description: 'A long first process makes several short processes wait, even though they could finish quickly.',
    data: [['P1', 0, 10], ['P2', 1, 1], ['P3', 2, 1], ['P4', 3, 1]]
  },
  unsorted: {
    title: 'Unsorted Arrivals',
    description: 'Processes are entered out of arrival order. FCFS executes the earliest arrival first.',
    data: [['P1', 5, 2], ['P2', 0, 4], ['P3', 2, 3], ['P4', 1, 1]]
  }
};

/* 3. Interface translations (Arabic and English). */
const TRANSLATIONS = {
  "title": {
    "en": "FCFS CPU Scheduling Simulator",
    "ar": "محاكي جدولة المعالج FCFS"
  },
  "subtitle": {
    "en": "First-Come, First-Served — Operating Systems (CS3608)",
    "ar": "الأسبق وصولًا، الأسبق خدمةً — نظم التشغيل (CS3608)"
  },
  "how": {
    "en": "How FCFS Works",
    "ar": "كيف تعمل FCFS"
  },
  "tie": {
    "en": "FCFS uses a FIFO ready queue. Processes arriving at the same time are served in the order they were added.",
    "ar": "تستخدم FCFS طابور جاهزية FIFO. عند تساوي وقت الوصول، تُخدم العمليات بترتيب إضافتها."
  },
  "pid": {
    "en": "Process ID",
    "ar": "معرّف العملية"
  },
  "arrival": {
    "en": "Arrival Time",
    "ar": "وقت الوصول"
  },
  "burst": {
    "en": "Burst Time",
    "ar": "زمن التنفيذ"
  },
  "add": {
    "en": "+ Add Process",
    "ar": "+ إضافة عملية"
  },
  "limits": {
    "en": "Up to 30 processes; integer times from 0 to 1000 (burst must be at least 1).",
    "ar": "حتى 30 عملية؛ أزمنة صحيحة من 0 إلى 1000 (زمن التنفيذ لا يقل عن 1)."
  },
  "noProcesses": {
    "en": "No processes yet. Add one above or load a demo scenario.",
    "ar": "لا توجد عمليات بعد. أضف عملية أو حمّل سيناريو تجريبيًا."
  },
  "demo": {
    "en": "Demo Scenarios",
    "ar": "السيناريوهات التجريبية"
  },
  "scenario": {
    "en": "Scenario",
    "ar": "السيناريو"
  },
  "load": {
    "en": "Load Demo",
    "ar": "تحميل الديمو"
  },
  "demoNote": {
    "en": "Loading a demo replaces the current process list. You can edit it before running.",
    "ar": "تحميل الديمو يستبدل قائمة العمليات الحالية. يمكنك تعديلها قبل التشغيل."
  },
  "step": {
    "en": "➜ Step",
    "ar": "← خطوة"
  },
  "clear": {
    "en": "Clear All",
    "ar": "مسح الكل"
  },
  "reset": {
    "en": "↺ Reset",
    "ar": "↻ إعادة الضبط"
  },
  "delay": {
    "en": "Step delay",
    "ar": "الفاصل بين الخطوات"
  },
  "begin": {
    "en": "Add processes to begin.",
    "ar": "أضف عمليات للبدء."
  },
  "footer": {
    "en": "Umm Al-Qura University — CS3608 Assignment 2",
    "ar": "جامعة أم القرى — الواجب الثاني CS3608"
  },
  "section1": {
    "en": "1. Add Processes",
    "ar": "1. إضافة العمليات"
  },
  "section2": {
    "en": "2. Controls",
    "ar": "2. التحكم"
  },
  "section3": {
    "en": "3. Live State",
    "ar": "3. الحالة الحالية"
  },
  "section4": {
    "en": "4. Gantt Chart",
    "ar": "4. مخطط جانت"
  },
  "section5": {
    "en": "5. Results",
    "ar": "5. النتائج"
  },
  "time": {
    "en": "Current Time",
    "ar": "الوقت الحالي"
  },
  "cpu": {
    "en": "CPU (next interval)",
    "ar": "المعالج (الفترة التالية)"
  },
  "queue": {
    "en": "Ready Queue (front to back)",
    "ar": "طابور الجاهزية (من المقدمة إلى المؤخرة)"
  },
  "avgTat": {
    "en": "Avg Turnaround Time",
    "ar": "متوسط زمن الدوران"
  },
  "avgWt": {
    "en": "Avg Waiting Time",
    "ar": "متوسط زمن الانتظار"
  },
  "util": {
    "en": "CPU Utilization",
    "ar": "استغلال المعالج"
  },
  "process": {
    "en": "Process",
    "ar": "العملية"
  },
  "action": {
    "en": "Action",
    "ar": "الإجراء"
  },
  "at": {
    "en": "AT",
    "ar": "الوصول (AT)"
  },
  "bt": {
    "en": "BT",
    "ar": "التنفيذ (BT)"
  },
  "ct": {
    "en": "CT",
    "ar": "الإكمال (CT)"
  },
  "tat": {
    "en": "TAT",
    "ar": "الدوران (TAT)"
  },
  "wt": {
    "en": "WT",
    "ar": "الانتظار (WT)"
  },
  "intro1": {
    "en": "The CPU executes processes in the order they ",
    "ar": "ينفّذ المعالج العمليات بحسب ترتيب "
  },
  "intro2": {
    "en": "arrive",
    "ar": "وصولها"
  },
  "intro3": {
    "en": ". It is ",
    "ar": ". وهي خوارزمية "
  },
  "intro4": {
    "en": "non-preemptive",
    "ar": "غير استباقية"
  },
  "intro5": {
    "en": ": once a process starts, it runs until it finishes.",
    "ar": ": بمجرد بدء العملية تستمر حتى اكتمالها."
  },
  "formula0": {
    "en": "Completion Time = time the process finishes",
    "ar": "زمن الإكمال = وقت انتهاء العملية"
  },
  "formula1": {
    "en": "Turnaround Time = CT − Arrival Time",
    "ar": "زمن الدوران = زمن الإكمال − وقت الوصول"
  },
  "formula2": {
    "en": "Waiting Time = TAT − Burst Time",
    "ar": "زمن الانتظار = زمن الدوران − زمن التنفيذ"
  },
  "formula3": {
    "en": "Utilization = Busy Time ÷ Elapsed Time × 100%",
    "ar": "استغلال المعالج = زمن الانشغال ÷ الزمن المنقضي × 100%"
  },
  "averageNote": {
    "en": "Averages use completed processes. CPU utilization includes idle time from time zero.",
    "ar": "تُحسب المتوسطات للعمليات المكتملة فقط. ويشمل استغلال المعالج زمن الخمول منذ الزمن صفر."
  },
  "inputLabel": {
    "en": "Input processes",
    "ar": "العمليات المدخلة"
  },
  "resultLabel": {
    "en": "Scheduling results",
    "ar": "نتائج الجدولة"
  },
  "queueLabel": {
    "en": "Ready queue",
    "ar": "طابور الجاهزية"
  },
  "chartLabel": {
    "en": "Scrollable Gantt chart",
    "ar": "مخطط جانت قابل للتمرير"
  },
  "guide": {
    "en": "Quick guide",
    "ar": "دليل الاستخدام السريع"
  },
  "guide1": {
    "en": "Add processes manually or choose a demo and select Load Demo.",
    "ar": "أضف العمليات يدويًا أو اختر سيناريو واضغط تحميل الديمو."
  },
  "guide2": {
    "en": "Select Run for automatic execution, or Step for one simulated time unit.",
    "ar": "اضغط تشغيل للتنفيذ التلقائي، أو خطوة لتنفيذ وحدة زمنية واحدة."
  },
  "guide3": {
    "en": "Use Pause / Resume and change the step delay as needed. The delay does not change simulated time.",
    "ar": "استخدم إيقاف مؤقت / استئناف واضبط الفاصل بين الخطوات. لا يغيّر الفاصل زمن المحاكاة."
  },
  "guide4": {
    "en": "Follow the CPU, ready queue, Gantt chart and results. Time advances from the start of the chart toward its end.",
    "ar": "تابع المعالج وطابور الجاهزية ومخطط جانت والنتائج. يتقدم الزمن من بداية المخطط إلى نهايته."
  },
  "guide5": {
    "en": "Reset keeps the process list. Clear All removes it after a reset. Change language or theme at any time.",
    "ar": "إعادة الضبط تُبقي قائمة العمليات، ومسح الكل يحذفها بعد إعادة الضبط. يمكنك تغيير اللغة أو المظهر في أي وقت."
  },
  "run": {
    "en": "▶ Run",
    "ar": "▶ تشغيل"
  },
  "pause": {
    "en": "⏸ Pause",
    "ar": "⏸ إيقاف مؤقت"
  },
  "resume": {
    "en": "▶ Resume",
    "ar": "▶ استئناف"
  },
  "idle": {
    "en": "Idle",
    "ar": "خمول"
  },
  "empty": {
    "en": "Empty",
    "ar": "فارغ"
  },
  "remove": {
    "en": "Remove",
    "ar": "إزالة"
  },
  "loaded": {
    "en": "Loaded: ",
    "ar": "تم التحميل: "
  },
  "complete": {
    "en": "Simulation complete. Reset to run again or change the processes.",
    "ar": "اكتملت المحاكاة. أعد الضبط للتشغيل مجددًا أو لتغيير العمليات."
  },
  "running": {
    "en": "Running…",
    "ar": "جارٍ التشغيل…"
  },
  "paused": {
    "en": "Paused. Run or Step to continue.",
    "ar": "متوقفة مؤقتًا. اضغط تشغيل أو خطوة للمتابعة."
  },
  "ready": {
    "en": "Ready to run.",
    "ar": "جاهزة للتشغيل."
  },
  "errPid": {
    "en": "Enter a process ID of 1–16 characters.",
    "ar": "أدخل معرّف عملية من 1 إلى 16 حرفًا."
  },
  "errUnique": {
    "en": "Process ID must be unique.",
    "ar": "يجب أن يكون معرّف العملية فريدًا."
  },
  "errTimes": {
    "en": "Enter integer arrival and burst times within the allowed range.",
    "ar": "أدخل أعدادًا صحيحة لوقت الوصول وزمن التنفيذ ضمن النطاق المسموح."
  },
  "errMax": {
    "en": "The maximum is 30 processes.",
    "ar": "الحد الأقصى 30 عملية."
  },
  "dark": {
    "en": "Dark Mode",
    "ar": "الوضع الداكن"
  },
  "light": {
    "en": "Light Mode",
    "ar": "الوضع الفاتح"
  },
  "ms": {
    "en": "ms",
    "ar": "مللي ثانية"
  },
  "chartEmpty": {
    "en": "Press Run or Step to start the simulation",
    "ar": "اضغط تشغيل أو خطوة لبدء المحاكاة"
  },
  "mixedTitle": {
    "ar": "سيناريو مختلط"
  },
  "mixedDesc": {
    "ar": "يجمع تساوي أوقات الوصول والانتظار وفترة خمول لاحقة."
  },
  "basicTitle": {
    "ar": "FCFS الأساسية"
  },
  "basicDesc": {
    "ar": "تصل العمليات في أوقات مختلفة وتُنفّذ بترتيب وصولها."
  },
  "simultaneousTitle": {
    "ar": "الوصول المتزامن"
  },
  "simultaneousDesc": {
    "ar": "تصل جميع العمليات عند الزمن صفر. يُحسم التساوي بترتيب الإضافة لا بزمن التنفيذ أو المعرّف."
  },
  "idleTitle": {
    "ar": "خمول المعالج"
  },
  "idleDesc": {
    "ar": "ينتظر المعالج قبل وصول أول عملية وبين العمليات. يقلّل الخمول نسبة استغلال المعالج."
  },
  "convoyTitle": {
    "ar": "تأثير القافلة"
  },
  "convoyDesc": {
    "ar": "تجعل عملية طويلة في المقدمة عدة عمليات قصيرة تنتظر، رغم إمكانية إنهائها بسرعة."
  },
  "unsortedTitle": {
    "ar": "وصول غير مرتب"
  },
  "unsortedDesc": {
    "ar": "تُدخل العمليات دون ترتيب أوقات الوصول. تنفّذ FCFS العملية الأسبق وصولًا أولًا."
  },
  "required": {
    "en": "Please fill out this field.",
    "ar": "يرجى ملء هذا الحقل."
  }
};

/* 4. Browser interface: input, controls, rendering, and theme. */
function initializeUI() {
  const $ = id => document.getElementById(id);
  const form = $('process-form');
  const pidInput = $('input-pid');
  const arrivalInput = $('input-arrival');
  const burstInput = $('input-burst');
  const run = $('btn-run');
  const step = $('btn-step');
  const reset = $('btn-reset');
  const sample = $('btn-add-sample');
  const demo = $('demo-scenario');
  let loadedDemo = '';
  let language = 'en';
  let errorKey = '';
  try { if (localStorage.getItem('fcfs-language') === 'ar') language = 'ar'; } catch { /* Storage is optional. */ }
  const t = key => TRANSLATIONS[key][language];
  const demoTitle = key => language === 'ar' ? t(key + 'Title') : DEMO_SCENARIOS[key].title;
  const demoDescription = key => language === 'ar' ? t(key + 'Desc') : DEMO_SCENARIOS[key].description;
  for (const [key, scenario] of Object.entries(DEMO_SCENARIOS)) {
    demo.add(new Option(scenario.title, key));
  }
  function describeDemo() {
    $('demo-description').textContent = demoDescription(demo.value);
  }
  demo.addEventListener('change', describeDemo);
  describeDemo();
  const clear = $('btn-clear');
  const speed = $('speed-range');
  let processes = [];
  let nextColor = 0;
  let simulation = null;
  let timer = null;
  let running = false;

  function element(tag, text, className = '') {
    const node = document.createElement(tag);
    node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function badge(process, className = 'pid-badge') {
    const node = element('span', process.pid, `${className} p-color-${process.color}`);
    node.dir = 'auto';
    return node;
  }

  function error(key = '') {
    errorKey = key;
    $('form-error').textContent = key ? t(key) : '';
    $('form-error').hidden = !key;
  }

  function stop() {
    clearTimeout(timer);
    timer = null;
    running = false;
  }

  function resetSimulation() {
    stop();
    simulation = null;
    error();
    render();
  }

  function renderProcesses() {
    const body = $('process-table-body');
    // Preserve a focused Remove button when rendering after another event.
    const focused = document.activeElement?.dataset.removePid;
    body.replaceChildren();
    for (const p of processes) {
      const row = body.insertRow();
      if (simulation?.current?.pid === p.pid) row.className = 'active-row';
      row.insertCell().append(badge(p));
      row.insertCell().textContent = p.arrival;
      row.insertCell().textContent = p.burst;
      const remove = element('button', t('remove'), 'btn btn-small btn-danger');
      remove.type = 'button';
      remove.dataset.removePid = p.pid;
      remove.setAttribute('aria-label', `${t('remove')} ${p.pid}`);
      remove.disabled = simulation !== null;
      remove.addEventListener('click', () => {
        processes = processes.filter(item => item !== p);
        loadedDemo = '';
        resetSimulation();
        pidInput.focus();
      });
      row.insertCell().append(remove);
      if (focused === p.pid && !remove.disabled) remove.focus();
    }
    $('empty-message').classList.toggle('hidden', processes.length > 0);
  }

  function renderLiveState() {
    $('current-time').textContent = simulation?.time ?? 0;
    $('current-process').textContent = simulation?.current?.pid ?? t('idle');
    $('current-process').dir = 'auto';
    const queue = $('ready-queue');
    queue.replaceChildren();
    for (const p of simulation?.queue ?? []) {
      const item = badge(p, 'queue-item');
      item.setAttribute('role', 'listitem');
      queue.append(item);
    }
    if (!queue.children.length) {
      const empty = element('span', t('empty'), 'hint');
      empty.setAttribute('role', 'listitem');
      queue.append(empty);
    }
  }

  function renderGantt() {
    const chart = $('gantt-chart');
    const times = $('gantt-times');
    chart.replaceChildren();
    times.replaceChildren();
    const total = simulation?.time ?? 0;
    // Equal time units have equal widths. Long histories scroll horizontally.
    $('gantt-track').style.width = total ? `${total * 48}px` : '100%';
    if (!total) return;
    function tick(time) {
      const label = element('span', time, 'gantt-tick');
      label.style.insetInlineStart = `${100 * time / total}%`;
      times.append(label);
    }
    tick(0);
    for (const segment of simulation.timeline) {
      const p = segment.process;
      const block = element('div', p?.pid ?? t('idle'), `gantt-block ${p ? `p-color-${p.color}` : 'idle'}`);
      block.dir = 'auto';
      block.style.flexGrow = segment.end - segment.start;
      block.title = `${p?.pid ?? t('idle')}: ${segment.start}–${segment.end}`;
      block.setAttribute('role', 'img');
      block.setAttribute('aria-label', block.title);
      chart.append(block);
      tick(segment.end);
    }
  }

  function renderResults() {
    const body = $('results-table-body');
    body.replaceChildren();
    const completed = simulation?.completed ?? [];
    for (const p of completed) {
      const row = body.insertRow();
      row.insertCell().append(badge(p));
      for (const value of [p.arrival, p.burst, p.completion, p.turnaround, p.waiting]) {
        row.insertCell().textContent = value;
      }
    }
    const average = key => completed.length
      ? (completed.reduce((sum, p) => sum + p[key], 0) / completed.length).toFixed(2) : '–';
    $('avg-tat').textContent = average('turnaround');
    $('avg-wt').textContent = average('waiting');
    $('cpu-util').textContent = simulation?.time ? `${simulation.utilization.toFixed(2)}%` : '–';
  }

  function renderControls() {
    const started = simulation !== null;
    const finished = simulation?.finished ?? false;
    for (const control of form.elements) control.disabled = started;
    sample.disabled = started;
    demo.disabled = started;
    const demoStatus = loadedDemo ? `${t('loaded')}${demoTitle(loadedDemo)}` : '';
    if ($('demo-loaded').textContent !== demoStatus) $('demo-loaded').textContent = demoStatus;
    clear.disabled = started || !processes.length;
    reset.disabled = !started;
    run.disabled = !processes.length || finished;
    step.disabled = !processes.length || running || finished;
    run.textContent = running ? t('pause') : started && !finished ? t('resume') : t('run');
    const status = !processes.length ? t('begin')
      : finished ? t('complete')
      : running ? t('running') : started ? t('paused') : t('ready');
    if ($('sim-status').textContent !== status) $('sim-status').textContent = status;
  }

  function render() {
    renderProcesses();
    renderLiveState();
    renderGantt();
    renderResults();
    renderControls();
  }

  function advance() {
    if (!processes.length) return;
    if (!simulation) simulation = new FCFSSimulator(processes);
    simulation.step();
    if (simulation.finished) stop();
    render();
  }

  function scheduleNext() {
    if (!running) return;
    timer = setTimeout(() => {
      timer = null;
      if (!running) return;
      advance();
      scheduleNext();
    }, Number(speed.value));
  }

  form.noValidate = true;
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (simulation) return;
    const pid = pidInput.value.trim();
    const arrival = arrivalInput.valueAsNumber;
    const burst = burstInput.valueAsNumber;
    if (!pid || pid.length > 16) return error('errPid');
    if (processes.some(p => p.pid === pid)) return error('errUnique');
    if (!Number.isInteger(arrival) || arrival < 0 || arrival > 1000 ||
        !Number.isInteger(burst) || burst < 1 || burst > 1000) {
      return error('errTimes');
    }
    if (processes.length >= 30) return error('errMax');
    processes.push({ pid, arrival, burst, color: nextColor++ % 8 + 1 });
    loadedDemo = '';
    form.reset();
    error();
    render();
    pidInput.focus();
  });

  sample.addEventListener('click', () => {
    if (simulation) return;
    // Create fresh process objects so manual edits never alter the preset.
    const scenario = DEMO_SCENARIOS[demo.value];
    processes = scenario.data.map(([pid, arrival, burst], i) => ({
      pid, arrival, burst, color: i % 8 + 1
    }));
    loadedDemo = demo.value;
    nextColor = processes.length;
    form.reset();
    resetSimulation();
  });
  clear.addEventListener('click', () => {
    processes = [];
    loadedDemo = '';
    nextColor = 0;
    form.reset();
    resetSimulation();
    pidInput.focus();
  });
  reset.addEventListener('click', resetSimulation);
  step.addEventListener('click', advance);
  run.addEventListener('click', () => {
    if (running) {
      stop();
      render();
      return;
    }
    if (!processes.length || simulation?.finished) return;
    running = true;
    advance();
    scheduleNext();
  });
  speed.addEventListener('input', () => {
    $('speed-value').textContent = `${speed.value} ${t('ms')}`;
    if (running) {
      clearTimeout(timer);
      scheduleNext();
    }
  });

  // Theme preference persists where localStorage is permitted (including most browsers).
  const themeButton = $('theme-toggle');
  const preference = window.matchMedia('(prefers-color-scheme: dark)');
  let savedTheme;
  try { savedTheme = localStorage.getItem('fcfs-theme'); } catch { /* Storage is optional. */ }
  function applyTheme(dark) {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    themeButton.setAttribute('aria-pressed', String(dark));
    themeButton.textContent = t(dark ? 'light' : 'dark');
    themeButton.setAttribute('aria-label', themeButton.textContent);
  }
  applyTheme(savedTheme === 'dark' || (savedTheme !== 'light' && preference.matches));
  themeButton.addEventListener('click', () => {
    const dark = document.documentElement.dataset.theme !== 'dark';
    applyTheme(dark);
    savedTheme = dark ? 'dark' : 'light';
    try { localStorage.setItem('fcfs-theme', savedTheme); } catch { /* Still works for this page. */ }
  });
  preference.addEventListener('change', event => {
    if (savedTheme !== 'dark' && savedTheme !== 'light') applyTheme(event.matches);
  });
  const languageButton = $('language-toggle');
  function applyLanguage() {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    for (const node of document.querySelectorAll('[data-i18n]')) node.textContent = t(node.dataset.i18n);
    for (const node of document.querySelectorAll('[data-i18n-aria]')) node.setAttribute('aria-label', t(node.dataset.i18nAria));
    for (const option of demo.options) option.textContent = demoTitle(option.value);
    describeDemo();
    languageButton.textContent = language === 'ar' ? 'English' : 'العربية';
    languageButton.lang = language === 'ar' ? 'en' : 'ar';
    languageButton.dir = language === 'ar' ? 'ltr' : 'rtl';
    $('gantt-chart').dataset.empty = t('chartEmpty');
    $('speed-value').textContent = `${speed.value} ${t('ms')}`;
    applyTheme(document.documentElement.dataset.theme === 'dark');
    error(errorKey);
    render();
  }
  languageButton.addEventListener('click', () => {
    language = language === 'ar' ? 'en' : 'ar';
    try { localStorage.setItem('fcfs-language', language); } catch { /* Storage is optional. */ }
    applyLanguage();
  });
  applyLanguage();
}

// Export the independent engine for Node.js tests; initialize only in a browser.
if (typeof module !== 'undefined' && module.exports) {
  module.exports = FCFSSimulator;
  module.exports.DEMO_SCENARIOS = DEMO_SCENARIOS;
}
if (typeof document !== 'undefined') initializeUI();
