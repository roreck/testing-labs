const fs = require("fs");
const C = require("./common");
const { p, b, i, r, h1, h2, bullet, numbered, code, figure, table, titlePage, githubPara, build, save } = C;

const L3 = "../Lab3/Lab3.ApiTests/";
const rd = (f) => fs.readFileSync(L3 + f, "utf8");
// вирізати фрагмент файлу між двома рядками-маркерами (включно)
const slice = (txt, from, to) => {
  const a = txt.indexOf(from), z = txt.indexOf(to, a);
  return txt.slice(a, z === -1 ? undefined : z + to.length);
};

const booker = rd("Clients/BookerClient.cs");
const steps = rd("StepDefinitions/BookingSteps.cs");

const children = [
  ...titlePage(3, "Тестування Web API"),

  h1("Лабораторна робота №3"),
  p([b("Тема: "), r("Тестування Web API.")]),
  p([b("Мета: "), r("закріпити на практиці тестування Web API з використанням бібліотеки RestSharp, методології BDD та інструмента SpecFlow.")]),
  p([b("Необхідні CASE-інструменти: "), r("MS Visual Studio / .NET SDK 8, браузер, NuGet-пакети RestSharp, SpecFlow, NUnit, FluentAssertions.")]),
  p([b("Завдання: ")]),
  numbered("Для ресурсу http://restful-booker.herokuapp.com/ виконати тестування API операцій типу CRUD."),
  numbered("З ресурсу https://github.com/public-api-lists/public-api-lists вибрати будь-яку категорію та виконати тестування API. Обрано категорію «Development / Test Data» — сервіс JSONPlaceholder (https://jsonplaceholder.typicode.com)."),
  numbered("Використати методологію BDD: описати поведінку системи мовою Gherkin; використати SpecFlow для відокремлення специфікації від автоматизації."),

  h1("Короткі теоретичні відомості"),
  h2("Web API та REST"),
  p("Web API — це програмний інтерфейс застосунку, доступний через протокол HTTP. Найпоширеніший архітектурний стиль — REST (Representational State Transfer), у якому кожен ресурс має власну адресу (URI), а дії над ним виражаються HTTP-методами: GET — читання, POST — створення, PUT — повна заміна, PATCH — часткова зміна, DELETE — видалення. Ці чотири групи операцій називають CRUD (Create, Read, Update, Delete). Сервер повідомляє результат через код стану: 2xx — успіх, 4xx — помилка клієнта (400, 401, 403, 404, 429), 5xx — помилка сервера. Дані зазвичай передаються у форматі JSON."),
  p("Тестування API перевіряє бізнес-логіку без графічного інтерфейсу: правильність кодів стану, структури та вмісту відповіді, обробку некоректних даних, автентифікацію й авторизацію. Такі тести швидші й стабільніші за UI-тести, тому займають середній рівень «піраміди тестування»."),
  h2("RestSharp"),
  p("RestSharp — популярна бібліотека .NET для роботи з REST API. Основні класи: RestClient (клієнт з базовою адресою та налаштуваннями), RestRequest (запит: ресурс, метод, заголовки, параметри, тіло) і RestResponse/RestResponse<T> (відповідь з кодом стану, заголовками, тілом і автоматично десеріалізованим об'єктом Data). Методи AddJsonBody, AddHeader, AddQueryParameter дозволяють компактно формувати запити, а ExecuteAsync<T> — виконувати їх асинхронно."),
  h2("BDD, Gherkin і SpecFlow"),
  p("BDD (Behaviour-Driven Development) — методологія розробки, у якій вимоги описуються як приклади поведінки системи зрозумілою для всіх учасників мовою. Сценарії записуються мовою Gherkin з ключовими словами Feature (функціональність), Background (спільні передумови), Scenario / Scenario Outline (сценарій / шаблон сценарію з таблицею Examples), Given (передумова), When (дія), Then (очікуваний результат), And / But (продовження кроку). Теги (@smoke, @negative тощо) дозволяють групувати й фільтрувати сценарії."),
  p("SpecFlow — реалізація Cucumber для .NET. Під час збирання проєкту він генерує з .feature-файлів класи тестів (NUnit / xUnit / MSTest), а кожен рядок сценарію зв'язує з методом-кроком (step definition), позначеним атрибутом [Given], [When] або [Then] з регулярним виразом. Так специфікація (feature-файли) відокремлюється від автоматизації (C#-код кроків)."),

  h1("Хід роботи"),
  h2("1. Створення проєкту та підключення бібліотек"),
  p("Створено тестовий проєкт Lab3.ApiTests (.NET 8) і рішення Lab3.sln. Підключено NuGet-пакети:"),
  ...table(["Пакет", "Версія", "Призначення"], [
    ["RestSharp", "112.1.0", "HTTP-клієнт для REST API"],
    ["SpecFlow.NUnit", "3.9.74", "BDD-фреймворк, інтеграція з NUnit"],
    ["SpecFlow.Tools.MsBuild.Generation", "3.9.74", "генерація тестів з .feature під час збирання"],
    ["NUnit, NUnit3TestAdapter", "3.14.0 / 4.6.0", "запуск тестів у Test Explorer / dotnet test"],
    ["FluentAssertions", "6.12.1", "читабельні перевірки (Should().Be(...))"],
  ], [3400, 1600, 4300], "Залежності проєкту"),
  ...figure("../Lab3/screenshots/01_sdk_packages.png", 560, "Версія .NET SDK і підключені NuGet-пакети (dotnet list package)"),
    p("Структура проєкту:"),
  ...code(`Lab3/
├── Lab3.sln
└── Lab3.ApiTests/
    ├── Lab3.ApiTests.csproj
    ├── specflow.json
    ├── Features/
    │   ├── BookingCrud.feature        — специфікація Restful Booker (Gherkin)
    │   └── JsonPlaceholder.feature    — специфікація JSONPlaceholder (Gherkin)
    ├── StepDefinitions/
    │   ├── BookingSteps.cs            — реалізація кроків для Restful Booker
    │   └── JsonPlaceholderSteps.cs    — реалізація кроків для JSONPlaceholder
    ├── Clients/
    │   ├── BookerClient.cs            — RestSharp-клієнт Restful Booker
    │   └── JsonPlaceholderClient.cs   — RestSharp-клієнт JSONPlaceholder
    └── Models/                        — DTO: Booking, BookingDates, AuthRequest, Post, Comment, User`, "Лістинг 1. Структура рішення"),
  ...figure("../Lab3/screenshots/02_project_tree.png", 560, "Файли проєкту"),
  ...figure("../Lab3/screenshots/03_build.png", 560, "Збирання рішення: SpecFlow генерує тести з .feature, 0 помилок"),
  
  h2("2. Аналіз API Restful Booker"),
  p("Restful Booker — навчальний API для бронювання номерів у готелі. Для тестування CRUD використано такі кінцеві точки:"),
  ...table(["Метод", "Ресурс", "Опис", "Очікувана відповідь"], [
    ["GET", "/ping", "перевірка доступності", "201 Created"],
    ["POST", "/auth", "отримання токена (admin / password123)", "200, { token }"],
    ["POST", "/booking", "створення бронювання", "200, { bookingid, booking }"],
    ["GET", "/booking", "список id (фільтр firstname, lastname)", "200, [ {bookingid} ]"],
    ["GET", "/booking/{id}", "отримання бронювання", "200 або 404"],
    ["PUT", "/booking/{id}", "повне оновлення (Cookie: token=...)", "200; без токена 403"],
    ["PATCH", "/booking/{id}", "часткове оновлення (з токеном)", "200"],
    ["DELETE", "/booking/{id}", "видалення (з токеном)", "201; без токена 403"],
  ], [900, 1700, 3900, 2800], "Кінцеві точки Restful Booker"),

  h2("3. Опис поведінки мовою Gherkin"),
  p("Сценарії сформульовано у вигляді поведінки клієнта API. Background перевіряє доступність сервісу перед кожним сценарієм, Scenario Outline з таблицею Examples створює кілька бронювань з різними даними, теги @create, @read, @update, @delete, @auth, @negative групують сценарії за типом операції."),
  ...code(rd("Features/BookingCrud.feature"), "Лістинг 2. Features/BookingCrud.feature"),

  h2("4. RestSharp-клієнт"),
  p("Усі HTTP-виклики інкапсульовано в класі BookerClient, щоб кроки містили лише логіку сценарію. Токен авторизації передається в заголовку Cookie, як вимагає документація сервісу."),
  ...code(slice(booker, "public class BookerClient", "public Task<RestResponse<Booking>> GetAsync").replace(/\n\s*public Task<RestResponse<Booking>> GetAsync$/, "") +
    "\n    ...\n" + slice(booker, "public Task<RestResponse<Booking>> UpdateAsync", "return _client.ExecuteAsync<Booking>(req);\n    }") +
    "\n    ...\n" + slice(booker, "public Task<RestResponse> DeleteAsync", "return _client.ExecuteAsync(req);\n    }") + "\n}",
    "Лістинг 3. Clients/BookerClient.cs (фрагмент)"),

  h2("5. Реалізація кроків (Step Definitions)"),
  p("Кожен рядок сценарію зв'язується з методом атрибутом [Given]/[When]/[Then] і регулярним виразом; параметри в лапках і числа передаються як аргументи методу. Стан між кроками (відповідь, id, токен) зберігається в полях класу, бо SpecFlow створює новий екземпляр класу-кроків для кожного сценарію."),
  ...code(slice(steps, "[Given(@\"^a booking exists for", "_bookingId = r.Data!.BookingId;\n    }") + "\n\n" +
    slice(steps, "[Given(@\"^I am authenticated as", "_token.Should().NotBeNullOrEmpty();\n    }") + "\n\n" +
    slice(steps, "[When(@\"^I create a booking with the following data$\")]", "_returnedBooking = r.Data?.Booking;\n    }") + "\n\n" +
    slice(steps, "[When(@\"^I update the booking with firstname", "_returnedBooking = r.Data;\n    }") + "\n\n" +
    slice(steps, "[Then(@\"^the response status code should be", ".Should().Be(code);") + "\n\n" +
    slice(steps, "[Then(@\"^getting the booking again should return 404$\")]", "r.StatusCode.Should().Be(HttpStatusCode.NotFound);\n    }"),
    "Лістинг 4. StepDefinitions/BookingSteps.cs (фрагмент)"),

  h2("6. Тестування API з каталогу public-api-lists (JSONPlaceholder)"),
  p("З каталогу public-api-lists обрано категорію «Development / Test Data» і сервіс JSONPlaceholder — безкоштовний фейковий REST API з ресурсами posts, comments, users. Він підтримує всі HTTP-методи; операції запису імітуються (сервер повертає коректну відповідь, але дані не зберігає), що враховано в очікуваннях: новий пост отримує id = 101, а PUT/PATCH повертають змінений об'єкт."),
  ...code(rd("Features/JsonPlaceholder.feature"), "Лістинг 5. Features/JsonPlaceholder.feature"),
  ...code(rd("Clients/JsonPlaceholderClient.cs").split("\n").slice(4).join("\n"), "Лістинг 6. Clients/JsonPlaceholderClient.cs"),

  h2("7. Запуск тестів і результати"),
  p("Список тестів, які NUnit виявив після генерації SpecFlow:"),
  ...figure("../Lab3/screenshots/04_list_tests.png", 560, "Перелік 25 згенерованих тестів (dotnet test --list-tests)"),
  p("Кожну групу сценаріїв Restful Booker запущено окремо за тегами Gherkin (фільтр Category), щоб показати виконання кожного кроку та результат кожної перевірки (кроки Then):"),
  ...figure("../Lab3/screenshots/05_booker_smoke.png", 560, "Перевірка доступності (/ping) та автентифікації (@smoke, @auth)"),
  ...figure("../Lab3/screenshots/06_booker_create.png", 560, "Create — створення бронювань (@create), Scenario Outline з двома наборами даних"),
  ...figure("../Lab3/screenshots/07_booker_read.png", 560, "Read — отримання бронювань (@read)"),
  ...figure("../Lab3/screenshots/08_booker_update.png", 560, "Update — PUT, PATCH і оновлення без токена (@update)"),
  ...figure("../Lab3/screenshots/09_booker_delete.png", 560, "Delete — видалення з токеном і без нього (@delete)"),
  ...figure("../Lab3/screenshots/10_booker_negative.png", 560, "Негативні сценарії (@negative): 403, 404, невірні облікові дані"),
  p("Тести JSONPlaceholder (друга частина завдання):"),
  ...figure("../Lab3/screenshots/11_jsonplaceholder.png", 560, "Виконання сценаріїв JSONPlaceholder з усіма кроками і перевірками"),
  p("Повний прогін усіх тестів зі збереженням результатів у TestResults/results.trx:"),
  ...figure("../Lab3/screenshots/12_all_tests.png", 560, "Повний прогін: 25 з 25 тестів пройдено"),
    p([r("Тести запускаються з Test Explorer у Visual Studio або командою "), C.mono("dotnet test"), r(". SpecFlow під час збирання згенерував класи BookingCrud.feature.cs та JsonPlaceholder.feature.cs, з яких NUnit виявив 25 тестів (Scenario Outline розгортається в окремий тест на кожен рядок Examples). Результати збережено в TestResults/results.trx.")]),
  ...figure("../Lab3/screenshots/test_results.png", 560, "Результати виконання тестів (25 з 25 пройдено)"),
  ...table(["Функціональність", "Сценаріїв (тестів)", "Пройдено", "Не пройдено"], [
    ["Restful Booker CRUD", "11 (13)", "13", "0"],
    ["JSONPlaceholder posts API", "10 (12)", "12", "0"],
    ["Разом", "21 (25)", "25", "0"],
  ], [3700, 2100, 1700, 1800], "Підсумок виконання"),
  p("Покриття операцій Restful Booker: Create — 2 тести (Scenario Outline), Read — 3 (за id, фільтр за іменем, неіснуючий id → 404), Update — 3 (PUT, PATCH, PUT без токена → 403), Delete — 2 (з токеном → 201 і подальший GET → 404; без токена → 403), а також перевірка /ping і два сценарії автентифікації. Для JSONPlaceholder перевірено читання колекцій і окремих ресурсів, фільтрацію за userId, вкладений ресурс /posts/{id}/comments, 404 для неіснуючого поста та імітовані POST/PUT/PATCH/DELETE."),

  h1("Висновки"),
  p("Під час виконання лабораторної роботи закріплено навички тестування Web API з використанням бібліотеки RestSharp і методології BDD:"),
  numbered("Створено проєкт на .NET 8 зі SpecFlow, NUnit, RestSharp і FluentAssertions; поведінку системи описано мовою Gherkin у двох feature-файлах (21 сценарій, 25 тестів).", "concl"),
  numbered("Для Restful Booker перевірено всі CRUD-операції, автентифікацію токеном і негативні випадки (403 без токена, 404 для неіснуючого та видаленого ресурсу).", "concl"),
  numbered("Для JSONPlaceholder (категорія «Development / Test Data» з public-api-lists) перевірено GET-запити, фільтрацію, вкладені ресурси та імітовані операції запису.", "concl"),
  numbered("Усі 25 тестів пройшли успішно. Особливості API: DELETE у Restful Booker повертає 201 Created замість звичних 200/204, а /auth при неправильних даних повертає 200 з полем reason. Такі відхилення від REST-конвенцій зафіксовано в специфікації, щоб тести відображали фактичний контракт API.", "concl"),
  numbered("SpecFlow дозволив відокремити специфікацію (feature-файли, зрозумілі нетехнічним учасникам) від автоматизації (класи кроків і RestSharp-клієнти). Кроки використовуються повторно в різних сценаріях, а Scenario Outline дає змогу додавати тестові дані без зміни коду.", "concl"),
  githubPara("/tree/main/Lab3"),
];

save(build(children), "Звіт_ЛР3_Тестування_Web_API.docx");
