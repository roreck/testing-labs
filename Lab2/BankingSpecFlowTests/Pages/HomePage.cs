using OpenQA.Selenium;

namespace BankingSpecFlowTests.Pages
{
    /// <summary>Початкова сторінка: вибір Customer Login / Bank Manager Login.</summary>
    public class HomePage : BasePage
    {
        public const string Url = "https://www.globalsqa.com/angularJs-protractor/BankingProject/#/login";

        private static readonly By BankManagerLoginButton = By.CssSelector("button[ng-click='manager()']");

        public HomePage(IWebDriver driver) : base(driver) { }

        public HomePage Open()
        {
            Driver.Navigate().GoToUrl(Url);
            return this;
        }

        public ManagerPage LoginAsBankManager()
        {
            WaitVisible(BankManagerLoginButton).Click();
            return new ManagerPage(Driver);
        }
    }
}
