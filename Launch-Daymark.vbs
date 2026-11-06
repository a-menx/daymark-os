' ==============================================================================
' Daymark Silent Desktop App Launcher
' Starts the production server in the background with ZERO visible terminal window,
' then launches Daymark in standalone frameless app mode (--app=http://localhost:4173)
' ==============================================================================
Option Explicit

Dim WshShell, FSO, ScriptDir, Port, AppUrl, BrowserPath, i, Started, ServeScript

Set WshShell = CreateObject("WScript.Shell")
Set FSO = CreateObject("Scripting.FileSystemObject")

ScriptDir = FSO.GetParentFolderName(WScript.ScriptFullName)
WshShell.CurrentDirectory = ScriptDir

Port = 4173
AppUrl = "http://localhost:" & CStr(Port)

' Function to test if local server is already running on port 4173
Function IsServerActive(url)
    On Error Resume Next
    Dim http
    Set http = CreateObject("MSXML2.ServerXMLHTTP.6.0")
    http.open "GET", url, False
    http.setTimeouts 400, 400, 400, 400
    http.send
    If Err.Number = 0 Then
        IsServerActive = True
    Else
        IsServerActive = False
    End If
    Set http = Nothing
    On Error GoTo 0
End Function

' Function to locate Microsoft Edge or Google Chrome executable
Function FindStandaloneBrowser()
    Dim paths(5), p
    paths(0) = WshShell.ExpandEnvironmentStrings("%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe")
    paths(1) = WshShell.ExpandEnvironmentStrings("%ProgramFiles%\Microsoft\Edge\Application\msedge.exe")
    paths(2) = WshShell.ExpandEnvironmentStrings("%ProgramFiles%\Google\Chrome\Application\chrome.exe")
    paths(3) = WshShell.ExpandEnvironmentStrings("%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe")
    paths(4) = WshShell.ExpandEnvironmentStrings("%LocalAppData%\Google\Chrome\Application\chrome.exe")
    paths(5) = WshShell.ExpandEnvironmentStrings("%LocalAppData%\Microsoft\Edge\Application\msedge.exe")

    For Each p In paths
        If FSO.FileExists(p) Then
            FindStandaloneBrowser = p
            Exit Function
        End If
    Next
    ' Fallback to system path resolution
    FindStandaloneBrowser = "msedge.exe"
End Function

' 1. Check if server is already running. If not, launch silent background process
If Not IsServerActive(AppUrl) Then
    ' Ensure production dist directory exists
    If Not FSO.FolderExists(ScriptDir & "\dist") Then
        ' Run build silently (0 = hidden window)
        WshShell.Run "cmd /c npm run build", 0, True
    End If

    ' Launch serve on port 4173 using node directly with window style 0 (Completely hidden, 0 console popup!)
    ServeScript = ScriptDir & "\node_modules\serve\build\main.js"
    If FSO.FileExists(ServeScript) Then
        WshShell.Run "cmd /c node """ & ServeScript & """ dist -l " & CStr(Port) & " -s", 0, False
    Else
        WshShell.Run "cmd /c npx serve dist -l " & CStr(Port) & " -s", 0, False
    End If

    ' Wait up to 6 seconds for the background server to respond
    Started = False
    For i = 1 To 24
        WScript.Sleep 250
        If IsServerActive(AppUrl) Then
            Started = True
            Exit For
        End If
    Next
End If

' 2. Launch Daymark in standalone native app window (frameless, no browser chrome)
BrowserPath = FindStandaloneBrowser()
WshShell.Run """" & BrowserPath & """ --app=" & AppUrl, 1, False

Set WshShell = Nothing
Set FSO = Nothing
