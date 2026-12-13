; Custom NSIS install hook (electron-builder: build.nsis.include).
; Runs after the Start-menu/Desktop shortcuts have been created.
; Force Explorer to drop its cached Electron icon for the app executable
; (stale cache from a previous install at the same path): recreate the
; shortcuts and clear the icon cache.
!macro customInstall
  ${if} ${FileExists} "$newDesktopLink"
    Delete "$newDesktopLink"
    CreateShortCut "$newDesktopLink" "$appExe" "" "$appExe" 0 "" "" "${APP_DESCRIPTION}"
    WinShell::SetLnkAUMI "$newDesktopLink" "${APP_ID}"
  ${endif}
  ${if} ${FileExists} "$newStartMenuLink"
    Delete "$newStartMenuLink"
    CreateShortCut "$newStartMenuLink" "$appExe" "" "$appExe" 0 "" "" "${APP_DESCRIPTION}"
    WinShell::SetLnkAUMI "$newStartMenuLink" "${APP_ID}"
  ${endif}
  ExecWait '"$WINDIR\system32\ie4uinit.exe" -ClearIconCache' $0
!macroend
