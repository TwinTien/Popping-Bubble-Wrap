@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo Kết nối điện thoại và máy tính vào cùng mạng Wi-Fi.
echo Quét mã QR hoặc mở đường dẫn LAN. Giữ cửa sổ này khi chơi.
echo Nhấn Ctrl+C để tắt máy chủ.
node tools\serve.mjs --lan
if errorlevel 1 pause
