@echo off
rem Full JMeter CLI run + HTML report. Works from any folder.
setlocal
cd /d "%~dp0"
for /d %%J in ("..\tools\jdk-21*") do set "JAVA=%%~fJ\bin\java.exe"
set "JMETER=..\tools\apache-jmeter-5.6.3\bin\ApacheJMeter.jar"
for /f %%T in ('powershell -NoProfile -Command "Get-Date -Format yyyyMMdd_HHmmss"') do set "TS=%%T"
set "OUT=runs\%TS%"
mkdir "%OUT%"
echo Testing espreso.tv (about 3.5 min). Results: Lab4\%OUT%
"%JAVA%" -jar "%JMETER%" -n -t espreso_test_plan.jmx -l "%OUT%\results.jtl" -j "%OUT%\jmeter.log" -Jjmeter.reportgenerator.overall_granularity=5000 -e -o "%OUT%\report" %*
if exist "%OUT%\report\index.html" (
  call "%~dp0show_report.cmd" "%OUT%\report"
) else (
  echo Report was not created, see %OUT%\jmeter.log
  pause
)
endlocal
