const fs = require("fs");
const path = require("path");
const C = require("./common");
const { p, b, r, h1, h2, numbered, code, figure, table, titlePage, githubPara, build, save } = C;

const L2 = "../Lab2/BankingSpecFlowTests/";
const rd = (f) => fs.readFileSync(L2 + f, "utf8").replace(/^﻿/, "");
const body = (txt) => txt.split("\n").filter((l) => !/^using /.test(l)).join("\n").trim();
const S = (f) => "../Lab2/screenshots/" + f;
const B = (prefix) => fs.readdirSync(S("browser")).filter((f) => f.startsWith(prefix)).sort();

const caption = {
  "given_the_bank_manager_is_logged_in": "Given: менеджер увійшов (Bank Manager Login), відкрито сторінку менеджера",
  "form_filled": "форма Open Account заповнена перед натисканням Process",
  "when_the_manager_opens_an_account": "When: рахунок відкрито (alert «Account created successfully» прийнято)",
  "when_the_manager_opens_one_more_account": "When: відкрито другий рахунок",
  "then_the_message_account_created_successfully_is_shown": "Then: перевірено текст повідомлення «Account created successfully»",
  "then_the_new_account_number_is_listed": "Then: новий номер рахунку є в таблиці Customers",
  "then_both_new_account_numbers_are_different": "Then: два нові номери рахунків різні",
  "then_both_new_account_numbers_are_listed": "Then: обидва номери є в таблиці Customers",
};
const capFor = (f) => {
  const k = Object.keys(caption).find((k) => f.includes(k));
  return caption[k] || f;
};
const scen = [
  ["s1", "Harry Potter, Dollar"], ["s2", "Hermoine Granger, Pound"], ["s3", "Ron Weasly, Rupee"],
  ["s4", "Albus Dumbledore, Dollar + Pound (два рахунки)"],
];
const browserFigures = [];
for (const [s, title] of scen) {
  browserFigures.push(p([b(`Сценарій ${s.slice(1)}: `), r(title)]));
  for (const f of B(s + "_")) {
    let c = capFor(f);
    if (c.startsWith("форма")) c = "Форма Open Account заповнена (" + f.replace(/^s\d_\d+_form_filled_/, "").replace(".png", "").replace(/_/g, " ") + ") перед натисканням Process";
    browserFigures.push(...figure(S("browser/" + f), 430, `${title} — ${c}`));
  }
}

const children = [
  ...titlePage(2, "Web тестування з використанням Selenium"),

  h1("Лабораторна робота №2"),
  p([b("Тема: "), r("Web тестування з використанням Selenium.")]),
  p([b("Мета: "), r("закріпити на практиці написання Web тестів на мові C# з використанням Selenium.")]),
  p([b("Необхідні CASE-інструменти: "), r("MS Visual Studio 2022 / .NET 8 SDK, браузер Google Chrome, NuGet-пакети Selenium.WebDriver, Selenium.Support, SpecFlow.NUnit, NUnit.")]),
  p([b("Варіант 4: "), r("сайт https://www.globalsqa.com/angularJs-protractor/BankingProject, вхід Bank Manager Login, операція Open Account.")]),
  p([b("Завдання: "), r("з використанням Selenium виконати Web тестування сайту згідно з варіантом сценарію. Для заданого сценарію:")]),
  numbered("використати Page Objects Pattern;"),
  numbered("використати методологію BDD: згенерувати опис поведінки системи мовою Gherkin;"),
  numbered("використати інструмент SpecFlow, який відокремлює специфікацію від автоматизації."),

  h1("Короткі теоретичні відомості"),
  p("Selenium WebDriver — інструмент автоматизації браузера: програма знаходить елементи сторінки (By.Id, By.CssSelector, By.XPath), виконує дії (Click, SendKeys, вибір у списку SelectElement) і перевіряє стан сторінки. Для синхронізації з асинхронним інтерфейсом (AngularJS) використовуються явні очікування WebDriverWait. Selenium Manager автоматично підбирає chromedriver під встановлену версію Chrome."),
  p("Page Object Pattern — шаблон, за якого кожна сторінка застосунку описується окремим класом: локатори та дії інкапсульовані в ньому, а тести працюють лише з методами сторінок. Це зменшує дублювання й спрощує підтримку при зміні інтерфейсу."),
  p("BDD (behaviour-driven development) — розробка, орієнтована на поведінку: вимоги описуються мовою Gherkin (Feature, Background, Scenario, Scenario Outline, Given/When/Then). SpecFlow — інструмент BDD для .NET: генерує з .feature-файлів NUnit-тести і зв'язує кроки Gherkin з C#-методами (step definitions)."),

  h1("Хід роботи"),
  h2("1. Структура проєкту"),
  ...code(`Lab2/
├── BankingSpecFlowTests.sln
└── BankingSpecFlowTests/                 (.NET 8, NUnit, Selenium 4.16, SpecFlow 3.9)
    ├── Features/OpenAccount.feature      — специфікація поведінки (Gherkin)
    ├── Pages/BasePage.cs                 — базовий Page Object, явні очікування
    ├── Pages/HomePage.cs                 — сторінка входу (Bank Manager Login)
    ├── Pages/ManagerPage.cs              — вкладки Open Account / Customers
    ├── Pages/OpenAccountPage.cs          — форма відкриття рахунку
    ├── Pages/CustomersPage.cs            — таблиця клієнтів і їхніх рахунків
    ├── StepDefinitions/OpenAccountSteps.cs — реалізація кроків
    └── Hooks/WebDriverHooks.cs, StepScreenshots.cs — запуск Chrome, знімки екрана після кожного кроку`, "Лістинг 1. Структура рішення"),
  ...figure(S("01_build.png"), 560, "Збирання проєкту: SpecFlow згенерував тести з OpenAccount.feature, 0 помилок"),

  h2("2. Специфікація поведінки (Gherkin)"),
  p("Background виконує вхід менеджера перед кожним сценарієм. Scenario Outline перевіряє відкриття рахунку для трьох клієнтів у трьох валютах; окремий сценарій — відкриття двох рахунків для одного клієнта."),
  ...code(rd("Features/OpenAccount.feature"), "Лістинг 2. Features/OpenAccount.feature"),

  h2("3. Page Objects"),
  p("Кожна сторінка — окремий клас із локаторами та діями. Форма Open Account обирає клієнта й валюту через SelectElement, натискає Process і зчитує текст браузерного alert, з якого береться номер нового рахунку."),
  ...code(body(rd("Pages/OpenAccountPage.cs")), "Лістинг 3. Pages/OpenAccountPage.cs"),
  ...code(body(rd("Pages/CustomersPage.cs")), "Лістинг 4. Pages/CustomersPage.cs"),

  h2("4. Реалізація кроків і хуки"),
  p("Кроки працюють лише з Page Objects. Хук [BeforeScenario] запускає Chrome і реєструє драйвер у контейнері SpecFlow, [AfterScenario] закриває браузер, [AfterStep] зберігає знімок екрана після кожного кроку."),
  ...code(body(rd("StepDefinitions/OpenAccountSteps.cs")), "Лістинг 5. StepDefinitions/OpenAccountSteps.cs"),

  h2("5. Запуск тестів"),
  ...figure(S("02_list_tests.png"), 560, "Згенеровані тести: 3 приклади Scenario Outline і окремий сценарій"),
  p("Сценарій відкриття рахунку для трьох клієнтів. У виводі видно кожен крок Gherkin, текст alert з номером рахунку ([alert]) і результат перевірок ([check]):"),
  ...figure(S("03_run_open_account.png"), 560, "Виконання Scenario Outline: 3 з 3 тестів пройдено"),
  ...figure(S("04_run_two_accounts.png"), 560, "Сценарій з двома рахунками: номери 1016 і 1017 різні та обидва є в таблиці"),
  ...figure(S("05_all_tests.png"), 560, "Повний прогін: 4 з 4 тестів пройдено"),

  h2("6. Знімки браузера на кожному кроці"),
  p("Знімки зроблено автоматично (ITakesScreenshot) після кожного кроку сценарію та перед натисканням Process. Браузерний alert Selenium не фотографує, тому його текст виводиться в консоль (рис. вище), а перевірка номера рахунку видна на знімку таблиці Customers."),
  ...browserFigures,

  h2("7. Результати"),
  ...table(["Сценарій", "Клієнт / валюта", "Перевірки", "Результат"], [
    ["Open Account (Outline) 1", "Harry Potter / Dollar", "alert, номер у таблиці", "пройдено"],
    ["Open Account (Outline) 2", "Hermoine Granger / Pound", "alert, номер у таблиці", "пройдено"],
    ["Open Account (Outline) 3", "Ron Weasly / Rupee", "alert, номер у таблиці", "пройдено"],
    ["Два рахунки", "Albus Dumbledore / Dollar, Pound", "номери різні, обидва в таблиці", "пройдено"],
  ], [2700, 2700, 2500, 1400], "Підсумок тестування"),

  h1("Висновки"),
  numbered("З використанням Selenium WebDriver і Page Object Pattern автоматизовано сценарій «Bank Manager Login → Open Account» для сайту BankingProject (варіант 4).", "concl"),
  numbered("Поведінку системи описано мовою Gherkin; SpecFlow згенерував з feature-файла 4 NUnit-тести і відокремив специфікацію від коду автоматизації.", "concl"),
  numbered("Для асинхронного AngularJS-інтерфейсу використано явні очікування WebDriverWait, для браузерного alert — SwitchTo().Alert().", "concl"),
  numbered("Усі 4 тести пройшли: для кожного клієнта рахунок створюється, з'являється повідомлення «Account created successfully», новий номер відображається в таблиці Customers, а повторне відкриття дає новий унікальний номер.", "concl"),
  githubPara("/tree/main/Lab2"),
];

save(build(children), "Звіт_ЛР2_Web_тестування_Selenium.docx");
