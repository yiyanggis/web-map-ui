#Requires -RunAsAdministrator
<#
Opens TCP ports 5173-5183 in Windows Firewall so phones on the same
network can reach local dev servers started with --host.

  Open:   .\open-dev-ports.ps1
  Close:  .\open-dev-ports.ps1 -Remove

Applies to Private networks only, and only to devices on the local subnet.
#>
param([switch]$Remove)

$ErrorActionPreference = "Stop"
$name = "Web map dev ports 5173-5183"

# Clear any earlier copy so running the script twice does not add duplicates.
Get-NetFirewallRule -DisplayName $name -ErrorAction SilentlyContinue | Remove-NetFirewallRule

if ($Remove) {
    Write-Host "Closed: removed firewall rule '$name'."
    return
}

New-NetFirewallRule -DisplayName $name -Direction Inbound -Action Allow `
    -Protocol TCP -LocalPort "5173-5183" -Profile Private -RemoteAddress LocalSubnet | Out-Null
Write-Host "Opened TCP ports 5173-5183 on Private networks."

$public = Get-NetConnectionProfile | Where-Object NetworkCategory -eq "Public"
foreach ($network in $public) {
    Write-Warning "'$($network.Name)' ($($network.InterfaceAlias)) is set to Public, so the rule does not apply to it."
}
