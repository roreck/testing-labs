using OpenQA.Selenium;

namespace BankingSpecFlowTests.Pages
{
    /// <summary>Сторінка менеджера: Add Customer / Open Account / Customers.</summary>
    public class ManagerPage : BasePage
    {
        private static readonly By OpenAccountTab = By.CssSelector("button[ng-click='openAccount()']");
        private static readonly By CustomersTab = By.CssSelector("button[ng-click='showCust()']");

        public ManagerPage(IWebDriver driver) : base(driver) { }

        public bool IsDisplayed()
        {
            return WaitVisible(OpenAccountTab).Displayed;
        }

        public OpenAccountPage GoToOpenAccount()
        {
            WaitVisible(OpenAccountTab).Click();
            return new OpenAccountPage(Driver);
        }

        public CustomersPage GoToCustomers()
        {
            WaitVisible(CustomersTab).Click();
            return new CustomersPage(Driver);
        }
    }
}
