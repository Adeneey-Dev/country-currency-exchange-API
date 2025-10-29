// utils/image.js
import sharp from "sharp";
import fs from "fs";
import path from "path";

export async function generateSummaryImage({ total, topCountries, timestamp }) {
  try {
    console.log("🖼 Generating summary image...");

    const width = 900;
    const height = 600;
    const background = { r: 255, g: 255, b: 255, alpha: 1 };

    // Create white background image
    let svgText = `
      <svg width="${width}" height="${height}">
        <rect width="100%" height="100%" fill="white" />
        <text x="20" y="40" font-size="28" fill="black">Total Countries: ${total}</text>
        <text x="20" y="80" font-size="24" fill="black">Last Refresh: ${timestamp}</text>
        <text x="20" y="140" font-size="26" fill="black">Top 5 by Estimated GDP:</text>
    `;

    let y = 190;
    topCountries.forEach((c, i) => {
      const gdp = c.estimated_gdp
        ? Number(c.estimated_gdp).toLocaleString()
        : "N/A";

      svgText += `
        <text x="40" y="${y}" font-size="22" fill="black">
          ${i + 1}. ${c.name} — ${gdp}
        </text>`;
      y += 40;
    });

    svgText += `</svg>`;

    const cacheDir = path.resolve("cache");
    if (!fs.existsSync(cacheDir)) fs.mkdirSync(cacheDir, { recursive: true });

    const outputPath = path.join(cacheDir, "summary.png");

    await sharp(Buffer.from(svgText))
      .resize(width, height)
      .png()
      .toFile(outputPath);

    console.log("Summary image saved:", outputPath);

    return outputPath;
  } catch (error) {
    console.error("Summary image generation failed:", error);
    return null;
  }
}
