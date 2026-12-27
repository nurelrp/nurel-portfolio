S="C:/Users/user/AppData/Local/Temp/claude/s/519289674109/scratchpad"; D="C:/Users/user/Desktop/nurel-portfolio/drafts"
for v in "$@"; do sed "s/a\.html/$v.html/g" "$D/board-a.html" > "$D/board-$v.html"
timeout 40 "/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --hide-scrollbars --allow-file-access-from-files --user-data-dir="$S/s$v" --window-size=1763,872 --timeout=5000 --screenshot="$D/variant-$v.png" "file:///$D/board-$v.html" 2>&1 | grep written & done; wait
