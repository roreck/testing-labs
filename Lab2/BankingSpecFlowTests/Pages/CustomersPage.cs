using System;
using System.Linq;
using OpenQA.Selenium;

namespace BankingSpecFlowTests.Pages
{
    /// <summary>Таблиця клієнтів (Customers): ім'я, прізвище, поштовий код, номери рахунків.</summary>
    public class CustomersPage : BasePage
    {
        public CustomersPage(IWebDriver driver) : base(driver) { }

        /// <summary>Повертає текст колонки "Account Number" для клієнта (номери через пробіл).</summary>
        public string GetAccountNumbers(string firstName, string lastName)
        {
            By accountCell = By.XPath(
                $"//table//tbody//tr[td[1][normalize-space()='{firstName}'] and td[2][normalize-space()='{lastName}']]/td[4]");

            return WaitVisible(accountCell).Text.Trim();
        }

        public bool HasAccount(string fullName, string accountNumber)
        {
            string[] parts = fullName.Split(new[] { ' ' }, 2);
            string numbers = GetAccountNumbers(parts[0], parts[1]);
            return numbers.Split(new[] { ' ' }, StringSplitOptions.RemoveEmptyEntries).Contains(accountNumber);
        }
    }
}
