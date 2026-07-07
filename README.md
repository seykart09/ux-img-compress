# ux-img-compress

Compress images and convert them to WebP directly from the VS Code Explorer.

## Features

Right-click any image file (`.png`, `.jpg`, `.jpeg`, `.tiff`, `.gif`, `.avif`, `.webp`) in the Explorer and choose **Compress & Convert to WebP** to produce a smaller, optimized `.webp` copy alongside the original.

## Requirements

No external tools required — image processing is handled internally via [sharp](https://sharp.pixelplumbing.com/).

## Extension Settings

This extension contributes the following settings:

* `ux-img-compress.quality`: WebP quality (1–100). Lower = smaller file. Default: `80`.
* `ux-img-compress.effort`: Encoding effort (0–6). Higher = smaller file, slower. Default: `4`.
* `ux-img-compress.lossless`: Use lossless compression. Default: `false`.
* `ux-img-compress.deleteOriginal`: Delete the source file after successful conversion. Default: `false`.

## Known Issues

None currently reported.

## Release Notes

### 0.0.1

Initial release: convert images to WebP from the Explorer context menu.
