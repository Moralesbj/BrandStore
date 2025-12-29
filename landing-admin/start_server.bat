@echo off
echo Iniciando Servidor Local para BrandStore...
echo.
echo ---------------------------------------------------
echo  IMPORTANTE: No cierres esta ventana negra.
echo  Abre tu navegador en: http://localhost:8000
echo ---------------------------------------------------
echo.
python -m http.server 8000
pause
