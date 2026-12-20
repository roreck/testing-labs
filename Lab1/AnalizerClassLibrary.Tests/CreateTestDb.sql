/* ============================================================
   Лабораторна робота №1 (варіант 4): модульне тестування методу
   AnalaizerClass.Format()
   Створює БД CalcTestsDb та таблицю FormatTestData з тестовими даними.

   Запуск: SSMS -> New Query -> Execute  (або sqlcmd -S "(localdb)\MSSQLLocalDB" -i CreateTestDb.sql)

   Структура таблиці:
     Id             - ключ
     TestName       - опис тестового випадку
     Input          - вхідний вираз (те, що буде записано в AnalaizerClass.expression)
     RepeatCount    - скільки разів повторити Input (для тестів довжини 65536/65537)
     ExpectedResult - очікуваний рядок (NULL => очікується Input без пробілів)
     ErrorCode      - ім'я константи ErrorsExpression (ERROR_01..ERROR_07), якщо очікується помилка
     ErrorPosition  - позиція <i> для помилок 01, 02, 04 (NULL для решти)
   ============================================================ */
IF DB_ID(N'CalcTestsDb') IS NULL
    CREATE DATABASE CalcTestsDb;
GO
USE CalcTestsDb;
GO
IF OBJECT_ID(N'dbo.FormatTestData', N'U') IS NOT NULL
    DROP TABLE dbo.FormatTestData;
GO
CREATE TABLE dbo.FormatTestData
(
    Id             INT IDENTITY(1,1) PRIMARY KEY,
    TestName       NVARCHAR(200)  NOT NULL,
    Input          NVARCHAR(MAX)  NOT NULL,
    RepeatCount    INT            NOT NULL DEFAULT 1,
    ExpectedResult NVARCHAR(MAX)  NULL,
    ErrorCode      VARCHAR(10)    NULL
        CONSTRAINT CK_FormatTestData_ErrorCode CHECK (ErrorCode IS NULL OR ErrorCode IN
            ('ERROR_01','ERROR_02','ERROR_03','ERROR_04','ERROR_05','ERROR_07')),
    ErrorPosition  INT            NULL
);
GO
INSERT INTO dbo.FormatTestData (TestName, Input, RepeatCount, ExpectedResult, ErrorCode, ErrorPosition)
VALUES
    (N'empty string', N'', 1, N'', NULL, NULL),
    (N'only spaces', N'   ', 1, N'', NULL, NULL),
    (N'single digit', N'7', 1, NULL, NULL, NULL),
    (N'spaces removed between numbers and operators', N'1 + 2', 1, N'1+2', NULL, NULL),
    (N'leading and trailing spaces removed', N'  12 * 3  ', 1, N'12*3', NULL, NULL),
    (N'spaces inside number removed', N' 1 2 + 3', 1, N'12+3', NULL, NULL),
    (N'mod operator becomes percent', N'1 mod 2', 1, N'1%2', NULL, NULL),
    (N'mod with spaces and brackets', N'(7 mod 3) * 2', 1, N'(7%3)*2', NULL, NULL),
    (N'mod without spaces', N'10mod3', 1, N'10%3', NULL, NULL),
    (N'all binary operators', N'1+2-3*4/5%6', 1, NULL, NULL, NULL),
    (N'brackets with operator after', N'(1+2)*3', 1, NULL, NULL, NULL),
    (N'nested brackets', N'((1))', 1, NULL, NULL, NULL),
    (N'closing bracket followed by closing bracket', N'(1+(2*3))-4', 1, NULL, NULL, NULL),
    (N'unary minus at start', N'm1', 1, NULL, NULL, NULL),
    (N'unary plus at start', N'p1', 1, NULL, NULL, NULL),
    (N'unary minus before bracket', N'm(1)', 1, NULL, NULL, NULL),
    (N'unary after open bracket', N'(m1+p2)', 1, NULL, NULL, NULL),
    (N'unary after operator', N'1+m2', 1, NULL, NULL, NULL),
    (N'operator followed by open bracket', N'1*(2)', 1, NULL, NULL, NULL),
    (N'unary before unary bracket', N'm(m1)', 1, NULL, NULL, NULL),
    (N'max length boundary 65535 digits', N'1', 65535, NULL, NULL, NULL),
    (N'length 65536 -> Error 07', N'1', 65536, NULL, 'ERROR_07', NULL),
    (N'Error 07 has priority over Error 02', N'a', 65536, NULL, 'ERROR_07', NULL),
    (N'unknown letter at start', N'a+1', 1, NULL, 'ERROR_02', 0),
    (N'unknown letter in the middle', N'1a+2', 1, NULL, 'ERROR_02', 1),
    (N'unknown symbol dot', N'1.5+2', 1, NULL, 'ERROR_02', 1),
    (N'unknown symbol square bracket', N'[1]', 1, NULL, 'ERROR_02', 0),
    (N'partial word mo is unknown (o)', N'1 mo 2', 1, NULL, 'ERROR_02', 2),
    (N'unknown symbol after spaces removed position', N'1 + 2 & 3', 1, NULL, 'ERROR_02', 3),
    (N'unknown symbol has priority over bad start', N'?+', 1, NULL, 'ERROR_02', 0),
    (N'starts with plus', N'+1', 1, NULL, 'ERROR_03', NULL),
    (N'starts with multiply', N'*2', 1, NULL, 'ERROR_03', NULL),
    (N'starts with minus', N'-1', 1, NULL, 'ERROR_03', NULL),
    (N'starts with closing bracket', N')1', 1, NULL, 'ERROR_03', NULL),
    (N'starts with percent', N'%1', 1, NULL, 'ERROR_03', NULL),
    (N'start Error 03 has priority over end Error 05', N'+', 1, NULL, 'ERROR_03', NULL),
    (N'ends with plus', N'1+', 1, NULL, 'ERROR_05', NULL),
    (N'ends with mod', N'1 mod', 1, NULL, 'ERROR_05', NULL),
    (N'starts with mod', N'mod 1', 1, NULL, 'ERROR_03', NULL),
    (N'two mod in a row', N'1 mod mod 2', 1, NULL, 'ERROR_04', 2),
    (N'ends with open bracket', N'(', 1, NULL, 'ERROR_05', NULL),
    (N'ends with open bracket after number', N'(1+(', 1, NULL, 'ERROR_05', NULL),
    (N'ends with unary minus', N'1+m', 1, NULL, 'ERROR_05', NULL),
    (N'ends with divide', N'(1)/', 1, NULL, 'ERROR_05', NULL),
    (N'number followed by open bracket', N'1(2)', 1, NULL, 'ERROR_01', 1),
    (N'number followed by unary minus', N'1m2', 1, NULL, 'ERROR_01', 1),
    (N'number followed by unary plus', N'12p3', 1, NULL, 'ERROR_01', 2),
    (N'number followed by bracket inside expression', N'(1+2(3))', 1, NULL, 'ERROR_01', 4),
    (N'two plus in a row', N'1++2', 1, NULL, 'ERROR_04', 2),
    (N'multiply and divide in a row', N'1*/2', 1, NULL, 'ERROR_04', 2),
    (N'percent and minus in a row', N'5%-1', 1, NULL, 'ERROR_04', 2),
    (N'two operators after bracket', N'(1)+*2', 1, NULL, 'ERROR_04', 4),
    (N'operator before closing bracket', N'(1+)', 1, NULL, 'ERROR_03', NULL),
    (N'open bracket followed by closing', N'()', 1, NULL, 'ERROR_03', NULL),
    (N'open bracket followed by operator', N'(*1)', 1, NULL, 'ERROR_03', NULL),
    (N'open bracket followed by plus', N'(+1)', 1, NULL, 'ERROR_03', NULL),
    (N'closing bracket followed by number', N'(1)2', 1, NULL, 'ERROR_03', NULL),
    (N'closing bracket followed by open bracket', N'(1)(2)', 1, NULL, 'ERROR_03', NULL),
    (N'closing bracket followed by unary', N'(1)m2', 1, NULL, 'ERROR_03', NULL),
    (N'unary followed by closing bracket', N'(m)', 1, NULL, 'ERROR_03', NULL),
    (N'unary followed by unary', N'mm1', 1, NULL, 'ERROR_03', NULL),
    (N'unary minus followed by unary plus', N'mp1', 1, NULL, 'ERROR_03', NULL),
    (N'unary followed by operator', N'm+1', 1, NULL, 'ERROR_03', NULL),
    (N'unary plus followed by multiply', N'p*1', 1, NULL, 'ERROR_03', NULL);
GO
SELECT COUNT(*) AS TotalRows FROM dbo.FormatTestData;
GO
