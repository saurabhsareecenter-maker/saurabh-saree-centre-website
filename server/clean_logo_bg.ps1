Add-Type -AssemblyName System.Drawing

$srcPath = 'C:\Users\OCN\.gemini\antigravity\brain\4f463b2f-9520-471a-aa32-005e12cf9a0b\.user_uploaded\media_1787167202944.png'
$outPath1 = 'c:\Users\OCN\eccomrcewebsite\public\saurabh-saree-logo.png'
$outPath2 = 'c:\Users\OCN\eccomrcewebsite\server\uploads\saurabh-saree-logo.png'

$bmp = [System.Drawing.Bitmap]::FromFile($srcPath)
$width = $bmp.Width
$height = $bmp.Height

$newBmp = New-Object System.Drawing.Bitmap($width, $height, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)

# Flood fill outer white background starting from corners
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

# Copy original pixels to newBmp
for ($x = 0; $x -lt $width; $x++) {
    for ($y = 0; $y -lt $height; $y++) {
        $newBmp.SetPixel($x, $y, $bmp.GetPixel($x, $y))
    }
}

# Flood fill to clear outer white rectangular background
while ($queue.Count -gt 0) {
    $pt = $queue.Dequeue()
    $px = $pt.X
    $py = $pt.Y

    if ($px -lt 0 -or $px -ge $width -or $py -lt 0 -or $py -ge $height) { continue }
    if ($visited[$px, $py]) { continue }
    $visited[$px, $py] = $true

    $c = $bmp.GetPixel($px, $py)

    # White / off-white background pixel detection (R > 235, G > 235, B > 235)
    if ($c.R -gt 235 -and $c.G -gt 235 -and $c.B -gt 235) {
        $newBmp.SetPixel($px, $py, [System.Drawing.Color]::Transparent)

        # Add 4-way connected neighbors
        $queue.Enqueue([System.Drawing.Point]::new($px + 1, $py))
        $queue.Enqueue([System.Drawing.Point]::new($px - 1, $py))
        $queue.Enqueue([System.Drawing.Point]::new($px, $py + 1))
        $queue.Enqueue([System.Drawing.Point]::new($px, $py - 1))
    }
}

$bmp.Dispose()

# Save processed transparent PNG
$newBmp.Save($outPath1, [System.Drawing.Imaging.ImageFormat]::Png)
$newBmp.Save($outPath2, [System.Drawing.Imaging.ImageFormat]::Png)
$newBmp.Dispose()

Write-Host '✓ Successfully removed white background rectangle from Saurabh Saree Center logo!'
