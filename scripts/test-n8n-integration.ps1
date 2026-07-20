$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $PSScriptRoot
$envFile = Join-Path $projectRoot ".env"
$apiKey = $null

Get-Content $envFile | ForEach-Object {
    if ($_ -match '^N8N_API_KEY=(.+)$') {
        $apiKey = $matches[1].Trim('"').Trim("'")
    }
}

if (-not $apiKey) {
    throw "N8N_API_KEY not found in .env"
}

$base = if ($env:AIFINDER_API_BASE_URL) { $env:AIFINDER_API_BASE_URL } else { "http://localhost:3000" }
$headers = @{
    "Content-Type" = "application/json"
    "x-api-key"    = $apiKey
}

function Invoke-Api {
    param(
        [string]$Name,
        [string]$Method,
        [string]$Path,
        [object]$Body = $null
    )

    $params = @{
        Uri             = "$base$Path"
        Method          = $Method
        Headers         = $headers
        ErrorAction     = "Stop"
    }

    if ($null -ne $Body) {
        $params.Body = ($Body | ConvertTo-Json -Depth 10 -Compress)
    }

    try {
        $response = Invoke-RestMethod @params
        return @{
            Name    = $Name
            Pass    = $true
            Response = $response
        }
    }
    catch {
        $message = $_.Exception.Message
        if ($_.ErrorDetails.Message) {
            $message = $_.ErrorDetails.Message
        }
        return @{
            Name  = $Name
            Pass  = $false
            Error = $message
        }
    }
}

Write-Output "=== n8n Integration Test (real Product Hunt tool) ==="
Write-Output ""

Write-Output "Fetching Product Hunt feed..."
$feedXml = (Invoke-WebRequest -Uri "https://www.producthunt.com/feed" -UseBasicParsing -Headers @{
    "User-Agent" = "AiFinderr-test/1.0"
    "Accept"     = "application/atom+xml"
}).Content

[xml]$feed = $feedXml
$entry = $feed.feed.entry | Where-Object {
    ($_.title + " " + $_.content.'#text') -match 'AI|GPT|LLM|agent|memory|assistant'
} | Select-Object -First 1

if (-not $entry) {
    throw "No AI-related Product Hunt entry found in feed."
}

$productHuntId = if ($entry.id -match 'Post/(\d+)') { $matches[1] } else { $entry.id }
$productUrl = $entry.link.href
$slug = if ($productUrl -match '/products/([^/?]+)') { $matches[1] } else {
    ($entry.title.ToLower() -replace '[^a-z0-9]+', '-').Trim('-')
}
$tagline = ($entry.content.'#text' -replace '<[^>]+>', ' ' -replace '\s+', ' ').Trim()

Write-Output "Using Product Hunt tool: $($entry.title) (ID: $productHuntId)"
Write-Output ""

$upsertBody = @{
    name             = [string]$entry.title
    slug             = $slug
    shortDescription = $tagline
    description      = $tagline
    websiteUrl       = $productUrl
    productHuntId    = [string]$productHuntId
    productHuntUrl   = $productUrl
    source           = "n8n"
    sourceUrl        = $productUrl
    status           = "active"
    tags             = @("product-hunt", "ai")
    aiSummary        = "$($entry.title) is an AI-related product from Product Hunt. $tagline"
    categories       = @("AI Tools", "Product Hunt")
    pricingModel     = "freemium"
}

$pricingBody = @{
    productHuntId = [string]$productHuntId
    slug          = $slug
    plans         = @(
        @{
            pricingModel = "freemium"
            planName     = "Free"
            price        = 0
            currency     = "USD"
            billingCycle = "monthly"
            features     = @("Core features", "Community support")
            isPopular    = $false
        },
        @{
            pricingModel = "subscription"
            planName     = "Pro"
            price        = 20
            currency     = "USD"
            billingCycle = "monthly"
            features     = @("Advanced features", "Priority support")
            isPopular    = $true
        }
    )
}

$releasesBody = @{
    productHuntId = [string]$productHuntId
    slug          = $slug
    releases      = @(
        @{
            version     = "1.0.0"
            title       = "Product Hunt launch"
            notes       = "Initial Product Hunt listing for $($entry.title)."
            releaseDate = (Get-Date).ToUniversalTime().ToString("o")
        }
    )
}

$results = @()

$countBefore = (Invoke-RestMethod -Uri "$base/api/tools?limit=100").data.pagination.total

$r1 = Invoke-Api -Name "Run 1: POST /api/tools/upsert (create)" -Method POST -Path "/api/tools/upsert" -Body $upsertBody
$results += [pscustomobject]@{
    Test   = $r1.Name
    Pass   = $r1.Pass -and $r1.Response.data.action -eq "created"
    Detail = if ($r1.Pass) { "action=$($r1.Response.data.action), id=$($r1.Response.data.tool.id)" } else { $r1.Error }
}

$r2 = Invoke-Api -Name "Run 1: POST /api/tools/pricing" -Method POST -Path "/api/tools/pricing" -Body $pricingBody
$results += [pscustomobject]@{
    Test   = $r2.Name
    Pass   = $r2.Pass -and $r2.Response.data.planCount -eq 2
    Detail = if ($r2.Pass) { "planCount=$($r2.Response.data.planCount)" } else { $r2.Error }
}

$r3 = Invoke-Api -Name "Run 1: POST /api/tools/releases" -Method POST -Path "/api/tools/releases" -Body $releasesBody
$results += [pscustomobject]@{
    Test   = $r3.Name
    Pass   = $r3.Pass -and $r3.Response.data.insertedCount -ge 1
    Detail = if ($r3.Pass) { "inserted=$($r3.Response.data.insertedCount), skipped=$($r3.Response.data.skippedCount)" } else { $r3.Error }
}

$tool = Invoke-RestMethod -Uri "$base/api/tools/$slug"
$categoryCount = @($tool.data.tool.categories).Count
$pricingCount = @($tool.data.tool.pricing).Count
$releaseCount = @($tool.data.tool.releaseNotes).Count

$results += [pscustomobject]@{
    Test   = "Verify tool in database"
    Pass   = $tool.success -and $tool.data.tool.productHuntId -eq [string]$productHuntId
    Detail = "categories=$categoryCount, pricing=$pricingCount, releases=$releaseCount"
}

$upsertUpdateBody = @{
    name             = [string]$entry.title
    slug             = $slug
    websiteUrl       = $productUrl
    productHuntId    = [string]$productHuntId
    shortDescription = "$tagline (updated by n8n integration test)"
    source           = "n8n"
    status           = "active"
}

$r4 = Invoke-Api -Name "Run 2: POST /api/tools/upsert (update)" -Method POST -Path "/api/tools/upsert" -Body $upsertUpdateBody
$results += [pscustomobject]@{
    Test   = $r4.Name
    Pass   = $r4.Pass -and $r4.Response.data.action -eq "updated"
    Detail = if ($r4.Pass) { "action=$($r4.Response.data.action)" } else { $r4.Error }
}

$r5 = Invoke-Api -Name "Run 2: POST /api/tools/releases (duplicate skip)" -Method POST -Path "/api/tools/releases" -Body $releasesBody
$results += [pscustomobject]@{
    Test   = $r5.Name
    Pass   = $r5.Pass -and $r5.Response.data.insertedCount -eq 0 -and $r5.Response.data.skippedCount -ge 1
    Detail = if ($r5.Pass) { "inserted=$($r5.Response.data.insertedCount), skipped=$($r5.Response.data.skippedCount)" } else { $r5.Error }
}

$countAfter = (Invoke-RestMethod -Uri "$base/api/tools?limit=100").data.pagination.total
$matchingTools = (Invoke-RestMethod -Uri "$base/api/tools?limit=100").data.tools | Where-Object { $_.productHuntId -eq [string]$productHuntId }

$results += [pscustomobject]@{
    Test   = "No duplicate rows"
    Pass   = @($matchingTools).Count -eq 1 -and $countAfter -eq ($countBefore + 1)
    Detail = "matchingTools=$(@($matchingTools).Count), totalBefore=$countBefore, totalAfter=$countAfter"
}

$results += [pscustomobject]@{
    Test   = "Categories linked correctly"
    Pass   = $categoryCount -ge 1
    Detail = (@($tool.data.tool.categories | ForEach-Object { $_.name }) -join ", ")
}

$results += [pscustomobject]@{
    Test   = "Pricing saved"
    Pass   = $pricingCount -eq 2
    Detail = "plans=$pricingCount"
}

$results += [pscustomobject]@{
    Test   = "Release notes saved"
    Pass   = $releaseCount -ge 1
    Detail = "releases=$releaseCount"
}

Write-Output "=== RESULTS ==="
$results | Format-Table -AutoSize

$failed = @($results | Where-Object { -not $_.Pass })
if ($failed.Count -gt 0) {
    Write-Output "FAILED: $($failed.Count) test(s)"
    exit 1
}

Write-Output "ALL TESTS PASSED"
exit 0
