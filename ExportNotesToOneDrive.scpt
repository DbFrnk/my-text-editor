tell application "Notes"
    set allNotes to every note
    set txt to ""
    
    repeat with n in allNotes
        set noteTitle to name of n
        set noteBody to body of n
        
        set noteFolder to "Uncategorized"
        try
            set noteContainer to container of n
            set noteFolder to name of noteContainer
            if noteFolder is missing value or noteFolder is "" then
                set noteFolder to "Uncategorized"
            end if
        on error
            try
                set noteAccount to account of n
                set noteFolder to name of noteAccount
            on error
                set noteFolder to "Uncategorized"
            end try
        end try
        
        set txt to txt & "---" & linefeed
        set txt to txt & "Title: " & noteTitle & linefeed
        set txt to txt & "Folder: " & noteFolder & linefeed
        set txt to txt & "---" & linefeed
        set txt to txt & noteBody & linefeed & linefeed
    end repeat
    
    set desktopFolder to (path to desktop folder as text)
    set exportFile to desktopFolder & "ExportedNotes.md"
    
    set fileRef to open for access exportFile with write permission
    set eof fileRef to 0
    write txt to fileRef
    close access fileRef
end tell

display notification "Notes exported to Desktop!"
