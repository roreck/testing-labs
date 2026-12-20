@echo off
rem Open the test plan in JMeter GUI. Works from any folder.
cd /d "%~dp0"
for /d %%J in ("..\tools\jdk-21*") do set "JAVAW=%%~fJ\bin\javaw.exe"
start "" "%JAVAW%" -jar "..\tools\apache-jmeter-5.6.3\bin\ApacheJMeter.jar" -Jjmeter.laf=System -t espreso_test_plan.jmx
