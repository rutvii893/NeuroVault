@echo off
cd backend
echo Starting NeuroVault Backend on Port 8001...
"c:\Users\HP\AppData\Local\Programs\Python\Python313\python.exe" -m uvicorn main:app --reload --port 8001
pause
