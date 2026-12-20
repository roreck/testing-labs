using System;
using System.IO;
using System.Text.RegularExpressions;
using OpenQA.Selenium;

namespace BankingSpecFlowTests.Hooks
{
    /// <summary>
    /// Знімки екрана браузера для звіту. Папка задається змінною середовища SCREENSHOTS_DIR
    /// (за замовчуванням — screenshots поруч із тестовою збіркою).
    /// </summary>
    public static class StepScreenshots
    {
        public static string Folder =>
            Environment.GetEnvironmentVariable("SCREENSHOTS_DIR")
            ?? Path.Combine(AppContext.BaseDirectory, "screenshots");

        public static string Scenario = "scenario";
        public static int Counter;

        public static void Take(IWebDriver driver, string what)
        {
            Directory.CreateDirectory(Folder);
            Counter++;
            string slug = Regex.Replace(what.ToLowerInvariant(), "[^a-z0-9]+", "_").Trim('_');
            if (slug.Length > 60) slug = slug.Substring(0, 60);
            string file = Path.Combine(Folder, $"{Scenario}_{Counter:00}_{slug}.png");
            ((ITakesScreenshot)driver).GetScreenshot().SaveAsFile(file);
            Console.WriteLine($"   [screenshot] {Path.GetFileName(file)}");
        }
    }
}
