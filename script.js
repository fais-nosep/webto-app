/**
 * WebToAPK Core Logic
 * Mengadaptasi API dari AppMaker.xyz menggunakan Vanilla JS
 */

const API_BASE = 'https://standalone-app-api.appmaker.xyz';
const HEADERS = {
    'Accept': 'application/json, text/plain, */*',
    'origin': 'https://create.appmaker.xyz',
    'referer': 'https://create.appmaker.xyz/'
};

// UI Elements
const formSection = document.getElementById('formSection');
const progressSection = document.getElementById('progressSection');
const resultSection = document.getElementById('resultSection');
const convertForm = document.getElementById('convertForm');
const buildBtn = document.getElementById('buildBtn');
const limitText = document.getElementById('limitText');

// Limit Management (LocalStorage)
const MAX_LIMIT = 2;
function checkLimit() {
    const today = new Date().toISOString().split('T')[0];
    let limitData = JSON.parse(localStorage.getItem('webtoapk_limit'));
    
    if (!limitData || limitData.date !== today) {
        limitData = { date: today, count: 0 };
        localStorage.setItem('webtoapk_limit', JSON.stringify(limitData));
    }
    return limitData;
}

function updateLimitUI() {
    const limitData = checkLimit();
    const remain = MAX_LIMIT - limitData.count;
    limitText.textContent = `Sisa Konversi Hari Ini: ${remain}/${MAX_LIMIT}`;
    
    if (remain <= 0) {
        buildBtn.disabled = true;
        buildBtn.textContent = 'Batas Harian Tercapai';
    }
}
updateLimitUI();

function incrementLimit() {
    const limitData = checkLimit();
    limitData.count += 1;
    localStorage.setItem('webtoapk_limit', JSON.stringify(limitData));
    updateLimitUI();
}

// Utility Functions
function scrollToForm() {
    document.getElementById('formSection').scrollIntoView({ behavior: 'smooth' });
}

function toggleModal(id) {
    document.getElementById(id).classList.toggle('active');
}

function toggleSettings() {
    toggleModal('settingsModal');
}

function showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => { toast.classList.remove('show'); }, 3000);
}

function copyToClipboard(elementId) {
    const text = document.getElementById(elementId).textContent;
    navigator.clipboard.writeText(text).then(() => {
        showToast('Tersalin ke clipboard!');
    });
}

function resetForm() {
    convertForm.reset();
    resultSection.classList.add('hidden');
    formSection.classList.remove('hidden');
    updateLimitUI();
    scrollToForm();
}

// Ripple Effect Implementation
document.querySelectorAll('.ripple').forEach(button => {
    button.addEventListener('click', function (e) {
        const x = e.clientX - e.target.getBoundingClientRect().left;
        const y = e.clientY - e.target.getBoundingClientRect().top;
        const ripples = document.createElement('span');
        ripples.style.left = x + 'px';
        ripples.style.top = y + 'px';
        ripples.classList.add('ripple-effect');
        this.appendChild(ripples);
        setTimeout(() => { ripples.remove() }, 600);
    });
});

// Progress UI Update
function updateProgress(stepNum, message) {
    document.getElementById('progressDesc').textContent = message;
    document.getElementById('progressFill').style.width = `${(stepNum / 6) * 100}%`;
    
    for (let i = 1; i <= 6; i++) {
        const stepEl = document.getElementById(`step${i}`);
        if (i < stepNum) {
            stepEl.className = 'done';
            stepEl.querySelector('i').textContent = 'check_circle';
        } else if (i === stepNum) {
            stepEl.className = 'active';
            stepEl.querySelector('i').textContent = 'autorenew';
            stepEl.querySelector('i').classList.add('rotating-icon');
            stepEl.querySelector('i').style.fontSize = '18px';
            stepEl.querySelector('i').style.marginRight = '0';
            stepEl.querySelector('i').style.marginBottom = '0';
        } else {
            stepEl.className = '';
            stepEl.querySelector('i').textContent = 'pending';
            stepEl.querySelector('i').classList.remove('rotating-icon');
        }
    }
}

// API Services
const appmaker = {
    createApp: async (url, email) => {
        const response = await fetch(`${API_BASE}/webapp/build`, {
            method: 'POST',
            headers: { ...HEADERS, 'Content-Type': 'application/json' },
            body: JSON.stringify({ url, email })
        });
        if(!response.ok) throw new Error('Gagal membuat project');
        return response.json();
    },

    uploadFile: async (file, appId) => {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('id', appId);
        
        const response = await fetch(`${API_BASE}/webapp/build/file-upload`, {
            method: 'POST',
            headers: HEADERS, 
            body: formData
        });
        if(!response.ok) throw new Error('Gagal upload file');
        return response.json();
    },

    buildApp: async (config) => {
        const response = await fetch(`${API_BASE}/webapp/build/build`, {
            method: 'POST',
            headers: { ...HEADERS, 'Content-Type': 'application/json' },
            body: JSON.stringify(config)
        });
        if(!response.ok) throw new Error('Gagal memulai build');
        return response.json();
    },

    checkStatus: async (appId) => {
        const response = await fetch(`${API_BASE}/webapp/build/status?appId=${appId}`, {
            method: 'GET',
            headers: HEADERS
        });
        if(!response.ok) throw new Error('Gagal cek status');
        return response.json();
    },

    getDownloadUrl: async (appId) => {
        const response = await fetch(`${API_BASE}/webapp/complete/download?appId=${appId}`, {
            method: 'GET',
            headers: HEADERS
        });
        if(!response.ok) throw new Error('Gagal mengambil url download');
        return response.json();
    }
};

// Main Build Process
convertForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    if (checkLimit().count >= MAX_LIMIT) {
        showToast('Batas harian tercapai. Silakan coba besok.');
        return;
    }

    // Ambil nilai form
    const url = document.getElementById('webUrl').value;
    const email = document.getElementById('email').value;
    const appName = document.getElementById('appName').value;
    const iconFile = document.getElementById('iconFile').files[0];
    const splashFile = document.getElementById('splashFile').files[0];
    const enableToolbar = document.getElementById('enableToolbar').checked;
    const toolbarColor = document.getElementById('toolbarColor').value;
    const toolbarTitleColor = document.getElementById('toolbarTitleColor').value;

    // Validasi sederhana (HTML5 sudah menangani sebagian besar)
    if (appName.length < 3) {
        showToast('Nama aplikasi minimal 3 karakter.');
        return;
    }

    // Switch UI
    formSection.classList.add('hidden');
    progressSection.classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    try {
        // Step 1: Create
        updateProgress(1, 'Menghubungkan ke server...');
        const createRes = await appmaker.createApp(url, email);
        const appId = createRes.body.appId;

        // Step 2: Upload Icon
        updateProgress(2, 'Mengirim aset icon...');
        const iconUpload = await appmaker.uploadFile(iconFile, appId);
        const appIconUrl = iconUpload.cloudStoragePublicUrl;

        // Step 3: Upload Splash
        updateProgress(3, 'Mengirim aset splash screen...');
        const splashUpload = await appmaker.uploadFile(splashFile, appId);
        const splashIconUrl = splashUpload.cloudStoragePublicUrl;

        // Step 4: Build Config
        updateProgress(4, 'Menyusun konfigurasi aplikasi...');
        const appConfig = {
            appId: appId,
            appIcon: appIconUrl,
            appName: appName,
            isPaymentInProgress: false,
            enableShowToolBar: enableToolbar,
            toolbarColor: toolbarColor,
            toolbarTitleColor: toolbarTitleColor,
            splashIcon: splashIconUrl
        };
        await appmaker.buildApp(appConfig);

        // Step 5: Polling Status
        updateProgress(5, 'Proses kompilasi sedang berjalan di server...');
        let buildStatus = null;
        let attempts = 0;
        const maxAttempts = 30; // 30 * 10 detik = 5 menit maksimal tunggu

        while (attempts < maxAttempts) {
            await new Promise(resolve => setTimeout(resolve, 10000)); // Tunggu 10 detik
            const statusRes = await appmaker.checkStatus(appId);
            attempts++;
            
            if (statusRes.body.status === 'success') {
                buildStatus = 'success';
                break;
            } else if (statusRes.body.status === 'failed') {
                throw new Error('Pembuatan aplikasi gagal di server.');
            }
            updateProgress(5, `Kompilasi berjalan... (${attempts}/${maxAttempts})`);
        }

        if (buildStatus !== 'success') {
            throw new Error('Waktu tunggu habis. Server mungkin sibuk.');
        }

        // Step 6: Get Download URLs
        updateProgress(6, 'Mengambil link download...');
        const downloadInfo = await appmaker.getDownloadUrl(appId);
        const finalData = downloadInfo.body;

        // Render Result UI
        document.getElementById('resAppName').textContent = finalData.appName || appName;
        document.getElementById('resPackageName').textContent = finalData.package_name || 'com.app.example';
        document.getElementById('resAppId').textContent = `ID: ${appId}`;
        document.getElementById('resShaKey').textContent = finalData.keySha || 'Tidak tersedia';
        
        document.getElementById('resKeyFile').href = finalData.keyFile || '#';
        document.getElementById('resSourceFile').href = finalData.sourceFile || '#';
        document.getElementById('resApkBtn').href = finalData.buildFile || '#';
        
        const aabBtn = document.getElementById('resAabBtn');
        if (finalData.aabFile) {
            aabBtn.href = finalData.aabFile;
            aabBtn.style.display = 'inline-flex';
        } else {
            aabBtn.style.display = 'none';
        }

        // Finalize
        incrementLimit();
        progressSection.classList.add('hidden');
        resultSection.classList.remove('hidden');

    } catch (error) {
        console.error(error);
        showToast(error.message || 'Terjadi kesalahan saat memproses data.');
        progressSection.classList.add('hidden');
        formSection.classList.remove('hidden');
    }
});
