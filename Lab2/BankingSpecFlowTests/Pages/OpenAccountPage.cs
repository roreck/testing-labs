using System;
using OpenQA.Selenium;
using OpenQA.Selenium.Support.UI;

namespace BankingSpecFlowTests.Pages
{
    /// <summary>Форма "Open Account": клієнт, валюта, кнопка Process.</summary>
    public class OpenAccountPage : BasePage
    {
        private static readonly By CustomerSelect = By.Id("userSelect");
        private static readonly By CurrencySelect = By.Id("currency");
        private static readonly By ProcessButton = By.CssSelector("button[type='submit']");

        public OpenAccountPage(IWebDriver driver) : base(driver) { }

        public OpenAccountPage SelectCustomer(string fullName)
        {
            new SelectElement(WaitVisible(CustomerSelect)).SelectByText(fullName);
            return this;
        }

        public OpenAccountPage SelectCurrency(string currency)
        {
            new SelectElement(WaitVisible(CurrencySelect)).SelectByText(currency);
            return this;
        }

        /// <summary>
        /// Натискає Process, чекає на браузерний alert, повертає його текст і закриває його.
        /// </summary>
        public string ClickProcessAndReadAlert()
        {
            WaitVisible(ProcessButton).Click();

            IAlert alert = Wait.Until(d =>
            {
                try { return d.SwitchTo().Alert(); }
                catch (NoAlertPresentException) { return null; }
            });

            string text = alert.Text;
            alert.Accept();
            return text;
        }
    }
}
