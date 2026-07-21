// Initialize variables first
const canvas = document.getElementById('canvas-bg');
const ctx = canvas.getContext('2d');
let width = 0;
let height = 0;
let scrollProgress = 0;
let animationFrame = null;

// Municipality data with positions
const municipalities = [
    { name: 'Anapoima', color: '#00d4aa', altColor: '#00ffcc', altitude: '800msnm' },
    { name: 'Apulo', color: '#f5a623', altColor: '#ffcc00', altitude: '420msnm' },
    { name: 'Tocaima', color: '#ffffff', altColor: '#e2e8f0', altitude: '400msnm' },
    { name: 'Agua de Dios', color: '#00ffcc', altColor: '#00ffaa', altitude: '400msnm' }
];

// Particle system
const particles = [];
const maxParticles = 60;

// Resize handler
function resizeCanvas() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
}

// Particle class
class Particle {
    constructor() {
        this.reset();
    }

    reset() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.size = Math.max(1, Math.random() * 2);
        this.speedX = (Math.random() - 0.5) * 0.3;
        this.speedY = (Math.random() - 0.5) * 0.3;
        this.opacity = Math.random() * 0.5 + 0.1;
    }

    update() {
        this.x += this.speedX;
        this.y += this.speedY;

        if (this.x < 0 || this.x > width || this.y < 0 || this.y > height) {
            this.reset();
        }
    }

    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, Math.max(0.5, this.size), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0, 212, 170, ${this.opacity})`;
        ctx.fill();
    }
}

// Initialize particles
function initParticles() {
    particles.length = 0;
    for (let i = 0; i < maxParticles; i++) {
        particles.push(new Particle());
    }
}

// Draw connection line between municipalities
function drawConnectionLine(startY, endY, progress, color) {
    const currentY = startY + (endY - startY) * Math.min(1, progress);

    const gradient = ctx.createLinearGradient(width * 0.15, startY, width * 0.15, currentY);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, color.replace('1)', '0.3)').replace('rgb', 'rgba'));

    ctx.beginPath();
    ctx.moveTo(width * 0.15, startY);
    ctx.lineTo(width * 0.15, currentY);
    ctx.strokeStyle = gradient;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Glow effect
    ctx.shadowColor = color;
    ctx.shadowBlur = 10;
    ctx.stroke();
    ctx.shadowBlur = 0;
}

// Draw municipality node
function drawMunicipalityNode(index, totalProgress) {
    const nodeProgress = Math.max(0, Math.min(1, (totalProgress - index * 0.2) / 0.15));
    if (nodeProgress <= 0) return;

    const y = height * 0.25 + index * (height * 0.18);
    const x = width * 0.15;
    const radius = Math.max(1, 15 * nodeProgress);

    const mun = municipalities[index];

    // Outer glow
    const glowGradient = ctx.createRadialGradient(x, y, 0, x, y, Math.max(1, radius * 3));
    glowGradient.addColorStop(0, mun.color.replace(')', ', 0.3)').replace('#', 'rgba(').replace(/([a-f0-9]{2})([a-f0-9]{2})([a-f0-9]{2})/i, (m, r, g, b) => `${parseInt(r, 16)}, ${parseInt(g, 16)}, ${parseInt(b, 16)}`));
    glowGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

    ctx.beginPath();
    ctx.arc(x, y, Math.max(1, radius * 3), 0, Math.PI * 2);
    ctx.fillStyle = `rgba(0, 212, 170, ${0.2 * nodeProgress})`;
    ctx.fill();

    // Main node
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = mun.color;
    ctx.fill();

    // Inner highlight
    ctx.beginPath();
    ctx.arc(x, y, Math.max(0.5, radius * 0.5), 0, Math.PI * 2);
    ctx.fillStyle = mun.altColor || '#ffffff';
    ctx.fill();

    // Label
    ctx.font = `600 ${Math.max(10, 14 * nodeProgress)}px "Space Grotesk", sans-serif`;
    ctx.fillStyle = `rgba(255, 255, 255, ${nodeProgress})`;
    ctx.textAlign = 'left';
    ctx.fillText(mun.name, x + 25, y + 5);

    ctx.font = `400 ${Math.max(8, 11 * nodeProgress)}px "Outfit", sans-serif`;
    ctx.fillStyle = `rgba(150, 150, 150, ${nodeProgress})`;
    ctx.fillText(mun.altitude, x + 25, y + 20);

    // Connection line to next
    if (index < municipalities.length - 1) {
        const lineProgress = Math.max(0, (totalProgress - (index * 0.2 + 0.1)) / 0.15);
        if (lineProgress > 0) {
            const nextY = height * 0.25 + (index + 1) * (height * 0.18);
            const currentLineY = y + (nextY - y) * Math.min(1, lineProgress);

            // Animated particles along the line
            const particlePos = (Date.now() % 2000) / 2000;
            const px = x + Math.sin(Date.now() * 0.002) * 3;
            const py = y + (currentLineY - y) * particlePos;

            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x, currentLineY);
            ctx.strokeStyle = `rgba(0, 212, 170, ${0.4 * lineProgress})`;
            ctx.lineWidth = 2;
            ctx.stroke();

            // Moving light
            if (lineProgress >= 1) {
                ctx.beginPath();
                ctx.arc(px, py, 3, 0, Math.PI * 2);
                ctx.fillStyle = '#00ffcc';
                ctx.fill();
            }
        }
    }
}

// Main draw function
function draw() {
    ctx.clearRect(0, 0, width, height);

    // Draw background gradient
    const bgGradient = ctx.createRadialGradient(
        width * 0.15, height * 0.5, 0,
        width * 0.15, height * 0.5, Math.max(1, height)
    );
    bgGradient.addColorStop(0, 'rgba(10, 37, 64, 0.3)');
    bgGradient.addColorStop(1, 'rgba(5, 13, 24, 0)');
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, width, height);

    // Update and draw particles
    particles.forEach(p => {
        p.update();
        p.draw();
    });

    // Draw municipality nodes based on scroll
    for (let i = 0; i < municipalities.length; i++) {
        drawMunicipalityNode(i, scrollProgress);
    }

    animationFrame = requestAnimationFrame(draw);
}

// Scroll handler
function handleScroll() {
    const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    scrollProgress = Math.max(0, Math.min(1.2, window.scrollY / scrollHeight));
}

// Modal functions
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('hidden');
        document.body.style.overflow = '';
    }
}

// Download PDF function
function downloadPDF() {
    // In a real implementation, this would link to an actual PDF
    alert('El documento PDF estara disponible proximamente para descarga.');
}

// Scroll reveal
function initScrollReveal() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

// Header scroll effect
function initHeaderScroll() {
    const header = document.getElementById('header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('bg-primary/90', 'backdrop-blur-lg', 'border-b', 'border-gray-800');
        } else {
            header.classList.remove('bg-primary/90', 'backdrop-blur-lg', 'border-b', 'border-gray-800');
        }
    });
}

// Mobile menu
function initMobileMenu() {
    const menuBtn = document.getElementById('menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');

    if (menuBtn && mobileMenu) {
        menuBtn.addEventListener('click', () => {
            mobileMenu.classList.toggle('hidden');
        });

        // Close menu on link click
        mobileMenu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                mobileMenu.classList.add('hidden');
            });
        });
    }
}

// Contact form
function initContactForm() {
    const form = document.getElementById('contact-form');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            alert('Gracias por su mensaje. Nos pondremos en contacto pronto.');
            form.reset();
        });
    }
}

// Update year
function updateYear() {
    const yearEl = document.getElementById('year');
    if (yearEl) {
        yearEl.textContent = new Date().getFullYear();
    }
}

// --- DASHBOARD DE COSTOS Y DOCUMENTACIÓN ---

// Datos financieros del PDF de costos
const financialData = {
    preCapex: {
        totalCop: "$80.224.704.000 COP",
        totalUsd: "$22.400.000 USD",
        details: [
            "$28.078.646.400 COP ($7.840.000 USD)",
            "$16.044.940.800 COP ($4.480.000 USD)",
            "$12.033.705.600 COP ($3.360.000 USD)",
            "$24.067.411.200 COP ($6.720.000 USD)"
        ]
    },
    capex: {
        totalCop: "$2.005.617.600.000 COP",
        totalUsd: "$560.000.000 USD",
        details: [
            "$1.002.808.800.000 COP ($280.000.000 USD)",
            "$601.685.280.000 COP ($168.000.000 USD)",
            "$200.561.760.000 COP ($56.000.000 USD)",
            "$200.561.760.000 COP ($56.000.000 USD)"
        ]
    },
    opex: {
        totalCop: "$70.196.616.000 COP / año",
        totalUsd: "$19.600.000 USD / año",
        details: [
            "$28.078.646.400 COP ($7.840.000 USD)",
            "$21.058.984.800 COP ($5.880.000 USD)",
            "$14.039.323.200 COP ($3.920.000 USD)",
            "$7.019.661.600 COP ($1.960.000 USD)"
        ]
    },
    chartCapEx: [280000000, 168000000, 56000000, 56000000],
    timeline: [24, 12, 24, 30, 6]
};

// Array de documentos de la sección de descargas
const documentosProyecto = [
    {
        title: "5.A Costos Teleférico Doppelmayr Cundinamarca",
        file: "docs/Costos Teleférico Doppelmayr Cundinamarca.pdf",
        size: "357 KB",
        description: "Estudio de factibilidad económica, desglose de presupuestos CapEx y OpEx de los escenarios A y B."
    },
    {
        title: "1.A Informe Teleférico Territorio Panche II",
        file: "docs/Informe Teleférico Territorio Panche II.pdf",
        size: "225 KB",
        description: "Diagnóstico técnico del trazado, geotecnia, capacidad de transporte y especificaciones de cabinas."
    },
    {
        title: "Imágenes El Corazon del Proyecto",
        file: "docs/Imágenes El Corazon del Proyecto.pdf",
        size: "948 KB",
        description: "Galería visual del corazón del proyecto Plan Teleférico Territorio Panche."
    },
    {
        title: "6.A Costos Promedio en Estudio Previo",
        file: "docs/Costos promedio en estudio previo.pdf",
        size: "79 KB",
        description: "Estudio preliminar sobre costos de montaje."
    },
    {
        title: "Imágenes Impacto Positivo en la Region",
        file: "docs/Imágenes Impacto Positivo en la Region.pdf",
        size: "1 MB",
        description: "Visualización del impacto positivo del teleférico en la región del Tequendama."
    },
    {
        title: "Imágenes Un Recorrido por el Territorio Panche",
        file: "docs/Imágenes Un Recorrido por el Territorio Panche.pdf",
        size: "1 MB",
        description: "Recorrido visual por el territorio Panche y las zonas que conectará el teleférico."
    },
    {
        title: "Imágenes Un Sistema Teleferico para el Desarrollo Regional",
        file: "docs/Imágenes Un Sistema Teleferico para el Desarrollo Regional.pdf",
        size: "1 MB",
        description: "Visualización del sistema teleférico como motor de desarrollo regional."
    },
    {
        title: "Imágenes Un Tesoro Turistico por Descubrir",
        file: "docs/Imágenes Un Tesoro Turistico por Descubrir.pdf",
        size: "780 KB",
        description: "Imágenes que destacan el potencial turístico de la región del Tequendama."
    },
    {
        title: "Imágenes Una Vision de Conectividad y Desarrollo",
        file: "docs/Imágenes Una Vision de Conectividad y Desarrollo.pdf",
        size: "1.2 MB",
        description: "Visión visual de la conectividad y desarrollo que aportará el teleférico."
    },
    {
        title: "2.A La importancia de presentar por delante los componentes de integración sistémica",
        file: "docs/La importancia de presentar por delante los componentes de integración sistémica.pdf",
        size: "43 KB",
        description: "Explicación del marco teórico de los componentes de integración sistémica y su relevancia en el proyecto."
    },
    {
        title: "4.A Primeros dos pasos iniciales de la ruta de presentación pdf",
        file: "docs/Primeros dos pasos iniciales de la ruta de presentación pdf.pdf",
        size: "119 KB",
        description: "Guía para los primeros pasos de la ruta de presentación del proyecto Plan Teleférico Territorio Panche."
    },
    {
        title: "3.A Ruta del catalizador del proyecto",
        file: "docs/Ruta del catalizador del proyecto.pdf",
        size: "85 KB",
        description: "Documento que detalla la ruta del catalizador para la implementación del proyecto teleférico."
    }
];

// Variable de estado para mostrar/ocultar todos los documentos
let showingAllDocs = false;

// Instancias globales de gráficos
let capexChart = null;
let timelineChart = null;

// Inicializar y renderizar los gráficos de Chart.js
function renderCharts(activeData) {
    const ctxCosts = document.getElementById('chart-costs-distribution');
    const ctxTimeline = document.getElementById('chart-timeline');

    if (!ctxCosts || !ctxTimeline) return;

    // Destruir gráficos anteriores si existen
    if (capexChart) capexChart.destroy();
    if (timelineChart) timelineChart.destroy();

    // Gráfico de Dona para CapEx
    capexChart = new Chart(ctxCosts.getContext('2d'), {
        type: 'doughnut',
        data: {
            labels: [
                'Suministro Electromecánico',
                'Obra Civil e Infraestructura',
                'Adquisición de Predios',
                'Gerencia e Interventoría'
            ],
            datasets: [{
                data: activeData.chartCapEx,
                backgroundColor: [
                    '#00d4aa', // accent
                    '#f5a623', // warm
                    '#00ffcc', // accentLight
                    '#1a4a6e'  // secondary
                ],
                borderColor: '#0d2f4d',
                borderWidth: 2,
                hoverOffset: 12
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: '#cbd5e1',
                        font: { family: 'Outfit', size: 11 },
                        padding: 15
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(10, 37, 64, 0.95)',
                    titleColor: '#fff',
                    bodyColor: '#e2e8f0',
                    borderColor: 'rgba(0, 212, 170, 0.3)',
                    borderWidth: 1,
                    callbacks: {
                        label: function (context) {
                            const val = context.raw;
                            return ` USD $${val.toLocaleString()}`;
                        }
                    }
                }
            }
        }
    });

    // Gráfico de Barras Horizontales para Cronograma
    timelineChart = new Chart(ctxTimeline.getContext('2d'), {
        type: 'bar',
        data: {
            labels: [
                'F1: Estudios',
                'F2: Licencia/Permisos',
                'F3: Fab./Importación',
                'F4: Obra/Montaje',
                'F5: Pruebas/Cert.'
            ],
            datasets: [{
                label: 'Duración (Meses)',
                data: activeData.timeline,
                backgroundColor: [
                    'rgba(0, 212, 170, 0.75)',
                    'rgba(245, 166, 35, 0.75)',
                    'rgba(0, 255, 204, 0.75)',
                    'rgba(26, 74, 110, 0.75)',
                    'rgba(100, 116, 139, 0.75)'
                ],
                borderColor: ['#00d4aa', '#f5a623', '#00ffcc', '#1a4a6e', '#64748b'],
                borderWidth: 1.5,
                borderRadius: 6
            }]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: 'rgba(10, 37, 64, 0.95)',
                    titleColor: '#fff',
                    bodyColor: '#e2e8f0',
                    borderColor: 'rgba(0, 212, 170, 0.3)',
                    borderWidth: 1,
                    callbacks: {
                        label: function (context) {
                            return ` ${context.raw} meses`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    ticks: { color: '#94a3b8', font: { family: 'Outfit', size: 10 } },
                    title: { display: true, text: 'Meses', color: '#94a3b8', font: { family: 'Outfit', size: 11 } }
                },
                y: {
                    grid: { display: false },
                    ticks: { color: '#cbd5e1', font: { family: 'Outfit', size: 11 } }
                }
            }
        }
    });
}

// Actualizar dashboard con los datos
function updateDashboard() {
    const activeData = financialData;

    // Actualizar textos en tarjetas Pre-CapEx
    document.getElementById('cost-pre-capex-cop').textContent = activeData.preCapex.totalCop;
    document.getElementById('cost-pre-capex-usd').textContent = activeData.preCapex.totalUsd;
    document.getElementById('pre-capex-detail-1').textContent = activeData.preCapex.details[0];
    document.getElementById('pre-capex-detail-2').textContent = activeData.preCapex.details[1];
    document.getElementById('pre-capex-detail-3').textContent = activeData.preCapex.details[2];
    document.getElementById('pre-capex-detail-4').textContent = activeData.preCapex.details[3];

    // Actualizar textos en tarjetas CapEx
    document.getElementById('cost-capex-cop').textContent = activeData.capex.totalCop;
    document.getElementById('cost-capex-usd').textContent = activeData.capex.totalUsd;
    document.getElementById('capex-detail-1').textContent = activeData.capex.details[0];
    document.getElementById('capex-detail-2').textContent = activeData.capex.details[1];
    document.getElementById('capex-detail-3').textContent = activeData.capex.details[2];
    document.getElementById('capex-detail-4').textContent = activeData.capex.details[3];

    // Actualizar textos en tarjetas OpEx
    document.getElementById('cost-opex-cop').textContent = activeData.opex.totalCop;
    document.getElementById('cost-opex-usd').textContent = activeData.opex.totalUsd;
    document.getElementById('opex-detail-1').textContent = activeData.opex.details[0];
    document.getElementById('opex-detail-2').textContent = activeData.opex.details[1];
    document.getElementById('opex-detail-3').textContent = activeData.opex.details[2];
    document.getElementById('opex-detail-4').textContent = activeData.opex.details[3];

    // Renderizar gráficos
    renderCharts(activeData);
}

// Renderizar dinámicamente y ordenar la documentación del proyecto
function renderDocuments() {
    const listContainer = document.getElementById('document-list');
    if (!listContainer) return;

    // Ordenar alfabéticamente por título de forma insensible a mayúsculas
    const sortedDocs = [...documentosProyecto].sort((a, b) =>
        a.title.localeCompare(b.title, 'es', { sensitivity: 'base' })
    );

    // Mostrar primeros 5 o todos
    const docsToShow = showingAllDocs ? sortedDocs : sortedDocs.slice(0, 5);

    // Renderizar documentos
    listContainer.innerHTML = docsToShow.map(doc => `
        <div class="bg-card backdrop-blur rounded-xl p-5 border border-gray-800 hover:border-accent/40 transition-all duration-300 flex items-center justify-between gap-4">
            <div class="flex items-center gap-4">
                <div class="w-12 h-12 rounded-lg bg-red-500/10 text-red-500 flex items-center justify-center shrink-0 text-xl">
                    <i class="fa-solid fa-file-pdf"></i>
                </div>
                <div>
                    <h4 class="font-display text-sm font-bold text-white mb-0.5">${doc.title}</h4>
                    <p class="text-xs text-gray-400 mb-1 leading-relaxed">${doc.description}</p>
                    <span class="text-[10px] text-accentLight font-medium uppercase tracking-wider bg-accentLight/5 px-2 py-0.5 border border-accentLight/10 rounded">${doc.size}</span>
                </div>
            </div>
            <div class="flex items-center gap-2 shrink-0">
                <a href="${doc.file}" target="_blank" rel="noopener noreferrer"
                    class="px-3 py-3 rounded-lg font-semibold text-accent border border-accent/30 hover:bg-accent/10 transition-all inline-flex items-center justify-center text-sm">
                    <i class="fa-solid fa-eye text-base"></i>
                </a>
                <a href="${doc.file}" download 
                    class="btn-primary p-3 rounded-lg font-semibold text-primary inline-flex items-center justify-center text-sm">
                    <i class="fa-solid fa-download text-base"></i>
                </a>
            </div>
        </div>
    `).join('');

    // Agregar botón "Ver todos los documentos" si hay más de 5
    if (sortedDocs.length > 5) {
        const buttonContainer = document.createElement('div');
        buttonContainer.className = 'mt-4 text-center';
        const toggleButton = document.createElement('button');
        toggleButton.className = 'px-6 py-3 rounded-lg font-semibold text-sm border border-gray-600 hover:border-accent hover:text-accent transition-all';
        toggleButton.textContent = showingAllDocs ? 'Volver' : 'Ver todos los documentos';
        toggleButton.onclick = () => {
            showingAllDocs = !showingAllDocs;
            renderDocuments();
        };
        buttonContainer.appendChild(toggleButton);
        listContainer.appendChild(buttonContainer);
    }
}

// Check for reduced motion preference
function prefersReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// Initialize everything
function init() {
    resizeCanvas();
    initParticles();
    updateYear();
    initScrollReveal();
    initHeaderScroll();
    initMobileMenu();
    initContactForm();

    // Cargar costos y lista de documentos
    updateDashboard();
    renderDocuments();

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', () => {
        resizeCanvas();
        initParticles();
    });

    // Close modals on escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            document.querySelectorAll('[id^="modal-"]').forEach(modal => {
                modal.classList.add('hidden');
            });
            document.body.style.overflow = '';
        }
    });

    // Start animation if not reduced motion
    if (!prefersReducedMotion()) {
        draw();
    } else {
        // Static version for reduced motion
        scrollProgress = 1.2;
        draw();
        cancelAnimationFrame(animationFrame);
    }
}

// Start when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

// ================================================================
//  LÓGICA DEL INFOTICKER ROTATIVO SUPERIOR
// ================================================================
const tickerPhrases = [
    { text: "Bienvenido al proyecto de articulación regional PTTP", icon: "fa-circle-info" },
    { text: "Anapoima, Apulo, Tocaima, Agua de Dios. 32 Km", icon: "fa-hand-pointer" },
    { text: "Que eleva el espíritu y la cultura del territorio", icon: "fa-hand-pointer" },
    { text: "Convergencia del potencial productivo y el comercio turístico", icon: "fa-diagram-project" },
    { text: "Transformación e integración socioeconómica y laboral", icon: "fa-handshake" },
    { text: "Escribe tu sugerencia al correo: <a class=\"ticker-link\" href=\"https://maat444.github.io/compendiocircular8/\" target=\"_blank\" rel=\"noopener noreferrer\">compendiocircular8@gmail.com</a>", icon: "fa-envelope" },
    { text: "Sostenibilidad Ambiental y desarrollo tecnológico", icon: "fa-rocket" },
    { text: "Inspira a las nuevas generaciones manteniendo el respeto ancestral", icon: "fa-lightbulb" }
];

let currentTickerIndex = 1;
const infoTickerContent = document.getElementById('infoTickerContent');

function rotateTicker() {
    if (!infoTickerContent) return;

    // 1. Agregar clase de salida hacia arriba
    infoTickerContent.classList.remove('slide-in-bottom');
    infoTickerContent.classList.add('slide-out-up');

    // 2. Esperar a que la animación termine, cambiar contenido y deslizar desde abajo
    setTimeout(() => {
        currentTickerIndex = (currentTickerIndex + 1) % tickerPhrases.length;
        const currentData = tickerPhrases[currentTickerIndex];

        // Actualizar el icono y el texto
        infoTickerContent.innerHTML = `
            <i class="fas ${currentData.icon} ticker-icon"></i>
            <span class="ticker-text">${currentData.text}</span>
        `;

        // Quitar salida y poner entrada desde abajo
        infoTickerContent.classList.remove('slide-out-up');
        infoTickerContent.classList.add('slide-in-bottom');
    }, 500); // 500ms coincide con la duración de slide-out-up
}

// Iniciar ciclo de rotación cada 4.5 segundos
if (infoTickerContent) {
    setInterval(rotateTicker, 4500);
}