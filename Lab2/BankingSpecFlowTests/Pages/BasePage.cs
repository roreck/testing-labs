using System;
using OpenQA.Selenium;
using OpenQA.Selenium.Support.UI;

namespace BankingSpecFlowTests.Pages
{
    /// <summary>Базовий Page Object: драйвер і явні очікування.</summary>
    public abstract class BasePage
    {
        protected readonly IWebDriver Driver;
        protected readonly WebDriverWait Wait;

        protected BasePage(IWebDriver driver)
        {
            Driver = driver;
            Wait = new WebDriverWait(driver, TimeSpan.FromSeconds(15));
        }

        protected IWebElement WaitVisible(By by)
        {
            return Wait.Until(d =>
            {
                try
                {
                    var el = d.FindElement(by);
                    return el.Displayed ? el : null;
                }
                catch (NoSuchElementException) { return null; }
                catch (StaleElementReferenceException) { return null; }
            });
        }
    }
}
