@echo off
rem Show a JMeter HTML report through a local web server (charts do not load from file://).
rem No argument: latest run in runs\, otherwise Lab4\report. Or pass a report folder.
setlocal
cd /d "%~dp0"
set "REP=%~1"
if not defined REP for /f "delims=" %%D in ('dir /b /ad /on runs 2^>nul') do if exist "runs\%%D\report\index.html" set "REP=runs\%%D\report"
if not defined REP set "REP=report"
echo Report: Lab4\%REP%
echo Close this window to stop the server.
node "..\tools\serve.js" "%REP%" 8765 open
if errorlevel 1 pause
endlocal
