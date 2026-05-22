// Configure PDF.js worker (assuming library is already loaded)
if (typeof pdfjsLib !== 'undefined') {
    pdfjsLib.GlobalWorkerOptions.workerSrc = '/javascript/dist/js/pdf.worker.min.js';
    console.log('PDF.js worker configured');
} else {
    console.error('PDF.js library not loaded');
}

const form = document.getElementById('uploadForm');
const fileInput = document.getElementById('fileInput');
const previewContainer = document.getElementById('previewContainer');
const pdfCanvas = document.getElementById('pdfCanvas');
const previewFallback = document.getElementById('previewFallback');
const downloadLink = document.getElementById('downloadLink');
const progressBar = document.getElementById('progressBar');

let currentFile = null;      // store the file object
let currentBlobUrl = null;   // for download link

async function renderPdf(file) {
    if (typeof pdfjsLib === 'undefined') {
        console.error('PDF.js library not loaded – showing download fallback');
        previewFallback.style.display = 'block';
        return;
    }

    try {
        // Read file as ArrayBuffer
        const arrayBuffer = await file.arrayBuffer();
        const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
        const pdf = await loadingTask.promise;
        const page = await pdf.getPage(1);
        const scale = 1.5;
        const viewport = page.getViewport({ scale });
        const context = pdfCanvas.getContext('2d');
        pdfCanvas.width = viewport.width;
        pdfCanvas.height = viewport.height;
        await page.render({ canvasContext: context, viewport }).promise;
        previewFallback.style.display = 'none';
    } catch (error) {
        console.error('PDF render error:', error);
        previewFallback.style.display = 'block';
    }
}

fileInput.addEventListener('change', () => {
    const file = fileInput.files[0];
    if (file && file.type === 'application/pdf') {
        currentFile = file;

        // Create blob URL for download link only
        if (currentBlobUrl) URL.revokeObjectURL(currentBlobUrl);
        currentBlobUrl = URL.createObjectURL(file);
        downloadLink.href = currentBlobUrl;
        downloadLink.download = file.name;

        previewContainer.style.display = 'block';
        renderPdf(file);
    }
});

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const file = fileInput.files[0];
    if (!file) return alert('Select a file.');

    const isPublic = document.getElementById('isPublic').checked;
    const formData = new FormData();
    formData.append('pdf', file);
    formData.append('isPublic', isPublic);

    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/v1/upload/upload-pdf');
    xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) {
            progressBar.style.width = (e.loaded / e.total) * 100 + '%';
        }
    };
    xhr.onload = () => {
        if (xhr.status === 200) {
            alert('Upload complete!');
            fileInput.value = '';
            previewContainer.style.display = 'none';
            if (currentBlobUrl) URL.revokeObjectURL(currentBlobUrl);
            currentFile = null;
            progressBar.style.width = '0%';
        } else alert('Upload failed.');
    };
    xhr.send(formData);
});