# FCFS CPU Scheduling Simulator
CS3608 — Operating Systems, Assignment 2

[English guide](#run) · [الدليل العربي](#دليل-الاستخدام-العربي)

A bilingual (English / Arabic), static, client-side FCFS simulator. The language switch changes the document direction (LTR / RTL) without restarting the simulation. Both language and theme preferences are saved when browser storage is available.

## Deploy to GitHub Pages

1. Create a GitHub repository (for example, `fcfs-simulator`).
2. Extract the release ZIP and upload its **contents** to the repository root, not the ZIP or an enclosing directory. Keep `index.html`, `style.css`, `script.js`, `README.md`, `test.js`, and `.nojekyll` together. The `.nojekyll` file is optional for this site; it disables Jekyll processing.
3. Commit the files to `main`. Open **Settings → Pages → Build and deployment**.
4. Choose **Deploy from a branch**, then `main` and `/ (root)`, and save.
5. Once GitHub Pages deploys, open the URL shown in Settings → Pages. A typical project URL is `https://<username>.github.io/<repository>/`.

No build command, backend, dependencies, or API keys are needed. All asset URLs are relative, so the site also works under a repository subpath. Node.js is only needed for optional tests.

## Run
Extract the ZIP and open `index.html` in a modern browser. Keep `index.html`, `style.css`, and `script.js` in the same directory. No server, installation, internet, or JavaScript library is required.

1. Enter a unique process ID, arrival time, and burst time, or select a **Demo Scenario** and click **Load Demo** (replaces the existing inputs).
2. Click **Step** to advance one simulated time unit, or **Run** to advance automatically. Run becomes Pause and then Resume. The delay is in real-world milliseconds and does not affect simulated time.
3. Observe CPU, the ready queue (front to back), Gantt chart, results, and statistics. The CPU field describes the next interval beginning at the displayed current time; the Gantt chart shows elapsed intervals only.
4. **Reset** discards the simulation but keeps the inputs. **Clear All** removes the inputs; reset first if a simulation is active. Input changes are disabled during a run, including when paused, to keep the experiment consistent.
5. Use the language button in the header to switch between English and Arabic. The Gantt timeline and FIFO queue follow the reading direction. Toggle Dark Mode independently. The page uses the system theme initially and saves manual language and theme preferences if browser storage is available.

## دليل الاستخدام العربي

1. افتح `index.html` بعد فك الضغط، أو افتح رابط الموقع المنشور على GitHub Pages.
2. اضغط **العربية** في أعلى الصفحة للتبديل إلى الواجهة العربية واتجاه RTL. اضغط **English** للعودة إلى الإنجليزية واتجاه LTR. ويمكنك تغيير المظهر بصورة مستقلة.
3. أضف معرّفًا فريدًا لكل عملية ووقت الوصول وزمن التنفيذ، أو اختر أحد السيناريوهات الستة واضغط **تحميل الديمو**. سيحل الديمو محل البيانات الحالية.
4. اضغط **تشغيل** للتنفيذ التلقائي أو **خطوة** لتقديم زمن المحاكاة وحدة واحدة. استخدم الإيقاف المؤقت والاستئناف، واضبط الفاصل بين الخطوات حسب الحاجة.
5. راقب المعالج وطابور الجاهزية ومخطط جانت والنتائج. في العربية يبدأ الزمن من اليمين، وفي الإنجليزية من اليسار. تغيير اللغة لا يغير الحسابات.
6. اضغط **إعادة الضبط** لإيقاف المحاكاة مع الاحتفاظ بالبيانات، ثم **مسح الكل** إذا أردت حذفها.

### النشر على GitHub Pages

ارفع محتويات الملف المضغوط إلى جذر مستودع GitHub، ثم اختر من إعدادات المستودع **Settings → Pages → Deploy from a branch → main → / (root)** واضغط Save. افتح الرابط الذي تعرضه GitHub بعد النشر. لا تحتاج إلى خادم أو تثبيت مكتبات.

## File responsibilities
- `index.html`: the original interface structure, with small additions for theme, controls and accessibility.
- `style.css`: the original styling plus theme variables, contrast and responsive refinements.
- `script.js`: the FCFS engine and browser interface.
- `test.js`: optional Node.js regression tests; not required for the browser application.

## How the algorithm works
FCFS is a non-preemptive CPU scheduling policy using a FIFO ready queue. The simulator models one CPU and one CPU burst per process, with no I/O or context-switch overhead. It admits processes in ascending arrival time, breaking ties by insertion order. `push()` adds new arrivals to the back of the queue; `shift()` removes the front when the CPU is free. The running process keeps the CPU until its remaining burst reaches zero. `step()` executes one unit of time, records or extends a Gantt segment, updates completion metrics, and admits/dispatches at the new boundary. The browser functions display state; they do not compute a separate schedule.

Metrics:
- CT: completion time.
- TAT = CT - AT.
- WT = TAT - BT.
- CPU utilization = 100 × busy time / elapsed time, measured from time 0 (including idle periods).
- Averages during execution refer to completed processes only.

## Demo scenarios
Choose a scenario to read its description; the process list changes only when you click **Load Demo**. The selector and loader are disabled while a simulation exists. Reset first to switch scenarios. Reset keeps the data; adding or removing a process clears the loaded-demo label. Presets are copied on load, so manual changes do not change the original preset.

| Scenario | Concept |
|---|---|
| Mixed Scenario (default) | Arrival ties, waiting, and idle time |
| Basic FCFS | Normal arrival order |
| Simultaneous Arrivals | FIFO insertion order for ties |
| CPU Idle Time | Initial and intermediate idle periods |
| Convoy Effect | Short processes waiting behind a long process |
| Unsorted Arrivals | Arrival order rather than input order |

## Mixed scenario workload and expected result
| PID | AT | BT | CT | TAT | WT |
|---|---:|---:|---:|---:|---:|
| P1 | 0 | 5 | 5 | 5 | 0 |
| P2 | 1 | 3 | 8 | 7 | 4 |
| P3 | 1 | 2 | 10 | 9 | 7 |
| P4 | 12 | 2 | 14 | 2 | 0 |

Gantt: P1 [0,5), P2 [5,8), P3 [8,10), Idle [10,12), P4 [12,14).
Average TAT = 5.75; average WT = 2.75; utilization = 85.71%.

## Testing
Optional: install Node.js and run `node test.js` in the project directory. Nine test groups passed, including 200 deterministic workloads compared against an independent FCFS formula. The UI was tested in Chromium with HTML/CSS/JS inlined because local-file and local-server navigation were blocked. All six demo presets were exercised through Step; selection, loading, reset, manual removal, reloading the preset, automatic Run, dark mode and mobile layout passed. Run/Pause/Resume, Step, Reset, duplicate ID rejection, Clear All, safe rendering of HTML-like IDs, idle intervals, theme toggling, mobile layout and lack of JavaScript errors passed. Persistent storage after a local-file reload and other browsers were not verified.

Limits chosen for this educational animation: 30 processes, IDs of 1–16 characters, integer arrival times 0–1000 and burst times 1–1000. Large workloads can take a long time because each simulated time unit is displayed.

### Bilingual release checks
All nine Node.js test groups passed again after localization. Chromium tests with inlined assets verified language switching during running and stepped simulations, mirrored queue and Gantt tick positions, all six demo descriptions and loading, translated validation errors, unchanged results, theme toggling, mobile width, and no JavaScript exceptions. Preference writes were checked using simulated storage. Actual reload persistence and live GitHub Pages hosting were not verified because browser navigation is restricted in the test environment. The repository uses relative asset paths and requires no build step.

## Assignment submission reminder
The assignment also requests a short document with 3–5 important prompts actually used, the technique, reason, how the response helped or was modified, and a short reflection. All three group members should be able to explain and modify the implementation. This README is a technical guide, not a fabricated account of the group's prompts or personal reflection.

Suggested next prompts to actually use for the iterative review (do not claim these were used until you use them):
- Act as an operating-systems reviewer. Explain `admitAndDispatch()` and `step()` using the sample; check the same-arrival tie rule and the time-boundary convention.
- Act as a QA engineer. Find a case that could expose an incorrect FCFS order or CPU utilization; calculate expected results independently and compare against the simulator.
- Review the existing JavaScript for unnecessary complexity and suggest a small change that preserves all existing IDs, functionality and test cases.
