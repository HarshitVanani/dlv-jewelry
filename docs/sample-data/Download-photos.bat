@echo off
setlocal
cd /d "%~dp0"
echo Downloading 17 free Unsplash photos for the DLV sample sheet...
if not exist DLV-photos mkdir DLV-photos
curl.exe -sSL --fail -o "DLV-photos\DLV-R-301.jpg" "https://images.unsplash.com/photo-1499899833954-5ecd9439d17f?fm=jpg&q=85&w=1600" && echo   ok  DLV-R-301.jpg || echo   FAILED  DLV-R-301.jpg
curl.exe -sSL --fail -o "DLV-photos\DLV-R-302.jpg" "https://images.unsplash.com/photo-1598560917807-1bae44bd2be8?fm=jpg&q=85&w=1600" && echo   ok  DLV-R-302.jpg || echo   FAILED  DLV-R-302.jpg
curl.exe -sSL --fail -o "DLV-photos\DLV-R-303.jpg" "https://images.unsplash.com/photo-1605100804567-1ffe942b5cd6?fm=jpg&q=85&w=1600" && echo   ok  DLV-R-303.jpg || echo   FAILED  DLV-R-303.jpg
curl.exe -sSL --fail -o "DLV-photos\DLV-R-304.jpg" "https://images.unsplash.com/photo-1587947330318-88fcd9055420?fm=jpg&q=85&w=1600" && echo   ok  DLV-R-304.jpg || echo   FAILED  DLV-R-304.jpg
curl.exe -sSL --fail -o "DLV-photos\DLV-R-305.jpg" "https://images.unsplash.com/photo-1793054515168-de083df1b024?fm=jpg&q=85&w=1600" && echo   ok  DLV-R-305.jpg || echo   FAILED  DLV-R-305.jpg
curl.exe -sSL --fail -o "DLV-photos\DLV-E-401.jpg" "https://images.unsplash.com/photo-1588444650733-d0767b753fc8?fm=jpg&q=85&w=1600" && echo   ok  DLV-E-401.jpg || echo   FAILED  DLV-E-401.jpg
curl.exe -sSL --fail -o "DLV-photos\DLV-E-402.jpg" "https://images.unsplash.com/photo-1787520309842-6a8e4b7cdd7f?fm=jpg&q=85&w=1600" && echo   ok  DLV-E-402.jpg || echo   FAILED  DLV-E-402.jpg
curl.exe -sSL --fail -o "DLV-photos\DLV-E-403.jpg" "https://images.unsplash.com/photo-1769151591224-2eee6793b885?fm=jpg&q=85&w=1600" && echo   ok  DLV-E-403.jpg || echo   FAILED  DLV-E-403.jpg
curl.exe -sSL --fail -o "DLV-photos\DLV-E-404.jpg" "https://images.unsplash.com/photo-1782224743942-fbe4cdf2ce6b?fm=jpg&q=85&w=1600" && echo   ok  DLV-E-404.jpg || echo   FAILED  DLV-E-404.jpg
curl.exe -sSL --fail -o "DLV-photos\DLV-E-405.jpg" "https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?fm=jpg&q=85&w=1600" && echo   ok  DLV-E-405.jpg || echo   FAILED  DLV-E-405.jpg
curl.exe -sSL --fail -o "DLV-photos\DLV-E-406.jpg" "https://images.unsplash.com/photo-1727990865600-91f8cb8b0168?fm=jpg&q=85&w=1600" && echo   ok  DLV-E-406.jpg || echo   FAILED  DLV-E-406.jpg
curl.exe -sSL --fail -o "DLV-photos\DLV-B-501.jpg" "https://images.unsplash.com/photo-1611598935678-c88dca238fce?fm=jpg&q=85&w=1600" && echo   ok  DLV-B-501.jpg || echo   FAILED  DLV-B-501.jpg
curl.exe -sSL --fail -o "DLV-photos\DLV-B-502.jpg" "https://images.unsplash.com/photo-1690175867343-2af70ea57537?fm=jpg&q=85&w=1600" && echo   ok  DLV-B-502.jpg || echo   FAILED  DLV-B-502.jpg
curl.exe -sSL --fail -o "DLV-photos\DLV-B-503.jpg" "https://images.unsplash.com/photo-1758995116383-f51775896add?fm=jpg&q=85&w=1600" && echo   ok  DLV-B-503.jpg || echo   FAILED  DLV-B-503.jpg
curl.exe -sSL --fail -o "DLV-photos\DLV-P-601.jpg" "https://images.unsplash.com/photo-1598560917505-59a3ad559071?fm=jpg&q=85&w=1600" && echo   ok  DLV-P-601.jpg || echo   FAILED  DLV-P-601.jpg
curl.exe -sSL --fail -o "DLV-photos\DLV-P-602.jpg" "https://images.unsplash.com/photo-1773832190768-b4c4667ceeb4?fm=jpg&q=85&w=1600" && echo   ok  DLV-P-602.jpg || echo   FAILED  DLV-P-602.jpg
curl.exe -sSL --fail -o "DLV-photos\DLV-P-602-2.jpg" "https://images.unsplash.com/photo-1771515411694-57fb626159d1?fm=jpg&q=85&w=1600" && echo   ok  DLV-P-602-2.jpg || echo   FAILED  DLV-P-602-2.jpg
cd DLV-photos
if exist ..\DLV-photos.zip del ..\DLV-photos.zip
tar.exe -a -cf ..\DLV-photos.zip *.jpg
cd ..
echo.
echo Done. Upload DLV-sample-stock.xlsx and DLV-photos.zip on the Import page.
pause
