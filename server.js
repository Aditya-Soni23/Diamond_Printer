const express = require('express');
const cors = require('cors');
const { exec } = require('child_process');
const path = require('path');
const fs = require('fs');

const app = express();
app.use(cors());

// Check paths
const path1 = "C:\\Program Files\\NAPS2\\naps2.console.exe";
const path2 = "C:\\Program Files (x86)\\NAPS2\\naps2.console.exe";
const ACTUAL_NAPS2_PATH = fs.existsSync(path1) ? `"${path1}"` : `"${path2}"`;

const scansDir = path.join(__dirname, 'scans');
if (!fs.existsSync(scansDir)) fs.mkdirSync(scansDir, { recursive: true });

app.use('/scans', express.static(scansDir));

app.get('/scan', (req, res) => {
    const fileName = `scan_${Date.now()}.jpg`;
    const outputPath = path.join(scansDir, fileName);

    // FIX: Using --dpi 300. 
    // If it still fails, change 300 to 200 (some HP Deskjets struggle with 300 via CLI)
    const command = `${ACTUAL_NAPS2_PATH} -p "MyHPScanner" -o "${outputPath}" --dpi 300 --force`;

    console.log("🚀 Command Sent:", command);

    // Added a 60-second timeout because 300dpi takes longer to process
    exec(command, { timeout: 60000 }, (error, stdout, stderr) => {
        if (error) {
            console.error("❌ SCAN ERROR:", stderr);
            return res.status(500).json({ error: "Scan failed", details: stderr });
        }
        
        console.log("✅ Scan Successful:", fileName);
        res.json({ 
            message: "Scan complete!", 
            url: `http://localhost:3000/scans/${fileName}` 
        });
    });
});

app.listen(3000, () => {
    console.log("========================================");
    console.log("🔥 HP 2131 BRIDGE ONLINE");
    console.log(`📂 Saving to: ${scansDir}`);
    console.log(`🛠️ Using: ${ACTUAL_NAPS2_PATH}`);
    console.log("========================================");
});