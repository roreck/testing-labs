using System;
using System.Collections.Generic;
using System.Text.RegularExpressions;
using BankingSpecFlowTests.Hooks;
using BankingSpecFlowTests.Pages;
using NUnit.Framework;
using OpenQA.Selenium;
using TechTalk.SpecFlow;

namespace BankingSpecFlowTests.StepDefinitions
{
    [Binding]
    public class OpenAccountSteps
    {
        private readonly IWebDriver _driver;
        private ManagerPage _managerPage;
        private OpenAccountPage _openAccountPage;

        private string _lastAlert;
        private readonly List<string> _accountNumbers = new List<string>();

        public OpenAccountSteps(IWebDriver driver)
        {
            _driver = driver;
        }

        [Given(@"the bank manager is logged in")]
        public void GivenTheBankManagerIsLoggedIn()
        {
            _managerPage = new HomePage(_driver).Open().LoginAsBankManager();
            Assert.IsTrue(_managerPage.IsDisplayed(), "Manager page was not opened");
        }

        [When(@"the manager opens an account for customer ""(.*)"" in ""(.*)"" currency")]
        public void WhenTheManagerOpensAnAccount(string customer, string currency)
        {
            OpenAccount(customer, currency);
        }

        [When(@"the manager opens one more account for customer ""(.*)"" in ""(.*)"" currency")]
        public void WhenTheManagerOpensOneMoreAccount(string customer, string currency)
        {
            OpenAccount(customer, currency);
        }

        [Then(@"the message ""(.*)"" is shown")]
        public void ThenTheMessageIsShown(string expectedText)
        {
            StringAssert.Contains(expectedText, _lastAlert);
        }

        [Then(@"the new account number is listed for customer ""(.*)"" in the customers table")]
        public void ThenTheNewAccountNumberIsListed(string customer)
        {
            AssertAccountsListed(customer, _accountNumbers.GetRange(_accountNumbers.Count - 1, 1));
        }

        [Then(@"both new account numbers are different")]
        public void ThenBothNumbersAreDifferent()
        {
            Console.WriteLine($"   [check] account numbers: {string.Join(", ", _accountNumbers)}");
            Assert.AreEqual(2, _accountNumbers.Count);
            Assert.AreNotEqual(_accountNumbers[0], _accountNumbers[1]);
        }

        [Then(@"both new account numbers are listed for customer ""(.*)"" in the customers table")]
        public void ThenBothNumbersAreListed(string customer)
        {
            AssertAccountsListed(customer, _accountNumbers);
        }

        // ---------- допоміжні методи ----------

        private void OpenAccount(string customer, string currency)
        {
            _openAccountPage = _managerPage.GoToOpenAccount();
            _openAccountPage.SelectCustomer(customer).SelectCurrency(currency);
            StepScreenshots.Take(_driver, $"form filled {customer} {currency}");
            _lastAlert = _openAccountPage.ClickProcessAndReadAlert();
            Console.WriteLine($"   [alert] {_lastAlert}");

            // текст: "Account created successfully with account Number :1016"
            Match m = Regex.Match(_lastAlert, @"(\d+)\s*$");
            Assert.IsTrue(m.Success, "Account number not found in alert: " + _lastAlert);
            _accountNumbers.Add(m.Groups[1].Value);
        }

        private void AssertAccountsListed(string customer, IEnumerable<string> numbers)
        {
            CustomersPage customers = _managerPage.GoToCustomers();
            foreach (string number in numbers)
            {
                bool listed = customers.HasAccount(customer, number);
                Console.WriteLine($"   [check] account {number} listed for {customer}: {listed}");
                Assert.IsTrue(listed, $"Account {number} is not listed for {customer}");
            }
        }
    }
}
