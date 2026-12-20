using BoDi;
using OpenQA.Selenium;
using OpenQA.Selenium.Chrome;
using TechTalk.SpecFlow;

namespace BankingSpecFlowTests.Hooks
{
    [Binding]
    public class WebDriverHooks
    {
        private static int _scenarioNo =
            int.TryParse(System.Environment.GetEnvironmentVariable("SCENARIO_START"), out int n) ? n - 1 : 0;
        private readonly IObjectContainer _container;
        private readonly ScenarioContext _scenario;
        private IWebDriver _driver;

        public WebDriverHooks(IObjectContainer container, ScenarioContext scenario)
        {
            _container = container;
            _scenario = scenario;
        }

        [BeforeScenario]
        public void StartBrowser()
        {
            var options = new ChromeOptions();
            options.AddArgument("--window-size=1366,850");
            // options.AddArgument("--headless=new");   // розкоментуйте для запуску без вікна

            _driver = new ChromeDriver(options);   // Selenium Manager сам підбере chromedriver
            _container.RegisterInstanceAs<IWebDriver>(_driver);

            _scenarioNo++;
            StepScreenshots.Scenario = $"s{_scenarioNo}";
            StepScreenshots.Counter = 0;
        }

        /// <summary>Знімок екрана після кожного кроку сценарію (для звіту).</summary>
        [AfterStep]
        public void ScreenshotAfterStep()
        {
            var step = _scenario.StepContext.StepInfo;
            StepScreenshots.Take(_driver, $"{step.StepDefinitionType} {step.Text}");
        }

        [AfterScenario]
        public void StopBrowser()
        {
            _driver?.Quit();
            _driver?.Dispose();
        }
    }
}
