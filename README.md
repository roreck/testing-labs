# Автоматизовані системи тестування програмного продукту — ЛР 3, ЛР 4

## Лабораторна робота №3 — Тестування Web API (RestSharp + SpecFlow/BDD)
Проєкт: `Lab3/` (.NET 8, SpecFlow 3.9 + NUnit, RestSharp, FluentAssertions)

- `Features/BookingCrud.feature` — CRUD для https://restful-booker.herokuapp.com (auth, create, read, filter, PUT, PATCH, DELETE, негативні сценарії)
- `Features/JsonPlaceholder.feature` — API з public-api-lists, категорія «Development / Test Data»: https://jsonplaceholder.typicode.com
- `StepDefinitions/` — реалізація кроків, `Clients/` — RestSharp-клієнти, `Models/` — DTO

Запуск:
```
cd Lab3
dotnet test
```
Результат: 25/25 тестів пройдено (`Lab3/TestResults/results.trx`).

## Лабораторна робота №4 — Тестування продуктивності з JMeter (варіант 4: https://espreso.tv/)
- `Lab4/espreso_test_plan.jmx` — план тесту: Baseline (1 користувач) → Load (20) → Stress (50), спільний сценарій у Test Fragment, транзакції, таймери, assertions, кореляція (Regex Extractor), CSV-параметризація (`sections.csv`)
- `Lab4/results/results.jtl` — сирі результати, `Lab4/report/index.html` — HTML-dashboard JMeter
- `Lab4/screenshots/` — графіки для звіту

Запуск (JMeter 5.6.3, Java 17+), з папки `Lab4`:
```
jmeter -n -t espreso_test_plan.jmx -l results/results.jtl -e -o report
```
Параметри: `-Jload_users=20 -Jstress_users=50 -Jmax_ms=3000 -Jhost=espreso.tv`

## Звіти
`reports/*.docx` — звіти (генеруються скриптами `reports/lab3.js`, `reports/lab4.js`; `npm install && node lab3.js && node lab4.js`).
