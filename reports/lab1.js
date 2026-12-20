const fs = require("fs");
const C = require("./common");
const { p, b, r, h1, h2, bullet, numbered, code, figure, table, titlePage, githubPara, build, save } = C;

const L1 = "../Lab1/";
const rd = (f) => fs.readFileSync(L1 + f, "utf8").replace(/^﻿/, "");
const slice = (txt, from, to) => {
  const a = txt.indexOf(from), z = txt.indexOf(to, a);
  return txt.slice(a, z === -1 ? undefined : z + to.length);
};
const S = (f) => L1 + "screenshots/" + f;
const tests = rd("AnalizerClassLibrary.Tests/FormatTests.cs");
const analyzer = rd("AnalizerClassLibrary/AnalaizerClass.cs");
const sql = rd("AnalizerClassLibrary.Tests/CreateTestDb.sql");

const children = [
  ...titlePage(1, "Модульне тестування в C#"),

  h1("Лабораторна робота №1"),
  p([b("Тема: "), r("Модульне (unit) тестування в C#. Тести, керовані даними (data-driven).")]),
  p([b("Мета: "), r("набути навичок написання модульних тестів у Visual Studio з використанням MSTest, навчитися брати тестові дані з бази даних MS SQL Server.")]),
  p([b("Необхідні CASE-інструменти: "), r("MS Visual Studio 2022, .NET Framework 4.7.2, MSTest, MS SQL Server Express LocalDB, sqlcmd.")]),
  p([b("Варіант 4: "), r("модульне тестування методу AnalaizerClass.Format() проєкту «Калькулятор» (бібліотека AnalizerClassLibrary). Тестові дані зберігаються в таблиці dbo.FormatTestData бази CalcTestsDb.")]),

  h1("Короткі теоретичні відомості"),
  p("Модульне тестування — перевірка окремих, найменших частин програми (методів, класів) ізольовано від решти системи. Кожен тест готує вхідні дані (Arrange), викликає метод (Act) і перевіряє результат (Assert)."),
  p("MSTest — фреймворк модульного тестування Microsoft. Клас із тестами позначається атрибутом [TestClass], тестовий метод — [TestMethod]; [TestInitialize] і [TestCleanup] виконуються перед і після кожного тесту. Перевірки виконуються класом Assert (AreEqual, IsTrue, StringAssert.Contains тощо)."),
  p("Тести, керовані даними (data-driven), виконують один і той самий тестовий метод для кожного рядка джерела даних. В MSTest джерело задається атрибутом [DataSource] (провайдер, рядок підключення, таблиця, спосіб доступу), а поточний рядок доступний через TestContext.DataRow. Так тестові випадки можна додавати в таблицю БД без зміни коду тестів."),
  p("Метод Format() калькулятора видаляє з виразу пропуски, замінює операцію mod на внутрішній символ % і перевіряє синтаксис. Якщо вираз коректний, повертається відформатований рядок, інакше — повідомлення про помилку, що починається з символу «&»:"),
  ...table(["Код", "Повідомлення"], [
    ["Error 01 at <i>", "неправильна структура в дужках (число перед «(» або унарним оператором)"],
    ["Error 02 at <i>", "невідомий оператор (символ) на позиції i"],
    ["Error 03", "невірна синтаксична конструкція (поганий початок, оператор після дужки тощо)"],
    ["Error 04 at <i>", "два оператори підряд"],
    ["Error 05", "незавершений вираз"],
    ["Error 07", "дуже довгий вираз — понад 65535 символів"],
  ], [2200, 7100], "Коди помилок, які перевіряються тестами"),

  h1("Хід роботи"),
  h2("1. Структура рішення"),
  p("Рішення Calculator_Exam_CommandProject.sln містить бібліотеки ErrorLibrary (тексти помилок), CalcClassBr (арифметичні операції), AnalizerClassLibrary (аналізатор виразу з методом Format()), застосунок GraphInterface (Windows Forms) і тестовий проєкт AnalizerClassLibrary.Tests (MSTest, .NET Framework 4.7.2)."),
  ...code(`Lab1/
├── Calculator_Exam_CommandProject.sln
├── ErrorLibrary/ErrorsExpression.cs           — тексти помилок Error 01–09
├── CalcClassBr/CalcClass.cs                   — арифметичні операції
├── AnalizerClassLibrary/AnalaizerClass.cs     — метод Format() (об'єкт тестування)
├── GraphInterface/                            — графічний інтерфейс калькулятора
└── AnalizerClassLibrary.Tests/
    ├── FormatTests.cs                         — модульні тести
    ├── CreateTestDb.sql                       — створення БД і тестових даних
    └── ShowTestData.sql                       — перегляд тестових даних`, "Лістинг 1. Структура рішення"),

  h2("2. Підготовка бази даних з тестовими даними"),
  p("Використано MS SQL Server Express LocalDB (екземпляр MSSQLLocalDB). Перевірено, що екземпляр запущено:"),
  ...figure(S("01_localdb.png"), 560, "Екземпляр LocalDB MSSQLLocalDB і версія SQL Server"),
  p("Скрипт CreateTestDb.sql створює базу CalcTestsDb і таблицю FormatTestData. Кожен рядок — окремий тестовий випадок: назва, вхідний вираз, кількість повторень (для перевірки довжини 65535/65536), очікуваний результат або код і позиція помилки."),
  ...code(slice(sql, "CREATE TABLE dbo.FormatTestData", ");") + "\n\nINSERT INTO dbo.FormatTestData (TestName, Input, RepeatCount, ExpectedResult, ErrorCode, ErrorPosition)\nVALUES\n" +
    sql.split("\n").filter((l) => /^\s*\(N'/.test(l)).slice(0, 8).join("\n") + "\n    ...", "Лістинг 2. CreateTestDb.sql (фрагмент)"),
  ...figure(S("02_create_db.png"), 560, "Виконання скрипта CreateTestDb.sql: створено 64 тестові рядки"),
  p("Вміст таблиці перевірено запитом ShowTestData.sql — усього 64 тестові випадки, які покривають коректні вирази (пропуски, mod, дужки, унарні оператори, межа довжини 65535) і всі коди помилок:"),
  ...figure(S("03_test_data_1.png"), 600, "Тестові дані, рядки 1–32"),
  ...figure(S("04_test_data_2.png"), 600, "Тестові дані, рядки 33–64"),

  h2("3. Модульні тести"),
  p("Основний тест Format_DataFromDatabase позначено атрибутом [DataSource], тому MSTest виконує його для кожного рядка таблиці. Очікуваний результат будується з полів рядка: якщо задано ErrorCode — це текст відповідної константи ErrorsExpression з підставленою позицією, інакше — ExpectedResult або вхідний вираз без пропусків. Методи з [TestInitialize]/[TestCleanup] зберігають і відновлюють статичне поле expression, щоб тести не впливали один на одного."),
  ...code(slice(tests, "[TestMethod]\n        [DataSource", "Assert.AreEqual(expected, actual, \"Test case: \" + name);\n        }"), "Лістинг 3. Data-driven тест (FormatTests.cs)"),
  p("Додатково написано три тести, що не залежать від БД: видалення пропусків у статичному полі, префікс «&» у повідомленнях про помилку та позиція помилки в кутових дужках."),
  ...code(slice(tests, "// ---------- Тести, що не залежать від БД ----------", "StringAssert.Contains(result, \"<1>\");\n        }"), "Лістинг 4. Тести без БД"),

  h2("4. Збирання рішення"),
  ...figure(S("05_build.png"), 560, "Збирання рішення MSBuild: усі 5 проєктів зібрано без помилок"),

  h2("5. Запуск тестів і результати"),
  p("Тести запускаються з Test Explorer у Visual Studio або командою vstest.console.exe. Список виявлених тестів:"),
  ...figure(S("06_list_tests.png"), 560, "Тестові методи у збірці AnalizerClassLibrary.Tests.dll"),
  p("Під час запуску data-driven тест розгортається у 64 окремі виконання (Data Row 0–63) — по одному на кожен рядок таблиці, плюс 3 тести без БД:"),
  ...figure(S("07_run_tests.png"), 560, "Результат запуску: 67 з 67 тестів пройдено"),
  ...table(["Група тестових випадків", "К-сть", "Результат"], [
    ["Коректні вирази (пропуски, mod, дужки, унарні, межа 65535)", "21", "пройдено"],
    ["Error 07 — довжина понад 65535", "2", "пройдено"],
    ["Error 02 — невідомий символ", "7", "пройдено"],
    ["Error 03 — невірна конструкція", "19", "пройдено"],
    ["Error 05 — незавершений вираз", "6", "пройдено"],
    ["Error 01 — число перед дужкою/унарним", "4", "пройдено"],
    ["Error 04 — два оператори підряд", "5", "пройдено"],
    ["Тести без БД", "3", "пройдено"],
    ["Разом", "67", "67 / 67"],
  ], [5600, 1300, 2400], "Підсумок тестування методу Format()"),
  p("Перевірка роботи тестів. Перший запуск на старій версії таблиці дав 2 невдалі тести: тестові дані вимагали межу довжини 65536 і вважали «mod» невідомим оператором, тоді як за специфікацією (п. 4.3.4 і текст Error 07) максимальна довжина — 65535 символів, а mod — допустима операція. Після виправлення даних у CreateTestDb.sql і повторного створення таблиці всі тести пройшли. Це показує, що тести справді перевіряють результат, а виправлення тестових даних не вимагає зміни коду."),

  h1("Висновки"),
  numbered("Для методу AnalaizerClass.Format() розроблено модульні тести MSTest; тестові дані винесено в таблицю MS SQL Server (LocalDB) і підключено через атрибут [DataSource].", "concl"),
  numbered("64 тестові випадки з БД і 3 окремі тести покривають коректні вирази, межу довжини 65535 і всі помилки, які повертає Format(): Error 01, 02, 03, 04, 05, 07, у тому числі пріоритет помилок і їхні позиції.", "concl"),
  numbered("Усі 67 тестів пройшли успішно. Підхід data-driven дозволяє додавати нові випадки без перекомпіляції — достатньо вставити рядок у таблицю.", "concl"),
  githubPara("/tree/main/Lab1"),
];

save(build(children), "Звіт_ЛР1_Модульне_тестування.docx");
