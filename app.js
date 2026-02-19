let scannedPages = JSON.parse(localStorage.getItem('hp_scans')) || [];
updateUI();

async function scanPage() {
    const status = document.getElementById('status');
    const circleLoader = document.getElementById('circleLoader');
    const bottomBar = document.getElementById('bottomBar');
    const scanLine = document.getElementById('scanLine');
    const preview = document.getElementById('preview');
    
    status.innerText = "⚡ DIAMOND ENGINE: CAPTURING 300 DPI...";
    status.style.color = "#00f2fe";
    
    // Show ALL loaders
    preview.style.opacity = "0.2";
    circleLoader.style.display = "block";
    bottomBar.style.display = "block";
    scanLine.style.display = "block";

    try {
        const response = await fetch('http://localhost:3000/scan');
        const data = await response.json();

        if (data.url) {
            scannedPages.push(data.url);
            localStorage.setItem('hp_scans', JSON.stringify(scannedPages));
            updateUI();
            status.innerText = `READY: Page ${scannedPages.length} captured`;
        }
    } catch (err) {
        status.innerText = "HARDWARE ERROR: Check Connection";
        status.style.color = "#ff4b2b";
    } finally {
        // Hide ALL loaders
        circleLoader.style.display = "none";
        bottomBar.style.display = "none";
        scanLine.style.display = "none";
        preview.style.opacity = "1";
    }
}

function updateUI() {
    const preview = document.getElementById('preview');
    preview.innerHTML = "";
    scannedPages.forEach((url, index) => {
        const wrapper = document.createElement('div');
        wrapper.className = 'thumb-wrapper';
        wrapper.innerHTML = `
            <img src="${url}">
            <button class="btn-delete" onclick="deletePage(${index})">×</button>
        `;
        preview.appendChild(wrapper);
    });
}

function deletePage(index) {
    scannedPages.splice(index, 1);
    localStorage.setItem('hp_scans', JSON.stringify(scannedPages));
    updateUI();
}

function clearAll() {
    if(confirm("Clear Diamond Company scan stack?")) {
        scannedPages = [];
        localStorage.removeItem('hp_scans');
        updateUI();
        document.getElementById('status').innerText = "System Cleared";
    }
}

async function generatePDF() {
    if (scannedPages.length === 0) return alert("Stack is empty!");
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF('p', 'mm', 'a4');
    const status = document.getElementById('status');
    status.innerText = "⚙️ ASSEMBLING 300 DPI DOCUMENT...";

    for (let i = 0; i < scannedPages.length; i++) {
        await new Promise((resolve) => {
            const img = new Image();
            img.src = scannedPages[i];
            img.onload = () => {
                doc.addImage(img, 'JPEG', 0, 0, 210, 297);
                resolve();
            };
        });
        if (i < scannedPages.length - 1) doc.addPage();
    }

    const fileName = `Diamond_HD_${Date.now()}.pdf`;
    doc.save(fileName);
    status.innerText = "✅ OPENING WHATSAPP SHARE...";

    const phoneNumber = "917702136101"; 
    const message = encodeURIComponent(`Hello!`);
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${message}`;

    setTimeout(() => {
        window.open(whatsappUrl, '_blank');
        scannedPages = [];
        localStorage.removeItem('hp_scans');
        updateUI();
        status.innerText = "SYSTEM RESET";
    }, 2000);
}

function printFile() {
    const fileInput = document.getElementById('fileInput');
    if (!fileInput.files[0]) return alert("Select a file!");
    const fileURL = URL.createObjectURL(fileInput.files[0]);
    const iframe = document.createElement('iframe');
    iframe.style.display = 'none';
    iframe.src = fileURL;
    document.body.appendChild(iframe);
    iframe.onload = () => {
        iframe.contentWindow.print();
        setTimeout(() => document.body.removeChild(iframe), 2000);
    };
}