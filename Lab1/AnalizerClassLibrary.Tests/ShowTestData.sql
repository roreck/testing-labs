-- Перегляд тестових даних: sqlcmd -S "(localdb)\MSSQLLocalDB" -i ShowTestData.sql -v from=1 to=32
SET NOCOUNT ON;
USE CalcTestsDb;
SELECT Id, CAST(TestName AS varchar(46)) AS TestName, CAST(LEFT(Input,16) AS varchar(16)) AS Input,
       RepeatCount AS Rep, CAST(ExpectedResult AS varchar(10)) AS Expected, ErrorCode, ErrorPosition AS Pos
FROM dbo.FormatTestData WHERE Id BETWEEN $(from) AND $(to);
SELECT COUNT(*) AS Total FROM dbo.FormatTestData WHERE Id BETWEEN $(from) AND $(to);
