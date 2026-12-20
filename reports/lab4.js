const fs = require("fs");
const C = require("./common");
const { p, b, r, h1, h2, bullet, numbered, code, figure, table, titlePage, githubPara, build, save } = C;

const stats = JSON.parse(fs.readFileSync("../Lab4/report/statistics.json", "utf8"));
const f0 = (x) => Math.round(x).toString();
const f2 = (x) => x.toFixed(2);
const order = ["01 GET / (головна)", "02 GET /news", "03 GET /news?page=2", "04 GET /{section} (з CSV)",
  "05 GET стаття (корельований URL)", "06 GET /search?q=Україна", "07 GET неіснуюча сторінка (очікується 404)", "Total"];
const statRows = order.map((k) => {
  const s = stats[k];
  return [k === "Total" ? "Разом" : k, s.sampleCount, f2(s.errorPct) + "%", f0(s.meanResTime), f0(s.minResTime),
    f0(s.maxResTime), f0(s.medianResTime), f0(s.pct1ResTime), f0(s.pct2ResTime), f2(s.throughput)];
});

// Поетапна статистика, обчислена з results.jtl (reports/stages.js)
const stages = fs.readFileSync("../Lab4/results/stages.txt", "utf8").trim().split("\n").map((l) => {
  const g = (k) => (l.match(new RegExp(k + "=([^ ]+)")) || [])[1];
  return { tg: l.split(" ")[0], n: g("n"), err: g("err"), pct: (l.match(/\(([\d.]+%)\)/) || [])[1], avg: g("avg"),
    med: g("med"), p90: g("p90"), p95: g("p95"), max: g("max"), thr: g("thr"), dur: g("dur"),
    n429: (l.match(/429 Too Many Requests":(\d+)/) || [, "0"])[1] };
});
const st = Object.fromEntries(stages.map((s) => [s.tg, s]));
const name = { TG1: "TG1 Baseline (1 користувач × 3 ітерації)", TG2: "TG2 Load (20 користувачів × 5 ітерацій)", TG3: "TG3 Stress (50 користувачів × 3 ітерації)" };
const tot = stats.Total;

const children = [
  ...titlePage(4, "Тестування продуктивності з використанням JMeter"),

  h1("Лабораторна робота №4"),
  p([b("Тема: "), r("Тестування продуктивності з використанням JMeter.")]),
  p([b("Мета: "), r("закріпити на практиці тестування Web-застосунків з використанням інструмента Apache JMeter.")]),
  p([b("Необхідні CASE-інструменти: "), r("Apache JMeter 5.6.3, Java (Eclipse Temurin JRE 21), браузер.")]),
  p([b("Варіант 4: "), r("https://espreso.tv/ — новинний портал «Еспресо».")]),
  p([b("Завдання: "), r("з використанням інструмента JMeter виконати тестування продуктивності сайту згідно з варіантом.")]),

  h1("Короткі теоретичні відомості"),
  h2("Тестування продуктивності"),
  p("Тестування продуктивності (performance testing) визначає швидкодію, стабільність і масштабованість системи під певним навантаженням. Основні різновиди:"),
  bullet([b("навантажувальне (load) "), r("— перевірка поведінки при очікуваній кількості користувачів;")]),
  bullet([b("стрес-тестування (stress) "), r("— навантаження вище очікуваного, щоб знайти межу та характер відмови;")]),
  bullet([b("тестування стабільності (soak/endurance) "), r("— тривале навантаження для виявлення витоків ресурсів;")]),
  bullet([b("пікове (spike) "), r("— різке зростання кількості користувачів;")]),
  bullet([b("базове (baseline) "), r("— вимірювання еталонних показників з одним користувачем.")]),
  p("Ключові метрики: час відгуку (середній, медіана, 90-й/95-й/99-й процентилі, максимум), пропускна здатність (throughput — запитів за секунду), відсоток помилок, latency (час до першого байта), connect time, обсяг переданих даних. Для узагальненої оцінки задоволеності користувачів використовують індекс APDEX = (кількість задоволених + ½ кількості толерантних) / загальна кількість; JMeter за замовчуванням вважає задовільним час до 500 мс, толерантним — до 1500 мс."),
  h2("Apache JMeter"),
  p("Apache JMeter — безкоштовний Java-інструмент для навантажувального й функціонального тестування. План тесту (Test Plan, файл .jmx) має деревоподібну структуру з таких елементів:"),
  bullet([b("Thread Group "), r("— група віртуальних користувачів: кількість потоків, час розгону (ramp-up), кількість ітерацій;")]),
  bullet([b("Samplers "), r("(HTTP Request) — запити до сервера;")]),
  bullet([b("Logic Controllers "), r("(Transaction, Module, Test Fragment) — керування порядком виконання і групування запитів у транзакції;")]),
  bullet([b("Config Elements "), r("(HTTP Request Defaults, Header/Cookie/Cache Manager, CSV Data Set Config, User Defined Variables) — спільні налаштування та тестові дані;")]),
  bullet([b("Timers "), r("— паузи між запитами (імітація «часу на роздуми» користувача);")]),
  bullet([b("Assertions "), r("— перевірки відповіді (код, вміст, розмір, тривалість);")]),
  bullet([b("Post-Processors "), r("(Regular Expression Extractor) — вилучення даних з відповіді для кореляції наступних запитів;")]),
  bullet([b("Listeners "), r("(Summary/Aggregate Report, View Results Tree, Graph Results) — збирання та відображення результатів.")]),
  p("Для реальних вимірювань рекомендовано запускати JMeter у режимі без GUI (CLI): jmeter -n -t plan.jmx -l results.jtl -e -o report. Ключ -e -o генерує HTML-звіт (Dashboard) з таблицями статистики, APDEX і графіками."),

  h1("Хід роботи"),
  h2("1. Підготовка середовища та аналіз сайту"),
  p("Завантажено Apache JMeter 5.6.3 і Java 21 (Eclipse Temurin). Перед створенням плану вручну досліджено сайт espreso.tv: головна сторінка (~116 КБ HTML, ~30 КБ у стиснутому вигляді), стрічка новин /news з пагінацією, тематичні розділи (/svit, /ekonomika, /viyna-z-rosiyeyu тощо), сторінки статей з довгими URL-«слагами» та пошук /search?q=…, який повертає JSON. Неіснуюча адреса повертає код 404."),

  ...figure("../Lab4/screenshots/01_versions.png", 600, "Перевірка встановлених Java 21 і JMeter 5.6.3"),
  h2("2. Структура плану тесту"),
  p("План espreso_test_plan.jmx складається з трьох груп потоків, які виконуються послідовно (прапорець «Run Thread Groups consecutively»), і спільного сценарію «читач новин», винесеного в Test Fragment та підключеного до кожної групи через Module Controller. Це дозволяє змінювати сценарій в одному місці."),
  ...code(`Лаб 4 — Продуктивність espreso.tv (варіант 4)          [Test Plan, serialize thread groups]
├── User Defined Variables: HOST, PROTOCOL, LOAD_USERS, STRESS_USERS, MAX_RESPONSE_MS
├── HTTP Request Defaults (https://\${HOST}, UTF-8, timeouts 10/30 c, HttpClient4)
├── HTTP Header Manager (User-Agent, Accept, Accept-Language: uk-UA, Accept-Encoding: gzip)
├── HTTP Cookie Manager (очищення кожної ітерації)
├── HTTP Cache Manager (емуляція кешу браузера)
├── CSV Data Set Config — sections.csv (section, title)
├── TG1 Baseline — 1 користувач, 3 ітерації       └── Module Controller → Сценарій
├── TG2 Load — 20 користувачів, ramp-up 20 c, 5 ітерацій └── Module Controller → Сценарій
├── TG3 Stress — 50 користувачів, ramp-up 25 c, 3 ітерації └── Module Controller → Сценарій
├── Test Fragment «Сценарій: читач новин»
│   ├── Uniform Random Timer 1–2 c (think time)
│   ├── Duration Assertion ≤ \${MAX_RESPONSE_MS} (3000 мс)
│   ├── T01 Відкрити головну   → 01 GET /
│   │       Response Assertion: код 200; текст «Еспресо»; Size Assertion > 20 КБ
│   │       Regular Expression Extractor → ARTICLE_PATH (випадкова стаття)
│   ├── T02 Стрічка новин      → 02 GET /news, 03 GET /news?page=2
│   ├── T03 Розділ сайту (CSV) → 04 GET /\${section}
│   ├── T04 Читання статті     → 05 GET \${ARTICLE_PATH}  (+ перевірка наявності <h1)
│   ├── T05 Пошук              → 06 GET /search?q=Україна
│   └── 07 GET неіснуюча сторінка (Response Assertion: 404, «Ignore status»)
└── Listeners: Summary Report, Aggregate Report, View Results Tree (лише помилки), Graph Results`,
    "Лістинг 1. Дерево плану тесту espreso_test_plan.jmx"),
  p("Дерево плану, прочитане безпосередньо з файлу espreso_test_plan.jmx (усі елементи, зокрема кожна перевірка — Response, Size і Duration Assertion):"),
  ...figure("../Lab4/screenshots/02_test_plan_tree.png", 600, "Дерево елементів плану тесту з файлу .jmx"),
    p("Параметри навантаження винесено у властивості JMeter, тож їх можна змінити без редагування плану, наприклад: -Jload_users=30 -Jstress_users=100 -Jmax_ms=2000 -Jhost=espreso.tv."),

  h2("3. Кореляція та параметризація"),
  p("Щоб віртуальні користувачі читали різні статті, адреса статті не задається жорстко, а вилучається з головної сторінки регулярним виразом (кореляція). Параметр Match No. = 0 означає вибір випадкового збігу; якщо збігів немає, використовується значення за замовчуванням /news."),
  ...code(`Reference Name:  ARTICLE_PATH
Regular Expression:  href="https://espreso\\.tv(/(?:svit|viyna-z-rosiyeyu|suspilstvo|ekonomika)-[a-z0-9-]{20,})"
Template:  $1$       Match No.:  0 (випадковий)       Default Value:  /news`, "Лістинг 2. Налаштування Regular Expression Extractor"),
  p("Розділи сайту параметризовано через CSV Data Set Config (файл sections.csv, спільний для всіх потоків, з повторним використанням рядків):"),
  ...code(fs.readFileSync("../Lab4/sections.csv", "utf8"), "Лістинг 3. sections.csv"),
  ...figure("../Lab4/screenshots/03_sections_csv.png", 600, "Вміст файлу параметризації sections.csv"),
  
  h2("4. Запуск тесту"),
  p("Тест запущено в режимі CLI з генерацією HTML-звіту (агрегація графіків — 5 с):"),
  ...code(`java -jar apache-jmeter-5.6.3/bin/ApacheJMeter.jar -n -t espreso_test_plan.jmx ^
     -l results/results.jtl -j results/jmeter.log -e -o report
java -jar apache-jmeter-5.6.3/bin/ApacheJMeter.jar ^
     -Jjmeter.reportgenerator.overall_granularity=5000 -g results/results.jtl -o report`, "Лістинг 4. Команди запуску"),
  p(`Тест тривав близько 3,5 хв (14.12.2026, 18:45–18:49), виконано ${tot.sampleCount} HTTP-запитів, пропускна здатність у середньому ${f2(tot.throughput)} запитів/с, отримано ~${f0(tot.receivedKBytesPerSec)} КБ/с.`),

  p("Вивід JMeter у консолі під час прогону (summariser кожні 30 с: кількість запитів, середній/мін./макс. час, помилки, активні потоки):"),
  ...figure("../Lab4/screenshots/04_cli_run.png", 600, "Виконання тесту в режимі CLI"),
  ...figure("../Lab4/screenshots/05_report_generation.png", 600, "Генерація HTML-звіту з results.jtl (журнал report-gen.log)"),
  h2("5. Результати"),
  ...figure("../Lab4/screenshots/dashboard.png", 600, "HTML-звіт JMeter: APDEX і частка помилок"),
  ...table(["Запит", "К-сть", "Помилки", "Сер., мс", "Мін.", "Макс.", "Медіана", "90%", "95%", "Запит/с"],
    statRows, [2350, 700, 900, 800, 600, 750, 850, 700, 700, 800], "Зведена статистика за HTTP-запитами (усі групи)"),
  p("Кількість зразків для запитів 04 і 05 менша за 253, бо HTTP Cache Manager, як і справжній браузер, не надсилає повторний запит на сторінку, вже отриману в цій ітерації (наприклад, коли з CSV випадає розділ news, який щойно завантажено запитом 02). Саме так поводиться реальний відвідувач."),
  ...table(["Етап", "Запитів", "Помилки", "HTTP 429", "Сер., мс", "Медіана", "90%", "95%", "Макс.", "Запит/с"],
    ["TG1", "TG2", "TG3"].map((k) => { const s = st[k]; return [name[k], s.n, `${s.err} (${s.pct})`, s.n429, s.avg, s.med, s.p90, s.p95, s.max, s.thr.replace("/s", "")]; }),
    [2450, 800, 1100, 750, 750, 750, 650, 650, 700, 750], "Показники за етапами навантаження (обчислено з results.jtl)"),
  ...figure("../Lab4/screenshots/response_over_time.png", 600, "Response Times Over Time — час відгуку протягом тесту"),
  ...figure("../Lab4/screenshots/throughput.png", 600, "Hits Per Second — кількість запитів за секунду"),
  ...figure("../Lab4/screenshots/response_times.png", 600, "Response Time Percentiles — розподіл часу відгуку"),
  ...figure("../Lab4/screenshots/06_stages.png", 600, "Обчислення показників за етапами навантаження (tools/stages.js)"),
  h2("Перевірка результатів (assertions)"),
  p("Кожен запит у плані має перевірки: код відповіді (200, для 07 — 404), вміст і розмір головної сторінки, наявність заголовка статті та Duration Assertion ≤ 3000 мс. Результати перевірок для кожного запиту і кожної групи потоків обчислено з results.jtl:"),
  ...figure("../Lab4/screenshots/07_assertions_by_request.png", 600, "Результати перевірок за запитами: кількість, успішні, помилки, коди відповідей"),
  ...figure("../Lab4/screenshots/08_assertions_by_group.png", 600, "Результати перевірок за етапами і причини помилок"),
  p("На етапах TG1 і TG2 усі перевірки пройдено (0 помилок). Усі 344 помилки припадають на стрес-етап TG3: 335 — відповідь 429 Too Many Requests (не пройшла перевірка коду), 9 — перевищення порогу 3000 мс (Duration Assertion). Запит 07 у всіх випадках без обмеження частоти повернув очікуваний код 404."),

  h2("6. Аналіз результатів"),
  bullet([b("Базове навантаження (1 користувач). "), r(`Усі ${st.TG1.n} запитів успішні, медіана — ${st.TG1.med} мс. Максимум ${st.TG1.max} мс припадає на перший запит («холодне» TLS-з'єднання, DNS).`)]),
  bullet([b("Навантаження (20 користувачів). "), r(`${st.TG2.n} запитів без жодної помилки, пропускна здатність ~${st.TG2.thr.replace("/s", "")} запит/с, медіана ${st.TG2.med} мс, 90-й процентиль ${st.TG2.p90} мс. Час відгуку практично не відрізняється від базового, тобто очікуване навантаження сайт тримає з запасом (кеш CDN/сервера).`)]),
  bullet([b("Стрес (50 користувачів). "), r(`На піку (~25 запитів/с з однієї IP-адреси) сервер почав відповідати кодом 429 Too Many Requests — ${st.TG3.n429} з ${st.TG3.n} запитів (${st.TG3.pct} помилок на етапі). Ще ${+st.TG3.err - +st.TG3.n429} запитів перевищили поріг 3000 мс, максимум — ${st.TG3.max} мс. Медіана при цьому лишилася ~${st.TG3.med} мс: успішні відповіді віддаються так само швидко, а відмови — це спрацювання захисту від перевантаження (rate limiting), а не деградація сервера.`)]),
  bullet([b("APDEX. "), r("Загальний індекс 0,755 (з урахуванням відповідей 429, які JMeter рахує як невдалі); на етапах baseline і load переважна більшість запитів (95-й процентиль < 650 мс) вкладається в «задовільну» зону.")]),
  bullet([b("Найповільніші операції "), r("— стрічка новин (T02, дві сторінки поспіль) і відкриття статті: найбільші за обсягом HTML-сторінки. Пошук повертає компактний JSON і найшвидший за обсягом трафіку.")]),

  h1("Висновки"),
  p("Під час виконання лабораторної роботи закріплено навички тестування продуктивності Web-застосунків інструментом Apache JMeter:"),
  numbered("Розроблено план тесту для сайту espreso.tv з трьома етапами (baseline, load, stress), спільним сценарієм користувача у Test Fragment, транзакціями, таймерами, перевірками відповіді, кореляцією URL статей та параметризацією з CSV.", "concl"),
  numbered(`Під час тесту виконано ${tot.sampleCount} запитів. При 1 і 20 одночасних користувачах сайт працює стабільно: 0% помилок, медіана ~150–220 мс, 95-й процентиль менше ${Math.max(+st.TG2.p95, 700)} мс.`, "concl"),
  numbered(`При 50 користувачах (~25 запитів/с з однієї адреси) спрацьовує обмеження частоти запитів: ${st.TG3.n429} відповідей 429 Too Many Requests, а поодинокі запити тривали до ${(+st.TG3.max / 1000).toFixed(1)} с. Отже, межа для одного клієнта — приблизно 15–20 запитів/с; реальне навантаження від багатьох користувачів з різних IP цей ліміт не обмежує, але для достовірнішої оцінки максимальної ємності потрібен розподілений тест з кількох машин і погодження з власником сайту.`, "concl"),
  numbered("Режим CLI та HTML-звіт JMeter дають повну картину: таблиці процентилів, APDEX, графіки часу відгуку й пропускної здатності, що дозволяє швидко знайти вузькі місця. Тестування реального публічного сайту слід проводити з помірним навантаженням і паузами між запитами, щоб не порушувати його роботу.", "concl"),
  githubPara("/tree/main/Lab4"),
];

save(build(children), "Звіт_ЛР4_Тестування_продуктивності_JMeter.docx");
