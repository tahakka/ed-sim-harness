import fs from "node:fs";
import path from "node:path";

export function inspectAsset(filePath: string): void {
  const fullPath = path.isAbsolute(filePath) ? filePath : path.join(process.cwd(), filePath);

  if (!fs.existsSync(fullPath)) {
    console.error(`Error: Asset file not found: ${fullPath}`);
    return;
  }

  const stat = fs.statSync(fullPath);
  const sizeKB = stat.size / 1024;
  const ext = path.extname(fullPath).toLowerCase();

  console.log(`\n🔍 Inspecting Asset: ${path.basename(fullPath)}`);
  console.log(`Format: ${ext} | Size: ${sizeKB.toFixed(1)} KB`);

  if (ext === ".gltf" || ext === ".glb") {
    console.log("Type: 3D Model");
    if (sizeKB > 5000) {
      console.log("⚠️  WARNING: 3D model exceeds 5 MB. Consider Draco compression or LODs for WebXR.");
    } else {
      console.log("✅ 3D model within acceptable WebXR memory footprint.");
    }
  } else if ([".png", ".jpg", ".jpeg", ".webp"].includes(ext)) {
    console.log("Type: Texture / Image");
    if (sizeKB > 1024) {
      console.log("⚠️  WARNING: Texture exceeds 1 MB. Optimize resolution to powers of two (e.g. 1024x1024) and compress.");
    } else {
      console.log("✅ Image within standard asset budget.");
    }
  } else if (ext === ".svg") {
    console.log("Type: Vector Graphic");
    console.log("✅ Scalable vector graphic suitable for crisp display on all DPI resolutions.");
  } else {
    console.log(`Type: ${ext} media asset.`);
  }
}
