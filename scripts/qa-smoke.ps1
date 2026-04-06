param(
  [string]$StorefrontUrl = "http://localhost:3000",
  [string]$BackendUrl = "http://localhost:9000",
  [string]$PublishableKey = ""
)

$ErrorActionPreference = "Stop"

function Write-CheckResult {
  param(
    [string]$Label,
    [bool]$Success,
    [string]$Detail
  )

  if ($Success) {
    Write-Host "[PASS] $Label - $Detail" -ForegroundColor Green
  } else {
    Write-Host "[FAIL] $Label - $Detail" -ForegroundColor Red
  }
}

function Test-Endpoint {
  param(
    [string]$Label,
    [string]$Url,
    [int[]]$ExpectedStatusCodes = @(200),
    [hashtable]$Headers = @{}
  )

  try {
    $response = Invoke-WebRequest -UseBasicParsing -Uri $Url -Headers $Headers
    $success = $ExpectedStatusCodes -contains [int]$response.StatusCode
    Write-CheckResult -Label $Label -Success $success -Detail "HTTP $($response.StatusCode)"
    return $success
  } catch {
    $statusCode = $_.Exception.Response.StatusCode.value__
    $success = $ExpectedStatusCodes -contains [int]$statusCode
    Write-CheckResult -Label $Label -Success $success -Detail "HTTP $statusCode"
    return $success
  }
}

function Test-StorefrontAddressFlow {
  param(
    [string]$BaseUrl
  )

  try {
    $session = New-Object Microsoft.PowerShell.Commands.WebRequestSession
    $email = "smoke.$([DateTimeOffset]::UtcNow.ToUnixTimeSeconds())@example.com"
    $password = "SmokeTest123!"

    $registerBody = @{
      firstName = "Smoke"
      lastName = "Tester"
      email = $email
      password = $password
      phone = "05050000000"
    } | ConvertTo-Json

    Invoke-RestMethod -Method Post -Uri "$BaseUrl/api/auth/register" -WebSession $session -ContentType "application/json" -Body $registerBody | Out-Null
    $sessionBefore = Invoke-RestMethod -Method Get -Uri "$BaseUrl/api/auth/session" -WebSession $session

    $createBody = @{
      label = "Ev"
      firstName = "Smoke"
      lastName = "Tester"
      phone = "05050000000"
      address1 = "Test Sokak 1"
      city = "Diyarbakir"
      province = "Yenisehir"
      postalCode = "21000"
      countryCode = "tr"
      isDefaultShipping = $true
      isDefaultBilling = $true
    } | ConvertTo-Json

    $createResponse = Invoke-RestMethod -Method Post -Uri "$BaseUrl/api/account/addresses" -WebSession $session -ContentType "application/json" -Body $createBody
    $addressId = $createResponse.addresses[0].id

    $updateBody = @{
      label = "Ev Guncel"
      firstName = "Smoke"
      lastName = "Tester"
      phone = "05051111111"
      address1 = "Test Sokak 99"
      city = "Diyarbakir"
      province = "Baglar"
      postalCode = "21100"
      countryCode = "tr"
      isDefaultShipping = $true
      isDefaultBilling = $true
    } | ConvertTo-Json

    $updateResponse = Invoke-RestMethod -Method Put -Uri "$BaseUrl/api/account/addresses/$addressId" -WebSession $session -ContentType "application/json" -Body $updateBody
    $sessionAfter = Invoke-RestMethod -Method Get -Uri "$BaseUrl/api/auth/session" -WebSession $session
    $persisted = $sessionAfter.customer.addresses | Where-Object { $_.id -eq $addressId } | Select-Object -First 1

    $success = (
      [bool]$sessionBefore.authenticated -and
      @($createResponse.addresses).Count -ge 1 -and
      $updateResponse.addresses[0].address1 -eq "Test Sokak 99" -and
      $persisted.address1 -eq "Test Sokak 99" -and
      $persisted.province -eq "Baglar" -and
      $persisted.phone -eq "05051111111"
    )

    Write-CheckResult -Label "Storefront adres kaliciligi" -Success $success -Detail $email
    return $success
  } catch {
    Write-CheckResult -Label "Storefront adres kaliciligi" -Success $false -Detail $_.Exception.Message
    return $false
  }
}

function Test-MedusaCheckoutFlow {
  param(
    [string]$BaseUrl,
    [string]$Key
  )

  try {
    $headers = @{
      "x-publishable-api-key" = $Key
      "Content-Type" = "application/json"
    }

    $regionsResponse = Invoke-RestMethod -Method Get -Uri "$BaseUrl/store/regions?limit=1" -Headers $headers
    $regionId = $regionsResponse.regions[0].id

    $productsResponse = Invoke-RestMethod -Method Get -Uri "$BaseUrl/store/products?limit=1&fields=id,title,*variants.id" -Headers $headers
    $variantId = $productsResponse.products[0].variants[0].id

    $cartResponse = Invoke-RestMethod -Method Post -Uri "$BaseUrl/store/carts" -Headers $headers -Body (@{} | ConvertTo-Json)
    $cartId = $cartResponse.cart.id

    Invoke-RestMethod -Method Post -Uri "$BaseUrl/store/carts/$cartId/line-items" -Headers $headers -Body (@{ variant_id = $variantId; quantity = 1 } | ConvertTo-Json) | Out-Null

    Invoke-RestMethod -Method Post -Uri "$BaseUrl/store/carts/$cartId" -Headers $headers -Body (@{
      email = "checkout.smoke@example.com"
      shipping_address = @{
        first_name = "Smoke"
        last_name = "Tester"
        address_1 = "Test Sokak 99"
        city = "Diyarbakir"
        postal_code = "21100"
        country_code = "tr"
        province = "Baglar"
        phone = "05051111111"
      }
      billing_address = @{
        first_name = "Smoke"
        last_name = "Tester"
        address_1 = "Test Sokak 99"
        city = "Diyarbakir"
        postal_code = "21100"
        country_code = "tr"
        province = "Baglar"
        phone = "05051111111"
      }
    } | ConvertTo-Json -Depth 6) | Out-Null

    $shippingOptionsResponse = Invoke-RestMethod -Method Get -Uri "$BaseUrl/store/shipping-options?cart_id=$cartId" -Headers $headers
    $shippingOptionId = $shippingOptionsResponse.shipping_options[0].id

    Invoke-RestMethod -Method Post -Uri "$BaseUrl/store/carts/$cartId/shipping-methods" -Headers $headers -Body (@{ option_id = $shippingOptionId } | ConvertTo-Json) | Out-Null

    $paymentProvidersResponse = Invoke-RestMethod -Method Get -Uri "$BaseUrl/store/payment-providers?region_id=$regionId" -Headers $headers
    $paymentProviderId = ($paymentProvidersResponse.payment_providers | Where-Object { $_.is_enabled -ne $false } | Select-Object -First 1).id

    $paymentCollectionResponse = Invoke-RestMethod -Method Post -Uri "$BaseUrl/store/payment-collections" -Headers $headers -Body (@{ cart_id = $cartId } | ConvertTo-Json)
    $paymentCollectionId = $paymentCollectionResponse.payment_collection.id

    Invoke-RestMethod -Method Post -Uri "$BaseUrl/store/payment-collections/$paymentCollectionId/payment-sessions" -Headers $headers -Body (@{ provider_id = $paymentProviderId } | ConvertTo-Json) | Out-Null
    $completionResponse = Invoke-RestMethod -Method Post -Uri "$BaseUrl/store/carts/$cartId/complete" -Headers $headers -Body (@{} | ConvertTo-Json)

    $success = $completionResponse.type -eq "order" -and [bool]$completionResponse.order.id
    $detail = if ($success) { $completionResponse.order.id } else { $completionResponse.error.message }

    Write-CheckResult -Label "Medusa cart ve checkout" -Success $success -Detail $detail
    return $success
  } catch {
    Write-CheckResult -Label "Medusa cart ve checkout" -Success $false -Detail $_.Exception.Message
    return $false
  }
}

$passCount = 0
$failCount = 0
$authHeaders = @{}

if ($PublishableKey) {
  $authHeaders["x-publishable-api-key"] = $PublishableKey
}

$checks = @(
  @{ Label = "Backend health"; Url = "$BackendUrl/health"; Status = @(200); Headers = @{} },
  @{ Label = "Storefront ana sayfa"; Url = "$StorefrontUrl/"; Status = @(200); Headers = @{} },
  @{ Label = "Storefront urunler"; Url = "$StorefrontUrl/urunler"; Status = @(200); Headers = @{} },
  @{ Label = "Storefront kategori"; Url = "$StorefrontUrl/kategori/peynir"; Status = @(200); Headers = @{} },
  @{ Label = "Storefront urun detay"; Url = "$StorefrontUrl/urun/kocer-peyniri"; Status = @(200); Headers = @{} },
  @{ Label = "Storefront giris"; Url = "$StorefrontUrl/giris"; Status = @(200); Headers = @{} },
  @{ Label = "Storefront sepet"; Url = "$StorefrontUrl/sepet"; Status = @(200); Headers = @{} },
  @{ Label = "Storefront odeme"; Url = "$StorefrontUrl/odeme"; Status = @(200); Headers = @{} },
  @{ Label = "Robots"; Url = "$StorefrontUrl/robots.txt"; Status = @(200); Headers = @{} },
  @{ Label = "Sitemap"; Url = "$StorefrontUrl/sitemap.xml"; Status = @(200); Headers = @{} },
  @{ Label = "Auth session"; Url = "$StorefrontUrl/api/auth/session"; Status = @(200); Headers = @{} }
)

if ($PublishableKey) {
  $checks += @(
    @{ Label = "Store settings"; Url = "$BackendUrl/store/storefront/settings/header"; Status = @(200); Headers = $authHeaders },
    @{ Label = "Store pages"; Url = "$BackendUrl/store/storefront/pages/hakkimizda"; Status = @(200); Headers = $authHeaders },
    @{ Label = "Catalog"; Url = "$BackendUrl/store/storefront/catalog"; Status = @(200); Headers = $authHeaders },
    @{ Label = "News"; Url = "$BackendUrl/store/storefront/news"; Status = @(200); Headers = $authHeaders }
  )
}

foreach ($check in $checks) {
  $success = Test-Endpoint -Label $check.Label -Url $check.Url -ExpectedStatusCodes $check.Status -Headers $check.Headers

  if ($success) {
    $passCount += 1
  } else {
    $failCount += 1
  }
}

$addressFlowSuccess = Test-StorefrontAddressFlow -BaseUrl $StorefrontUrl
if ($addressFlowSuccess) {
  $passCount += 1
} else {
  $failCount += 1
}

if ($PublishableKey) {
  $checkoutFlowSuccess = Test-MedusaCheckoutFlow -BaseUrl $BackendUrl -Key $PublishableKey
  if ($checkoutFlowSuccess) {
    $passCount += 1
  } else {
    $failCount += 1
  }
}

Write-Host ""
Write-Host "Smoke test ozeti: $passCount basarili / $failCount basarisiz" -ForegroundColor Cyan

if ($failCount -gt 0) {
  exit 1
}
