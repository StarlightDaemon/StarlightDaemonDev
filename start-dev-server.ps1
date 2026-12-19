# Serve unchanged files so the preview respects the production content policy.
$ErrorActionPreference = 'Stop'
foreach ($name in 'py', 'python3', 'python') {
    $command = Get-Command $name -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
    if (-not $command) { continue }

    $options = @('-I')
    if ($name -eq 'py') { $options = @('-3', '-I') }
    try {
        & $command.Source @options -c 'import sys, http.server; sys.exit(sys.version_info < (3, 7))' 2>$null
        if ($LASTEXITCODE -ne 0) { continue }
    } catch {
        # An installed launcher or app alias may have no working interpreter.
        continue
    }
    Write-Host 'Starting http://127.0.0.1:8080 - refresh after edits; Ctrl+C stops the server.'
    & $command.Source @options -m http.server 8080 --bind 127.0.0.1 --directory $PSScriptRoot
    exit $LASTEXITCODE
}
throw 'Python 3.7 or newer is required to run the local preview. Make py, python3 or python available on PATH.'
