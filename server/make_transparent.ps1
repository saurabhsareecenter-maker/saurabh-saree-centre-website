Add-Type -AssemblyName System.Drawing

$srcPath = 'C:\Users\OCN\.gemini\antigravity\brain\4f463b2f-9520-471a-aa32-005e12cf9a0b\.user_uploaded\media_1787249104817.png'
$outPath1 = 'c:\Users\OCN\eccomrcewebsite\public\whatsapp-transparent.png'
$outPath2 = 'c:\Users\OCN\eccomrcewebsite\server\uploads\whatsapp-transparent.png'

$bmp = [System.Drawing.Bitmap]::FromFile($srcPath)
$width = $bmp.Width
$height = $bmp.Height

$newBmp = New-Object System.Drawing.Bitmap($width, $height, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)

# Flood fill outer background starting from corners
$visited = New-Object 'bool[,]' $width, $height
$queue = New-Object System.Collections.Queue

# Enqueue all border pixels
for ($x = 0; $x -lt $width; $x++) {
    $queue.Enqueue([System.Drawing.Point]::new($x, 0))
    $queue.Enqueue([System.Drawing.Point]::new($x, $height - 1))
}
for ($y = 0; $y -lt $height; $y++) {
    $queue.Enqueue([System.Drawing.Point]::new(0, $y))
    $queue.Enqueue([System.Drawing.Point]::new($width - 1, $y))
}

# Process original pixels first into newBmp
for ($x = 0; $x -lt $width; $x++) {
    for ($y = 0; $y -lt $height; $y++) {
        $newBmp.SetPixel($x, $y, $bmp.GetPixel($x, $y))
    }
}

# Flood fill to clear background outer pixels
while ($queue.Count -gt 0) {
    $pt = $queue.Dequeue()
    $px = $pt.X
    $py = $pt.Y

    if ($px -lt 0 -or $px -ge $width -or $py -lt 0 -or $py -ge $height) { continue }
    if ($visited[$px, $py]) { continue }
    $visited[$px, $py] = $true

    $c = $bmp.GetPixel($px, $py)

    # Check if pixel belongs to outer checkerboard (white / light grey)
    # The green logo is vibrant green (R < 100, G > 150, B < 150)
    # Background pixels have R > 150, G > 150, B > 150
    if ($c.G -gt 130 -and $c.R -gt 130 -and $c.B -gt 130) {
        $newBmp.SetPixel($px, $py, [System.Drawing.Color]::Transparent)

        # Add 4 neighbors
        $queue.Enqueue([System.Drawing.Point]::new($px + 1, $py))
        $queue.Enqueue([System.Drawing.Point]::new($px - 1, $py))
        $queue.Enqueue([System.Drawing.Point]::new($px, $py + 1))
        $queue.Enqueue([System.Drawing.Point]::new($px, $py - 1))
    }
}

$bmp.Dispose()
$newBmp.Save($outPath1, [System.Drawing.Imaging.ImageFormat]::Png)
$newBmp.Save($outPath2, [System.Drawing.Imaging.ImageFormat]::Png)
$newBmp.Dispose()

Write-Host '✓ Successfully converted WhatsApp PNG background to true transparent PNG!'
