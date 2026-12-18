Unicode true
ManifestDPIAware true
!define APPNAME "Ensar Asistan"
!define ESKIAD "Ensar İş Takip"
!define EXE "Ensar Is Takip.exe"
!define VERSION "1.38.10"
!define AUMID "com.ensarmakina.istakip"
!define UNKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\EnsarIsTakip"
!addplugindir /x86-unicode "/root/.cache/electron-builder/nsis/nsis-resources-3.4.1/plugins/x86-unicode"

Name "${APPNAME}"
Caption "${APPNAME} ${VERSION} Kurulumu"
OutFile "../dist/Ensar-Asistan-Kurulum-${VERSION}.exe"
InstallDir "$LOCALAPPDATA\Programs\EnsarIsTakip"
RequestExecutionLevel user
SetCompressor /SOLID lzma
SetCompressorDictSize 64
BrandingText "Ensar Makina"
VIProductVersion "${VERSION}.0"
VIAddVersionKey /LANG=1055 "ProductName" "${APPNAME}"
VIAddVersionKey /LANG=1055 "CompanyName" "Ensar Makina"
VIAddVersionKey /LANG=1055 "FileDescription" "${APPNAME} Kurulumu"
VIAddVersionKey /LANG=1055 "FileVersion" "${VERSION}"
VIAddVersionKey /LANG=1055 "LegalCopyright" "Ensar Makina"

!include "MUI2.nsh"
!define MUI_ICON "icon.ico"
!define MUI_UNICON "icon.ico"
!define MUI_WELCOMEFINISHPAGE_BITMAP "karsilama.bmp"
!define MUI_UNWELCOMEFINISHPAGE_BITMAP "karsilama.bmp"
!define MUI_HEADERIMAGE
!define MUI_HEADERIMAGE_RIGHT
!define MUI_HEADERIMAGE_BITMAP "baslik.bmp"
!define MUI_HEADERIMAGE_UNBITMAP "baslik.bmp"
!define MUI_ABORTWARNING
!define MUI_WELCOMEPAGE_TITLE "${APPNAME} kuruluyor"
!define MUI_WELCOMEPAGE_TEXT "Ensar Makina iş takip ve asistan programı bilgisayarına kurulacak.$\r$\n$\r$\nProgram açıksa kurulum sırasında kapatılır. Mevcut görevlerin, notların ve kayıtların silinmez.$\r$\n$\r$\nDevam etmek için İleri'ye tıkla."
!define MUI_FINISHPAGE_TITLE "Kurulum tamamlandı"
!define MUI_FINISHPAGE_TEXT "${APPNAME} kuruldu. Masaüstünde ve Başlat menüsünde kısayolu var.$\r$\n$\r$\nPencereyi kapatınca program saatin yanındaki sarı E simgesinde çalışmaya ve bildirim göndermeye devam eder."
!define MUI_FINISHPAGE_RUN "$INSTDIR\${EXE}"
!define MUI_FINISHPAGE_RUN_TEXT "${APPNAME} programını şimdi başlat"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Turkish"

Function KapatProgram
  nsProcess::_FindProcess "${EXE}"
  Pop $R0
  StrCmp $R0 0 0 bitti
  DetailPrint "Çalışan program kapatılıyor..."
  nsProcess::_KillProcess "${EXE}"
  Pop $R0
  Sleep 1500
  bitti:
FunctionEnd

Section "Kur"
  SetShellVarContext current
  Call KapatProgram
  RMDir /r "$INSTDIR\resources"
  RMDir /r "$INSTDIR\locales"
  SetOutPath "$INSTDIR"
  File /r "../dist/win-unpacked/*.*"
  File "icon.ico"
  WriteUninstaller "$INSTDIR\Kaldir.exe"

  Delete "$SMPROGRAMS\${ESKIAD}.lnk"
  Delete "$DESKTOP\${ESKIAD}.lnk"
  CreateShortCut "$SMPROGRAMS\${APPNAME}.lnk" "$INSTDIR\${EXE}" "" "$INSTDIR\icon.ico" 0
  WinShell::SetLnkAUMI "$SMPROGRAMS\${APPNAME}.lnk" "${AUMID}"
  CreateShortCut "$DESKTOP\${APPNAME}.lnk" "$INSTDIR\${EXE}" "" "$INSTDIR\icon.ico" 0
  WinShell::SetLnkAUMI "$DESKTOP\${APPNAME}.lnk" "${AUMID}"

  WriteRegStr HKCU "Software\Classes\ensarasistan" "" "URL:Ensar Asistan"
  WriteRegStr HKCU "Software\Classes\ensarasistan" "URL Protocol" ""
  WriteRegStr HKCU "Software\Classes\ensarasistan\shell\open\command" "" '"$INSTDIR\${EXE}" "%1"'
  WriteRegStr HKCU "Software\Classes\.ensar" "" "EnsarIsTakip.Guncelleme"
  WriteRegStr HKCU "Software\Classes\EnsarIsTakip.Guncelleme" "" "Ensar Asistan güncellemesi"
  WriteRegStr HKCU "Software\Classes\EnsarIsTakip.Guncelleme\DefaultIcon" "" "$INSTDIR\icon.ico"
  WriteRegStr HKCU "Software\Classes\EnsarIsTakip.Guncelleme\shell\open\command" "" '"$INSTDIR\${EXE}" "%1"'

  WriteRegStr HKCU "${UNKEY}" "DisplayName" "${APPNAME}"
  WriteRegStr HKCU "${UNKEY}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${UNKEY}" "Publisher" "Ensar Makina"
  WriteRegStr HKCU "${UNKEY}" "DisplayIcon" "$INSTDIR\icon.ico"
  WriteRegStr HKCU "${UNKEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${UNKEY}" "UninstallString" '"$INSTDIR\Kaldir.exe"'
  WriteRegDWORD HKCU "${UNKEY}" "NoModify" 1
  WriteRegDWORD HKCU "${UNKEY}" "NoRepair" 1
  System::Call 'shell32::SHChangeNotify(i 0x08000000, i 0, i 0, i 0)'
  IfSilent 0 +2
    Exec '"$INSTDIR\${EXE}"'
SectionEnd

Section "Uninstall"
  SetShellVarContext current
  nsProcess::_KillProcess "${EXE}"
  Pop $R0
  Sleep 1500
  Delete "$SMPROGRAMS\${APPNAME}.lnk"
  Delete "$DESKTOP\${APPNAME}.lnk"
  Delete "$SMPROGRAMS\${ESKIAD}.lnk"
  Delete "$DESKTOP\${ESKIAD}.lnk"
  DeleteRegKey HKCU "Software\Classes\.ensar"
  DeleteRegKey HKCU "Software\Classes\ensarasistan"
  DeleteRegKey HKCU "Software\Classes\EnsarIsTakip.Guncelleme"
  DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "${AUMID}"
  DeleteRegKey HKCU "${UNKEY}"
  RMDir /r "$INSTDIR"
  System::Call 'shell32::SHChangeNotify(i 0x08000000, i 0, i 0, i 0)'
  MessageBox MB_OK "Program kaldırıldı. Kayıtların Belgeler\Ensar Is Takip klasöründe duruyor, silinmedi."
SectionEnd
