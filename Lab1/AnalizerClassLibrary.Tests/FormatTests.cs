using System;
using System.Linq;
using AnalaizerClassLibrary;
using ErrorLibrary;
using Microsoft.VisualStudio.TestTools.UnitTesting;

namespace AnalizerClassLibrary.Tests
{
    /// <summary>
    /// Модульні тести методу AnalaizerClass.Format() (варіант 4).
    /// Тестові дані читаються з таблиці dbo.FormatTestData бази CalcTestsDb
    /// (створюється скриптом CreateTestDb.sql).
    /// </summary>
    [TestClass]
    public class FormatTests
    {
        // Рядок підключення до MS SQL Server. Для повного SQL Server змініть Data Source.
        private const string ConnectionString =
            @"Data Source=(localdb)\MSSQLLocalDB;Initial Catalog=CalcTestsDb;Integrated Security=True";

        private string _savedExpression;

        public TestContext TestContext { get; set; }

        [TestInitialize]
        public void SetUp()
        {
            _savedExpression = AnalaizerClass.expression;
        }

        [TestCleanup]
        public void TearDown()
        {
            AnalaizerClass.expression = _savedExpression;
        }

        /// <summary>
        /// Основний data-driven тест: кожен рядок таблиці FormatTestData - окремий запуск.
        /// </summary>
        [TestMethod]
        [DataSource("System.Data.SqlClient", ConnectionString, "FormatTestData", DataAccessMethod.Sequential)]
        public void Format_DataFromDatabase()
        {
            string name = TestContext.DataRow["TestName"].ToString();
            string input = TestContext.DataRow["Input"].ToString();
            int repeat = Convert.ToInt32(TestContext.DataRow["RepeatCount"]);

            string full = repeat == 1 ? input : string.Concat(Enumerable.Repeat(input, repeat));

            string expected = BuildExpected(TestContext.DataRow, full);

            AnalaizerClass.expression = full;
            string actual = AnalaizerClass.Format();

            // Для довгих рядків не друкуємо весь вираз у повідомленні
            Assert.AreEqual(expected, actual, "Test case: " + name);
        }

        private static string BuildExpected(System.Data.DataRow row, string fullInput)
        {
            object errorCodeValue = row["ErrorCode"];

            if (errorCodeValue != DBNull.Value)
            {
                string message = (string)typeof(ErrorsExpression)
                    .GetField(errorCodeValue.ToString())
                    .GetRawConstantValue();

                if (row["ErrorPosition"] != DBNull.Value)
                    message = ErrorsExpression.GetFullStringError(message, Convert.ToInt32(row["ErrorPosition"]));

                return "&" + message;
            }

            // NULL у ExpectedResult => очікується вхідний рядок без пробілів
            return row["ExpectedResult"] == DBNull.Value
                ? fullInput.Replace(" ", "")
                : row["ExpectedResult"].ToString();
        }

        // ---------- Тести, що не залежать від БД ----------

        [TestMethod]
        public void Format_RemovesSpacesFromStaticExpressionField()
        {
            AnalaizerClass.expression = " 1 + 2 ";

            AnalaizerClass.Format();

            Assert.AreEqual("1+2", AnalaizerClass.expression);
        }

        [TestMethod]
        public void Format_ErrorMessagesStartWithAmpersand()
        {
            AnalaizerClass.expression = "1+";

            string result = AnalaizerClass.Format();

            Assert.IsTrue(result.StartsWith("&"));
            Assert.AreEqual("&" + ErrorsExpression.ERROR_05, result);
        }

        [TestMethod]
        public void Format_ErrorWithPosition_ContainsPositionInBrackets()
        {
            AnalaizerClass.expression = "1a";

            string result = AnalaizerClass.Format();

            StringAssert.Contains(result, "<1>");
        }
    }
}
