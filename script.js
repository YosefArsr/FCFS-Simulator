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

/* 3. Browser interface: input, controls, rendering, and theme. */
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
  for (const [key, scenario] of Object.entries(DEMO_SCENARIOS)) {
    demo.add(new Option(scenario.title, key));
  }
  function describeDemo() {
    $('demo-description').textContent = DEMO_SCENARIOS[demo.value].description;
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
    return element('span', process.pid, `${className} p-color-${process.color}`);
  }

  function error(message = '') {
    $('form-error').textContent = message;
    $('form-error').hidden = !message;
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
      const remove = element('button', 'Remove', 'btn btn-small btn-danger');
      remove.type = 'button';
      remove.dataset.removePid = p.pid;
      remove.setAttribute('aria-label', `Remove ${p.pid}`);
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
    $('current-process').textContent = simulation?.current?.pid ?? 'Idle';
    const queue = $('ready-queue');
    queue.replaceChildren();
    for (const p of simulation?.queue ?? []) {
      const item = badge(p, 'queue-item');
      item.setAttribute('role', 'listitem');
      queue.append(item);
    }
    if (!queue.children.length) {
      const empty = element('span', 'Empty', 'hint');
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
      label.style.left = `${100 * time / total}%`;
      times.append(label);
    }
    tick(0);
    for (const segment of simulation.timeline) {
      const p = segment.process;
      const block = element('div', p?.pid ?? 'Idle', `gantt-block ${p ? `p-color-${p.color}` : 'idle'}`);
      block.style.flexGrow = segment.end - segment.start;
      block.title = `${p?.pid ?? 'Idle'}: ${segment.start}–${segment.end}`;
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
    const demoStatus = loadedDemo ? `Loaded: ${loadedDemo}` : '';
    if ($('demo-loaded').textContent !== demoStatus) $('demo-loaded').textContent = demoStatus;
    clear.disabled = started || !processes.length;
    reset.disabled = !started;
    run.disabled = !processes.length || finished;
    step.disabled = !processes.length || running || finished;
    run.textContent = running ? '⏸ Pause' : started && !finished ? '▶ Resume' : '▶ Run';
    const status = !processes.length ? 'Add processes to begin.'
      : finished ? 'Simulation complete. Reset to run again or change the processes.'
      : running ? 'Running…' : started ? 'Paused. Run or Step to continue.' : 'Ready to run.';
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

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (simulation) return;
    const pid = pidInput.value.trim();
    const arrival = arrivalInput.valueAsNumber;
    const burst = burstInput.valueAsNumber;
    if (!pid || pid.length > 16) return error('Enter a process ID of 1–16 characters.');
    if (processes.some(p => p.pid === pid)) return error('Process ID must be unique.');
    if (!Number.isInteger(arrival) || arrival < 0 || arrival > 1000 ||
        !Number.isInteger(burst) || burst < 1 || burst > 1000) {
      return error('Enter integer arrival and burst times within the allowed range.');
    }
    if (processes.length >= 30) return error('The maximum is 30 processes.');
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
    loadedDemo = scenario.title;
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
    $('speed-value').textContent = `${speed.value} ms`;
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
    themeButton.textContent = dark ? 'Light Mode' : 'Dark Mode';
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
  render();
}

// Export the independent engine for Node.js tests; initialize only in a browser.
if (typeof module !== 'undefined' && module.exports) {
  module.exports = FCFSSimulator;
  module.exports.DEMO_SCENARIOS = DEMO_SCENARIOS;
}
if (typeof document !== 'undefined') initializeUI();
