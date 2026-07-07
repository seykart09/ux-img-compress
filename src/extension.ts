// src/extension.ts
import * as vscode from "vscode";
import * as path from "path";
import sharp from "sharp";

const IMAGE_RE = /\.(png|jpe?g|tiff?|gif|avif|webp)$/i;

export function activate(context: vscode.ExtensionContext) {
  const cmd = vscode.commands.registerCommand(
    "ux-img-compress.convert",
    // When multi-selecting in the Explorer, VS Code passes the clicked
    // uri first and the full selection as the second argument.
    async (clicked: vscode.Uri, selection?: vscode.Uri[]) => {
      const targets = (selection && selection.length ? selection : [clicked])
        .filter((u) => u && IMAGE_RE.test(u.fsPath));

      if (targets.length === 0) {
        vscode.window.showWarningMessage("No image files selected.");
        return;
      }

      const cfg = vscode.workspace.getConfiguration("ux-img-compress");
      const quality = cfg.get<number>("quality", 80);
      const effort = cfg.get<number>("effort", 4);
      const lossless = cfg.get<boolean>("lossless", false);
      const deleteOriginal = cfg.get<boolean>("deleteOriginal", false);

      await vscode.window.withProgress(
        {
          location: vscode.ProgressLocation.Notification,
          title: "Converting to WebP",
          cancellable: true,
        },
        async (progress, token) => {
          let done = 0;
          let originalTotal = 0;
          let webpTotal = 0;
          const failures: string[] = [];

          for (const uri of targets) {
            if (token.isCancellationRequested) break;

            const src = uri.fsPath;
            const name = path.basename(src);
            progress.report({
              message: `${name} (${done + 1}/${targets.length})`,
              increment: (1 / targets.length) * 100,
            });

            try {
              const inputBytes = (await vscode.workspace.fs.stat(uri)).size;

              const outPath = src.replace(IMAGE_RE, ".webp");
              // Read via workspace.fs so it also works with virtual/remote FS.
              const inputBuffer = await vscode.workspace.fs.readFile(uri);

              const outputBuffer = await sharp(Buffer.from(inputBuffer))
                .webp({ quality, effort, lossless })
                .toBuffer();

              const outUri = vscode.Uri.file(outPath);
              await vscode.workspace.fs.writeFile(outUri, outputBuffer);

              originalTotal += inputBytes;
              webpTotal += outputBuffer.byteLength;

              if (deleteOriginal && outPath !== src) {
                await vscode.workspace.fs.delete(uri);
              }
            } catch (err: any) {
              failures.push(`${name}: ${err?.message ?? err}`);
            }

            done++;
          }

          const saved = originalTotal - webpTotal;
          const pct = originalTotal
            ? Math.round((saved / originalTotal) * 100)
            : 0;

          if (done > 0) {
            vscode.window.showInformationMessage(
              `Converted ${done - failures.length}/${targets.length} image(s). ` +
                `Saved ${formatBytes(saved)} (${pct}% smaller).`
            );
          }
          if (failures.length) {
            const out = vscode.window.createOutputChannel("WebP Compressor");
            out.appendLine("Failed conversions:");
            failures.forEach((f) => out.appendLine("  " + f));
            out.show();
          }
        }
      );
    }
  );

  context.subscriptions.push(cmd);
}

export function deactivate() {}

function formatBytes(bytes: number): string {
  if (bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${units[i]}`;
}