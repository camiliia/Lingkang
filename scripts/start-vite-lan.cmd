@echo off
cd /d "D:\Electronic Medical Record"
"C:\nvm4w\nodejs\node.exe" "D:\Electronic Medical Record\node_modules\vite\bin\vite.js" --host 0.0.0.0 > "D:\Electronic Medical Record\vite.log" 2> "D:\Electronic Medical Record\vite.err.log"
