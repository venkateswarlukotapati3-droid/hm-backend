@echo off
echo Starting Hospital Management System...

:: Start Backend
start "HMS Backend" cmd /k "cd /d %~dp0hospital-management-backend && npm start"

:: Start Frontend
start "HMS Frontend" cmd /k "cd /d %~dp0hospital-management-frontend\react-app && npm run dev"

echo Both backend (http://localhost:5000) and frontend (http://localhost:5173) are launching!
