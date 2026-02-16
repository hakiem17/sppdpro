// ===== Supabase Client Initialization =====
let supabaseClient = null;

// Initialize Supabase when config is loaded
// Wait for DOM to be ready
document.addEventListener('DOMContentLoaded', function() {
    // Small delay to ensure config.js is loaded
    setTimeout(function() {
        if (typeof supabaseConfig !== 'undefined' && supabaseConfig.url && supabaseConfig.url !== 'YOUR_SUPABASE_URL' && supabaseConfig.anonKey) {
            try {
                supabaseClient = supabase.createClient(
                    supabaseConfig.url,
                    supabaseConfig.anonKey
                );
                console.log('✓ Supabase client initialized successfully');
                console.log('Supabase URL:', supabaseConfig.url);
                console.log('Anon Key:', supabaseConfig.anonKey.substring(0, 20) + '...');
            } catch (error) {
                console.error('✗ Supabase initialization failed:', error);
                supabaseClient = null;
            }
        } else {
            console.warn('⚠ Supabase config not found or not configured');
            console.log('Config check:', {
                configExists: typeof supabaseConfig !== 'undefined',
                url: supabaseConfig?.url,
                anonKey: supabaseConfig?.anonKey ? 'exists' : 'missing'
            });
            console.log('Using localStorage as fallback');
        }
    }, 100);
});

// Also try immediately (in case DOMContentLoaded already fired)
if (typeof supabaseConfig !== 'undefined' && supabaseConfig.url && supabaseConfig.url !== 'YOUR_SUPABASE_URL' && supabaseConfig.anonKey) {
    try {
        supabaseClient = supabase.createClient(
            supabaseConfig.url,
            supabaseConfig.anonKey
        );
        console.log('✓ Supabase client initialized successfully (immediate)');
        console.log('Supabase URL:', supabaseConfig.url);
    } catch (error) {
        console.error('✗ Supabase initialization failed:', error);
        supabaseClient = null;
    }
} else if (typeof supabaseConfig === 'undefined') {
    console.warn('⚠ Supabase config not found - config.js may not be loaded yet');
}

// ===== DOM Elements =====
const sidebar = document.getElementById('sidebar');
const sidebarToggle = document.getElementById('sidebarToggle');
const mobileMenuToggle = document.getElementById('mobileMenuToggle');
const notificationBtn = document.getElementById('notificationBtn');
const notificationDropdown = document.getElementById('notificationDropdown');
const userMenu = document.getElementById('userMenu');
const userMenuBtn = document.querySelector('.user-menu-btn');
const userMenuDropdown = document.getElementById('userMenuDropdown');
let navLinks; // Will be initialized after DOM ready
const logoutBtn = document.getElementById('logoutBtn');
const logoutMenuItem = document.getElementById('logoutMenuItem');
const loadingOverlay = document.getElementById('loadingOverlay');
const contentArea = document.getElementById('contentArea');
const pageTitle = document.getElementById('pageTitle');
const breadcrumbCurrent = document.getElementById('breadcrumbCurrent');
const landingPage = document.getElementById('landingPage');
const loginPage = document.getElementById('loginPage');
const appShell = document.getElementById('appShell');
const landingCta = document.getElementById('landingCta');
const landingCtaSecondary = document.getElementById('landingCtaSecondary');
const landingLearnMore = document.getElementById('landingLearnMore');
const backToLanding = document.getElementById('backToLanding');
const loginForm = document.getElementById('loginForm');
const loginUsername = document.getElementById('loginUsername');
const loginPassword = document.getElementById('loginPassword');
const userName = document.getElementById('userName');
const userNameSmall = document.getElementById('userNameSmall');
const themeToggleLanding = document.getElementById('themeToggleLanding');
const themeToggleLogin = document.getElementById('themeToggleLogin');
const themeToggleDashboard = document.getElementById('themeToggleDashboard');

function showLanding() {
    if (landingPage) landingPage.style.display = 'flex';
    if (loginPage) loginPage.style.display = 'none';
    if (appShell) appShell.style.display = 'none';
}

function showLogin() {
    if (landingPage) landingPage.style.display = 'none';
    if (loginPage) loginPage.style.display = 'flex';
    if (appShell) appShell.style.display = 'none';
}

function showApp() {
    if (landingPage) landingPage.style.display = 'none';
    if (loginPage) loginPage.style.display = 'none';
    if (appShell) appShell.style.display = 'block';
}

function getAuthUser() {
    const stored = localStorage.getItem('authUser');
    if (!stored) return null;
    try {
        return JSON.parse(stored);
    } catch (e) {
        return null;
    }
}

function setAuthUser(name) {
    const payload = { name: name || 'User' };
    localStorage.setItem('authUser', JSON.stringify(payload));
    if (userName) userName.textContent = payload.name;
    if (userNameSmall) userNameSmall.textContent = payload.name;
    initTheme();
}

function initAuthView() {
    const authUser = getAuthUser();
    if (authUser?.name) {
        if (userName) userName.textContent = authUser.name;
        if (userNameSmall) userNameSmall.textContent = authUser.name;
        showApp();
    } else {
        showLanding();
    }
}

const THEME_PALETTES = {
    default: { primary: '#6366f1', secondary: '#8b5cf6' },
    ocean: { primary: '#0ea5e9', secondary: '#38bdf8' },
    emerald: { primary: '#10b981', secondary: '#34d399' },
    sunset: { primary: '#f97316', secondary: '#f43f5e' }
};

function getThemeStorageKey() {
    const user = getAuthUser();
    const name = user?.name ? user.name.trim() : 'guest';
    return `themePrefs_${name || 'guest'}`;
}

function normalizeThemePrefs(prefs = {}) {
    const normalized = {
        mode: prefs.mode || 'auto',
        palette: prefs.palette || 'default',
        custom: {
            primary: prefs.custom?.primary || THEME_PALETTES.default.primary,
            secondary: prefs.custom?.secondary || THEME_PALETTES.default.secondary
        }
    };
    return normalized;
}

function getThemePrefs() {
    const stored = localStorage.getItem(getThemeStorageKey());
    if (!stored) return normalizeThemePrefs({});
    try {
        return normalizeThemePrefs(JSON.parse(stored));
    } catch (e) {
        return normalizeThemePrefs({});
    }
}

function saveThemePrefs(prefs) {
    localStorage.setItem(getThemeStorageKey(), JSON.stringify(normalizeThemePrefs(prefs)));
}

function getAutoThemeByTime() {
    const now = new Date();
    const hour = now.getHours();
    return (hour >= 18 || hour < 6) ? 'dark' : 'light';
}

function resolveThemeMode(mode) {
    if (mode === 'auto') {
        return getAutoThemeByTime();
    }
    return mode === 'dark' ? 'dark' : 'light';
}

function adjustColor(hex, amount) {
    const clean = hex.replace('#', '');
    const num = parseInt(clean, 16);
    const clamp = value => Math.max(0, Math.min(255, value));
    const r = clamp((num >> 16) + amount);
    const g = clamp(((num >> 8) & 0x00FF) + amount);
    const b = clamp((num & 0x0000FF) + amount);
    return `#${(r << 16 | g << 8 | b).toString(16).padStart(6, '0')}`;
}

function applyThemePalette(prefs) {
    const paletteKey = prefs.palette || 'default';
    const palette = paletteKey === 'custom'
        ? prefs.custom
        : (THEME_PALETTES[paletteKey] || THEME_PALETTES.default);
    if (!palette) return;
    const root = document.documentElement;
    root.style.setProperty('--primary-color', palette.primary);
    root.style.setProperty('--primary-dark', adjustColor(palette.primary, -20));
    root.style.setProperty('--secondary-color', palette.secondary);
}

function updateThemeToggleIcons(isDark) {
    const iconClass = isDark ? 'fa-sun' : 'fa-moon';
    [themeToggleLanding, themeToggleLogin, themeToggleDashboard].forEach(btn => {
        const icon = btn?.querySelector('i');
        if (icon) {
            icon.className = `fas ${iconClass}`;
        }
    });
}

function applyThemePrefs(prefs) {
    const effectiveMode = resolveThemeMode(prefs.mode);
    document.body.classList.toggle('dark', effectiveMode === 'dark');
    applyThemePalette(prefs);
    updateThemeToggleIcons(effectiveMode === 'dark');
}

function syncThemeSettingsUI(prefs) {
    const modeSelect = document.getElementById('themeModeSelect');
    const paletteSelect = document.getElementById('themePaletteSelect');
    const primaryInput = document.getElementById('themePrimaryColor');
    const secondaryInput = document.getElementById('themeSecondaryColor');
    if (modeSelect) modeSelect.value = prefs.mode;
    if (paletteSelect) paletteSelect.value = prefs.palette;
    if (primaryInput) primaryInput.value = prefs.custom.primary;
    if (secondaryInput) secondaryInput.value = prefs.custom.secondary;
}

let themeAutoTimer = null;
let themeSettingsInitialized = false;

function initTheme() {
    const prefs = getThemePrefs();
    const legacyTheme = localStorage.getItem('theme');
    if (legacyTheme && !localStorage.getItem(getThemeStorageKey())) {
        prefs.mode = legacyTheme === 'dark' ? 'dark' : 'light';
        saveThemePrefs(prefs);
    }
    applyThemePrefs(prefs);
    syncThemeSettingsUI(prefs);
    initThemeSettings();

    if (themeAutoTimer) clearInterval(themeAutoTimer);
    themeAutoTimer = setInterval(() => {
        const current = getThemePrefs();
        if (current.mode === 'auto') {
            applyThemePrefs(current);
        }
    }, 60 * 1000);
}

function toggleTheme() {
    const prefs = getThemePrefs();
    const isDark = document.body.classList.contains('dark');
    prefs.mode = isDark ? 'light' : 'dark';
    saveThemePrefs(prefs);
    applyThemePrefs(prefs);
    syncThemeSettingsUI(prefs);
}

function initThemeSettings() {
    if (themeSettingsInitialized) return;
    const modeSelect = document.getElementById('themeModeSelect');
    const paletteSelect = document.getElementById('themePaletteSelect');
    const primaryInput = document.getElementById('themePrimaryColor');
    const secondaryInput = document.getElementById('themeSecondaryColor');
    if (!modeSelect || !paletteSelect || !primaryInput || !secondaryInput) return;

    const applyAndSave = (prefs) => {
        saveThemePrefs(prefs);
        applyThemePrefs(prefs);
        syncThemeSettingsUI(prefs);
    };

    modeSelect.addEventListener('change', () => {
        const prefs = getThemePrefs();
        prefs.mode = modeSelect.value;
        applyAndSave(prefs);
    });

    paletteSelect.addEventListener('change', () => {
        const prefs = getThemePrefs();
        prefs.palette = paletteSelect.value;
        if (prefs.palette !== 'custom') {
            const palette = THEME_PALETTES[prefs.palette] || THEME_PALETTES.default;
            prefs.custom.primary = palette.primary;
            prefs.custom.secondary = palette.secondary;
        }
        applyAndSave(prefs);
    });

    primaryInput.addEventListener('input', () => {
        const prefs = getThemePrefs();
        prefs.palette = 'custom';
        prefs.custom.primary = primaryInput.value;
        applyAndSave(prefs);
    });

    secondaryInput.addEventListener('input', () => {
        const prefs = getThemePrefs();
        prefs.palette = 'custom';
        prefs.custom.secondary = secondaryInput.value;
        applyAndSave(prefs);
    });
    themeSettingsInitialized = true;
}

function setupLandingEffects() {
    const revealItems = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('in-view');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.2 });
        revealItems.forEach(item => observer.observe(item));
    } else {
        revealItems.forEach(item => item.classList.add('in-view'));
    }

    const heroCard = document.getElementById('landingHeroCard');
    if (heroCard) {
        heroCard.addEventListener('mousemove', (e) => {
            const rect = heroCard.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const rotateY = ((x / rect.width) - 0.5) * 8;
            const rotateX = ((y / rect.height) - 0.5) * -8;
            heroCard.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        });
        heroCard.addEventListener('mouseleave', () => {
            heroCard.style.transform = 'rotateX(0deg) rotateY(0deg)';
        });
    }
}

if (landingCta) {
    landingCta.addEventListener('click', showLogin);
}
if (landingCtaSecondary) {
    landingCtaSecondary.addEventListener('click', showLogin);
}
if (landingLearnMore) {
    landingLearnMore.addEventListener('click', () => {
        const target = document.getElementById('landingFeatures');
        if (target) target.scrollIntoView({ behavior: 'smooth' });
    });
}
if (backToLanding) {
    backToLanding.addEventListener('click', showLanding);
}
if (themeToggleLanding) {
    themeToggleLanding.addEventListener('click', toggleTheme);
}
if (themeToggleLogin) {
    themeToggleLogin.addEventListener('click', toggleTheme);
}
if (themeToggleDashboard) {
    themeToggleDashboard.addEventListener('click', toggleTheme);
}
if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = loginUsername?.value?.trim();
        const password = loginPassword?.value?.trim();
        if (!name || !password) {
            alert('Username dan password wajib diisi.');
            return;
        }
        setAuthUser(name);
        if (loginForm) loginForm.reset();
        showApp();
    });
}

// ===== Sidebar Toggle Functionality =====
function toggleSidebar() {
    sidebar.classList.toggle('collapsed');
    // Save state to localStorage
    localStorage.setItem('sidebarCollapsed', sidebar.classList.contains('collapsed'));
}

function openSidebar() {
    sidebar.classList.add('active');
}

function closeSidebar() {
    sidebar.classList.remove('active');
}

// Load sidebar state from localStorage
const sidebarCollapsed = localStorage.getItem('sidebarCollapsed') === 'true';
if (sidebarCollapsed) {
    sidebar.classList.add('collapsed');
}

// Event listeners for sidebar
if (sidebarToggle) {
    sidebarToggle.addEventListener('click', toggleSidebar);
}

if (mobileMenuToggle) {
    mobileMenuToggle.addEventListener('click', openSidebar);
}

// Close sidebar when clicking outside on mobile
document.addEventListener('click', (e) => {
    if (window.innerWidth <= 768) {
        if (!sidebar.contains(e.target) && !mobileMenuToggle.contains(e.target)) {
            closeSidebar();
        }
    }
    if (!e.target.closest('.print-menu')) {
        document.querySelectorAll('.print-menu-dropdown.open').forEach(el => el.classList.remove('open'));
    }
});

// ===== Submenu Toggle Functionality =====
function initSubmenuToggle() {
    // Use event delegation on the sidebar nav for better reliability
    const sidebarNav = document.querySelector('.sidebar-nav');
    if (sidebarNav) {
        sidebarNav.addEventListener('click', function(e) {
            // Check if clicked element is a toggle link or inside one
            const toggleLink = e.target.closest('.nav-link-toggle');
            if (toggleLink) {
                e.preventDefault();
                e.stopPropagation();
                e.stopImmediatePropagation();
                const navItem = toggleLink.closest('.nav-item-has-children');
                if (navItem) {
                    const isActive = navItem.classList.contains('active');
                    // Remove active from all other submenus
                    document.querySelectorAll('.nav-item-has-children').forEach(item => {
                        if (item !== navItem) {
                            item.classList.remove('active');
                        }
                    });
                    // Toggle current item
                    navItem.classList.toggle('active');
                    console.log('Menu Master toggled:', !isActive);
                }
                return false;
            }
        }, true); // Use capture phase
    }
    
    // Also add direct listeners as backup
    setTimeout(() => {
        const navLinkToggles = document.querySelectorAll('.nav-link-toggle');
        navLinkToggles.forEach(toggle => {
            toggle.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                e.stopImmediatePropagation();
                const navItem = this.closest('.nav-item-has-children');
                if (navItem) {
                    navItem.classList.toggle('active');
                    console.log('Direct click on Master menu');
                }
                return false;
            }, true);
        });
    }, 100);
}

// ===== Navigation Functionality =====
// Define navigateToPage function and make it globally available immediately
(function() {
    function navigateToPage(page) {
        console.log('=== navigateToPage called with:', page, '===');
        
        // Update active nav item (including submenu items)
        if (navLinks) {
            navLinks.forEach(link => {
                const navItem = link.closest('.nav-item');
                if (navItem) {
                    if (link.dataset.page === page) {
                        navItem.classList.add('active');
                        // If it's a submenu item, also activate parent
                        const parentItem = navItem.closest('.nav-item-has-children');
                        if (parentItem) {
                            parentItem.classList.add('active');
                        }
                    } else {
                        navItem.classList.remove('active');
                    }
                }
            });
        }
        
        // Update active submenu items
        const subLinks = document.querySelectorAll('.nav-sublink');
        subLinks.forEach(link => {
            const subItem = link.closest('.nav-subitem');
            if (link.dataset.page === page) {
                subItem.classList.add('active');
                // Activate parent menu
                const parentItem = subItem.closest('.nav-item-has-children');
                if (parentItem) {
                    parentItem.classList.add('active');
                }
            } else {
                subItem.classList.remove('active');
            }
        });

        console.log('Navigating to page:', page);
        
        // Hide ALL content first - be very explicit
        const allContentElements = document.querySelectorAll('[data-content], .dashboard-content, .page-content');
        allContentElements.forEach(element => {
            element.style.display = 'none';
            console.log('Hiding element:', element.className, element.getAttribute('data-content'));
        });
        
        // Now find and show the selected content
        const selectedContent = document.querySelector(`[data-content="${page}"]`);
        
        if (selectedContent) {
            selectedContent.style.display = 'block';
            console.log('✓ Showing page:', page, 'Element:', selectedContent.className);
            
            // Ensure the parent container is visible
            const contentArea = document.getElementById('contentArea');
            if (contentArea) {
                contentArea.style.display = 'block';
            }
        } else {
            console.error('✗ Page content not found for:', page);
            // Try alternative selectors
            const altSelectors = [
                `.page-content[data-content="${page}"]`,
                `.dashboard-content[data-content="${page}"]`,
                `div[data-content="${page}"]`
            ];
            
            for (const selector of altSelectors) {
                const altContent = document.querySelector(selector);
                if (altContent) {
                    altContent.style.display = 'block';
                    console.log('✓ Found page with selector:', selector);
                    break;
                }
            }
        }

        // Update page title and breadcrumb
        const pageNames = {
            dashboard: 'Dashboard',
            'master-pegawai': 'Master Pegawai',
            'master-tujuan': 'Master Tujuan',
            'master-tingkat-biaya': 'Master Tingkat Biaya',
            'master-program': 'Master Program',
            'master-akomodasi': 'Master Akomodasi',
            'master-bukti-dukung': 'Master Bukti Dukung',
            'master-uang-harian': 'Master Uang Harian',
            'master-penginapan': 'Master Penginapan',
            'master-penandatangan': 'Master Penandatangan',
            'master-nama-dinas': 'Master Nama Dinas',
            'surat-tugas': 'Surat Tugas',
            'spd': 'SPD',
            'rincian-biaya': 'Rincian Biaya',
            'pengeluaran-riil': 'Pengeluaran Riil',
            'laporan-perjalanan': 'Laporan Perjalanan',
            users: 'Users',
            products: 'Products',
            orders: 'Orders',
            analytics: 'Analytics',
            settings: 'Settings'
        };

        const pageTitle = document.getElementById('pageTitle');
        const breadcrumbCurrent = document.getElementById('breadcrumbCurrent');
        if (pageTitle) pageTitle.textContent = pageNames[page] || 'Dashboard';
        if (breadcrumbCurrent) breadcrumbCurrent.textContent = pageNames[page] || 'Dashboard';

        // Close sidebar on mobile after navigation
        if (window.innerWidth <= 768) {
            const sidebar = document.getElementById('sidebar');
            if (sidebar) {
                sidebar.classList.remove('active');
            }
        }

        // Load data for the page
        loadPageData(page);
    }
    
    // Make it globally available immediately
    window.navigateToPage = navigateToPage;
    
    // Also export it for use within the script
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = navigateToPage;
    }
})();

// Event listeners for navigation (excluding toggle links)
function initNavigation() {
    navLinks = document.querySelectorAll('.nav-link:not(.nav-link-toggle)');
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const page = link.dataset.page;
            if (page) {
                navigateToPage(page);
            }
        });
    });
}

// Event listeners for submenu navigation
function initSubmenuNavigation() {
    // Use event delegation
    const sidebarNav = document.querySelector('.sidebar-nav');
    if (sidebarNav) {
        sidebarNav.addEventListener('click', function(e) {
            const subLink = e.target.closest('.nav-sublink');
            if (subLink && !subLink.closest('.nav-link-toggle')) {
                e.preventDefault();
                e.stopPropagation();
                e.stopImmediatePropagation();
                const page = subLink.dataset.page;
                console.log('Submenu link clicked via delegation:', page);
                if (page) {
                    if (typeof window.navigateToPage === 'function') {
                        window.navigateToPage(page);
                    } else if (typeof navigateToPage === 'function') {
                        navigateToPage(page);
                    } else {
                        console.error('navigateToPage function not available');
                        // Fallback navigation
                        navigateToPageFallback(page);
                    }
                }
                return false;
            }
        }, true);
    }
    
    // Also add direct event listeners as backup
    setTimeout(() => {
        const subLinks = document.querySelectorAll('.nav-sublink');
        console.log('Found', subLinks.length, 'submenu links');
        subLinks.forEach((link, index) => {
            // Clone and replace to remove any existing listeners
            const newLink = link.cloneNode(true);
            link.parentNode.replaceChild(newLink, link);
            
            newLink.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                e.stopImmediatePropagation();
                const page = this.dataset.page;
                console.log(`Submenu link ${index} clicked:`, page, this);
                if (page) {
                    if (typeof window.navigateToPage === 'function') {
                        window.navigateToPage(page);
                    } else {
                        navigateToPageFallback(page);
                    }
                }
                return false;
            }, true);
        });
        console.log('Direct event listeners added to submenu links');
    }, 500);
}

// Fallback navigation function
function navigateToPageFallback(page) {
    console.log('Using fallback navigation for:', page);
    
    // Hide all content
    const allContent = document.querySelectorAll('[data-content], .dashboard-content, .page-content');
    allContent.forEach(element => {
        element.style.display = 'none';
    });
    
    // Show selected content
    const selectedContent = document.querySelector(`[data-content="${page}"]`);
    if (selectedContent) {
        selectedContent.style.display = 'block';
        console.log('✓ Page displayed:', page);
        
        // Update active states
        document.querySelectorAll('.nav-sublink').forEach(link => {
            const subItem = link.closest('.nav-subitem');
            if (link.dataset.page === page) {
                if (subItem) {
                    subItem.classList.add('active');
                    const parentItem = subItem.closest('.nav-item-has-children');
                    if (parentItem) {
                        parentItem.classList.add('active');
                    }
                }
            } else {
                if (subItem) {
                    subItem.classList.remove('active');
                }
            }
        });
        
        // Load page data
        if (typeof loadPageData === 'function') {
            loadPageData(page);
        }
    } else {
        console.error('Page content not found:', page);
    }
}

// ===== Notification Dropdown =====
if (notificationBtn) {
    notificationBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        notificationDropdown.classList.toggle('active');
    });
}

// Close notification dropdown when clicking outside
document.addEventListener('click', (e) => {
    if (!notificationBtn.contains(e.target) && !notificationDropdown.contains(e.target)) {
        notificationDropdown.classList.remove('active');
    }
});

// Mark all notifications as read
const markAllReadBtn = document.querySelector('.mark-all-read');
if (markAllReadBtn) {
    markAllReadBtn.addEventListener('click', () => {
        const unreadItems = document.querySelectorAll('.notification-item.unread');
        unreadItems.forEach(item => {
            item.classList.remove('unread');
        });
        updateNotificationBadge();
    });
}

function updateNotificationBadge() {
    const unreadCount = document.querySelectorAll('.notification-item.unread').length;
    const badge = document.querySelector('.notification-badge');
    if (badge) {
        if (unreadCount > 0) {
            badge.textContent = unreadCount;
            badge.style.display = 'block';
        } else {
            badge.style.display = 'none';
        }
    }
}

// ===== User Menu Dropdown =====
if (userMenuBtn) {
    userMenuBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        userMenuDropdown.classList.toggle('active');
    });
}

// Close user menu dropdown when clicking outside
document.addEventListener('click', (e) => {
    if (!userMenu.contains(e.target)) {
        userMenuDropdown.classList.remove('active');
    }
});

// ===== Logout Functionality =====
async function handleLogout() {
    try {
        showLoading();
        
        if (supabaseClient) {
            const { error } = await supabaseClient.auth.signOut();
            if (error) throw error;
        }
        
        // Clear auth only (keep app data)
        localStorage.removeItem('authUser');
        console.log('Logout successful');
        showLanding();
    } catch (error) {
        console.error('Error logging out:', error);
        alert('Error logging out. Please try again.');
    } finally {
        hideLoading();
    }
}

if (logoutBtn) {
    logoutBtn.addEventListener('click', handleLogout);
}

if (logoutMenuItem) {
    logoutMenuItem.addEventListener('click', (e) => {
        e.preventDefault();
        handleLogout();
    });
}

// ===== Loading Overlay =====
function showLoading() {
    if (loadingOverlay) {
        loadingOverlay.classList.add('active');
    }
}

function hideLoading() {
    if (loadingOverlay) {
        loadingOverlay.classList.remove('active');
    }
}

// ===== Supabase Authentication =====
async function checkAuth() {
    // Skip authentication check - using anon key for public access
    // If you need authentication, uncomment and configure below
    return true;
    
    /*
    if (!supabaseClient) {
        console.warn('Supabase client not initialized');
        return false;
    }

    try {
        const { data: { session }, error } = await supabaseClient.auth.getSession();
        
        if (error) throw error;
        
        if (!session) {
            // Redirect to login if not authenticated
            // window.location.href = 'login.html';
            console.warn('No session found, but continuing without auth');
            return false;
        }
        
        // Update UI with user info
        updateUserInfo(session.user);
        
        return true;
    } catch (error) {
        console.error('Error checking auth:', error);
        return false;
    }
    */
}

function updateUserInfo(user) {
    const userNameElements = document.querySelectorAll('#userName, #userNameSmall');
    userNameElements.forEach(el => {
        if (el) {
            el.textContent = user.email?.split('@')[0] || user.user_metadata?.name || 'Admin User';
        }
    });
}

// ===== Load Page Data =====
async function loadPageData(page) {
    console.log('=== loadPageData() called with page:', page, '===');
    showLoading();
    
    try {
        switch (page) {
            case 'dashboard':
                await loadDashboardData();
                break;
            case 'master-pegawai':
                await loadMasterPegawaiData();
                break;
            case 'master-tujuan':
                await loadMasterTujuanData();
                break;
            case 'master-tingkat-biaya':
                await loadMasterTingkatBiayaData();
                break;
            case 'master-program':
                await loadMasterProgramData();
                break;
            case 'master-akomodasi':
                await loadMasterAkomodasiData();
                break;
            case 'master-bukti-dukung':
                await loadMasterBuktiDukungData();
                break;
            case 'master-uang-harian-luar-provinsi':
                await loadMasterUangHarianLuarProvinsiData();
                break;
            case 'master-uang-harian-dalam-provinsi':
                await loadMasterUangHarianDalamProvinsiData();
                break;
            case 'master-uang-harian-dalam-kabupaten':
                await loadMasterUangHarianDalamKabupatenData();
                break;
            case 'master-penginapan':
                console.log('Calling loadMasterPenginapanData()...');
                await loadMasterPenginapanData();
                console.log('loadMasterPenginapanData() completed');
                break;
            case 'master-penandatangan':
                await loadMasterPenandatanganData();
                break;
            case 'master-nama-dinas':
                await loadMasterNamaDinasData();
                break;
            case 'surat-tugas':
                await loadSuratTugasData();
                break;
            case 'spd':
                await loadSPDData();
                break;
            case 'rincian-biaya':
                await loadRincianBiayaList();
                await initRincianBiayaPage();
                break;
            case 'pengeluaran-riil':
                await loadPengeluaranRiilList();
                await initPengeluaranRiilPage();
                break;
            case 'laporan-perjalanan':
                // Load data in parallel for faster loading
                const laporanStartTime = performance.now();
                console.log('⏱️ [Laporan Perjalanan] Mulai loading...');
                await Promise.all([
                    loadLaporanPerjalananList(),
                    initLaporanPerjalananPage()
                ]);
                const laporanEndTime = performance.now();
                const laporanDuration = ((laporanEndTime - laporanStartTime) / 1000).toFixed(3);
                console.log(`✅ [Laporan Perjalanan] Loading selesai dalam ${laporanDuration} detik`);
                break;
            case 'users':
                await loadUsersData();
                break;
            case 'analytics':
                await loadAnalyticsData();
                break;
            case 'settings':
                await loadSettingsData();
                break;
            default:
                console.warn('Unknown page:', page);
        }
    } catch (error) {
        console.error(`✗ Error loading ${page} data:`, error);
        console.error('Error stack:', error.stack);
    } finally {
        hideLoading();
        console.log('=== loadPageData() completed for page:', page, '===');
    }
}

// ===== Dashboard Data Loading =====
async function loadDashboardData() {
    try {
        let pegawaiData = [];
        let usedLocalStorage = false;
        
        if (supabaseClient) {
            // Load data from Supabase
            const { data, error } = await supabaseClient
                .from('pegawai')
                .select('*');
            
            if (error) {
                console.warn('Dashboard Supabase error, fallback to localStorage:', error.message || error);
                usedLocalStorage = true;
            } else if (data) {
                pegawaiData = data;
            }
        } else {
            // Fallback to localStorage
            usedLocalStorage = true;
        }
        
        if (usedLocalStorage) {
            const stored = localStorage.getItem('pegawaiData');
            if (stored) {
                pegawaiData = JSON.parse(stored);
            }
        }
        
        // Calculate statistics
        const stats = calculatePegawaiStats(pegawaiData);
        
        // Update dashboard stats
        updateDashboardStats(stats);
        
        // Calculate and display bidang statistics
        const bidangStats = calculateBidangStats(pegawaiData);
        displayBidangStats(bidangStats);
        
        // Load recent activity
        await loadRecentActivity();
    } catch (error) {
        console.error('Error loading dashboard data:', error);
        // Use empty stats on error
        updateDashboardStats({
            totalPegawai: 0,
            totalPNS: 0,
            totalPPPK: 0,
            totalOutsourching: 0,
            totalLakiLaki: 0,
            totalPerempuan: 0,
            totalBidang: 0,
            totalJabatan: 0
        });
    }
}

// Calculate statistics from pegawai data
function calculatePegawaiStats(pegawaiData) {
    const stats = {
        totalPegawai: pegawaiData.length,
        totalPNS: 0,
        totalPPPK: 0,
        totalOutsourching: 0,
        totalLakiLaki: 0,
        totalPerempuan: 0,
        bidangSet: new Set(),
        jabatanSet: new Set()
    };
    
    pegawaiData.forEach(pegawai => {
        // Count by jenis pegawai
        const jenisPegawai = pegawai.jenis_pegawai || pegawai.jenisPegawai || '';
        if (jenisPegawai.includes('PNS')) {
            stats.totalPNS++;
        } else if (jenisPegawai.includes('PPPK')) {
            stats.totalPPPK++;
        } else if (jenisPegawai.includes('Outsourching')) {
            stats.totalOutsourching++;
        }
        
        // Count by jenis kelamin
        const jenisKelamin = pegawai.jenis_kelamin || pegawai.jenisKelamin || '';
        if (jenisKelamin === 'Laki-Laki') {
            stats.totalLakiLaki++;
        } else if (jenisKelamin === 'Perempuan') {
            stats.totalPerempuan++;
        }
        
        // Count unique bidang
        const bidang = pegawai.bidang || '';
        if (bidang) {
            stats.bidangSet.add(bidang);
        }
        
        // Count unique jabatan keuangan
        const jabatan = pegawai.jabatan_keuangan || pegawai.jabatanKeuangan || '';
        if (jabatan) {
            stats.jabatanSet.add(jabatan);
        }
    });
    
    return {
        totalPegawai: stats.totalPegawai,
        totalPNS: stats.totalPNS,
        totalPPPK: stats.totalPPPK,
        totalOutsourching: stats.totalOutsourching,
        totalLakiLaki: stats.totalLakiLaki,
        totalPerempuan: stats.totalPerempuan,
        totalBidang: stats.bidangSet.size,
        totalJabatan: stats.jabatanSet.size
    };
}

function updateDashboardStats(stats) {
    const totalPegawaiEl = document.getElementById('totalPegawai');
    const totalPNSEl = document.getElementById('totalPNS');
    const totalPPPKEl = document.getElementById('totalPPPK');
    const totalOutsourchingEl = document.getElementById('totalOutsourching');
    const totalLakiLakiEl = document.getElementById('totalLakiLaki');
    const totalPerempuanEl = document.getElementById('totalPerempuan');
    const totalBidangEl = document.getElementById('totalBidang');
    const totalJabatanEl = document.getElementById('totalJabatan');
    
    if (totalPegawaiEl) animateValue(totalPegawaiEl, 0, stats.totalPegawai || 0, 1000);
    if (totalPNSEl) animateValue(totalPNSEl, 0, stats.totalPNS || 0, 1000);
    if (totalPPPKEl) animateValue(totalPPPKEl, 0, stats.totalPPPK || 0, 1000);
    if (totalOutsourchingEl) animateValue(totalOutsourchingEl, 0, stats.totalOutsourching || 0, 1000);
    if (totalLakiLakiEl) animateValue(totalLakiLakiEl, 0, stats.totalLakiLaki || 0, 1000);
    if (totalPerempuanEl) animateValue(totalPerempuanEl, 0, stats.totalPerempuan || 0, 1000);
    if (totalBidangEl) animateValue(totalBidangEl, 0, stats.totalBidang || 0, 1000);
    if (totalJabatanEl) animateValue(totalJabatanEl, 0, stats.totalJabatan || 0, 1000);
}

// Calculate statistics per bidang with breakdown by jenis pegawai
function calculateBidangStats(pegawaiData) {
    const bidangMap = {};
    
    pegawaiData.forEach(pegawai => {
        // Handle both snake_case (from Supabase) and camelCase (from localStorage)
        const bidang = pegawai.bidang || '';
        const jenisPegawai = pegawai.jenis_pegawai || pegawai.jenisPegawai || '';
        
        if (!bidang) return;
        
        if (!bidangMap[bidang]) {
            bidangMap[bidang] = {
                total: 0,
                pns: 0,
                pppk: 0,
                pppkParuhWaktu: 0,
                outsourching: 0
            };
        }
        
        bidangMap[bidang].total++;
        
        // Count by jenis pegawai (exact match)
        if (jenisPegawai === 'PNS') {
            bidangMap[bidang].pns++;
        } else if (jenisPegawai === 'PPPK') {
            bidangMap[bidang].pppk++;
        } else if (jenisPegawai === 'PPPK - Paruh Waktu') {
            bidangMap[bidang].pppkParuhWaktu++;
        } else if (jenisPegawai === 'Outsourching') {
            bidangMap[bidang].outsourching++;
        }
    });
    
    return bidangMap;
}

// Display bidang statistics in the dashboard
function displayBidangStats(bidangStats) {
    const container = document.getElementById('bidangStatsContainer');
    if (!container) return;
    
    const bidangKeys = Object.keys(bidangStats).sort();
    
    if (bidangKeys.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-secondary); padding: 2rem;">Belum ada data pegawai per bidang</p>';
        return;
    }
    
    let html = '<div class="bidang-stats-grid">';
    
    bidangKeys.forEach(bidang => {
        const stats = bidangStats[bidang];
        html += `
            <div class="bidang-stat-card">
                <div class="bidang-stat-header">
                    <h3>${bidang}</h3>
                    <span class="bidang-stat-total">Total: ${stats.total}</span>
                </div>
                <div class="bidang-stat-breakdown">
                    <div class="breakdown-item">
                        <span class="breakdown-label">PNS:</span>
                        <span class="breakdown-value pns">${stats.pns}</span>
                    </div>
                    <div class="breakdown-item">
                        <span class="breakdown-label">PPPK:</span>
                        <span class="breakdown-value pppk">${stats.pppk}</span>
                    </div>
                    <div class="breakdown-item">
                        <span class="breakdown-label">PPPK Paruh Waktu:</span>
                        <span class="breakdown-value pppk-paruh">${stats.pppkParuhWaktu}</span>
                    </div>
                    <div class="breakdown-item">
                        <span class="breakdown-label">Outsourching:</span>
                        <span class="breakdown-value outsourching">${stats.outsourching}</span>
                    </div>
                </div>
            </div>
        `;
    });
    
    html += '</div>';
    container.innerHTML = html;
}

function animateValue(element, start, end, duration, formatter = (val) => val) {
    const startTime = performance.now();
    
    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Easing function
        const easeOutQuart = 1 - Math.pow(1 - progress, 4);
        const current = Math.floor(start + (end - start) * easeOutQuart);
        
        element.textContent = formatter(current);
        
        if (progress < 1) {
            requestAnimationFrame(update);
        } else {
            element.textContent = formatter(end);
        }
    }
    
    requestAnimationFrame(update);
}

async function loadRecentActivity() {
    const activityList = document.getElementById('activityList');
    if (!activityList) return;
    
    if (!supabaseClient) {
        // Mock activity data
        activityList.innerHTML = `
            <div class="activity-item">
                <i class="fas fa-user-plus" style="color: var(--success-color);"></i>
                <div>
                    <p>New user registered</p>
                    <span style="font-size: 0.75rem; color: var(--text-secondary);">2 minutes ago</span>
                </div>
            </div>
            <div class="activity-item">
                <i class="fas fa-shopping-cart" style="color: var(--primary-color);"></i>
                <div>
                    <p>New order received</p>
                    <span style="font-size: 0.75rem; color: var(--text-secondary);">15 minutes ago</span>
                </div>
            </div>
            <div class="activity-item">
                <i class="fas fa-box" style="color: var(--warning-color);"></i>
                <div>
                    <p>Product updated</p>
                    <span style="font-size: 0.75rem; color: var(--text-secondary);">1 hour ago</span>
                </div>
            </div>
        `;
        return;
    }
    
    try {
        // Example: Fetch recent activity from Supabase
        // Adjust based on your database structure
        const { data, error } = await supabaseClient
            .from('activities')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(5);
        
        if (error) throw error;
        
        if (data && data.length > 0) {
            activityList.innerHTML = data.map(activity => `
                <div class="activity-item">
                    <i class="fas ${getActivityIcon(activity.type)}" style="color: var(--primary-color);"></i>
                    <div>
                        <p>${activity.description}</p>
                        <span style="font-size: 0.75rem; color: var(--text-secondary);">${formatTimeAgo(activity.created_at)}</span>
                    </div>
                </div>
            `).join('');
        }
    } catch (error) {
        console.error('Error loading recent activity:', error);
    }
}

function getActivityIcon(type) {
    const icons = {
        user: 'fa-user-plus',
        order: 'fa-shopping-cart',
        product: 'fa-box',
        payment: 'fa-credit-card',
        default: 'fa-circle'
    };
    return icons[type] || icons.default;
}

function formatTimeAgo(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);
    
    if (diffInSeconds < 60) return `${diffInSeconds} seconds ago`;
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    return `${Math.floor(diffInSeconds / 86400)} days ago`;
}

// ===== Master Page Data Loading Functions =====
let pegawaiData = [];
let filteredPegawaiData = [];
let editingPegawaiId = null;
let pegawaiFormInitialized = false;

async function loadMasterPegawaiData() {
    console.log('Loading Master Pegawai data...');
    
    // Re-initialize submenu navigation to ensure it works
    initSubmenuNavigation();
    
    // Ensure page is visible first
    const pageContent = document.querySelector('[data-content="master-pegawai"]');
    if (pageContent) {
        pageContent.style.display = 'block';
        console.log('Master Pegawai page displayed');
        
        // Ensure modal is hidden initially
        const modal = document.getElementById('formPegawaiModal');
        if (modal) {
            modal.style.display = 'none';
        }
    } else {
        console.error('Master Pegawai page content not found!');
    }
    
    // Initialize form if not already initialized
    initPegawaiForm();
    
    // Load and render table data
    loadPegawaiFromLocalStorage();
    
    // Load from Supabase if available
    if (supabaseClient) {
        try {
            const { data, error } = await supabaseClient
                .from('pegawai')
                .select('*')
                .order('created_at', { ascending: true }); // Data lama di atas, baru di bawah
            
            if (error) throw error;
            
            if (data) {
                // Convert snake_case from database to camelCase for JavaScript
                pegawaiData = data.map(item => ({
                    id: item.id,
                    namaPegawai: item.nama_pegawai,
                    jenisPegawai: item.jenis_pegawai,
                    nip: item.nip,
                    jenisKelamin: item.jenis_kelamin,
                    pangkatGolongan: item.pangkat_golongan,
                    jabatanDinas: item.jabatan_dinas,
                    jabatanKeuangan: item.jabatan_keuangan,
                    bidang: item.bidang,
                    created_at: item.created_at,
                    updated_at: item.updated_at
                }));
                // Reset filter when loading new data
                filteredPegawaiData = [];
                renderPegawaiTable();
            } else {
                loadPegawaiFromLocalStorage();
            }
        } catch (error) {
            console.error('Error loading pegawai data:', error);
            // Fallback to localStorage
            loadPegawaiFromLocalStorage();
        }
    } else {
        // Use localStorage as fallback
        loadPegawaiFromLocalStorage();
    }
    
    // Also add event listener to button as backup
    setTimeout(() => {
        const btnTambah = document.getElementById('btnTambahPegawai');
        if (btnTambah) {
            // Add click event listener
            btnTambah.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('Button tambah pegawai clicked');
                showFormPegawai();
            });
            console.log('Button tambah pegawai event listener added');
        } else {
            console.warn('Button tambah pegawai not found');
        }
    }, 300);
}

function loadPegawaiFromLocalStorage() {
    const stored = localStorage.getItem('pegawaiData');
    if (stored) {
        pegawaiData = JSON.parse(stored);
        // Reset filter when loading new data
        filteredPegawaiData = [];
        renderPegawaiTable();
    } else {
        pegawaiData = [];
        filteredPegawaiData = [];
        renderPegawaiTable();
    }
}

function savePegawaiToLocalStorage() {
    localStorage.setItem('pegawaiData', JSON.stringify(pegawaiData));
}

function renderPegawaiTable() {
    const tbody = document.getElementById('tablePegawaiBody');
    if (!tbody) {
        console.warn('tablePegawaiBody not found');
        return;
    }
    
    // Use filtered data if filter is active, otherwise use all data
    // Check if any filter is active
    const hasActiveFilter = document.getElementById('filterSearch')?.value || 
                           document.getElementById('filterJenisPegawai')?.value ||
                           document.getElementById('filterBidang')?.value ||
                           document.getElementById('filterJenisKelamin')?.value ||
                           document.getElementById('filterJabatanKeuangan')?.value;
    
    const dataToRender = hasActiveFilter ? filteredPegawaiData : pegawaiData;
    
    console.log('Rendering pegawai table with', dataToRender.length, 'items');
    
    if (dataToRender.length === 0) {
        tbody.innerHTML = '<tr><td colspan="10" class="text-center">Tidak ada data pegawai</td></tr>';
        updateFilterResultCount(0);
        return;
    }
    
    tbody.innerHTML = dataToRender.map((pegawai, index) => {
        // Find original index in pegawaiData for edit/delete
        const originalIndex = pegawaiData.findIndex(p => p.id === pegawai.id);
        return `
        <tr>
            <td>${index + 1}</td>
            <td>${pegawai.namaPegawai || '-'}</td>
            <td>${pegawai.jenisPegawai || '-'}</td>
            <td>${pegawai.nip || '-'}</td>
            <td>${pegawai.jenisKelamin || '-'}</td>
            <td>${pegawai.pangkatGolongan || '-'}</td>
            <td>${pegawai.jabatanDinas || '-'}</td>
            <td>${pegawai.jabatanKeuangan || '-'}</td>
            <td>${pegawai.bidang || '-'}</td>
            <td>
                <div class="table-actions">
                    <button class="btn-icon btn-edit" onclick="editPegawai(${originalIndex})" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon btn-delete" onclick="deletePegawai(${originalIndex})" title="Hapus">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `;
    }).join('');
    
    updateFilterResultCount(dataToRender.length);
}

// Apply filter to pegawai data
function applyFilter() {
    const searchTerm = (document.getElementById('filterSearch')?.value || '').toLowerCase();
    const jenisPegawai = document.getElementById('filterJenisPegawai')?.value || '';
    const bidang = document.getElementById('filterBidang')?.value || '';
    const jenisKelamin = document.getElementById('filterJenisKelamin')?.value || '';
    const jabatanKeuangan = document.getElementById('filterJabatanKeuangan')?.value || '';
    
    filteredPegawaiData = pegawaiData.filter(pegawai => {
        // Search filter (nama or NIP)
        const nama = (pegawai.namaPegawai || '').toLowerCase();
        const nip = (pegawai.nip || '').toLowerCase();
        const matchesSearch = !searchTerm || nama.includes(searchTerm) || nip.includes(searchTerm);
        
        // Jenis Pegawai filter
        const matchesJenisPegawai = !jenisPegawai || (pegawai.jenisPegawai || '') === jenisPegawai;
        
        // Bidang filter
        const matchesBidang = !bidang || (pegawai.bidang || '') === bidang;
        
        // Jenis Kelamin filter
        const matchesJenisKelamin = !jenisKelamin || (pegawai.jenisKelamin || '') === jenisKelamin;
        
        // Jabatan Keuangan filter
        const matchesJabatanKeuangan = !jabatanKeuangan || (pegawai.jabatanKeuangan || '') === jabatanKeuangan;
        
        return matchesSearch && matchesJenisPegawai && matchesBidang && matchesJenisKelamin && matchesJabatanKeuangan;
    });
    
    renderPegawaiTable();
}

// Reset all filters
function resetFilter() {
    document.getElementById('filterSearch').value = '';
    document.getElementById('filterJenisPegawai').value = '';
    document.getElementById('filterBidang').value = '';
    document.getElementById('filterJenisKelamin').value = '';
    document.getElementById('filterJabatanKeuangan').value = '';
    
    filteredPegawaiData = [];
    renderPegawaiTable();
}

// Update filter result count
function updateFilterResultCount(count) {
    const resultEl = document.getElementById('filterResultCount');
    if (!resultEl) return;
    
    const total = pegawaiData.length;
    const hasActiveFilter = document.getElementById('filterSearch')?.value || 
                           document.getElementById('filterJenisPegawai')?.value ||
                           document.getElementById('filterBidang')?.value ||
                           document.getElementById('filterJenisKelamin')?.value ||
                           document.getElementById('filterJabatanKeuangan')?.value;
    
    if (!hasActiveFilter || count === total) {
        resultEl.textContent = `Menampilkan semua data (${total} pegawai)`;
    } else {
        resultEl.textContent = `Menampilkan ${count} dari ${total} pegawai`;
    }
}

// Make functions globally available
window.applyFilter = applyFilter;
window.resetFilter = resetFilter;

function showFormPegawai(pegawaiIndex = null) {
    console.log('showFormPegawai called with index:', pegawaiIndex);
    const modal = document.getElementById('formPegawaiModal');
    const formTitle = document.getElementById('formPegawaiTitle');
    const form = document.getElementById('formPegawai');
    
    if (!modal) {
        console.error('formPegawaiModal not found!');
        return;
    }
    if (!form) {
        console.error('formPegawai not found!');
        return;
    }
    
    editingPegawaiId = pegawaiIndex;
    
    if (pegawaiIndex !== null && pegawaiData[pegawaiIndex]) {
        // Edit mode
        formTitle.textContent = 'Edit Pegawai';
        const pegawai = pegawaiData[pegawaiIndex];
        document.getElementById('namaPegawai').value = pegawai.namaPegawai || '';
        document.getElementById('jenisPegawai').value = pegawai.jenisPegawai || '';
        document.getElementById('nip').value = pegawai.nip || '';
        document.getElementById('jenisKelamin').value = pegawai.jenisKelamin || '';
        document.getElementById('pangkatGolongan').value = pegawai.pangkatGolongan || '';
        document.getElementById('jabatanDinas').value = pegawai.jabatanDinas || '';
        document.getElementById('jabatanKeuangan').value = pegawai.jabatanKeuangan || '';
        document.getElementById('bidang').value = pegawai.bidang || '';
    } else {
        // Add mode
        formTitle.textContent = 'Tambah Pegawai';
        form.reset();
    }
    
    // Show modal
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden'; // Prevent background scroll
    
    // Focus on first input field
    setTimeout(() => {
        const firstInput = form.querySelector('input, select');
        if (firstInput) {
            firstInput.focus();
        }
    }, 100);
    
    console.log('Modal displayed');
}

function closeFormPegawai() {
    const modal = document.getElementById('formPegawaiModal');
    const form = document.getElementById('formPegawai');
    
    if (modal) {
        modal.style.display = 'none';
    }
    if (form) {
        form.reset();
    }
    document.body.style.overflow = ''; // Restore background scroll
    editingPegawaiId = null;
}

async function savePegawai(formData) {
    // Convert camelCase to snake_case for database
    const pegawai = {
        nama_pegawai: formData.get('namaPegawai'),
        jenis_pegawai: formData.get('jenisPegawai'),
        nip: formData.get('nip'),
        jenis_kelamin: formData.get('jenisKelamin'),
        pangkat_golongan: formData.get('pangkatGolongan'),
        jabatan_dinas: formData.get('jabatanDinas'),
        jabatan_keuangan: formData.get('jabatanKeuangan'),
        bidang: formData.get('bidang'),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
    };
    
    if (supabaseClient) {
        try {
            console.log('Saving to Supabase...', pegawai);
            
            if (editingPegawaiId !== null) {
                // Update existing
                console.log('Updating pegawai with ID:', pegawaiData[editingPegawaiId].id);
                const { data, error } = await supabaseClient
                    .from('pegawai')
                    .update(pegawai)
                    .eq('id', pegawaiData[editingPegawaiId].id)
                    .select();
                
                if (error) {
                    console.error('Supabase update error:', error);
                    throw error;
                }
                
                console.log('✓ Update successful:', data);
                
                if (data && data[0]) {
                    // Convert snake_case to camelCase
                    pegawaiData[editingPegawaiId] = {
                        id: data[0].id,
                        namaPegawai: data[0].nama_pegawai,
                        jenisPegawai: data[0].jenis_pegawai,
                        nip: data[0].nip,
                        jenisKelamin: data[0].jenis_kelamin,
                        pangkatGolongan: data[0].pangkat_golongan,
                        jabatanDinas: data[0].jabatan_dinas,
                        jabatanKeuangan: data[0].jabatan_keuangan,
                        bidang: data[0].bidang,
                        created_at: data[0].created_at,
                        updated_at: data[0].updated_at
                    };
                }
            } else {
                // Insert new
                console.log('Inserting new pegawai...');
                const { data, error } = await supabaseClient
                    .from('pegawai')
                    .insert([pegawai])
                    .select();
                
                if (error) {
                    console.error('Supabase insert error:', error);
                    console.error('Error details:', {
                        message: error.message,
                        details: error.details,
                        hint: error.hint,
                        code: error.code
                    });
                    throw error;
                }
                
                console.log('✓ Insert successful:', data);
                
                if (data && data[0]) {
                    // Convert snake_case to camelCase
                    // Push ke akhir array agar muncul di baris paling bawah
                    pegawaiData.push({
                        id: data[0].id,
                        namaPegawai: data[0].nama_pegawai,
                        jenisPegawai: data[0].jenis_pegawai,
                        nip: data[0].nip,
                        jenisKelamin: data[0].jenis_kelamin,
                        pangkatGolongan: data[0].pangkat_golongan,
                        jabatanDinas: data[0].jabatan_dinas,
                        jabatanKeuangan: data[0].jabatan_keuangan,
                        bidang: data[0].bidang,
                        created_at: data[0].created_at,
                        updated_at: data[0].updated_at
                    });
                    console.log('✓ Data pegawai berhasil disimpan ke database!');
                } else {
                    console.warn('⚠ Data tidak dikembalikan dari Supabase');
                }
            }
        } catch (error) {
            console.error('✗ Error saving to Supabase:', error);
            const errorMessage = error.message || 'Terjadi kesalahan saat menyimpan data';
            alert(`Error: ${errorMessage}\n\nData akan disimpan di localStorage sebagai backup.`);
            // Fallback to localStorage
            savePegawaiToLocalStorageFallback(pegawai);
        }
    } else {
        console.warn('Supabase client not available, using localStorage');
        // Use localStorage
        savePegawaiToLocalStorageFallback(pegawai);
        alert('Data disimpan di localStorage (Supabase belum dikonfigurasi)');
    }
    
    // Reset filter after save
    filteredPegawaiData = [];
    renderPegawaiTable();
    closeFormPegawai();
    
    // Refresh dashboard if on dashboard page
    const currentPage = document.querySelector('[data-content].active, .dashboard-content[style*="block"]');
    if (currentPage && (currentPage.classList.contains('dashboard-content') || currentPage.getAttribute('data-content') === 'dashboard')) {
        loadDashboardData();
    }
}

function savePegawaiToLocalStorageFallback(pegawai) {
    if (editingPegawaiId !== null) {
        pegawai.id = pegawaiData[editingPegawaiId].id || Date.now().toString();
        pegawaiData[editingPegawaiId] = pegawai;
    } else {
        pegawai.id = Date.now().toString();
        // Push ke akhir array agar muncul di baris paling bawah
        pegawaiData.push(pegawai);
    }
    savePegawaiToLocalStorage();
}

function editPegawai(index) {
    showFormPegawai(index);
}

async function deletePegawai(index) {
    if (!confirm('Apakah Anda yakin ingin menghapus data pegawai ini?')) {
        return;
    }
    
    const pegawai = pegawaiData[index];
    
    if (supabaseClient && pegawai.id) {
        try {
            const { error } = await supabaseClient
                .from('pegawai')
                .delete()
                .eq('id', pegawai.id);
            
            if (error) throw error;
        } catch (error) {
            console.error('Error deleting from Supabase:', error);
        }
    }
    
    pegawaiData.splice(index, 1);
    savePegawaiToLocalStorage();
    // Reset filter after delete
    filteredPegawaiData = [];
    renderPegawaiTable();
    
    // Refresh dashboard if on dashboard page
    const currentPage = document.querySelector('[data-content].active, .dashboard-content[style*="block"]');
    if (currentPage && (currentPage.classList.contains('dashboard-content') || currentPage.getAttribute('data-content') === 'dashboard')) {
        loadDashboardData();
    }
}

// Form submit handler
function initPegawaiForm() {
    if (pegawaiFormInitialized) return;
    
    const form = document.getElementById('formPegawai');
    const modal = document.getElementById('formPegawaiModal');
    
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(form);
            
            // Validate required fields
            if (!formData.get('namaPegawai') || !formData.get('jenisPegawai') || 
                !formData.get('nip') || !formData.get('jenisKelamin') || 
                !formData.get('pangkatGolongan') || !formData.get('jabatanDinas') || 
                !formData.get('jabatanKeuangan') || !formData.get('bidang')) {
                alert('Mohon lengkapi semua field yang wajib diisi');
                return;
            }
            
            showLoading();
            try {
                await savePegawai(formData);
                alert(editingPegawaiId !== null ? 'Data pegawai berhasil diperbarui' : 'Data pegawai berhasil ditambahkan');
            } catch (error) {
                console.error('Error saving pegawai:', error);
                alert('Terjadi kesalahan saat menyimpan data');
            } finally {
                hideLoading();
            }
        });
        pegawaiFormInitialized = true;
    }
    
    // Close modal when clicking on overlay
    if (modal) {
        modal.addEventListener('click', (e) => {
            // Close only if clicking on overlay, not on modal container
            if (e.target === modal) {
                closeFormPegawai();
            }
        });
        
        // Close modal on Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal.style.display === 'flex') {
                closeFormPegawai();
            }
        });
    }
}

// Make functions globally available - do this early
window.navigateToPage = navigateToPage;
window.showFormPegawai = showFormPegawai;
window.closeFormPegawai = closeFormPegawai;
window.editPegawai = editPegawai;
window.deletePegawai = deletePegawai;

// Also make it available immediately when script loads
if (typeof window !== 'undefined') {
    window.navigateToPage = navigateToPage;
    console.log('navigateToPage function made available globally');
}

// ===== Master Tujuan Data Loading Functions =====
let tujuanData = [];
let filteredTujuanData = [];
let editingTujuanId = null;
let tujuanFormInitialized = false;

async function loadMasterTujuanData() {
    console.log('Loading Master Tujuan data...');
    
    // Re-initialize submenu navigation to ensure it works
    initSubmenuNavigation();
    
    // Ensure page is visible first
    const pageContent = document.querySelector('[data-content="master-tujuan"]');
    if (pageContent) {
        pageContent.style.display = 'block';
        console.log('Master Tujuan page displayed');
        
        // Ensure modal is hidden initially
        const modal = document.getElementById('formTujuanModal');
        if (modal) {
            modal.style.display = 'none';
        }
    } else {
        console.error('Master Tujuan page content not found!');
    }
    
    // Initialize form if not already initialized
    initTujuanForm();
    
    // Load and render table data
    loadTujuanFromLocalStorage();
    
    // Load from Supabase if available
    if (supabaseClient) {
        try {
            const { data, error } = await supabaseClient
                .from('tujuan')
                .select('*')
                .order('created_at', { ascending: true });
            
            if (error) throw error;
            
            if (data) {
                // Convert snake_case from database to camelCase for JavaScript
                tujuanData = data.map(item => ({
                    id: item.id,
                    kotaTujuan: item.kota_tujuan,
                    created_at: item.created_at,
                    updated_at: item.updated_at
                }));
                // Reset filter when loading new data
                filteredTujuanData = [];
                renderTujuanTable();
                saveTujuanToLocalStorage();
            } else {
                loadTujuanFromLocalStorage();
            }
        } catch (error) {
            console.error('Error loading tujuan data:', error);
            // Fallback to localStorage
            loadTujuanFromLocalStorage();
        }
    } else {
        // Use localStorage as fallback
        loadTujuanFromLocalStorage();
    }
    
    // Also add event listener to button as backup
    setTimeout(() => {
        const btnTambah = document.getElementById('btnTambahTujuan');
        if (btnTambah) {
            btnTambah.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('Button tambah tujuan clicked');
                showFormTujuan();
            });
            console.log('Button tambah tujuan event listener added');
        } else {
            console.warn('Button tambah tujuan not found');
        }
    }, 300);
}

function loadTujuanFromLocalStorage() {
    const stored = localStorage.getItem('tujuanData');
    if (stored) {
        tujuanData = JSON.parse(stored);
        filteredTujuanData = [];
        renderTujuanTable();
    } else {
        tujuanData = [];
        filteredTujuanData = [];
        renderTujuanTable();
    }
}

function saveTujuanToLocalStorage() {
    localStorage.setItem('tujuanData', JSON.stringify(tujuanData));
}

function renderTujuanTable() {
    const tbody = document.getElementById('tableTujuanBody');
    if (!tbody) {
        console.warn('tableTujuanBody not found');
        return;
    }
    
    // Use filtered data if filter is active, otherwise use all data
    const hasActiveFilter = document.getElementById('filterSearchTujuan')?.value || 
                           document.getElementById('filterAbjadTujuan')?.value;
    
    const dataToRender = hasActiveFilter ? filteredTujuanData : tujuanData;
    
    // Sort by kota tujuan alphabetically
    const sortedData = [...dataToRender].sort((a, b) => {
        const kotaA = (a.kotaTujuan || '').toUpperCase();
        const kotaB = (b.kotaTujuan || '').toUpperCase();
        return kotaA.localeCompare(kotaB, 'id');
    });
    
    console.log('Rendering tujuan table with', sortedData.length, 'items');
    
    if (sortedData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="text-center">Tidak ada data tujuan</td></tr>';
        updateFilterResultCountTujuan(0);
        return;
    }
    
    tbody.innerHTML = sortedData.map((tujuan, index) => {
        const originalIndex = tujuanData.findIndex(t => t.id === tujuan.id);
        const createdDate = tujuan.created_at ? new Date(tujuan.created_at).toLocaleDateString('id-ID') : '-';
        return `
        <tr>
            <td>${index + 1}</td>
            <td>${tujuan.kotaTujuan || '-'}</td>
            <td>${createdDate}</td>
            <td>
                <div class="table-actions">
                    <button class="btn-icon btn-edit" onclick="editTujuan(${originalIndex})" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon btn-delete" onclick="deleteTujuan(${originalIndex})" title="Hapus">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `;
    }).join('');
    
    updateFilterResultCountTujuan(sortedData.length);
}

// Apply filter to tujuan data
function applyFilterTujuan() {
    const searchTerm = (document.getElementById('filterSearchTujuan')?.value || '').toLowerCase();
    const filterAbjad = document.getElementById('filterAbjadTujuan')?.value || '';
    
    filteredTujuanData = tujuanData.filter(tujuan => {
        const kotaTujuan = (tujuan.kotaTujuan || '').toLowerCase();
        
        // Search filter
        const matchesSearch = !searchTerm || kotaTujuan.includes(searchTerm);
        
        // Abjad filter (filter by first letter)
        let matchesAbjad = true;
        if (filterAbjad) {
            const firstLetter = (tujuan.kotaTujuan || '').charAt(0).toUpperCase();
            matchesAbjad = firstLetter === filterAbjad;
        }
        
        return matchesSearch && matchesAbjad;
    });
    
    renderTujuanTable();
}

// Reset all filters
function resetFilterTujuan() {
    document.getElementById('filterSearchTujuan').value = '';
    document.getElementById('filterAbjadTujuan').value = '';
    
    filteredTujuanData = [];
    renderTujuanTable();
}

// Update filter result count
function updateFilterResultCountTujuan(count) {
    const resultEl = document.getElementById('filterResultCountTujuan');
    if (!resultEl) return;
    
    const total = tujuanData.length;
    const hasActiveFilter = document.getElementById('filterSearchTujuan')?.value || 
                           document.getElementById('filterAbjadTujuan')?.value;
    
    if (!hasActiveFilter || count === total) {
        resultEl.textContent = `Menampilkan semua data (${total} tujuan)`;
    } else {
        resultEl.textContent = `Menampilkan ${count} dari ${total} tujuan`;
    }
}

// Make functions globally available
window.applyFilterTujuan = applyFilterTujuan;
window.resetFilterTujuan = resetFilterTujuan;

function showFormTujuan(tujuanIndex = null) {
    const modal = document.getElementById('formTujuanModal');
    const form = document.getElementById('formTujuan');
    const formTitle = document.getElementById('formTujuanTitle');
    
    if (!modal) {
        console.error('formTujuanModal not found!');
        return;
    }
    if (!form) {
        console.error('formTujuan not found!');
        return;
    }
    
    editingTujuanId = tujuanIndex;
    
    if (tujuanIndex !== null && tujuanData[tujuanIndex]) {
        // Edit mode
        formTitle.textContent = 'Edit Tujuan';
        const tujuan = tujuanData[tujuanIndex];
        document.getElementById('kotaTujuan').value = tujuan.kotaTujuan || '';
    } else {
        // Add mode
        formTitle.textContent = 'Tambah Tujuan';
        form.reset();
    }
    
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    
    // Focus on first input field
    setTimeout(() => {
        const firstInput = form.querySelector('input, select');
        if (firstInput) {
            firstInput.focus();
        }
    }, 100);
    
    console.log('Modal displayed');
}

function closeFormTujuan() {
    const modal = document.getElementById('formTujuanModal');
    const form = document.getElementById('formTujuan');
    
    if (modal) {
        modal.style.display = 'none';
    }
    if (form) {
        form.reset();
    }
    
    document.body.style.overflow = '';
    editingTujuanId = null;
}

async function saveTujuan(formData) {
    const tujuan = {
        kota_tujuan: formData.get('kotaTujuan'),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
    };
    
    if (supabaseClient) {
        try {
            console.log('Saving to Supabase...', tujuan);
            
            if (editingTujuanId !== null) {
                // Update existing
                console.log('Updating tujuan with ID:', tujuanData[editingTujuanId].id);
                const { data, error } = await supabaseClient
                    .from('tujuan')
                    .update(tujuan)
                    .eq('id', tujuanData[editingTujuanId].id)
                    .select();
                
                if (error) {
                    console.error('Supabase update error:', error);
                    throw error;
                }
                
                console.log('✓ Update successful:', data);
                
                if (data && data[0]) {
                    tujuanData[editingTujuanId] = {
                        id: data[0].id,
                        kotaTujuan: data[0].kota_tujuan,
                        created_at: data[0].created_at,
                        updated_at: data[0].updated_at
                    };
                }
            } else {
                // Insert new
                console.log('Inserting new tujuan...');
                const { data, error } = await supabaseClient
                    .from('tujuan')
                    .insert([tujuan])
                    .select();
                
                if (error) {
                    console.error('Supabase insert error:', error);
                    console.error('Error details:', {
                        message: error.message,
                        details: error.details,
                        hint: error.hint,
                        code: error.code
                    });
                    throw error;
                }
                
                console.log('✓ Insert successful:', data);
                
                if (data && data[0]) {
                    tujuanData.push({
                        id: data[0].id,
                        kotaTujuan: data[0].kota_tujuan,
                        created_at: data[0].created_at,
                        updated_at: data[0].updated_at
                    });
                    console.log('✓ Data tujuan berhasil disimpan ke database!');
                } else {
                    console.warn('⚠ Data tidak dikembalikan dari Supabase');
                }
            }
        } catch (error) {
            console.error('✗ Error saving to Supabase:', error);
            const errorMessage = error.message || 'Terjadi kesalahan saat menyimpan data';
            alert(`Error: ${errorMessage}\n\nData akan disimpan di localStorage sebagai backup.`);
            // Fallback to localStorage
            saveTujuanToLocalStorageFallback(tujuan);
        }
    } else {
        console.warn('Supabase client not available, using localStorage');
        // Use localStorage
        saveTujuanToLocalStorageFallback(tujuan);
        alert('Data disimpan di localStorage (Supabase belum dikonfigurasi)');
    }
    
    // Reset filter after save
    filteredTujuanData = [];
    renderTujuanTable();
    closeFormTujuan();
}

function saveTujuanToLocalStorageFallback(tujuan) {
    if (editingTujuanId !== null) {
        tujuan.id = tujuanData[editingTujuanId].id || Date.now().toString();
        tujuanData[editingTujuanId] = {
            id: tujuan.id,
            kotaTujuan: tujuan.kota_tujuan,
            created_at: tujuan.created_at || new Date().toISOString(),
            updated_at: tujuan.updated_at || new Date().toISOString()
        };
    } else {
        tujuan.id = Date.now().toString();
        tujuanData.push({
            id: tujuan.id,
            kotaTujuan: tujuan.kota_tujuan,
            created_at: tujuan.created_at || new Date().toISOString(),
            updated_at: tujuan.updated_at || new Date().toISOString()
        });
    }
    saveTujuanToLocalStorage();
}

function editTujuan(index) {
    showFormTujuan(index);
}

async function deleteTujuan(index) {
    if (!confirm('Apakah Anda yakin ingin menghapus data tujuan ini?')) {
        return;
    }
    
    const tujuan = tujuanData[index];
    
    if (supabaseClient && tujuan.id) {
        try {
            const { error } = await supabaseClient
                .from('tujuan')
                .delete()
                .eq('id', tujuan.id);
            
            if (error) throw error;
        } catch (error) {
            console.error('Error deleting from Supabase:', error);
        }
    }
    
    tujuanData.splice(index, 1);
    saveTujuanToLocalStorage();
    filteredTujuanData = [];
    renderTujuanTable();
}

// Form submit handler
function initTujuanForm() {
    if (tujuanFormInitialized) return;
    
    const form = document.getElementById('formTujuan');
    const modal = document.getElementById('formTujuanModal');
    
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(form);
            
            // Validate required fields
            if (!formData.get('kotaTujuan')) {
                alert('Mohon lengkapi semua field yang wajib diisi');
                return;
            }
            
            showLoading();
            try {
                await saveTujuan(formData);
            } catch (error) {
                console.error('Error saving tujuan:', error);
                alert('Terjadi kesalahan saat menyimpan data');
            } finally {
                hideLoading();
            }
        });
        
        tujuanFormInitialized = true;
        console.log('Tujuan form initialized');
    }
    
    // Close modal on overlay click
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeFormTujuan();
            }
        });
    }
    
    // Close modal on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal && modal.style.display === 'flex') {
            closeFormTujuan();
        }
    });
}

// Make functions globally available
window.showFormTujuan = showFormTujuan;
window.closeFormTujuan = closeFormTujuan;
window.editTujuan = editTujuan;
window.deleteTujuan = deleteTujuan;

// ===== Master Tingkat Biaya Data Loading Functions =====
let tingkatBiayaData = [];
let filteredTingkatBiayaData = [];
let editingTingkatBiayaId = null;
let tingkatBiayaFormInitialized = false;

async function loadMasterTingkatBiayaData() {
    console.log('Loading Master Tingkat Biaya data...');
    
    // Re-initialize submenu navigation to ensure it works
    initSubmenuNavigation();
    
    // Ensure page is visible first
    const pageContent = document.querySelector('[data-content="master-tingkat-biaya"]');
    if (pageContent) {
        pageContent.style.display = 'block';
        console.log('Master Tingkat Biaya page displayed');
        
        // Ensure modal is hidden initially
        const modal = document.getElementById('formTingkatBiayaModal');
        if (modal) {
            modal.style.display = 'none';
        }
    } else {
        console.error('Master Tingkat Biaya page content not found!');
    }
    
    // Initialize form if not already initialized
    initTingkatBiayaForm();
    
    // Load and render table data
    loadTingkatBiayaFromLocalStorage();
    
    // Load from Supabase if available
    if (supabaseClient) {
        try {
            const { data, error } = await supabaseClient
                .from('tingkat_biaya')
                .select('*')
                .order('tingkat', { ascending: true });
            
            if (error) throw error;
            
            if (data) {
                // Convert snake_case from database to camelCase for JavaScript
                tingkatBiayaData = data.map(item => ({
                    id: item.id,
                    tingkat: item.tingkat,
                    namaTingkat: item.nama_tingkat,
                    keterangan: item.keterangan || '',
                    created_at: item.created_at,
                    updated_at: item.updated_at
                }));
                // Reset filter when loading new data
                filteredTingkatBiayaData = [];
                renderTingkatBiayaTable();
                saveTingkatBiayaToLocalStorage();
            } else {
                loadTingkatBiayaFromLocalStorage();
            }
        } catch (error) {
            console.error('Error loading tingkat biaya data:', error);
            // Fallback to localStorage
            loadTingkatBiayaFromLocalStorage();
        }
    } else {
        // Use localStorage as fallback
        loadTingkatBiayaFromLocalStorage();
    }
    
    // Also add event listener to button as backup
    setTimeout(() => {
        const btnTambah = document.getElementById('btnTambahTingkatBiaya');
        if (btnTambah) {
            btnTambah.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('Button tambah tingkat biaya clicked');
                showFormTingkatBiaya();
            });
            console.log('Button tambah tingkat biaya event listener added');
        } else {
            console.warn('Button tambah tingkat biaya not found');
        }
    }, 300);
}

function loadTingkatBiayaFromLocalStorage() {
    const stored = localStorage.getItem('tingkatBiayaData');
    if (stored) {
        tingkatBiayaData = JSON.parse(stored);
        filteredTingkatBiayaData = [];
        renderTingkatBiayaTable();
    } else {
        tingkatBiayaData = [];
        filteredTingkatBiayaData = [];
        renderTingkatBiayaTable();
    }
}

function saveTingkatBiayaToLocalStorage() {
    localStorage.setItem('tingkatBiayaData', JSON.stringify(tingkatBiayaData));
}

function renderTingkatBiayaTable() {
    const tbody = document.getElementById('tableTingkatBiayaBody');
    if (!tbody) {
        console.warn('tableTingkatBiayaBody not found');
        return;
    }
    
    // Use filtered data if filter is active, otherwise use all data
    const hasActiveFilter = false; // Can add filter later if needed
    const dataToRender = hasActiveFilter ? filteredTingkatBiayaData : tingkatBiayaData;
    
    // Sort by tingkat (A, B, C, D, E, F)
    const sortedData = [...dataToRender].sort((a, b) => {
        return (a.tingkat || '').localeCompare(b.tingkat || '');
    });
    
    console.log('Rendering tingkat biaya table with', sortedData.length, 'items');
    
    if (sortedData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center">Tidak ada data tingkat biaya</td></tr>';
        return;
    }
    
    tbody.innerHTML = sortedData.map((tingkatBiaya, index) => {
        const originalIndex = tingkatBiayaData.findIndex(t => t.id === tingkatBiaya.id);
        const createdDate = tingkatBiaya.created_at ? new Date(tingkatBiaya.created_at).toLocaleDateString('id-ID') : '-';
        return `
        <tr>
            <td>${index + 1}</td>
            <td><strong>Tingkat ${tingkatBiaya.tingkat || '-'}</strong></td>
            <td>${tingkatBiaya.namaTingkat || '-'}</td>
            <td>${tingkatBiaya.keterangan || '-'}</td>
            <td>${createdDate}</td>
            <td>
                <div class="table-actions">
                    <button class="btn-icon btn-edit" onclick="editTingkatBiaya(${originalIndex})" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon btn-delete" onclick="deleteTingkatBiaya(${originalIndex})" title="Hapus">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `;
    }).join('');
}

function showFormTingkatBiaya(tingkatBiayaIndex = null) {
    const modal = document.getElementById('formTingkatBiayaModal');
    const form = document.getElementById('formTingkatBiaya');
    const formTitle = document.getElementById('formTingkatBiayaTitle');
    
    if (!modal) {
        console.error('formTingkatBiayaModal not found!');
        return;
    }
    if (!form) {
        console.error('formTingkatBiaya not found!');
        return;
    }
    
    editingTingkatBiayaId = tingkatBiayaIndex;
    
    if (tingkatBiayaIndex !== null && tingkatBiayaData[tingkatBiayaIndex]) {
        // Edit mode
        formTitle.textContent = 'Edit Tingkat Biaya';
        const tingkatBiaya = tingkatBiayaData[tingkatBiayaIndex];
        document.getElementById('tingkat').value = tingkatBiaya.tingkat || '';
        document.getElementById('namaTingkat').value = tingkatBiaya.namaTingkat || '';
        document.getElementById('keterangan').value = tingkatBiaya.keterangan || '';
    } else {
        // Add mode
        formTitle.textContent = 'Tambah Tingkat Biaya';
        form.reset();
    }
    
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    
    // Focus on first input field
    setTimeout(() => {
        const firstInput = form.querySelector('input, select');
        if (firstInput) {
            firstInput.focus();
        }
    }, 100);
    
    console.log('Modal displayed');
}

function closeFormTingkatBiaya() {
    const modal = document.getElementById('formTingkatBiayaModal');
    const form = document.getElementById('formTingkatBiaya');
    
    if (modal) {
        modal.style.display = 'none';
    }
    if (form) {
        form.reset();
    }
    
    document.body.style.overflow = '';
    editingTingkatBiayaId = null;
}

async function saveTingkatBiaya(formData) {
    const tingkatBiaya = {
        tingkat: formData.get('tingkat'),
        nama_tingkat: formData.get('namaTingkat'),
        keterangan: formData.get('keterangan') || null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
    };
    
    if (supabaseClient) {
        try {
            console.log('Saving to Supabase...', tingkatBiaya);
            
            if (editingTingkatBiayaId !== null) {
                // Update existing
                console.log('Updating tingkat biaya with ID:', tingkatBiayaData[editingTingkatBiayaId].id);
                const { data, error } = await supabaseClient
                    .from('tingkat_biaya')
                    .update(tingkatBiaya)
                    .eq('id', tingkatBiayaData[editingTingkatBiayaId].id)
                    .select();
                
                if (error) {
                    console.error('Supabase update error:', error);
                    throw error;
                }
                
                console.log('✓ Update successful:', data);
                
                if (data && data[0]) {
                    tingkatBiayaData[editingTingkatBiayaId] = {
                        id: data[0].id,
                        tingkat: data[0].tingkat,
                        namaTingkat: data[0].nama_tingkat,
                        keterangan: data[0].keterangan || '',
                        created_at: data[0].created_at,
                        updated_at: data[0].updated_at
                    };
                }
            } else {
                // Insert new
                console.log('Inserting new tingkat biaya...');
                const { data, error } = await supabaseClient
                    .from('tingkat_biaya')
                    .insert([tingkatBiaya])
                    .select();
                
                if (error) {
                    console.error('Supabase insert error:', error);
                    console.error('Error details:', {
                        message: error.message,
                        details: error.details,
                        hint: error.hint,
                        code: error.code
                    });
                    throw error;
                }
                
                console.log('✓ Insert successful:', data);
                
                if (data && data[0]) {
                    tingkatBiayaData.push({
                        id: data[0].id,
                        tingkat: data[0].tingkat,
                        namaTingkat: data[0].nama_tingkat,
                        keterangan: data[0].keterangan || '',
                        created_at: data[0].created_at,
                        updated_at: data[0].updated_at
                    });
                    console.log('✓ Data tingkat biaya berhasil disimpan ke database!');
                } else {
                    console.warn('⚠ Data tidak dikembalikan dari Supabase');
                }
            }
        } catch (error) {
            console.error('✗ Error saving to Supabase:', error);
            const errorMessage = error.message || 'Terjadi kesalahan saat menyimpan data';
            alert(`Error: ${errorMessage}\n\nData akan disimpan di localStorage sebagai backup.`);
            // Fallback to localStorage
            saveTingkatBiayaToLocalStorageFallback(tingkatBiaya);
        }
    } else {
        console.warn('Supabase client not available, using localStorage');
        // Use localStorage
        saveTingkatBiayaToLocalStorageFallback(tingkatBiaya);
        alert('Data disimpan di localStorage (Supabase belum dikonfigurasi)');
    }
    
    // Reset filter after save
    filteredTingkatBiayaData = [];
    renderTingkatBiayaTable();
    closeFormTingkatBiaya();
}

function saveTingkatBiayaToLocalStorageFallback(tingkatBiaya) {
    if (editingTingkatBiayaId !== null) {
        tingkatBiaya.id = tingkatBiayaData[editingTingkatBiayaId].id || Date.now().toString();
        tingkatBiayaData[editingTingkatBiayaId] = {
            id: tingkatBiaya.id,
            tingkat: tingkatBiaya.tingkat,
            namaTingkat: tingkatBiaya.nama_tingkat,
            keterangan: tingkatBiaya.keterangan || '',
            created_at: tingkatBiaya.created_at || new Date().toISOString(),
            updated_at: tingkatBiaya.updated_at || new Date().toISOString()
        };
    } else {
        tingkatBiaya.id = Date.now().toString();
        tingkatBiayaData.push({
            id: tingkatBiaya.id,
            tingkat: tingkatBiaya.tingkat,
            namaTingkat: tingkatBiaya.nama_tingkat,
            keterangan: tingkatBiaya.keterangan || '',
            created_at: tingkatBiaya.created_at || new Date().toISOString(),
            updated_at: tingkatBiaya.updated_at || new Date().toISOString()
        });
    }
    saveTingkatBiayaToLocalStorage();
}

function editTingkatBiaya(index) {
    showFormTingkatBiaya(index);
}

async function deleteTingkatBiaya(index) {
    if (!confirm('Apakah Anda yakin ingin menghapus data tingkat biaya ini?')) {
        return;
    }
    
    const tingkatBiaya = tingkatBiayaData[index];
    
    if (supabaseClient && tingkatBiaya.id) {
        try {
            const { error } = await supabaseClient
                .from('tingkat_biaya')
                .delete()
                .eq('id', tingkatBiaya.id);
            
            if (error) throw error;
        } catch (error) {
            console.error('Error deleting from Supabase:', error);
        }
    }
    
    tingkatBiayaData.splice(index, 1);
    saveTingkatBiayaToLocalStorage();
    filteredTingkatBiayaData = [];
    renderTingkatBiayaTable();
}

// Form submit handler
function initTingkatBiayaForm() {
    if (tingkatBiayaFormInitialized) return;
    
    const form = document.getElementById('formTingkatBiaya');
    const modal = document.getElementById('formTingkatBiayaModal');
    
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(form);
            
            // Validate required fields
            if (!formData.get('tingkat') || !formData.get('namaTingkat')) {
                alert('Mohon lengkapi semua field yang wajib diisi');
                return;
            }
            
            showLoading();
            try {
                await saveTingkatBiaya(formData);
            } catch (error) {
                console.error('Error saving tingkat biaya:', error);
                alert('Terjadi kesalahan saat menyimpan data');
            } finally {
                hideLoading();
            }
        });
        
        tingkatBiayaFormInitialized = true;
        console.log('Tingkat biaya form initialized');
    }
    
    // Close modal on overlay click
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeFormTingkatBiaya();
            }
        });
    }
    
    // Close modal on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal && modal.style.display === 'flex') {
            closeFormTingkatBiaya();
        }
    });
}

// Make functions globally available
window.showFormTingkatBiaya = showFormTingkatBiaya;
window.closeFormTingkatBiaya = closeFormTingkatBiaya;
window.editTingkatBiaya = editTingkatBiaya;
window.deleteTingkatBiaya = deleteTingkatBiaya;

// ===== Master Program Data Loading Functions =====
let programData = [];
let filteredProgramData = [];
let editingProgramId = null;
let programFormInitialized = false;

async function loadMasterProgramData() {
    console.log('Loading Master Program data...');
    
    // Re-initialize submenu navigation to ensure it works
    initSubmenuNavigation();
    
    // Ensure page is visible first
    const pageContent = document.querySelector('[data-content="master-program"]');
    if (pageContent) {
        pageContent.style.display = 'block';
        console.log('Master Program page displayed');
        
        // Ensure modal is hidden initially
        const modal = document.getElementById('formProgramModal');
        if (modal) {
            modal.style.display = 'none';
        }
    } else {
        console.error('Master Program page content not found!');
    }
    
    // Initialize form if not already initialized
    initProgramForm();
    
    // Load and render table data
    loadProgramFromLocalStorage();
    
    // Load from Supabase if available
    if (supabaseClient) {
        try {
            const { data, error } = await supabaseClient
                .from('program')
                .select('*')
                .order('created_at', { ascending: true });
            
            if (error) throw error;
            
            if (data) {
                // Convert snake_case from database to camelCase for JavaScript
                programData = data.map(item => ({
                    id: item.id,
                    namaProgram: item.nama_program,
                    namaKegiatan: item.nama_kegiatan,
                    namaSubKegiatan: item.nama_sub_kegiatan,
                    kodeRekening: item.kode_rekening,
                    uraianKodeRekening: item.uraian_kode_rekening,
                    created_at: item.created_at,
                    updated_at: item.updated_at
                }));
                // Reset filter when loading new data
                filteredProgramData = [];
                renderProgramTable();
                saveProgramToLocalStorage();
            } else {
                loadProgramFromLocalStorage();
            }
        } catch (error) {
            console.error('Error loading program data:', error);
            // Fallback to localStorage
            loadProgramFromLocalStorage();
        }
    } else {
        // Use localStorage as fallback
        loadProgramFromLocalStorage();
    }
    
    // Also add event listener to button as backup
    setTimeout(() => {
        const btnTambah = document.getElementById('btnTambahProgram');
        if (btnTambah) {
            btnTambah.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('Button tambah program clicked');
                showFormProgram();
            });
            console.log('Button tambah program event listener added');
        } else {
            console.warn('Button tambah program not found');
        }
    }, 300);
}

function loadProgramFromLocalStorage() {
    const stored = localStorage.getItem('programData');
    if (stored) {
        programData = JSON.parse(stored);
        filteredProgramData = [];
        renderProgramTable();
    } else {
        programData = [];
        filteredProgramData = [];
        renderProgramTable();
    }
}

function saveProgramToLocalStorage() {
    localStorage.setItem('programData', JSON.stringify(programData));
}

function renderProgramTable() {
    const tbody = document.getElementById('tableProgramBody');
    if (!tbody) {
        console.warn('tableProgramBody not found');
        return;
    }
    
    // Use filtered data if filter is active, otherwise use all data
    const hasActiveFilter = false; // Can add filter later if needed
    const dataToRender = hasActiveFilter ? filteredProgramData : programData;
    
    console.log('Rendering program table with', dataToRender.length, 'items');
    
    if (dataToRender.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="text-center">Tidak ada data program</td></tr>';
        return;
    }
    
    tbody.innerHTML = dataToRender.map((program, index) => {
        const originalIndex = programData.findIndex(p => p.id === program.id);
        const createdDate = program.created_at ? new Date(program.created_at).toLocaleDateString('id-ID') : '-';
        return `
        <tr>
            <td>${index + 1}</td>
            <td>${program.namaProgram || '-'}</td>
            <td>${program.namaKegiatan || '-'}</td>
            <td>${program.namaSubKegiatan || '-'}</td>
            <td>${program.kodeRekening || '-'}</td>
            <td>${program.uraianKodeRekening || '-'}</td>
            <td>${createdDate}</td>
            <td>
                <div class="table-actions">
                    <button class="btn-icon btn-edit" onclick="editProgram(${originalIndex})" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon btn-delete" onclick="deleteProgram(${originalIndex})" title="Hapus">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `;
    }).join('');
}

function showFormProgram(programIndex = null) {
    const modal = document.getElementById('formProgramModal');
    const form = document.getElementById('formProgram');
    const formTitle = document.getElementById('formProgramTitle');
    
    if (!modal) {
        console.error('formProgramModal not found!');
        return;
    }
    if (!form) {
        console.error('formProgram not found!');
        return;
    }
    
    editingProgramId = programIndex;
    
    if (programIndex !== null && programData[programIndex]) {
        // Edit mode
        formTitle.textContent = 'Edit Program';
        const program = programData[programIndex];
        document.getElementById('namaProgram').value = program.namaProgram || '';
        document.getElementById('namaKegiatan').value = program.namaKegiatan || '';
        document.getElementById('namaSubKegiatan').value = program.namaSubKegiatan || '';
        document.getElementById('kodeRekening').value = program.kodeRekening || '';
        document.getElementById('uraianKodeRekening').value = program.uraianKodeRekening || '';
    } else {
        // Add mode
        formTitle.textContent = 'Tambah Program';
        form.reset();
    }
    
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    
    // Focus on first input field
    setTimeout(() => {
        const firstInput = form.querySelector('input, select, textarea');
        if (firstInput) {
            firstInput.focus();
        }
    }, 100);
    
    console.log('Modal displayed');
}

function closeFormProgram() {
    const modal = document.getElementById('formProgramModal');
    const form = document.getElementById('formProgram');
    
    if (modal) {
        modal.style.display = 'none';
    }
    if (form) {
        form.reset();
    }
    
    document.body.style.overflow = '';
    editingProgramId = null;
}

async function saveProgram(formData) {
    const program = {
        nama_program: formData.get('namaProgram'),
        nama_kegiatan: formData.get('namaKegiatan'),
        nama_sub_kegiatan: formData.get('namaSubKegiatan'),
        kode_rekening: formData.get('kodeRekening'),
        uraian_kode_rekening: formData.get('uraianKodeRekening'),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
    };
    
    if (supabaseClient) {
        try {
            console.log('Saving to Supabase...', program);
            
            if (editingProgramId !== null) {
                // Update existing
                console.log('Updating program with ID:', programData[editingProgramId].id);
                const { data, error } = await supabaseClient
                    .from('program')
                    .update(program)
                    .eq('id', programData[editingProgramId].id)
                    .select();
                
                if (error) {
                    console.error('Supabase update error:', error);
                    throw error;
                }
                
                console.log('✓ Update successful:', data);
                
                if (data && data[0]) {
                    programData[editingProgramId] = {
                        id: data[0].id,
                        namaProgram: data[0].nama_program,
                        namaKegiatan: data[0].nama_kegiatan,
                        namaSubKegiatan: data[0].nama_sub_kegiatan,
                        kodeRekening: data[0].kode_rekening,
                        uraianKodeRekening: data[0].uraian_kode_rekening,
                        created_at: data[0].created_at,
                        updated_at: data[0].updated_at
                    };
                }
            } else {
                // Insert new
                console.log('Inserting new program...');
                const { data, error } = await supabaseClient
                    .from('program')
                    .insert([program])
                    .select();
                
                if (error) {
                    console.error('Supabase insert error:', error);
                    console.error('Error details:', {
                        message: error.message,
                        details: error.details,
                        hint: error.hint,
                        code: error.code
                    });
                    throw error;
                }
                
                console.log('✓ Insert successful:', data);
                
                if (data && data[0]) {
                    programData.push({
                        id: data[0].id,
                        namaProgram: data[0].nama_program,
                        namaKegiatan: data[0].nama_kegiatan,
                        namaSubKegiatan: data[0].nama_sub_kegiatan,
                        kodeRekening: data[0].kode_rekening,
                        uraianKodeRekening: data[0].uraian_kode_rekening,
                        created_at: data[0].created_at,
                        updated_at: data[0].updated_at
                    });
                    console.log('✓ Data program berhasil disimpan ke database!');
                } else {
                    console.warn('⚠ Data tidak dikembalikan dari Supabase');
                }
            }
        } catch (error) {
            console.error('✗ Error saving to Supabase:', error);
            const errorMessage = error.message || 'Terjadi kesalahan saat menyimpan data';
            alert(`Error: ${errorMessage}\n\nData akan disimpan di localStorage sebagai backup.`);
            // Fallback to localStorage
            saveProgramToLocalStorageFallback(program);
        }
    } else {
        console.warn('Supabase client not available, using localStorage');
        // Use localStorage
        saveProgramToLocalStorageFallback(program);
        alert('Data disimpan di localStorage (Supabase belum dikonfigurasi)');
    }
    
    // Reset filter after save
    filteredProgramData = [];
    renderProgramTable();
    closeFormProgram();
}

function saveProgramToLocalStorageFallback(program) {
    if (editingProgramId !== null) {
        program.id = programData[editingProgramId].id || Date.now().toString();
        programData[editingProgramId] = {
            id: program.id,
            namaProgram: program.nama_program,
            namaKegiatan: program.nama_kegiatan,
            namaSubKegiatan: program.nama_sub_kegiatan,
            kodeRekening: program.kode_rekening,
            uraianKodeRekening: program.uraian_kode_rekening,
            created_at: program.created_at || new Date().toISOString(),
            updated_at: program.updated_at || new Date().toISOString()
        };
    } else {
        program.id = Date.now().toString();
        programData.push({
            id: program.id,
            namaProgram: program.nama_program,
            namaKegiatan: program.nama_kegiatan,
            namaSubKegiatan: program.nama_sub_kegiatan,
            kodeRekening: program.kode_rekening,
            uraianKodeRekening: program.uraian_kode_rekening,
            created_at: program.created_at || new Date().toISOString(),
            updated_at: program.updated_at || new Date().toISOString()
        });
    }
    saveProgramToLocalStorage();
}

function editProgram(index) {
    showFormProgram(index);
}

async function deleteProgram(index) {
    if (!confirm('Apakah Anda yakin ingin menghapus data program ini?')) {
        return;
    }
    
    const program = programData[index];
    
    if (supabaseClient && program.id) {
        try {
            const { error } = await supabaseClient
                .from('program')
                .delete()
                .eq('id', program.id);
            
            if (error) throw error;
        } catch (error) {
            console.error('Error deleting from Supabase:', error);
        }
    }
    
    programData.splice(index, 1);
    saveProgramToLocalStorage();
    filteredProgramData = [];
    renderProgramTable();
}

// Form submit handler
function initProgramForm() {
    if (programFormInitialized) return;
    
    const form = document.getElementById('formProgram');
    const modal = document.getElementById('formProgramModal');
    
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(form);
            
            // Validate required fields
            if (!formData.get('namaProgram') || !formData.get('namaKegiatan') || 
                !formData.get('namaSubKegiatan') || !formData.get('kodeRekening') || 
                !formData.get('uraianKodeRekening')) {
                alert('Mohon lengkapi semua field yang wajib diisi');
                return;
            }
            
            showLoading();
            try {
                await saveProgram(formData);
            } catch (error) {
                console.error('Error saving program:', error);
                alert('Terjadi kesalahan saat menyimpan data');
            } finally {
                hideLoading();
            }
        });
        
        programFormInitialized = true;
        console.log('Program form initialized');
    }
    
    // Close modal on overlay click
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeFormProgram();
            }
        });
    }
    
    // Close modal on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal && modal.style.display === 'flex') {
            closeFormProgram();
        }
    });
}

// Make functions globally available
window.showFormProgram = showFormProgram;
window.closeFormProgram = closeFormProgram;
window.editProgram = editProgram;
window.deleteProgram = deleteProgram;

// ===== Master Akomodasi Data Loading Functions (struktur asli: jenis_akomodasi dan keterangan) =====
let akomodasiData = [];
let filteredAkomodasiData = [];
let editingAkomodasiId = null;
let akomodasiFormInitialized = false;

async function loadMasterAkomodasiData() {
    console.log('Loading Master Akomodasi data...');
    
    // Re-initialize submenu navigation to ensure it works
    initSubmenuNavigation();
    
    // Ensure page is visible first
    const pageContent = document.querySelector('[data-content="master-akomodasi"]');
    if (pageContent) {
        pageContent.style.display = 'block';
        console.log('Master Akomodasi page displayed');
        
        // Ensure modal is hidden initially
        const modal = document.getElementById('formAkomodasiModal');
        if (modal) {
            modal.style.display = 'none';
        }
    } else {
        console.error('Master Akomodasi page content not found!');
    }
    
    // Initialize form if not already initialized
    initAkomodasiForm();
    
    // Reset filter on load
    resetFilterAkomodasi();
    
    // Load from Supabase if available
    if (supabaseClient) {
        try {
            const { data, error } = await supabaseClient
                .from('akomodasi')
                .select('*')
                .order('created_at', { ascending: true });
            
            if (error) throw error;
            
            if (data) {
                // Convert snake_case from database to camelCase for JavaScript
                akomodasiData = data.map(item => ({
                    id: item.id,
                    jenisAkomodasi: item.jenis_akomodasi,
                    keterangan: item.keterangan,
                    created_at: item.created_at,
                    updated_at: item.updated_at
                }));
                applyFilterAkomodasi();
            } else {
                loadAkomodasiFromLocalStorage();
            }
        } catch (error) {
            console.error('Error loading akomodasi data:', error);
            // Fallback to localStorage
            loadAkomodasiFromLocalStorage();
        }
    } else {
        // Use localStorage as fallback
        loadAkomodasiFromLocalStorage();
    }
    
    // Also add event listener to button as backup
    setTimeout(() => {
        const btnTambah = document.getElementById('btnTambahAkomodasi');
        if (btnTambah) {
            btnTambah.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('Button tambah akomodasi clicked');
                showFormAkomodasi();
            });
            console.log('Button tambah akomodasi event listener added');
        } else {
            console.warn('Button tambah akomodasi not found');
        }
    }, 300);
}

function loadAkomodasiFromLocalStorage() {
    const stored = localStorage.getItem('akomodasiData');
    if (stored) {
        akomodasiData = JSON.parse(stored);
    } else {
        akomodasiData = [];
    }
    applyFilterAkomodasi();
}

function saveAkomodasiToLocalStorage() {
    localStorage.setItem('akomodasiData', JSON.stringify(akomodasiData));
}

function renderAkomodasiTable() {
    const tbody = document.getElementById('tableAkomodasiBody');
    if (!tbody) {
        console.warn('tableAkomodasiBody not found');
        return;
    }
    
    console.log('Rendering akomodasi table with', filteredAkomodasiData.length, 'items');
    
    if (filteredAkomodasiData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="text-center">Tidak ada data akomodasi</td></tr>';
        updateFilterResultCountAkomodasi(0);
        return;
    }
    
    tbody.innerHTML = filteredAkomodasiData.map((akomodasi, index) => {
        const originalIndex = akomodasiData.findIndex(a => a.id === akomodasi.id);
        const createdDate = akomodasi.created_at ? new Date(akomodasi.created_at).toLocaleDateString('id-ID') : '-';
        return `
        <tr>
            <td>${index + 1}</td>
            <td>${akomodasi.jenisAkomodasi || '-'}</td>
            <td>${akomodasi.keterangan || '-'}</td>
            <td>${createdDate}</td>
            <td>
                <div class="table-actions">
                    <button class="btn-icon btn-edit" onclick="editAkomodasi(${originalIndex})" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon btn-delete" onclick="deleteAkomodasi(${originalIndex})" title="Hapus">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `;
    }).join('');
    updateFilterResultCountAkomodasi(filteredAkomodasiData.length);
}

function showFormAkomodasi(akomodasiIndex = null) {
    const modal = document.getElementById('formAkomodasiModal');
    const form = document.getElementById('formAkomodasi');
    const formTitle = document.getElementById('formAkomodasiTitle');
    
    if (!modal) {
        console.error('formAkomodasiModal not found!');
        return;
    }
    if (!form) {
        console.error('formAkomodasi not found!');
        return;
    }
    
    editingAkomodasiId = akomodasiIndex;
    
    if (akomodasiIndex !== null && akomodasiData[akomodasiIndex]) {
        // Edit mode
        formTitle.textContent = 'Edit Akomodasi';
        const akomodasi = akomodasiData[akomodasiIndex];
        document.getElementById('jenisAkomodasi').value = akomodasi.jenisAkomodasi || '';
        document.getElementById('keteranganAkomodasi').value = akomodasi.keterangan || '';
    } else {
        // Add mode
        formTitle.textContent = 'Tambah Akomodasi';
        form.reset();
    }
    
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    
    // Focus on first input field
    setTimeout(() => {
        const firstInput = form.querySelector('input, select, textarea');
        if (firstInput) {
            firstInput.focus();
        }
    }, 100);
    
    console.log('Akomodasi Modal displayed');
}

function closeFormAkomodasi() {
    const modal = document.getElementById('formAkomodasiModal');
    const form = document.getElementById('formAkomodasi');
    
    if (modal) {
        modal.style.display = 'none';
    }
    if (form) {
        form.reset();
    }
    
    document.body.style.overflow = '';
    editingAkomodasiId = null;
}

async function saveAkomodasi(formData) {
    const akomodasi = {
        jenis_akomodasi: formData.get('jenisAkomodasi'),
        keterangan: formData.get('keteranganAkomodasi') || null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
    };
    
    if (supabaseClient) {
        try {
            console.log('Saving to Supabase...', akomodasi);
            
            if (editingAkomodasiId !== null) {
                // Update existing
                console.log('Updating akomodasi with ID:', akomodasiData[editingAkomodasiId].id);
                const { data, error } = await supabaseClient
                    .from('akomodasi')
                    .update({
                        jenis_akomodasi: akomodasi.jenis_akomodasi,
                        keterangan: akomodasi.keterangan,
                        updated_at: new Date().toISOString()
                    })
                    .eq('id', akomodasiData[editingAkomodasiId].id)
                    .select();
                
                if (error) {
                    console.error('Supabase update error:', error);
                    throw error;
                }
                
                console.log('✓ Update successful:', data);
                
                if (data && data[0]) {
                    akomodasiData[editingAkomodasiId] = {
                        id: data[0].id,
                        jenisAkomodasi: data[0].jenis_akomodasi,
                        keterangan: data[0].keterangan,
                        created_at: data[0].created_at,
                        updated_at: data[0].updated_at
                    };
                }
            } else {
                // Insert new
                console.log('Inserting new akomodasi...');
                const { data, error } = await supabaseClient
                    .from('akomodasi')
                    .insert([akomodasi])
                    .select();
                
                if (error) {
                    console.error('Supabase insert error:', error);
                    console.error('Error details:', {
                        message: error.message,
                        details: error.details,
                        hint: error.hint,
                        code: error.code
                    });
                    throw error;
                }
                
                console.log('✓ Insert successful:', data);
                
                if (data && data[0]) {
                    akomodasiData.push({
                        id: data[0].id,
                        jenisAkomodasi: data[0].jenis_akomodasi,
                        keterangan: data[0].keterangan,
                        created_at: data[0].created_at,
                        updated_at: data[0].updated_at
                    });
                    console.log('✓ Data akomodasi berhasil disimpan ke database!');
                } else {
                    console.warn('⚠ Data tidak dikembalikan dari Supabase');
                }
            }
        } catch (error) {
            console.error('✗ Error saving to Supabase:', error);
            const errorMessage = error.message || 'Terjadi kesalahan saat menyimpan data';
            alert(`Error: ${errorMessage}\n\nData akan disimpan di localStorage sebagai backup.`);
            // Fallback to localStorage
            saveAkomodasiToLocalStorageFallback(akomodasi);
        }
    } else {
        console.warn('Supabase client not available, using localStorage');
        // Use localStorage
        saveAkomodasiToLocalStorageFallback(akomodasi);
        alert('Data disimpan di localStorage (Supabase belum dikonfigurasi)');
    }
    
    applyFilterAkomodasi();
    closeFormAkomodasi();
}

function saveAkomodasiToLocalStorageFallback(akomodasi) {
    if (editingAkomodasiId !== null) {
        akomodasi.id = akomodasiData[editingAkomodasiId].id || Date.now().toString();
        akomodasiData[editingAkomodasiId] = {
            id: akomodasi.id,
            jenisAkomodasi: akomodasi.jenis_akomodasi,
            keterangan: akomodasi.keterangan,
            created_at: akomodasi.created_at || new Date().toISOString(),
            updated_at: akomodasi.updated_at || new Date().toISOString()
        };
    } else {
        akomodasi.id = Date.now().toString();
        akomodasiData.push({
            id: akomodasi.id,
            jenisAkomodasi: akomodasi.jenis_akomodasi,
            keterangan: akomodasi.keterangan,
            created_at: akomodasi.created_at || new Date().toISOString(),
            updated_at: akomodasi.updated_at || new Date().toISOString()
        });
    }
    saveAkomodasiToLocalStorage();
}

function editAkomodasi(index) {
    showFormAkomodasi(index);
}

async function deleteAkomodasi(index) {
    if (!confirm('Apakah Anda yakin ingin menghapus data akomodasi ini?')) {
        return;
    }
    
    const akomodasi = akomodasiData[index];
    
    if (supabaseClient && akomodasi.id) {
        try {
            const { error } = await supabaseClient
                .from('akomodasi')
                .delete()
                .eq('id', akomodasi.id);
            
            if (error) throw error;
            alert('Data akomodasi berhasil dihapus!');
        } catch (error) {
            console.error('Error deleting from Supabase:', error);
            alert('Gagal menghapus data akomodasi: ' + error.message);
        }
    }
    
    akomodasiData.splice(index, 1);
    saveAkomodasiToLocalStorage();
    applyFilterAkomodasi();
}

function applyFilterAkomodasi() {
    const searchTerm = document.getElementById('searchAkomodasi')?.value.toLowerCase() || '';
    
    filteredAkomodasiData = akomodasiData.filter(item => {
        const matchesSearch = (
            item.jenisAkomodasi?.toLowerCase().includes(searchTerm) ||
            item.keterangan?.toLowerCase().includes(searchTerm)
        );
        return matchesSearch;
    });
    
    renderAkomodasiTable();
}

function resetFilterAkomodasi() {
    const searchInput = document.getElementById('searchAkomodasi');
    
    if (searchInput) searchInput.value = '';
    
    applyFilterAkomodasi();
}

function updateFilterResultCountAkomodasi(count) {
    const countElement = document.getElementById('filterResultCountAkomodasi');
    if (countElement) {
        if (count === akomodasiData.length) {
            countElement.textContent = `Menampilkan semua ${count} data`;
        } else {
            countElement.textContent = `Menampilkan ${count} dari ${akomodasiData.length} data`;
        }
    }
}

function initAkomodasiForm() {
    if (akomodasiFormInitialized) return;
    
    const form = document.getElementById('formAkomodasi');
    const modal = document.getElementById('formAkomodasiModal');
    
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(form);
            
            // Validate required fields
            if (!formData.get('jenisAkomodasi')) {
                alert('Mohon lengkapi field jenis akomodasi');
                return;
            }
            
            showLoading();
            try {
                await saveAkomodasi(formData);
            } catch (error) {
                console.error('Error saving akomodasi:', error);
                alert('Terjadi kesalahan saat menyimpan data');
            } finally {
                hideLoading();
            }
        });
        
        akomodasiFormInitialized = true;
        console.log('Akomodasi form initialized');
    }
    
    // Close modal on overlay click
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeFormAkomodasi();
            }
        });
    }
    
    // Close modal on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal && modal.style.display === 'flex') {
            closeFormAkomodasi();
        }
    });
}

// Make functions globally available
window.showFormAkomodasi = showFormAkomodasi;
window.closeFormAkomodasi = closeFormAkomodasi;
window.editAkomodasi = editAkomodasi;
window.deleteAkomodasi = deleteAkomodasi;
window.applyFilterAkomodasi = applyFilterAkomodasi;
window.resetFilterAkomodasi = resetFilterAkomodasi;

// ===== Master Penginapan Data Loading Functions (struktur baru: provinsi_kabupaten_kota dan semua kolom biaya) =====
let penginapanData = [];
let filteredPenginapanData = [];
let editingPenginapanId = null;
let penginapanFormInitialized = false;

async function loadMasterPenginapanData() {
    console.log('=== loadMasterPenginapanData() START ===');
    console.log('Loading Master Penginapan data...');
    
    // Re-initialize submenu navigation to ensure it works
    initSubmenuNavigation();
    
    // Ensure page is visible first
    const pageContent = document.querySelector('[data-content="master-penginapan"]');
    if (pageContent) {
        pageContent.style.display = 'block';
        console.log('✓ Master Penginapan page displayed');
        
        // Ensure modal is hidden initially
        const modal = document.getElementById('formPenginapanModal');
        if (modal) {
            modal.style.display = 'none';
        }
    } else {
        console.error('✗ Master Penginapan page content not found!');
        return;
    }
    
    // Initialize form if not already initialized
    initPenginapanForm();
    
    // Reset filter on load
    resetFilterPenginapan();
    
    // Load from Supabase if available
    console.log('Checking supabaseClient:', supabaseClient ? '✓ available' : '✗ not available');
    if (supabaseClient) {
        try {
            console.log('Querying Supabase for penginapan data...');
            const { data, error } = await supabaseClient
                .from('penginapan')
                .select('*')
                .order('provinsi_kabupaten_kota', { ascending: true });
            
            console.log('Supabase query result:', { data, error });
            
            if (error) {
                console.error('✗ Supabase query error:', error);
                throw error;
            }
            
            if (data && data.length > 0) {
                console.log(`✓ Found ${data.length} records in Supabase`);
                // Convert snake_case from database to camelCase for JavaScript
                penginapanData = data.map(item => ({
                    id: item.id,
                    provinsiKabupatenKota: item.provinsi_kabupaten_kota,
                    bupati: item.bupati,
                    wakilBupati: item.wakil_bupati,
                    eselonIIA: item.eselon_ii_a,
                    eselonIIB: item.eselon_ii_b,
                    eselonIIIA: item.eselon_iii_a,
                    eselonIIIB: item.eselon_iii_b,
                    eselonIVA: item.eselon_iv_a,
                    eselonIVB: item.eselon_iv_b,
                    asnGolII: item.asn_gol_ii,
                    asnGolI: item.asn_gol_i,
                    keterangan: item.keterangan,
                    created_at: item.created_at,
                    updated_at: item.updated_at
                }));
                console.log('✓ Data converted. penginapanData length:', penginapanData.length);
                console.log('First item:', penginapanData[0]);
                applyFilterPenginapan();
            } else {
                console.log('No data found in Supabase, trying localStorage...');
                loadPenginapanFromLocalStorage();
            }
        } catch (error) {
            console.error('✗ Error loading penginapan data from Supabase:', error);
            console.error('Error details:', {
                message: error.message,
                details: error.details,
                hint: error.hint,
                code: error.code
            });
            // Fallback to localStorage
            loadPenginapanFromLocalStorage();
        }
    } else {
        console.warn('⚠ Supabase client not available, using localStorage');
        // Use localStorage as fallback
        loadPenginapanFromLocalStorage();
    }
    
    console.log('=== loadMasterPenginapanData() END ===');
    
    // Also add event listener to button as backup
    setTimeout(() => {
        const btnTambah = document.getElementById('btnTambahPenginapan');
        if (btnTambah) {
            btnTambah.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('Button tambah penginapan clicked');
                showFormPenginapan();
            });
            console.log('Button tambah penginapan event listener added');
        } else {
            console.warn('Button tambah penginapan not found');
        }
    }, 300);
}

function loadPenginapanFromLocalStorage() {
    const stored = localStorage.getItem('penginapanData');
    if (stored) {
        try {
            penginapanData = JSON.parse(stored);
        } catch (e) {
            console.error('Error parsing penginapan data from localStorage:', e);
            penginapanData = [];
        }
    } else {
        penginapanData = [];
    }
    applyFilterPenginapan();
}

function savePenginapanToLocalStorage() {
    localStorage.setItem('penginapanData', JSON.stringify(penginapanData));
}

function renderPenginapanTable() {
    const tbody = document.getElementById('tablePenginapanBody');
    if (!tbody) {
        console.warn('tablePenginapanBody not found');
        return;
    }
    
    console.log('Rendering penginapan table with', filteredPenginapanData.length, 'items');
    
    if (filteredPenginapanData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="14" class="text-center">Tidak ada data penginapan</td></tr>';
        updateFilterResultCountPenginapan(0);
        return;
    }
    
    const formatCurrency = (value) => {
        if (!value) return '-';
        return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value);
    };
    
    tbody.innerHTML = filteredPenginapanData.map((item, index) => {
        const originalIndex = penginapanData.findIndex(p => p.id === item.id);
        return `
        <tr>
            <td>${index + 1}</td>
            <td>${item.provinsiKabupatenKota || '-'}</td>
            <td>${formatCurrency(item.bupati)}</td>
            <td>${formatCurrency(item.wakilBupati)}</td>
            <td>${formatCurrency(item.eselonIIA)}</td>
            <td>${formatCurrency(item.eselonIIB)}</td>
            <td>${formatCurrency(item.eselonIIIA)}</td>
            <td>${formatCurrency(item.eselonIIIB)}</td>
            <td>${formatCurrency(item.eselonIVA)}</td>
            <td>${formatCurrency(item.eselonIVB)}</td>
            <td>${formatCurrency(item.asnGolII)}</td>
            <td>${formatCurrency(item.asnGolI)}</td>
            <td>${item.keterangan || '-'}</td>
            <td>
                <div class="table-actions">
                    <button class="btn-icon btn-edit" onclick="editPenginapan(${originalIndex})" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon btn-delete" onclick="deletePenginapan(${originalIndex})" title="Hapus">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `;
    }).join('');
    updateFilterResultCountPenginapan(filteredPenginapanData.length);
}

function showFormPenginapan(penginapanIndex = null) {
    const modal = document.getElementById('formPenginapanModal');
    const form = document.getElementById('formPenginapan');
    const formTitle = document.getElementById('formPenginapanTitle');
    
    if (!modal) {
        console.error('formPenginapanModal not found!');
        return;
    }
    if (!form) {
        console.error('formPenginapan not found!');
        return;
    }
    
    editingPenginapanId = penginapanIndex;
    
    if (penginapanIndex !== null && penginapanData[penginapanIndex]) {
        formTitle.textContent = 'Edit Biaya Penginapan';
        const item = penginapanData[penginapanIndex];
        document.getElementById('provinsiKabupatenKota').value = item.provinsiKabupatenKota || '';
        document.getElementById('bupatiPenginapan').value = formatNumberWithDots(item.bupati);
        document.getElementById('wakilBupatiPenginapan').value = formatNumberWithDots(item.wakilBupati);
        document.getElementById('eselonIIAPenginapan').value = formatNumberWithDots(item.eselonIIA);
        document.getElementById('eselonIIBPenginapan').value = formatNumberWithDots(item.eselonIIB);
        document.getElementById('eselonIIIAPenginapan').value = formatNumberWithDots(item.eselonIIIA);
        document.getElementById('eselonIIIBPenginapan').value = formatNumberWithDots(item.eselonIIIB);
        document.getElementById('eselonIVAPenginapan').value = formatNumberWithDots(item.eselonIVA);
        document.getElementById('eselonIVBPenginapan').value = formatNumberWithDots(item.eselonIVB);
        document.getElementById('asnGolIIPenginapan').value = formatNumberWithDots(item.asnGolII);
        document.getElementById('asnGolIPenginapan').value = formatNumberWithDots(item.asnGolI);
        document.getElementById('keteranganPenginapan').value = item.keterangan || '';
    } else {
        formTitle.textContent = 'Tambah Biaya Penginapan';
        form.reset();
        
        // Pastikan semua field biaya kosong dan siap menerima format titik
        const penginapanInputs = ['bupatiPenginapan', 'wakilBupatiPenginapan', 'eselonIIAPenginapan', 'eselonIIBPenginapan', 'eselonIIIAPenginapan', 'eselonIIIBPenginapan', 'eselonIVAPenginapan', 'eselonIVBPenginapan', 'asnGolIIPenginapan', 'asnGolIPenginapan'];
        penginapanInputs.forEach(fieldId => {
            const input = document.getElementById(fieldId);
            if (input) {
                input.value = '';
            }
        });
    }
    
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    
    // Pastikan event listener sudah terpasang
    initPenginapanForm();
    
    // Format semua field biaya yang sudah ada nilainya (termasuk saat edit atau paste)
    setTimeout(() => {
        const penginapanInputs = ['bupatiPenginapan', 'wakilBupatiPenginapan', 'eselonIIAPenginapan', 'eselonIIBPenginapan', 'eselonIIIAPenginapan', 'eselonIIIBPenginapan', 'eselonIVAPenginapan', 'eselonIVBPenginapan', 'asnGolIIPenginapan', 'asnGolIPenginapan'];
        penginapanInputs.forEach(fieldId => {
            const input = document.getElementById(fieldId);
            if (input && input.value) {
                let value = input.value.replace(/[^\d]/g, '');
                if (value) {
                    input.value = formatNumberWithDots(value);
                }
            }
        });
        
        const firstInput = form.querySelector('input, select, textarea');
        if (firstInput) firstInput.focus();
    }, 100);
}

function closeFormPenginapan() {
    const modal = document.getElementById('formPenginapanModal');
    const form = document.getElementById('formPenginapan');
    if (modal) modal.style.display = 'none';
    if (form) form.reset();
    document.body.style.overflow = '';
    editingPenginapanId = null;
}

async function savePenginapan(formData) {
    const penginapan = {
        provinsi_kabupaten_kota: formData.get('provinsiKabupatenKota'),
        bupati: removeDotsFromNumber(formData.get('bupati')),
        wakil_bupati: removeDotsFromNumber(formData.get('wakilBupati')),
        eselon_ii_a: removeDotsFromNumber(formData.get('eselonIIA')),
        eselon_ii_b: removeDotsFromNumber(formData.get('eselonIIB')),
        eselon_iii_a: removeDotsFromNumber(formData.get('eselonIIIA')),
        eselon_iii_b: removeDotsFromNumber(formData.get('eselonIIIB')),
        eselon_iv_a: removeDotsFromNumber(formData.get('eselonIVA')),
        eselon_iv_b: removeDotsFromNumber(formData.get('eselonIVB')),
        asn_gol_ii: removeDotsFromNumber(formData.get('asnGolII')),
        asn_gol_i: removeDotsFromNumber(formData.get('asnGolI')),
        keterangan: formData.get('keteranganPenginapan') || null
    };
    
    if (supabaseClient) {
        try {
            if (editingPenginapanId !== null) {
                const { data, error } = await supabaseClient
                    .from('penginapan')
                    .update({
                        provinsi_kabupaten_kota: penginapan.provinsi_kabupaten_kota,
                        bupati: penginapan.bupati,
                        wakil_bupati: penginapan.wakil_bupati,
                        eselon_ii_a: penginapan.eselon_ii_a,
                        eselon_ii_b: penginapan.eselon_ii_b,
                        eselon_iii_a: penginapan.eselon_iii_a,
                        eselon_iii_b: penginapan.eselon_iii_b,
                        eselon_iv_a: penginapan.eselon_iv_a,
                        eselon_iv_b: penginapan.eselon_iv_b,
                        asn_gol_ii: penginapan.asn_gol_ii,
                        asn_gol_i: penginapan.asn_gol_i,
                        keterangan: penginapan.keterangan
                    })
                    .eq('id', penginapanData[editingPenginapanId].id)
                    .select();
                
                if (error) {
                    console.error('Supabase update error:', error);
                    console.error('Error details:', {
                        message: error.message,
                        details: error.details,
                        hint: error.hint,
                        code: error.code
                    });
                    throw error;
                }
                
                if (data && data[0]) {
                    penginapanData[editingPenginapanId] = {
                        id: data[0].id,
                        provinsiKabupatenKota: data[0].provinsi_kabupaten_kota,
                        bupati: data[0].bupati,
                        wakilBupati: data[0].wakil_bupati,
                        eselonIIA: data[0].eselon_ii_a,
                        eselonIIB: data[0].eselon_ii_b,
                        eselonIIIA: data[0].eselon_iii_a,
                        eselonIIIB: data[0].eselon_iii_b,
                        eselonIVA: data[0].eselon_iv_a,
                        eselonIVB: data[0].eselon_iv_b,
                        asnGolII: data[0].asn_gol_ii,
                        asnGolI: data[0].asn_gol_i,
                        keterangan: data[0].keterangan,
                        created_at: data[0].created_at,
                        updated_at: data[0].updated_at
                    };
                    console.log('✓ Data penginapan berhasil diupdate ke database!');
                }
            } else {
                // Insert new - biarkan database yang handle unique constraint
                console.log('Inserting new penginapan...');
                const { data, error } = await supabaseClient
                    .from('penginapan')
                    .insert([penginapan])
                    .select();
                
                if (error) {
                    console.error('Supabase insert error:', error);
                    console.error('Error details:', {
                        message: error.message,
                        details: error.details,
                        hint: error.hint,
                        code: error.code
                    });
                    throw error;
                }
                
                console.log('✓ Insert successful:', data);
                
                if (data && data[0]) {
                    penginapanData.push({
                        id: data[0].id,
                        provinsiKabupatenKota: data[0].provinsi_kabupaten_kota,
                        bupati: data[0].bupati,
                        wakilBupati: data[0].wakil_bupati,
                        eselonIIA: data[0].eselon_ii_a,
                        eselonIIB: data[0].eselon_ii_b,
                        eselonIIIA: data[0].eselon_iii_a,
                        eselonIIIB: data[0].eselon_iii_b,
                        eselonIVA: data[0].eselon_iv_a,
                        eselonIVB: data[0].eselon_iv_b,
                        asnGolII: data[0].asn_gol_ii,
                        asnGolI: data[0].asn_gol_i,
                        keterangan: data[0].keterangan,
                        created_at: data[0].created_at,
                        updated_at: data[0].updated_at
                    });
                    savePenginapanToLocalStorage();
                    console.log('✓ Data penginapan berhasil disimpan ke database!');
                } else {
                    console.warn('⚠ Data tidak dikembalikan dari Supabase');
                }
            }
        } catch (error) {
            console.error('✗ Error saving to Supabase:', error);
            const errorMessage = error.message || 'Terjadi kesalahan saat menyimpan data';
            alert('Error menyimpan ke database: ' + errorMessage + '\n\nData akan disimpan ke localStorage sebagai backup.');
            savePenginapanToLocalStorageFallback(penginapan);
        }
    } else {
        console.warn('Supabase client not available, using localStorage');
        savePenginapanToLocalStorageFallback(penginapan);
    }
    
    // Reload data from Supabase to ensure we have the latest data
    if (supabaseClient) {
        try {
            console.log('Reloading penginapan data from Supabase after save...');
            const { data, error } = await supabaseClient
                .from('penginapan')
                .select('*')
                .order('provinsi_kabupaten_kota', { ascending: true });
            
            if (!error && data) {
                penginapanData = data.map(item => ({
                    id: item.id,
                    provinsiKabupatenKota: item.provinsi_kabupaten_kota,
                    bupati: item.bupati,
                    wakilBupati: item.wakil_bupati,
                    eselonIIA: item.eselon_ii_a,
                    eselonIIB: item.eselon_ii_b,
                    eselonIIIA: item.eselon_iii_a,
                    eselonIIIB: item.eselon_iii_b,
                    eselonIVA: item.eselon_iv_a,
                    eselonIVB: item.eselon_iv_b,
                    asnGolII: item.asn_gol_ii,
                    asnGolI: item.asn_gol_i,
                    keterangan: item.keterangan,
                    created_at: item.created_at,
                    updated_at: item.updated_at
                }));
                savePenginapanToLocalStorage();
                console.log('✓ Data reloaded from Supabase. Total items:', penginapanData.length);
            }
        } catch (reloadError) {
            console.error('Error reloading data:', reloadError);
        }
    }
    
    applyFilterPenginapan();
    closeFormPenginapan();
}

function savePenginapanToLocalStorageFallback(penginapan) {
    if (editingPenginapanId !== null) {
        penginapan.id = penginapanData[editingPenginapanId].id || Date.now().toString();
        penginapanData[editingPenginapanId] = {
            id: penginapan.id,
            provinsiKabupatenKota: penginapan.provinsi_kabupaten_kota,
            bupati: penginapan.bupati,
            wakilBupati: penginapan.wakil_bupati,
            eselonIIA: penginapan.eselon_ii_a,
            eselonIIB: penginapan.eselon_ii_b,
            eselonIIIA: penginapan.eselon_iii_a,
            eselonIIIB: penginapan.eselon_iii_b,
            eselonIVA: penginapan.eselon_iv_a,
            eselonIVB: penginapan.eselon_iv_b,
            asnGolII: penginapan.asn_gol_ii,
            asnGolI: penginapan.asn_gol_i,
            keterangan: penginapan.keterangan,
            created_at: penginapan.created_at || new Date().toISOString(),
            updated_at: penginapan.updated_at || new Date().toISOString()
        };
    } else {
        penginapan.id = Date.now().toString();
        penginapanData.push({
            id: penginapan.id,
            provinsiKabupatenKota: penginapan.provinsi_kabupaten_kota,
            bupati: penginapan.bupati,
            wakilBupati: penginapan.wakil_bupati,
            eselonIIA: penginapan.eselon_ii_a,
            eselonIIB: penginapan.eselon_ii_b,
            eselonIIIA: penginapan.eselon_iii_a,
            eselonIIIB: penginapan.eselon_iii_b,
            eselonIVA: penginapan.eselon_iv_a,
            eselonIVB: penginapan.eselon_iv_b,
            asnGolII: penginapan.asn_gol_ii,
            asnGolI: penginapan.asn_gol_i,
            keterangan: penginapan.keterangan,
            created_at: penginapan.created_at || new Date().toISOString(),
            updated_at: penginapan.updated_at || new Date().toISOString()
        });
    }
    savePenginapanToLocalStorage();
}

function editPenginapan(index) {
    showFormPenginapan(index);
}

async function deletePenginapan(index) {
    if (!confirm('Apakah Anda yakin ingin menghapus data penginapan ini?')) {
        return;
    }
    
    const penginapan = penginapanData[index];
    
    if (supabaseClient && penginapan.id) {
        try {
            const { error } = await supabaseClient
                .from('penginapan')
                .delete()
                .eq('id', penginapan.id);
            
            if (error) throw error;
        } catch (error) {
            console.error('Error deleting from Supabase:', error);
        }
    }
    
    penginapanData.splice(index, 1);
    savePenginapanToLocalStorage();
    applyFilterPenginapan();
}

function applyFilterPenginapan() {
    const searchTerm = document.getElementById('searchPenginapan')?.value.toLowerCase() || '';
    
    filteredPenginapanData = penginapanData.filter(item => {
        return item.provinsiKabupatenKota?.toLowerCase().includes(searchTerm) ||
               item.keterangan?.toLowerCase().includes(searchTerm);
    });
    
    console.log('Filter applied:', filteredPenginapanData.length, 'of', penginapanData.length, 'items');
    updateFilterResultCountPenginapan(filteredPenginapanData.length);
    renderPenginapanTable();
}

function resetFilterPenginapan() {
    const searchInput = document.getElementById('searchPenginapan');
    if (searchInput) searchInput.value = '';
    applyFilterPenginapan();
}

function updateFilterResultCountPenginapan(count) {
    const countElement = document.getElementById('filterResultCountPenginapan');
    if (countElement) {
        if (count === penginapanData.length) {
            countElement.textContent = `Menampilkan semua ${count} data`;
        } else {
            countElement.textContent = `Menampilkan ${count} dari ${penginapanData.length} data`;
        }
    }
}

// Form submit handler
function initPenginapanForm() {
    const form = document.getElementById('formPenginapan');
    const modal = document.getElementById('formPenginapanModal');
    
    if (form) {
        const penginapanInputs = ['bupatiPenginapan', 'wakilBupatiPenginapan', 'eselonIIAPenginapan', 'eselonIIBPenginapan', 'eselonIIIAPenginapan', 'eselonIIIBPenginapan', 'eselonIVAPenginapan', 'eselonIVBPenginapan', 'asnGolIIPenginapan', 'asnGolIPenginapan'];
        
        penginapanInputs.forEach(fieldId => {
            const input = document.getElementById(fieldId);
            if (input) {
                // Hanya izinkan angka dan tombol kontrol
                input.addEventListener('keypress', (e) => {
                    if (e.key === 'Backspace' || e.key === 'Delete' || e.key === 'Tab' || 
                        e.key === 'Escape' || e.key === 'Enter' || e.key === 'ArrowLeft' || 
                        e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowDown' ||
                        (e.key >= '0' && e.key <= '9')) {
                        return;
                    }
                    e.preventDefault();
                });
                
                // Format dengan titik saat mengetik - langsung format setiap karakter
                input.addEventListener('input', (e) => {
                    const cursorPosition = e.target.selectionStart;
                    let value = e.target.value.replace(/[^\d]/g, '');
                    
                    if (value) {
                        // Hitung posisi cursor relatif terhadap digit (tanpa titik)
                        const oldValue = e.target.value;
                        const textBeforeCursor = oldValue.substring(0, cursorPosition);
                        const digitsBeforeCursor = textBeforeCursor.replace(/[^\d]/g, '').length;
                        
                        // Format nilai dengan titik
                        const formatted = formatNumberWithDots(value);
                        
                        // Hitung posisi cursor baru
                        let newCursorPosition = formatted.length;
                        if (digitsBeforeCursor > 0) {
                            let digitCount = 0;
                            for (let i = 0; i < formatted.length; i++) {
                                if (formatted[i] !== '.') {
                                    digitCount++;
                                    if (digitCount >= digitsBeforeCursor) {
                                        newCursorPosition = i + 1;
                                        break;
                                    }
                                }
                            }
                        }
                        
                        e.target.value = formatted;
                        // Set cursor position setelah DOM update
                        setTimeout(() => {
                            const maxPosition = formatted.length;
                            e.target.setSelectionRange(
                                Math.min(newCursorPosition, maxPosition), 
                                Math.min(newCursorPosition, maxPosition)
                            );
                        }, 0);
                    } else {
                        e.target.value = '';
                    }
                });
                
                // Format saat kehilangan fokus
                input.addEventListener('blur', (e) => {
                    let value = e.target.value.replace(/[^\d]/g, '');
                    if (value) {
                        e.target.value = formatNumberWithDots(value);
                    } else {
                        e.target.value = '';
                    }
                });
                
                // Format saat paste
                input.addEventListener('paste', (e) => {
                    setTimeout(() => {
                        let value = e.target.value.replace(/[^\d]/g, '');
                        if (value) {
                            e.target.value = formatNumberWithDots(value);
                        } else {
                            e.target.value = '';
                        }
                    }, 10);
                });
            }
        });
        
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(form);
            
            if (!formData.get('provinsiKabupatenKota')) {
                alert('Mohon lengkapi provinsi/kabupaten/kota');
                return;
            }
            
            showLoading();
            try {
                await savePenginapan(formData);
            } catch (error) {
                console.error('Error saving penginapan:', error);
                alert('Terjadi kesalahan saat menyimpan data');
            } finally {
                hideLoading();
            }
        });
        
        penginapanFormInitialized = true;
    }
    
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeFormPenginapan();
        });
    }
    
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal && modal.style.display === 'flex') {
            closeFormPenginapan();
        }
    });
}

// Make functions globally available
window.showFormPenginapan = showFormPenginapan;
window.closeFormPenginapan = closeFormPenginapan;
window.editPenginapan = editPenginapan;
window.deletePenginapan = deletePenginapan;
window.applyFilterPenginapan = applyFilterPenginapan;
window.resetFilterPenginapan = resetFilterPenginapan;

async function loadMasterBuktiDukungData() {
    console.log('Loading Master Bukti Dukung data...');
    // Implement Master Bukti Dukung data loading
}

// ===== Master Uang Harian Data Loading Functions =====
let uangHarianData = [];
let filteredUangHarianData = [];
let editingUangHarianId = null;
let uangHarianFormInitialized = false;

async function loadMasterUangHarianData() {
    console.log('Loading Master Uang Harian data...');
    
    // Re-initialize submenu navigation to ensure it works
    initSubmenuNavigation();
    
    // Ensure page is visible first
    const pageContent = document.querySelector('[data-content="master-uang-harian"]');
    if (pageContent) {
        pageContent.style.display = 'block';
        console.log('Master Uang Harian page displayed');
        
        // Ensure modal is hidden initially
        const modal = document.getElementById('formUangHarianModal');
        if (modal) {
            modal.style.display = 'none';
        }
    } else {
        console.error('Master Uang Harian page content not found!');
    }
    
    // Initialize form if not already initialized
    initUangHarianForm();
    
    // Reset filter on load
    resetFilterUangHarian();
    
    // Load from Supabase if available
    if (supabaseClient) {
        try {
            const { data, error } = await supabaseClient
                .from('uang_harian')
                .select('*')
                .order('provinsi_tujuan', { ascending: true });
            
            if (error) throw error;
            
            if (data) {
                // Convert snake_case from database to camelCase for JavaScript
                uangHarianData = data.map(item => ({
                    id: item.id,
                    provinsiTujuan: item.provinsi_tujuan,
                    bupati: item.bupati,
                    wakilBupati: item.wakil_bupati,
                    eselonIIA: item.eselon_ii_a,
                    eselonIIB: item.eselon_ii_b,
                    eselonIIIA: item.eselon_iii_a,
                    eselonIIIB: item.eselon_iii_b,
                    eselonIVA: item.eselon_iv_a,
                    eselonIVB: item.eselon_iv_b,
                    asnGolII: item.asn_gol_ii,
                    asnGolI: item.asn_gol_i,
                    keterangan: item.keterangan,
                    created_at: item.created_at,
                    updated_at: item.updated_at
                }));
                applyFilterUangHarian();
            } else {
                loadUangHarianFromLocalStorage();
            }
        } catch (error) {
            console.error('Error loading uang harian data:', error);
            // Fallback to localStorage
            loadUangHarianFromLocalStorage();
        }
    } else {
        // Use localStorage as fallback
        loadUangHarianFromLocalStorage();
    }
    
    // Also add event listener to button as backup
    setTimeout(() => {
        const btnTambah = document.getElementById('btnTambahUangHarian');
        if (btnTambah) {
            btnTambah.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('Button tambah uang harian clicked');
                showFormUangHarian();
            });
            console.log('Button tambah uang harian event listener added');
        } else {
            console.warn('Button tambah uang harian not found');
        }
    }, 300);
}

function loadUangHarianFromLocalStorage() {
    const stored = localStorage.getItem('uangHarianData');
    if (stored) {
        uangHarianData = JSON.parse(stored);
    } else {
        uangHarianData = [];
    }
    applyFilterUangHarian();
}

function saveUangHarianToLocalStorage() {
    localStorage.setItem('uangHarianData', JSON.stringify(uangHarianData));
}

function renderUangHarianTable() {
    const tbody = document.getElementById('tableUangHarianBody');
    if (!tbody) {
        console.warn('tableUangHarianBody not found');
        return;
    }
    
    console.log('Rendering uang harian table with', filteredUangHarianData.length, 'items');
    
    if (filteredUangHarianData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="14" class="text-center">Tidak ada data uang harian</td></tr>';
        updateFilterResultCountUangHarian(0);
        return;
    }
    
    const formatCurrency = (value) => {
        if (!value) return '-';
        return new Intl.NumberFormat('id-ID', { 
            style: 'currency', 
            currency: 'IDR', 
            minimumFractionDigits: 0 
        }).format(value);
    };
    
    tbody.innerHTML = filteredUangHarianData.map((item, index) => {
        const originalIndex = uangHarianData.findIndex(u => u.id === item.id);
        const createdDate = item.created_at ? new Date(item.created_at).toLocaleDateString('id-ID') : '-';
        return `
        <tr>
            <td>${index + 1}</td>
            <td>${item.provinsiTujuan || '-'}</td>
            <td>${formatCurrency(item.bupati)}</td>
            <td>${formatCurrency(item.wakilBupati)}</td>
            <td>${formatCurrency(item.eselonIIA)}</td>
            <td>${formatCurrency(item.eselonIIB)}</td>
            <td>${formatCurrency(item.eselonIIIA)}</td>
            <td>${formatCurrency(item.eselonIIIB)}</td>
            <td>${formatCurrency(item.eselonIVA)}</td>
            <td>${formatCurrency(item.eselonIVB)}</td>
            <td>${formatCurrency(item.asnGolII)}</td>
            <td>${formatCurrency(item.asnGolI)}</td>
            <td>${item.keterangan || '-'}</td>
            <td>
                <div class="table-actions">
                    <button class="btn-icon btn-edit" onclick="editUangHarian(${originalIndex})" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon btn-delete" onclick="deleteUangHarian(${originalIndex})" title="Hapus">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `;
    }).join('');
    updateFilterResultCountUangHarian(filteredUangHarianData.length);
}

// Helper function untuk format angka dengan titik (ribuan)
function formatNumberWithDots(value) {
    if (!value && value !== 0) return '';
    // Hapus semua karakter non-digit (kecuali titik yang sudah ada)
    const numStr = value.toString().replace(/[^\d]/g, '');
    if (!numStr) return '';
    // Format dengan titik sebagai pemisah ribuan
    return numStr.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

// Helper function untuk menghapus format titik dan mengembalikan angka
function removeDotsFromNumber(value) {
    if (!value) return 0;
    // Hapus semua titik dan karakter non-digit, lalu konversi ke number
    const numStr = value.toString().replace(/\./g, '').replace(/\D/g, '');
    return numStr ? parseFloat(numStr) : 0;
}

function showFormUangHarian(uangHarianIndex = null) {
    const modal = document.getElementById('formUangHarianModal');
    const form = document.getElementById('formUangHarian');
    const formTitle = document.getElementById('formUangHarianTitle');
    
    if (!modal) {
        console.error('formUangHarianModal not found!');
        return;
    }
    if (!form) {
        console.error('formUangHarian not found!');
        return;
    }
    
    editingUangHarianId = uangHarianIndex;
    
    if (uangHarianIndex !== null && uangHarianData[uangHarianIndex]) {
        // Edit mode
        formTitle.textContent = 'Edit Uang Harian';
        const item = uangHarianData[uangHarianIndex];
        document.getElementById('provinsiTujuan').value = item.provinsiTujuan || '';
        document.getElementById('bupati').value = formatNumberWithDots(item.bupati);
        document.getElementById('wakilBupati').value = formatNumberWithDots(item.wakilBupati);
        document.getElementById('eselonIIA').value = formatNumberWithDots(item.eselonIIA);
        document.getElementById('eselonIIB').value = formatNumberWithDots(item.eselonIIB);
        document.getElementById('eselonIIIA').value = formatNumberWithDots(item.eselonIIIA);
        document.getElementById('eselonIIIB').value = formatNumberWithDots(item.eselonIIIB);
        document.getElementById('eselonIVA').value = formatNumberWithDots(item.eselonIVA);
        document.getElementById('eselonIVB').value = formatNumberWithDots(item.eselonIVB);
        document.getElementById('asnGolII').value = formatNumberWithDots(item.asnGolII);
        document.getElementById('asnGolI').value = formatNumberWithDots(item.asnGolI);
        document.getElementById('keteranganUangHarian').value = item.keterangan || '';
    } else {
        // Add mode
        formTitle.textContent = 'Tambah Uang Harian';
        form.reset();
    }
    
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    
    // Focus on first input field
    setTimeout(() => {
        const firstInput = form.querySelector('input, select, textarea');
        if (firstInput) {
            firstInput.focus();
        }
    }, 100);
    
    console.log('Uang Harian Modal displayed');
}

function closeFormUangHarian() {
    const modal = document.getElementById('formUangHarianModal');
    const form = document.getElementById('formUangHarian');
    
    if (modal) {
        modal.style.display = 'none';
    }
    if (form) {
        form.reset();
    }
    
    document.body.style.overflow = '';
    editingUangHarianId = null;
}

async function saveUangHarian(formData) {
    // Hapus format titik dari semua nilai uang harian sebelum menyimpan
    const uangHarian = {
        provinsi_tujuan: formData.get('provinsiTujuan'),
        bupati: removeDotsFromNumber(formData.get('bupati')),
        wakil_bupati: removeDotsFromNumber(formData.get('wakilBupati')),
        eselon_ii_a: removeDotsFromNumber(formData.get('eselonIIA')),
        eselon_ii_b: removeDotsFromNumber(formData.get('eselonIIB')),
        eselon_iii_a: removeDotsFromNumber(formData.get('eselonIIIA')),
        eselon_iii_b: removeDotsFromNumber(formData.get('eselonIIIB')),
        eselon_iv_a: removeDotsFromNumber(formData.get('eselonIVA')),
        eselon_iv_b: removeDotsFromNumber(formData.get('eselonIVB')),
        asn_gol_ii: removeDotsFromNumber(formData.get('asnGolII')),
        asn_gol_i: removeDotsFromNumber(formData.get('asnGolI')),
        keterangan: formData.get('keteranganUangHarian') || null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
    };
    
    if (supabaseClient) {
        try {
            console.log('Saving to Supabase...', uangHarian);
            
            if (editingUangHarianId !== null) {
                // Update existing
                console.log('Updating uang harian with ID:', uangHarianData[editingUangHarianId].id);
                const { data, error } = await supabaseClient
                    .from('uang_harian')
                    .update({
                        provinsi_tujuan: uangHarian.provinsi_tujuan,
                        bupati: uangHarian.bupati,
                        wakil_bupati: uangHarian.wakil_bupati,
                        eselon_ii_a: uangHarian.eselon_ii_a,
                        eselon_ii_b: uangHarian.eselon_ii_b,
                        eselon_iii_a: uangHarian.eselon_iii_a,
                        eselon_iii_b: uangHarian.eselon_iii_b,
                        eselon_iv_a: uangHarian.eselon_iv_a,
                        eselon_iv_b: uangHarian.eselon_iv_b,
                        asn_gol_ii: uangHarian.asn_gol_ii,
                        asn_gol_i: uangHarian.asn_gol_i,
                        keterangan: uangHarian.keterangan,
                        updated_at: new Date().toISOString()
                    })
                    .eq('id', uangHarianData[editingUangHarianId].id)
                    .select();
                
                if (error) {
                    console.error('Supabase update error:', error);
                    throw error;
                }
                
                console.log('✓ Update successful:', data);
                
                if (data && data[0]) {
                    uangHarianData[editingUangHarianId] = {
                        id: data[0].id,
                        provinsiTujuan: data[0].provinsi_tujuan,
                        bupati: data[0].bupati,
                        wakilBupati: data[0].wakil_bupati,
                        eselonIIA: data[0].eselon_ii_a,
                        eselonIIB: data[0].eselon_ii_b,
                        eselonIIIA: data[0].eselon_iii_a,
                        eselonIIIB: data[0].eselon_iii_b,
                        eselonIVA: data[0].eselon_iv_a,
                        eselonIVB: data[0].eselon_iv_b,
                        asnGolII: data[0].asn_gol_ii,
                        asnGolI: data[0].asn_gol_i,
                        keterangan: data[0].keterangan,
                        created_at: data[0].created_at,
                        updated_at: data[0].updated_at
                    };
                }
            } else {
                // Insert new
                console.log('Inserting new uang harian...');
                const { data, error } = await supabaseClient
                    .from('uang_harian')
                    .insert([uangHarian])
                    .select();
                
                if (error) {
                    console.error('Supabase insert error:', error);
                    console.error('Error details:', {
                        message: error.message,
                        details: error.details,
                        hint: error.hint,
                        code: error.code
                    });
                    throw error;
                }
                
                console.log('✓ Insert successful:', data);
                
                if (data && data[0]) {
                    uangHarianData.push({
                        id: data[0].id,
                        provinsiTujuan: data[0].provinsi_tujuan,
                        bupati: data[0].bupati,
                        wakilBupati: data[0].wakil_bupati,
                        eselonIIA: data[0].eselon_ii_a,
                        eselonIIB: data[0].eselon_ii_b,
                        eselonIIIA: data[0].eselon_iii_a,
                        eselonIIIB: data[0].eselon_iii_b,
                        eselonIVA: data[0].eselon_iv_a,
                        eselonIVB: data[0].eselon_iv_b,
                        asnGolII: data[0].asn_gol_ii,
                        asnGolI: data[0].asn_gol_i,
                        keterangan: data[0].keterangan,
                        created_at: data[0].created_at,
                        updated_at: data[0].updated_at
                    });
                    console.log('✓ Data uang harian berhasil disimpan ke database!');
                } else {
                    console.warn('⚠ Data tidak dikembalikan dari Supabase');
                }
            }
        } catch (error) {
            console.error('✗ Error saving to Supabase:', error);
            const errorMessage = error.message || 'Terjadi kesalahan saat menyimpan data';
            alert(`Error: ${errorMessage}\n\nData akan disimpan di localStorage sebagai backup.`);
            // Fallback to localStorage
            saveUangHarianToLocalStorageFallback(uangHarian);
        }
    } else {
        console.warn('Supabase client not available, using localStorage');
        // Use localStorage
        saveUangHarianToLocalStorageFallback(uangHarian);
        alert('Data disimpan di localStorage (Supabase belum dikonfigurasi)');
    }
    
    applyFilterUangHarian();
    closeFormUangHarian();
}

function saveUangHarianToLocalStorageFallback(uangHarian) {
    if (editingUangHarianId !== null) {
        uangHarian.id = uangHarianData[editingUangHarianId].id || Date.now().toString();
        uangHarianData[editingUangHarianId] = {
            id: uangHarian.id,
            provinsiTujuan: uangHarian.provinsi_tujuan,
            bupati: uangHarian.bupati,
            wakilBupati: uangHarian.wakil_bupati,
            eselonIIA: uangHarian.eselon_ii_a,
            eselonIIB: uangHarian.eselon_ii_b,
            eselonIIIA: uangHarian.eselon_iii_a,
            eselonIIIB: uangHarian.eselon_iii_b,
            eselonIVA: uangHarian.eselon_iv_a,
            eselonIVB: uangHarian.eselon_iv_b,
            asnGolII: uangHarian.asn_gol_ii,
            asnGolI: uangHarian.asn_gol_i,
            keterangan: uangHarian.keterangan,
            created_at: uangHarian.created_at || new Date().toISOString(),
            updated_at: uangHarian.updated_at || new Date().toISOString()
        };
    } else {
        uangHarian.id = Date.now().toString();
        uangHarianData.push({
            id: uangHarian.id,
            provinsiTujuan: uangHarian.provinsi_tujuan,
            bupati: uangHarian.bupati,
            wakilBupati: uangHarian.wakil_bupati,
            eselonIIA: uangHarian.eselon_ii_a,
            eselonIIB: uangHarian.eselon_ii_b,
            eselonIIIA: uangHarian.eselon_iii_a,
            eselonIIIB: uangHarian.eselon_iii_b,
            eselonIVA: uangHarian.eselon_iv_a,
            eselonIVB: uangHarian.eselon_iv_b,
            asnGolII: uangHarian.asn_gol_ii,
            asnGolI: uangHarian.asn_gol_i,
            keterangan: uangHarian.keterangan,
            created_at: uangHarian.created_at || new Date().toISOString(),
            updated_at: uangHarian.updated_at || new Date().toISOString()
        });
    }
    saveUangHarianToLocalStorage();
}

function editUangHarian(index) {
    showFormUangHarian(index);
}

async function deleteUangHarian(index) {
    if (!confirm('Apakah Anda yakin ingin menghapus data uang harian ini?')) {
        return;
    }
    
    const uangHarian = uangHarianData[index];
    
    if (supabaseClient && uangHarian.id) {
        try {
            const { error } = await supabaseClient
                .from('uang_harian')
                .delete()
                .eq('id', uangHarian.id);
            
            if (error) throw error;
            alert('Data uang harian berhasil dihapus!');
        } catch (error) {
            console.error('Error deleting from Supabase:', error);
            alert('Gagal menghapus data uang harian: ' + error.message);
        }
    }
    
    uangHarianData.splice(index, 1);
    saveUangHarianToLocalStorage();
    applyFilterUangHarian();
}

function applyFilterUangHarian() {
    const searchTerm = document.getElementById('searchUangHarian')?.value.toLowerCase() || '';
    
    filteredUangHarianData = uangHarianData.filter(item => {
        const matchesSearch = (
            item.provinsiTujuan?.toLowerCase().includes(searchTerm) ||
            item.keterangan?.toLowerCase().includes(searchTerm)
        );
        return matchesSearch;
    });
    
    renderUangHarianTable();
}

function resetFilterUangHarian() {
    const searchInput = document.getElementById('searchUangHarian');
    
    if (searchInput) searchInput.value = '';
    
    applyFilterUangHarian();
}

function updateFilterResultCountUangHarian(count) {
    const countElement = document.getElementById('filterResultCountUangHarian');
    if (countElement) {
        if (count === uangHarianData.length) {
            countElement.textContent = `Menampilkan semua ${count} data`;
        } else {
            countElement.textContent = `Menampilkan ${count} dari ${uangHarianData.length} data`;
        }
    }
}

// Form submit handler
function initUangHarianForm() {
    if (uangHarianFormInitialized) return;
    
    const form = document.getElementById('formUangHarian');
    const modal = document.getElementById('formUangHarianModal');
    
    if (form) {
        // Daftar semua input field untuk uang harian
        const uangHarianInputs = [
            'bupati', 'wakilBupati', 'eselonIIA', 'eselonIIB', 
            'eselonIIIA', 'eselonIIIB', 'eselonIVA', 'eselonIVB', 
            'asnGolII', 'asnGolI'
        ];
        
        // Tambahkan event listener untuk format otomatis pada setiap input
        uangHarianInputs.forEach(fieldId => {
            const input = document.getElementById(fieldId);
            if (input) {
                // Hanya izinkan input angka
                input.addEventListener('keypress', (e) => {
                    // Izinkan: backspace, delete, tab, escape, enter, dan angka
                    if (e.key === 'Backspace' || e.key === 'Delete' || e.key === 'Tab' || 
                        e.key === 'Escape' || e.key === 'Enter' || 
                        (e.key >= '0' && e.key <= '9')) {
                        return;
                    }
                    // Blokir karakter lainnya
                    e.preventDefault();
                });
                
                // Format saat user mengetik
                input.addEventListener('input', (e) => {
                    const cursorPosition = e.target.selectionStart;
                    const oldValue = e.target.value;
                    const newValue = formatNumberWithDots(e.target.value);
                    
                    // Hitung posisi cursor baru berdasarkan jumlah digit sebelum cursor
                    const digitsBeforeCursor = oldValue.substring(0, cursorPosition).replace(/[^\d]/g, '').length;
                    let newCursorPosition = 0;
                    let digitCount = 0;
                    
                    for (let i = 0; i < newValue.length; i++) {
                        if (newValue[i] !== '.') {
                            digitCount++;
                            if (digitCount === digitsBeforeCursor) {
                                newCursorPosition = i + 1;
                                break;
                            }
                        }
                    }
                    
                    e.target.value = newValue;
                    e.target.setSelectionRange(newCursorPosition, newCursorPosition);
                });
                
                // Format saat blur (ketika user keluar dari field)
                input.addEventListener('blur', (e) => {
                    e.target.value = formatNumberWithDots(e.target.value);
                });
            }
        });
        
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(form);
            
            // Validate required fields
            if (!formData.get('provinsiTujuan')) {
                alert('Mohon lengkapi provinsi tujuan');
                return;
            }
            
            // Validate all numeric fields (setelah format titik dihapus)
            const numericFields = ['bupati', 'wakilBupati', 'eselonIIA', 'eselonIIB', 'eselonIIIA', 'eselonIIIB', 'eselonIVA', 'eselonIVB', 'asnGolII', 'asnGolI'];
            for (const field of numericFields) {
                const value = removeDotsFromNumber(formData.get(field));
                if (isNaN(value) || value < 0) {
                    alert(`Field ${field} harus berupa angka yang valid`);
                    return;
                }
            }
            
            showLoading();
            try {
                await saveUangHarian(formData);
            } catch (error) {
                console.error('Error saving uang harian:', error);
                alert('Terjadi kesalahan saat menyimpan data');
            } finally {
                hideLoading();
            }
        });
        
        uangHarianFormInitialized = true;
        console.log('Uang Harian form initialized with number formatting');
    }
    
    // Close modal on overlay click
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeFormUangHarian();
            }
        });
    }
    
    // Close modal on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal && modal.style.display === 'flex') {
            closeFormUangHarian();
        }
    });
}

// Make functions globally available
window.showFormUangHarian = showFormUangHarian;
window.closeFormUangHarian = closeFormUangHarian;
window.editUangHarian = editUangHarian;
window.deleteUangHarian = deleteUangHarian;
window.applyFilterUangHarian = applyFilterUangHarian;
window.resetFilterUangHarian = resetFilterUangHarian;

// ===== Master Uang Harian Luar Provinsi Kalsel =====
let uangHarianLuarProvinsiData = [];
let filteredUangHarianLuarProvinsiData = [];
let editingUangHarianLuarProvinsiId = null;
let uangHarianLuarProvinsiFormInitialized = false;

async function loadMasterUangHarianLuarProvinsiData() {
    console.log('Loading Master Uang Harian Luar Provinsi Kalsel data...');
    initSubmenuNavigation();
    
    const pageContent = document.querySelector('[data-content="master-uang-harian-luar-provinsi"]');
    if (pageContent) {
        pageContent.style.display = 'block';
        const modal = document.getElementById('formUangHarianLuarProvinsiModal');
        if (modal) modal.style.display = 'none';
    }
    
    initUangHarianLuarProvinsiForm();
    resetFilterUangHarianLuarProvinsi();
    
    if (supabaseClient) {
        try {
            console.log('Fetching data from uang_harian_luar_provinsi table...');
            const { data, error } = await supabaseClient
                .from('uang_harian_luar_provinsi')
                .select('*')
                .order('provinsi_tujuan', { ascending: true });
            
            if (error) {
                console.error('Supabase error:', error);
                console.error('Error details:', {
                    message: error.message,
                    details: error.details,
                    hint: error.hint,
                    code: error.code
                });
                throw error;
            }
            
            console.log('Data received from Supabase:', data);
            console.log('Number of records:', data ? data.length : 0);
            
            if (data && data.length > 0) {
                uangHarianLuarProvinsiData = data.map(item => ({
                    id: item.id,
                    provinsiTujuan: item.provinsi_tujuan,
                    bupati: item.bupati,
                    wakilBupati: item.wakil_bupati,
                    eselonIIA: item.eselon_ii_a,
                    eselonIIB: item.eselon_ii_b,
                    eselonIIIA: item.eselon_iii_a,
                    eselonIIIB: item.eselon_iii_b,
                    eselonIVA: item.eselon_iv_a,
                    eselonIVB: item.eselon_iv_b,
                    asnGolII: item.asn_gol_ii,
                    asnGolI: item.asn_gol_i,
                    keterangan: item.keterangan,
                    created_at: item.created_at,
                    updated_at: item.updated_at
                }));
                console.log('Mapped data:', uangHarianLuarProvinsiData);
                console.log('Total records in uangHarianLuarProvinsiData:', uangHarianLuarProvinsiData.length);
                saveUangHarianLuarProvinsiToLocalStorage();
                // Apply filter to render table
                applyFilterUangHarianLuarProvinsi();
            } else {
                console.log('No data found in Supabase (data is null or empty), trying localStorage...');
                loadUangHarianLuarProvinsiFromLocalStorage();
            }
        } catch (error) {
            console.error('Error loading uang harian luar provinsi data:', error);
            alert('Error loading data: ' + (error.message || 'Unknown error') + '\n\nCheck console for details.');
            loadUangHarianLuarProvinsiFromLocalStorage();
        }
    } else {
        console.warn('Supabase client not available, using localStorage');
        loadUangHarianLuarProvinsiFromLocalStorage();
    }
    
    setTimeout(() => {
        const btnTambah = document.getElementById('btnTambahUangHarianLuarProvinsi');
        if (btnTambah) {
            btnTambah.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                showFormUangHarianLuarProvinsi();
            });
        }
    }, 300);
}

function loadUangHarianLuarProvinsiFromLocalStorage() {
    const stored = localStorage.getItem('uangHarianLuarProvinsiData');
    if (stored) {
        uangHarianLuarProvinsiData = JSON.parse(stored);
    } else {
        uangHarianLuarProvinsiData = [];
    }
    applyFilterUangHarianLuarProvinsi();
}

function saveUangHarianLuarProvinsiToLocalStorage() {
    localStorage.setItem('uangHarianLuarProvinsiData', JSON.stringify(uangHarianLuarProvinsiData));
}

function renderUangHarianLuarProvinsiTable() {
    const tbody = document.getElementById('tableUangHarianLuarProvinsiBody');
    if (!tbody) {
        console.warn('tableUangHarianLuarProvinsiBody not found!');
        return;
    }
    
    console.log('Rendering table with', filteredUangHarianLuarProvinsiData.length, 'items');
    
    if (filteredUangHarianLuarProvinsiData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="14" class="text-center">Tidak ada data uang harian</td></tr>';
        updateFilterResultCountUangHarianLuarProvinsi(0);
        return;
    }
    
    const formatCurrency = (value) => {
        if (!value) return '-';
        return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value);
    };
    
    tbody.innerHTML = filteredUangHarianLuarProvinsiData.map((item, index) => {
        const originalIndex = uangHarianLuarProvinsiData.findIndex(u => u.id === item.id);
        return `
        <tr>
            <td>${index + 1}</td>
            <td>${item.provinsiTujuan || '-'}</td>
            <td>${formatCurrency(item.bupati)}</td>
            <td>${formatCurrency(item.wakilBupati)}</td>
            <td>${formatCurrency(item.eselonIIA)}</td>
            <td>${formatCurrency(item.eselonIIB)}</td>
            <td>${formatCurrency(item.eselonIIIA)}</td>
            <td>${formatCurrency(item.eselonIIIB)}</td>
            <td>${formatCurrency(item.eselonIVA)}</td>
            <td>${formatCurrency(item.eselonIVB)}</td>
            <td>${formatCurrency(item.asnGolII)}</td>
            <td>${formatCurrency(item.asnGolI)}</td>
            <td>${item.keterangan || '-'}</td>
            <td>
                <div class="table-actions">
                    <button class="btn-icon btn-edit" onclick="editUangHarianLuarProvinsi(${originalIndex})" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon btn-delete" onclick="deleteUangHarianLuarProvinsi(${originalIndex})" title="Hapus">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `;
    }).join('');
    updateFilterResultCountUangHarianLuarProvinsi(filteredUangHarianLuarProvinsiData.length);
}

function showFormUangHarianLuarProvinsi(uangHarianIndex = null) {
    console.log('showFormUangHarianLuarProvinsi called with index:', uangHarianIndex);
    const modal = document.getElementById('formUangHarianLuarProvinsiModal');
    const form = document.getElementById('formUangHarianLuarProvinsi');
    const formTitle = document.getElementById('formUangHarianLuarProvinsiTitle');
    
    if (!modal) {
        console.error('Modal formUangHarianLuarProvinsiModal not found!');
        return;
    }
    if (!form) {
        console.error('Form formUangHarianLuarProvinsi not found!');
        return;
    }
    if (!formTitle) {
        console.error('Form title formUangHarianLuarProvinsiTitle not found!');
        return;
    }
    
    console.log('Modal, form, and formTitle found successfully');
    
    editingUangHarianLuarProvinsiId = uangHarianIndex;
    
    if (uangHarianIndex !== null && uangHarianLuarProvinsiData[uangHarianIndex]) {
        formTitle.textContent = 'Edit Uang Harian Luar Provinsi Kalsel';
        const item = uangHarianLuarProvinsiData[uangHarianIndex];
        document.getElementById('provinsiTujuan').value = item.provinsiTujuan || '';
        document.getElementById('bupati').value = formatNumberWithDots(item.bupati);
        document.getElementById('wakilBupati').value = formatNumberWithDots(item.wakilBupati);
        document.getElementById('eselonIIA').value = formatNumberWithDots(item.eselonIIA);
        document.getElementById('eselonIIB').value = formatNumberWithDots(item.eselonIIB);
        document.getElementById('eselonIIIA').value = formatNumberWithDots(item.eselonIIIA);
        document.getElementById('eselonIIIB').value = formatNumberWithDots(item.eselonIIIB);
        document.getElementById('eselonIVA').value = formatNumberWithDots(item.eselonIVA);
        document.getElementById('eselonIVB').value = formatNumberWithDots(item.eselonIVB);
        document.getElementById('asnGolII').value = formatNumberWithDots(item.asnGolII);
        document.getElementById('asnGolI').value = formatNumberWithDots(item.asnGolI);
        document.getElementById('keteranganUangHarian').value = item.keterangan || '';
    } else {
        formTitle.textContent = 'Tambah Uang Harian Luar Provinsi Kalsel';
        form.reset();
    }
    
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    
    console.log('Modal displayed successfully');
    
    setTimeout(() => {
        const firstInput = form.querySelector('input, select, textarea');
        if (firstInput) firstInput.focus();
    }, 100);
}

function closeFormUangHarianLuarProvinsi() {
    const modal = document.getElementById('formUangHarianLuarProvinsiModal');
    const form = document.getElementById('formUangHarianLuarProvinsi');
    if (modal) modal.style.display = 'none';
    if (form) form.reset();
    document.body.style.overflow = '';
    editingUangHarianLuarProvinsiId = null;
}

async function saveUangHarianLuarProvinsi(formData) {
    const uangHarian = {
        provinsi_tujuan: formData.get('provinsiTujuan'),
        bupati: removeDotsFromNumber(formData.get('bupati')),
        wakil_bupati: removeDotsFromNumber(formData.get('wakilBupati')),
        eselon_ii_a: removeDotsFromNumber(formData.get('eselonIIA')),
        eselon_ii_b: removeDotsFromNumber(formData.get('eselonIIB')),
        eselon_iii_a: removeDotsFromNumber(formData.get('eselonIIIA')),
        eselon_iii_b: removeDotsFromNumber(formData.get('eselonIIIB')),
        eselon_iv_a: removeDotsFromNumber(formData.get('eselonIVA')),
        eselon_iv_b: removeDotsFromNumber(formData.get('eselonIVB')),
        asn_gol_ii: removeDotsFromNumber(formData.get('asnGolII')),
        asn_gol_i: removeDotsFromNumber(formData.get('asnGolI')),
        keterangan: formData.get('keteranganUangHarian') || null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
    };
    
    if (supabaseClient) {
        try {
            if (editingUangHarianLuarProvinsiId !== null) {
                const { data, error } = await supabaseClient
                    .from('uang_harian_luar_provinsi')
                    .update({
                        provinsi_tujuan: uangHarian.provinsi_tujuan,
                        bupati: uangHarian.bupati,
                        wakil_bupati: uangHarian.wakil_bupati,
                        eselon_ii_a: uangHarian.eselon_ii_a,
                        eselon_ii_b: uangHarian.eselon_ii_b,
                        eselon_iii_a: uangHarian.eselon_iii_a,
                        eselon_iii_b: uangHarian.eselon_iii_b,
                        eselon_iv_a: uangHarian.eselon_iv_a,
                        eselon_iv_b: uangHarian.eselon_iv_b,
                        asn_gol_ii: uangHarian.asn_gol_ii,
                        asn_gol_i: uangHarian.asn_gol_i,
                        keterangan: uangHarian.keterangan,
                        updated_at: new Date().toISOString()
                    })
                    .eq('id', uangHarianLuarProvinsiData[editingUangHarianLuarProvinsiId].id)
                    .select();
                
                if (error) throw error;
                
                if (data && data[0]) {
                    uangHarianLuarProvinsiData[editingUangHarianLuarProvinsiId] = {
                        id: data[0].id,
                        provinsiTujuan: data[0].provinsi_tujuan,
                        bupati: data[0].bupati,
                        wakilBupati: data[0].wakil_bupati,
                        eselonIIA: data[0].eselon_ii_a,
                        eselonIIB: data[0].eselon_ii_b,
                        eselonIIIA: data[0].eselon_iii_a,
                        eselonIIIB: data[0].eselon_iii_b,
                        eselonIVA: data[0].eselon_iv_a,
                        eselonIVB: data[0].eselon_iv_b,
                        asnGolII: data[0].asn_gol_ii,
                        asnGolI: data[0].asn_gol_i,
                        keterangan: data[0].keterangan,
                        created_at: data[0].created_at,
                        updated_at: data[0].updated_at
                    };
                }
            } else {
                const { data, error } = await supabaseClient
                    .from('uang_harian_luar_provinsi')
                    .insert([uangHarian])
                    .select();
                
                if (error) throw error;
                
                if (data && data[0]) {
                    uangHarianLuarProvinsiData.push({
                        id: data[0].id,
                        provinsiTujuan: data[0].provinsi_tujuan,
                        bupati: data[0].bupati,
                        wakilBupati: data[0].wakil_bupati,
                        eselonIIA: data[0].eselon_ii_a,
                        eselonIIB: data[0].eselon_ii_b,
                        eselonIIIA: data[0].eselon_iii_a,
                        eselonIIIB: data[0].eselon_iii_b,
                        eselonIVA: data[0].eselon_iv_a,
                        eselonIVB: data[0].eselon_iv_b,
                        asnGolII: data[0].asn_gol_ii,
                        asnGolI: data[0].asn_gol_i,
                        keterangan: data[0].keterangan,
                        created_at: data[0].created_at,
                        updated_at: data[0].updated_at
                    });
                }
            }
        } catch (error) {
            console.error('Error saving to Supabase:', error);
            saveUangHarianLuarProvinsiToLocalStorageFallback(uangHarian);
        }
    } else {
        saveUangHarianLuarProvinsiToLocalStorageFallback(uangHarian);
    }
    
    applyFilterUangHarianLuarProvinsi();
    closeFormUangHarianLuarProvinsi();
}

function saveUangHarianLuarProvinsiToLocalStorageFallback(uangHarian) {
    if (editingUangHarianLuarProvinsiId !== null) {
        uangHarian.id = uangHarianLuarProvinsiData[editingUangHarianLuarProvinsiId].id || Date.now().toString();
        uangHarianLuarProvinsiData[editingUangHarianLuarProvinsiId] = {
            id: uangHarian.id,
            provinsiTujuan: uangHarian.provinsi_tujuan,
            bupati: uangHarian.bupati,
            wakilBupati: uangHarian.wakil_bupati,
            eselonIIA: uangHarian.eselon_ii_a,
            eselonIIB: uangHarian.eselon_ii_b,
            eselonIIIA: uangHarian.eselon_iii_a,
            eselonIIIB: uangHarian.eselon_iii_b,
            eselonIVA: uangHarian.eselon_iv_a,
            eselonIVB: uangHarian.eselon_iv_b,
            asnGolII: uangHarian.asn_gol_ii,
            asnGolI: uangHarian.asn_gol_i,
            keterangan: uangHarian.keterangan,
            created_at: uangHarian.created_at || new Date().toISOString(),
            updated_at: uangHarian.updated_at || new Date().toISOString()
        };
    } else {
        uangHarian.id = Date.now().toString();
        uangHarianLuarProvinsiData.push({
            id: uangHarian.id,
            provinsiTujuan: uangHarian.provinsi_tujuan,
            bupati: uangHarian.bupati,
            wakilBupati: uangHarian.wakil_bupati,
            eselonIIA: uangHarian.eselon_ii_a,
            eselonIIB: uangHarian.eselon_ii_b,
            eselonIIIA: uangHarian.eselon_iii_a,
            eselonIIIB: uangHarian.eselon_iii_b,
            eselonIVA: uangHarian.eselon_iv_a,
            eselonIVB: uangHarian.eselon_iv_b,
            asnGolII: uangHarian.asn_gol_ii,
            asnGolI: uangHarian.asn_gol_i,
            keterangan: uangHarian.keterangan,
            created_at: uangHarian.created_at || new Date().toISOString(),
            updated_at: uangHarian.updated_at || new Date().toISOString()
        });
    }
    saveUangHarianLuarProvinsiToLocalStorage();
}

function editUangHarianLuarProvinsi(index) {
    showFormUangHarianLuarProvinsi(index);
}

async function deleteUangHarianLuarProvinsi(index) {
    if (!confirm('Apakah Anda yakin ingin menghapus data uang harian ini?')) return;
    
    const uangHarian = uangHarianLuarProvinsiData[index];
    
    if (supabaseClient && uangHarian.id) {
        try {
            const { error } = await supabaseClient
                .from('uang_harian_luar_provinsi')
                .delete()
                .eq('id', uangHarian.id);
            if (error) throw error;
        } catch (error) {
            console.error('Error deleting from Supabase:', error);
        }
    }
    
    uangHarianLuarProvinsiData.splice(index, 1);
    saveUangHarianLuarProvinsiToLocalStorage();
    applyFilterUangHarianLuarProvinsi();
}

function applyFilterUangHarianLuarProvinsi() {
    const searchTerm = document.getElementById('searchUangHarianLuarProvinsi')?.value.toLowerCase() || '';
    
    console.log('Applying filter, searchTerm:', searchTerm);
    console.log('Total data before filter:', uangHarianLuarProvinsiData.length);
    
    filteredUangHarianLuarProvinsiData = uangHarianLuarProvinsiData.filter(item => {
        return item.provinsiTujuan?.toLowerCase().includes(searchTerm) ||
               item.keterangan?.toLowerCase().includes(searchTerm);
    });
    
    console.log('Total data after filter:', filteredUangHarianLuarProvinsiData.length);
    renderUangHarianLuarProvinsiTable();
}

function resetFilterUangHarianLuarProvinsi() {
    const searchInput = document.getElementById('searchUangHarianLuarProvinsi');
    if (searchInput) searchInput.value = '';
    applyFilterUangHarianLuarProvinsi();
}

function updateFilterResultCountUangHarianLuarProvinsi(count) {
    const countElement = document.getElementById('filterResultCountUangHarianLuarProvinsi');
    if (countElement) {
        if (count === uangHarianLuarProvinsiData.length) {
            countElement.textContent = `Menampilkan semua ${count} data`;
        } else {
            countElement.textContent = `Menampilkan ${count} dari ${uangHarianLuarProvinsiData.length} data`;
        }
    }
}

function initUangHarianLuarProvinsiForm() {
    if (uangHarianLuarProvinsiFormInitialized) return;
    
    const form = document.getElementById('formUangHarianLuarProvinsi');
    const modal = document.getElementById('formUangHarianLuarProvinsiModal');
    
    if (form) {
        const uangHarianInputs = ['bupati', 'wakilBupati', 'eselonIIA', 'eselonIIB', 'eselonIIIA', 'eselonIIIB', 'eselonIVA', 'eselonIVB', 'asnGolII', 'asnGolI'];
        
        uangHarianInputs.forEach(fieldId => {
            const input = document.getElementById(fieldId);
            if (input) {
                input.addEventListener('keypress', (e) => {
                    if (e.key === 'Backspace' || e.key === 'Delete' || e.key === 'Tab' || 
                        e.key === 'Escape' || e.key === 'Enter' || (e.key >= '0' && e.key <= '9')) {
                        return;
                    }
                    e.preventDefault();
                });
                
                input.addEventListener('input', (e) => {
                    const cursorPosition = e.target.selectionStart;
                    const oldValue = e.target.value;
                    const newValue = formatNumberWithDots(e.target.value);
                    const digitsBeforeCursor = oldValue.substring(0, cursorPosition).replace(/[^\d]/g, '').length;
                    let newCursorPosition = 0;
                    let digitCount = 0;
                    
                    for (let i = 0; i < newValue.length; i++) {
                        if (newValue[i] !== '.') {
                            digitCount++;
                            if (digitCount === digitsBeforeCursor) {
                                newCursorPosition = i + 1;
                                break;
                            }
                        }
                    }
                    
                    e.target.value = newValue;
                    e.target.setSelectionRange(newCursorPosition, newCursorPosition);
                });
                
                input.addEventListener('blur', (e) => {
                    e.target.value = formatNumberWithDots(e.target.value);
                });
            }
        });
        
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(form);
            
            if (!formData.get('provinsiTujuan')) {
                alert('Mohon lengkapi provinsi tujuan');
                return;
            }
            
            showLoading();
            try {
                await saveUangHarianLuarProvinsi(formData);
            } catch (error) {
                console.error('Error saving uang harian:', error);
                alert('Terjadi kesalahan saat menyimpan data');
            } finally {
                hideLoading();
            }
        });
        
        uangHarianLuarProvinsiFormInitialized = true;
    }
    
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeFormUangHarianLuarProvinsi();
        });
    }
    
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal && modal.style.display === 'flex') {
            closeFormUangHarianLuarProvinsi();
        }
    });
}

window.showFormUangHarianLuarProvinsi = showFormUangHarianLuarProvinsi;
window.closeFormUangHarianLuarProvinsi = closeFormUangHarianLuarProvinsi;
window.editUangHarianLuarProvinsi = editUangHarianLuarProvinsi;
window.deleteUangHarianLuarProvinsi = deleteUangHarianLuarProvinsi;
window.applyFilterUangHarianLuarProvinsi = applyFilterUangHarianLuarProvinsi;
window.resetFilterUangHarianLuarProvinsi = resetFilterUangHarianLuarProvinsi;

// ===== Master Uang Harian Dalam Provinsi Kalsel =====
// (Fungsi serupa dengan Luar Provinsi, hanya berbeda ID dan jenis)
let uangHarianDalamProvinsiData = [];
let filteredUangHarianDalamProvinsiData = [];
let editingUangHarianDalamProvinsiId = null;
let uangHarianDalamProvinsiFormInitialized = false;

async function loadMasterUangHarianDalamProvinsiData() {
    console.log('Loading Master Uang Harian Dalam Provinsi Kalsel data...');
    initSubmenuNavigation();
    
    const pageContent = document.querySelector('[data-content="master-uang-harian-dalam-provinsi"]');
    if (pageContent) {
        pageContent.style.display = 'block';
        const modal = document.getElementById('formUangHarianDalamProvinsiModal');
        if (modal) modal.style.display = 'none';
    }
    
    initUangHarianDalamProvinsiForm();
    resetFilterUangHarianDalamProvinsi();
    
    if (supabaseClient) {
        try {
            console.log('Fetching data from uang_harian_dalam_provinsi table...');
            const { data, error } = await supabaseClient
                .from('uang_harian_dalam_provinsi')
                .select('*')
                .order('kabupaten_tujuan', { ascending: true });
            
            if (error) {
                console.error('Supabase error:', error);
                console.error('Error details:', {
                    message: error.message,
                    details: error.details,
                    hint: error.hint,
                    code: error.code
                });
                throw error;
            }
            
            console.log('Data received from Supabase:', data);
            console.log('Number of records:', data ? data.length : 0);
            
            if (data && data.length > 0) {
                uangHarianDalamProvinsiData = data.map(item => ({
                    id: item.id,
                    kabupatenTujuan: item.kabupaten_tujuan,
                    bupati: item.bupati,
                    wakilBupati: item.wakil_bupati,
                    eselonIIA: item.eselon_ii_a,
                    eselonIIB: item.eselon_ii_b,
                    eselonIIIA: item.eselon_iii_a,
                    eselonIIIB: item.eselon_iii_b,
                    eselonIVA: item.eselon_iv_a,
                    eselonIVB: item.eselon_iv_b,
                    asnGolII: item.asn_gol_ii,
                    asnGolI: item.asn_gol_i,
                    keterangan: item.keterangan,
                    created_at: item.created_at,
                    updated_at: item.updated_at
                }));
                console.log('Mapped data:', uangHarianDalamProvinsiData);
                console.log('Total records in uangHarianDalamProvinsiData:', uangHarianDalamProvinsiData.length);
                saveUangHarianDalamProvinsiToLocalStorage();
                applyFilterUangHarianDalamProvinsi();
            } else {
                console.log('No data found in Supabase, trying localStorage...');
                loadUangHarianDalamProvinsiFromLocalStorage();
            }
        } catch (error) {
            console.error('Error loading uang harian dalam provinsi data:', error);
            alert('Error loading data: ' + (error.message || 'Unknown error') + '\n\nCheck console for details.');
            loadUangHarianDalamProvinsiFromLocalStorage();
        }
    } else {
        console.warn('Supabase client not available, using localStorage');
        loadUangHarianDalamProvinsiFromLocalStorage();
    }
    
    setTimeout(() => {
        const btnTambah = document.getElementById('btnTambahUangHarianDalamProvinsi');
        if (btnTambah) {
            btnTambah.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                showFormUangHarianDalamProvinsi();
            });
        }
    }, 300);
}

function loadUangHarianDalamProvinsiFromLocalStorage() {
    const stored = localStorage.getItem('uangHarianDalamProvinsiData');
    if (stored) {
        uangHarianDalamProvinsiData = JSON.parse(stored);
    } else {
        uangHarianDalamProvinsiData = [];
    }
    applyFilterUangHarianDalamProvinsi();
}

function saveUangHarianDalamProvinsiToLocalStorage() {
    localStorage.setItem('uangHarianDalamProvinsiData', JSON.stringify(uangHarianDalamProvinsiData));
}

function renderUangHarianDalamProvinsiTable() {
    const tbody = document.getElementById('tableUangHarianDalamProvinsiBody');
    if (!tbody) return;
    
    if (filteredUangHarianDalamProvinsiData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="14" class="text-center">Tidak ada data uang harian</td></tr>';
        updateFilterResultCountUangHarianDalamProvinsi(0);
        return;
    }
    
    const formatCurrency = (value) => {
        if (!value) return '-';
        return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value);
    };
    
    tbody.innerHTML = filteredUangHarianDalamProvinsiData.map((item, index) => {
        const originalIndex = uangHarianDalamProvinsiData.findIndex(u => u.id === item.id);
        return `
        <tr>
            <td>${index + 1}</td>
            <td>${item.kabupatenTujuan || '-'}</td>
            <td>${formatCurrency(item.bupati)}</td>
            <td>${formatCurrency(item.wakilBupati)}</td>
            <td>${formatCurrency(item.eselonIIA)}</td>
            <td>${formatCurrency(item.eselonIIB)}</td>
            <td>${formatCurrency(item.eselonIIIA)}</td>
            <td>${formatCurrency(item.eselonIIIB)}</td>
            <td>${formatCurrency(item.eselonIVA)}</td>
            <td>${formatCurrency(item.eselonIVB)}</td>
            <td>${formatCurrency(item.asnGolII)}</td>
            <td>${formatCurrency(item.asnGolI)}</td>
            <td>${item.keterangan || '-'}</td>
            <td>
                <div class="table-actions">
                    <button class="btn-icon btn-edit" onclick="editUangHarianDalamProvinsi(${originalIndex})" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon btn-delete" onclick="deleteUangHarianDalamProvinsi(${originalIndex})" title="Hapus">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `;
    }).join('');
    updateFilterResultCountUangHarianDalamProvinsi(filteredUangHarianDalamProvinsiData.length);
}

function showFormUangHarianDalamProvinsi(uangHarianIndex = null) {
    const modal = document.getElementById('formUangHarianDalamProvinsiModal');
    const form = document.getElementById('formUangHarianDalamProvinsi');
    const formTitle = document.getElementById('formUangHarianDalamProvinsiTitle');
    
    if (!modal || !form) return;
    
    editingUangHarianDalamProvinsiId = uangHarianIndex;
    
    if (uangHarianIndex !== null && uangHarianDalamProvinsiData[uangHarianIndex]) {
        formTitle.textContent = 'Edit Uang Harian Dalam Provinsi Kalsel';
        const item = uangHarianDalamProvinsiData[uangHarianIndex];
        document.getElementById('kabupatenTujuanDalamProvinsi').value = item.kabupatenTujuan || '';
        document.getElementById('bupatiDalamProvinsi').value = formatNumberWithDots(item.bupati);
        document.getElementById('wakilBupatiDalamProvinsi').value = formatNumberWithDots(item.wakilBupati);
        document.getElementById('eselonIIADalamProvinsi').value = formatNumberWithDots(item.eselonIIA);
        document.getElementById('eselonIIBDalamProvinsi').value = formatNumberWithDots(item.eselonIIB);
        document.getElementById('eselonIIIADalamProvinsi').value = formatNumberWithDots(item.eselonIIIA);
        document.getElementById('eselonIIIBDalamProvinsi').value = formatNumberWithDots(item.eselonIIIB);
        document.getElementById('eselonIVADalamProvinsi').value = formatNumberWithDots(item.eselonIVA);
        document.getElementById('eselonIVBDalamProvinsi').value = formatNumberWithDots(item.eselonIVB);
        document.getElementById('asnGolIIDalamProvinsi').value = formatNumberWithDots(item.asnGolII);
        document.getElementById('asnGolIDalamProvinsi').value = formatNumberWithDots(item.asnGolI);
        document.getElementById('keteranganUangHarianDalamProvinsi').value = item.keterangan || '';
    } else {
        formTitle.textContent = 'Tambah Uang Harian Dalam Provinsi Kalsel';
        form.reset();
    }
    
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    
    setTimeout(() => {
        const firstInput = form.querySelector('input, select, textarea');
        if (firstInput) firstInput.focus();
    }, 100);
}

function closeFormUangHarianDalamProvinsi() {
    const modal = document.getElementById('formUangHarianDalamProvinsiModal');
    const form = document.getElementById('formUangHarianDalamProvinsi');
    if (modal) modal.style.display = 'none';
    if (form) form.reset();
    document.body.style.overflow = '';
    editingUangHarianDalamProvinsiId = null;
}

async function saveUangHarianDalamProvinsi(formData) {
    const uangHarian = {
        kabupaten_tujuan: formData.get('kabupatenTujuan'),
        bupati: removeDotsFromNumber(formData.get('bupati')),
        wakil_bupati: removeDotsFromNumber(formData.get('wakilBupati')),
        eselon_ii_a: removeDotsFromNumber(formData.get('eselonIIA')),
        eselon_ii_b: removeDotsFromNumber(formData.get('eselonIIB')),
        eselon_iii_a: removeDotsFromNumber(formData.get('eselonIIIA')),
        eselon_iii_b: removeDotsFromNumber(formData.get('eselonIIIB')),
        eselon_iv_a: removeDotsFromNumber(formData.get('eselonIVA')),
        eselon_iv_b: removeDotsFromNumber(formData.get('eselonIVB')),
        asn_gol_ii: removeDotsFromNumber(formData.get('asnGolII')),
        asn_gol_i: removeDotsFromNumber(formData.get('asnGolI')),
        keterangan: formData.get('keteranganUangHarian') || null
    };
    
    if (supabaseClient) {
        try {
            if (editingUangHarianDalamProvinsiId !== null) {
                const { data, error } = await supabaseClient
                    .from('uang_harian_dalam_provinsi')
                    .update({
                        kabupaten_tujuan: uangHarian.kabupaten_tujuan,
                        bupati: uangHarian.bupati,
                        wakil_bupati: uangHarian.wakil_bupati,
                        eselon_ii_a: uangHarian.eselon_ii_a,
                        eselon_ii_b: uangHarian.eselon_ii_b,
                        eselon_iii_a: uangHarian.eselon_iii_a,
                        eselon_iii_b: uangHarian.eselon_iii_b,
                        eselon_iv_a: uangHarian.eselon_iv_a,
                        eselon_iv_b: uangHarian.eselon_iv_b,
                        asn_gol_ii: uangHarian.asn_gol_ii,
                        asn_gol_i: uangHarian.asn_gol_i,
                        keterangan: uangHarian.keterangan
                    })
                    .eq('id', uangHarianDalamProvinsiData[editingUangHarianDalamProvinsiId].id)
                    .select();
                
                if (error) {
                    console.error('Supabase update error:', error);
                    console.error('Error details:', {
                        message: error.message,
                        details: error.details,
                        hint: error.hint,
                        code: error.code
                    });
                    throw error;
                }
                
                if (data && data[0]) {
                    uangHarianDalamProvinsiData[editingUangHarianDalamProvinsiId] = {
                        id: data[0].id,
                        kabupatenTujuan: data[0].kabupaten_tujuan,
                        bupati: data[0].bupati,
                        wakilBupati: data[0].wakil_bupati,
                        eselonIIA: data[0].eselon_ii_a,
                        eselonIIB: data[0].eselon_ii_b,
                        eselonIIIA: data[0].eselon_iii_a,
                        eselonIIIB: data[0].eselon_iii_b,
                        eselonIVA: data[0].eselon_iv_a,
                        eselonIVB: data[0].eselon_iv_b,
                        asnGolII: data[0].asn_gol_ii,
                        asnGolI: data[0].asn_gol_i,
                        keterangan: data[0].keterangan,
                        created_at: data[0].created_at,
                        updated_at: data[0].updated_at
                    };
                    console.log('✓ Data uang harian berhasil diupdate ke database!');
                }
            } else {
                // Insert new - biarkan database yang handle unique constraint
                console.log('Inserting new uang harian dalam provinsi...');
                const { data, error } = await supabaseClient
                    .from('uang_harian_dalam_provinsi')
                    .insert([uangHarian])
                    .select();
                
                if (error) {
                    console.error('Supabase insert error:', error);
                    console.error('Error details:', {
                        message: error.message,
                        details: error.details,
                        hint: error.hint,
                        code: error.code
                    });
                    throw error;
                }
                
                console.log('✓ Insert successful:', data);
                
                if (data && data[0]) {
                    uangHarianDalamProvinsiData.push({
                        id: data[0].id,
                        kabupatenTujuan: data[0].kabupaten_tujuan,
                        bupati: data[0].bupati,
                        wakilBupati: data[0].wakil_bupati,
                        eselonIIA: data[0].eselon_ii_a,
                        eselonIIB: data[0].eselon_ii_b,
                        eselonIIIA: data[0].eselon_iii_a,
                        eselonIIIB: data[0].eselon_iii_b,
                        eselonIVA: data[0].eselon_iv_a,
                        eselonIVB: data[0].eselon_iv_b,
                        asnGolII: data[0].asn_gol_ii,
                        asnGolI: data[0].asn_gol_i,
                        keterangan: data[0].keterangan,
                        created_at: data[0].created_at,
                        updated_at: data[0].updated_at
                    });
                    console.log('✓ Data uang harian berhasil disimpan ke database!');
                } else {
                    console.warn('⚠ Data tidak dikembalikan dari Supabase');
                }
            }
        } catch (error) {
            console.error('✗ Error saving to Supabase:', error);
            const errorMessage = error.message || 'Terjadi kesalahan saat menyimpan data';
            alert('Error menyimpan ke database: ' + errorMessage + '\n\nData akan disimpan ke localStorage sebagai backup.');
            saveUangHarianDalamProvinsiToLocalStorageFallback(uangHarian);
        }
    } else {
        console.warn('Supabase client not available, using localStorage');
        saveUangHarianDalamProvinsiToLocalStorageFallback(uangHarian);
    }
    
    applyFilterUangHarianDalamProvinsi();
    closeFormUangHarianDalamProvinsi();
}

function saveUangHarianDalamProvinsiToLocalStorageFallback(uangHarian) {
    if (editingUangHarianDalamProvinsiId !== null) {
        uangHarian.id = uangHarianDalamProvinsiData[editingUangHarianDalamProvinsiId].id || Date.now().toString();
        uangHarianDalamProvinsiData[editingUangHarianDalamProvinsiId] = {
            id: uangHarian.id,
            kabupatenTujuan: uangHarian.kabupaten_tujuan,
            bupati: uangHarian.bupati,
            wakilBupati: uangHarian.wakil_bupati,
            eselonIIA: uangHarian.eselon_ii_a,
            eselonIIB: uangHarian.eselon_ii_b,
            eselonIIIA: uangHarian.eselon_iii_a,
            eselonIIIB: uangHarian.eselon_iii_b,
            eselonIVA: uangHarian.eselon_iv_a,
            eselonIVB: uangHarian.eselon_iv_b,
            asnGolII: uangHarian.asn_gol_ii,
            asnGolI: uangHarian.asn_gol_i,
            keterangan: uangHarian.keterangan,
            created_at: uangHarian.created_at || new Date().toISOString(),
            updated_at: uangHarian.updated_at || new Date().toISOString()
        };
    } else {
        uangHarian.id = Date.now().toString();
        uangHarianDalamProvinsiData.push({
            id: uangHarian.id,
            kabupatenTujuan: uangHarian.kabupaten_tujuan,
            bupati: uangHarian.bupati,
            wakilBupati: uangHarian.wakil_bupati,
            eselonIIA: uangHarian.eselon_ii_a,
            eselonIIB: uangHarian.eselon_ii_b,
            eselonIIIA: uangHarian.eselon_iii_a,
            eselonIIIB: uangHarian.eselon_iii_b,
            eselonIVA: uangHarian.eselon_iv_a,
            eselonIVB: uangHarian.eselon_iv_b,
            asnGolII: uangHarian.asn_gol_ii,
            asnGolI: uangHarian.asn_gol_i,
            keterangan: uangHarian.keterangan,
            created_at: uangHarian.created_at || new Date().toISOString(),
            updated_at: uangHarian.updated_at || new Date().toISOString()
        });
    }
    saveUangHarianDalamProvinsiToLocalStorage();
}

function editUangHarianDalamProvinsi(index) {
    showFormUangHarianDalamProvinsi(index);
}

async function deleteUangHarianDalamProvinsi(index) {
    if (!confirm('Apakah Anda yakin ingin menghapus data uang harian ini?')) return;
    
    const uangHarian = uangHarianDalamProvinsiData[index];
    
    if (supabaseClient && uangHarian.id) {
        try {
            const { error } = await supabaseClient
                .from('uang_harian_dalam_provinsi')
                .delete()
                .eq('id', uangHarian.id);
            if (error) throw error;
        } catch (error) {
            console.error('Error deleting from Supabase:', error);
        }
    }
    
    uangHarianDalamProvinsiData.splice(index, 1);
    saveUangHarianDalamProvinsiToLocalStorage();
    applyFilterUangHarianDalamProvinsi();
}

function applyFilterUangHarianDalamProvinsi() {
    const searchTerm = document.getElementById('searchUangHarianDalamProvinsi')?.value.toLowerCase() || '';
    
    filteredUangHarianDalamProvinsiData = uangHarianDalamProvinsiData.filter(item => {
        return item.kabupatenTujuan?.toLowerCase().includes(searchTerm) ||
               item.keterangan?.toLowerCase().includes(searchTerm);
    });
    
    renderUangHarianDalamProvinsiTable();
}

function resetFilterUangHarianDalamProvinsi() {
    const searchInput = document.getElementById('searchUangHarianDalamProvinsi');
    if (searchInput) searchInput.value = '';
    applyFilterUangHarianDalamProvinsi();
}

function updateFilterResultCountUangHarianDalamProvinsi(count) {
    const countElement = document.getElementById('filterResultCountUangHarianDalamProvinsi');
    if (countElement) {
        if (count === uangHarianDalamProvinsiData.length) {
            countElement.textContent = `Menampilkan semua ${count} data`;
        } else {
            countElement.textContent = `Menampilkan ${count} dari ${uangHarianDalamProvinsiData.length} data`;
        }
    }
}

function initUangHarianDalamProvinsiForm() {
    if (uangHarianDalamProvinsiFormInitialized) return;
    
    const form = document.getElementById('formUangHarianDalamProvinsi');
    const modal = document.getElementById('formUangHarianDalamProvinsiModal');
    
    if (form) {
        const uangHarianInputs = ['bupatiDalamProvinsi', 'wakilBupatiDalamProvinsi', 'eselonIIADalamProvinsi', 'eselonIIBDalamProvinsi', 'eselonIIIADalamProvinsi', 'eselonIIIBDalamProvinsi', 'eselonIVADalamProvinsi', 'eselonIVBDalamProvinsi', 'asnGolIIDalamProvinsi', 'asnGolIDalamProvinsi'];
        
        uangHarianInputs.forEach(fieldId => {
            const input = document.getElementById(fieldId);
            if (input) {
                input.addEventListener('keypress', (e) => {
                    if (e.key === 'Backspace' || e.key === 'Delete' || e.key === 'Tab' || 
                        e.key === 'Escape' || e.key === 'Enter' || (e.key >= '0' && e.key <= '9')) {
                        return;
                    }
                    e.preventDefault();
                });
                
                input.addEventListener('input', (e) => {
                    const cursorPosition = e.target.selectionStart;
                    const oldValue = e.target.value;
                    const newValue = formatNumberWithDots(e.target.value);
                    const digitsBeforeCursor = oldValue.substring(0, cursorPosition).replace(/[^\d]/g, '').length;
                    let newCursorPosition = 0;
                    let digitCount = 0;
                    
                    for (let i = 0; i < newValue.length; i++) {
                        if (newValue[i] !== '.') {
                            digitCount++;
                            if (digitCount === digitsBeforeCursor) {
                                newCursorPosition = i + 1;
                                break;
                            }
                        }
                    }
                    
                    e.target.value = newValue;
                    e.target.setSelectionRange(newCursorPosition, newCursorPosition);
                });
                
                input.addEventListener('blur', (e) => {
                    e.target.value = formatNumberWithDots(e.target.value);
                });
            }
        });
        
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(form);
            
            if (!formData.get('kabupatenTujuan')) {
                alert('Mohon lengkapi kabupaten tujuan');
                return;
            }
            
            showLoading();
            try {
                await saveUangHarianDalamProvinsi(formData);
            } catch (error) {
                console.error('Error saving uang harian:', error);
                alert('Terjadi kesalahan saat menyimpan data');
            } finally {
                hideLoading();
            }
        });
        
        uangHarianDalamProvinsiFormInitialized = true;
    }
    
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeFormUangHarianDalamProvinsi();
        });
    }
    
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal && modal.style.display === 'flex') {
            closeFormUangHarianDalamProvinsi();
        }
    });
}

window.showFormUangHarianDalamProvinsi = showFormUangHarianDalamProvinsi;
window.closeFormUangHarianDalamProvinsi = closeFormUangHarianDalamProvinsi;
window.editUangHarianDalamProvinsi = editUangHarianDalamProvinsi;
window.deleteUangHarianDalamProvinsi = deleteUangHarianDalamProvinsi;
window.applyFilterUangHarianDalamProvinsi = applyFilterUangHarianDalamProvinsi;
window.resetFilterUangHarianDalamProvinsi = resetFilterUangHarianDalamProvinsi;

// ===== Uang Harian Dalam Kabupaten HS =====
// (Fungsi serupa dengan yang lain, hanya berbeda ID dan jenis)
let uangHarianDalamKabupatenData = [];
let filteredUangHarianDalamKabupatenData = [];
let editingUangHarianDalamKabupatenId = null;
let uangHarianDalamKabupatenFormInitialized = false;

async function loadMasterUangHarianDalamKabupatenData() {
    console.log('Loading Uang Harian Dalam Kabupaten HST data...');
    initSubmenuNavigation();
    
    const pageContent = document.querySelector('[data-content="master-uang-harian-dalam-kabupaten"]');
    if (pageContent) {
        pageContent.style.display = 'block';
        const modal = document.getElementById('formUangHarianDalamKabupatenModal');
        if (modal) modal.style.display = 'none';
    }
    
    initUangHarianDalamKabupatenForm();
    resetFilterUangHarianDalamKabupaten();
    
    if (supabaseClient) {
        try {
            console.log('Fetching data from uang_harian_dalam_kabupaten_hst table...');
            const { data, error } = await supabaseClient
                .from('uang_harian_dalam_kabupaten_hst')
                .select('*')
                .order('dalam_kabupaten', { ascending: true });
            
            if (error) {
                console.error('Supabase error:', error);
                console.error('Error details:', {
                    message: error.message,
                    details: error.details,
                    hint: error.hint,
                    code: error.code
                });
                throw error;
            }
            
            console.log('Data received from Supabase:', data);
            console.log('Number of records:', data ? data.length : 0);
            
            if (data && data.length > 0) {
                uangHarianDalamKabupatenData = data.map(item => ({
                    id: item.id,
                    dalamKabupaten: item.dalam_kabupaten,
                    bupati: item.bupati,
                    wakilBupati: item.wakil_bupati,
                    eselonIIA: item.eselon_ii_a,
                    eselonIIB: item.eselon_ii_b,
                    eselonIIIA: item.eselon_iii_a,
                    eselonIIIB: item.eselon_iii_b,
                    eselonIVA: item.eselon_iv_a,
                    eselonIVB: item.eselon_iv_b,
                    asnGolII: item.asn_gol_ii,
                    asnGolI: item.asn_gol_i,
                    keterangan: item.keterangan,
                    created_at: item.created_at,
                    updated_at: item.updated_at
                }));
                console.log('Mapped data:', uangHarianDalamKabupatenData);
                console.log('Total records in uangHarianDalamKabupatenData:', uangHarianDalamKabupatenData.length);
                saveUangHarianDalamKabupatenToLocalStorage();
                applyFilterUangHarianDalamKabupaten();
            } else {
                console.log('No data found in Supabase, trying localStorage...');
                loadUangHarianDalamKabupatenFromLocalStorage();
            }
        } catch (error) {
            console.error('Error loading uang harian dalam kabupaten data:', error);
            alert('Error loading data: ' + (error.message || 'Unknown error') + '\n\nCheck console for details.');
            loadUangHarianDalamKabupatenFromLocalStorage();
        }
    } else {
        console.warn('Supabase client not available, using localStorage');
        loadUangHarianDalamKabupatenFromLocalStorage();
    }
    
    setTimeout(() => {
        const btnTambah = document.getElementById('btnTambahUangHarianDalamKabupaten');
        if (btnTambah) {
            btnTambah.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                showFormUangHarianDalamKabupaten();
            });
        }
    }, 300);
}

function loadUangHarianDalamKabupatenFromLocalStorage() {
    const stored = localStorage.getItem('uangHarianDalamKabupatenData');
    if (stored) {
        uangHarianDalamKabupatenData = JSON.parse(stored);
    } else {
        uangHarianDalamKabupatenData = [];
    }
    applyFilterUangHarianDalamKabupaten();
}

function saveUangHarianDalamKabupatenToLocalStorage() {
    localStorage.setItem('uangHarianDalamKabupatenData', JSON.stringify(uangHarianDalamKabupatenData));
}

function renderUangHarianDalamKabupatenTable() {
    const tbody = document.getElementById('tableUangHarianDalamKabupatenBody');
    if (!tbody) return;
    
    if (filteredUangHarianDalamKabupatenData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="14" class="text-center">Tidak ada data uang harian</td></tr>';
        updateFilterResultCountUangHarianDalamKabupaten(0);
        return;
    }
    
    const formatCurrency = (value) => {
        if (!value) return '-';
        return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value);
    };
    
    tbody.innerHTML = filteredUangHarianDalamKabupatenData.map((item, index) => {
        const originalIndex = uangHarianDalamKabupatenData.findIndex(u => u.id === item.id);
        return `
        <tr>
            <td>${index + 1}</td>
            <td>${item.dalamKabupaten || '-'}</td>
            <td>${formatCurrency(item.bupati)}</td>
            <td>${formatCurrency(item.wakilBupati)}</td>
            <td>${formatCurrency(item.eselonIIA)}</td>
            <td>${formatCurrency(item.eselonIIB)}</td>
            <td>${formatCurrency(item.eselonIIIA)}</td>
            <td>${formatCurrency(item.eselonIIIB)}</td>
            <td>${formatCurrency(item.eselonIVA)}</td>
            <td>${formatCurrency(item.eselonIVB)}</td>
            <td>${formatCurrency(item.asnGolII)}</td>
            <td>${formatCurrency(item.asnGolI)}</td>
            <td>${item.keterangan || '-'}</td>
            <td>
                <div class="table-actions">
                    <button class="btn-icon btn-edit" onclick="editUangHarianDalamKabupaten(${originalIndex})" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon btn-delete" onclick="deleteUangHarianDalamKabupaten(${originalIndex})" title="Hapus">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `;
    }).join('');
    updateFilterResultCountUangHarianDalamKabupaten(filteredUangHarianDalamKabupatenData.length);
}

function showFormUangHarianDalamKabupaten(uangHarianIndex = null) {
    const modal = document.getElementById('formUangHarianDalamKabupatenModal');
    const form = document.getElementById('formUangHarianDalamKabupaten');
    const formTitle = document.getElementById('formUangHarianDalamKabupatenTitle');
    
    if (!modal || !form) return;
    
    editingUangHarianDalamKabupatenId = uangHarianIndex;
    
    if (uangHarianIndex !== null && uangHarianDalamKabupatenData[uangHarianIndex]) {
        formTitle.textContent = 'Edit Uang Harian Dalam Kabupaten HST';
        const item = uangHarianDalamKabupatenData[uangHarianIndex];
        document.getElementById('dalamKabupatenHST').value = item.dalamKabupaten || '';
        document.getElementById('bupatiDalamKabupaten').value = formatNumberWithDots(item.bupati);
        document.getElementById('wakilBupatiDalamKabupaten').value = formatNumberWithDots(item.wakilBupati);
        document.getElementById('eselonIIADalamKabupaten').value = formatNumberWithDots(item.eselonIIA);
        document.getElementById('eselonIIBDalamKabupaten').value = formatNumberWithDots(item.eselonIIB);
        document.getElementById('eselonIIIADalamKabupaten').value = formatNumberWithDots(item.eselonIIIA);
        document.getElementById('eselonIIIBDalamKabupaten').value = formatNumberWithDots(item.eselonIIIB);
        document.getElementById('eselonIVADalamKabupaten').value = formatNumberWithDots(item.eselonIVA);
        document.getElementById('eselonIVBDalamKabupaten').value = formatNumberWithDots(item.eselonIVB);
        document.getElementById('asnGolIIDalamKabupaten').value = formatNumberWithDots(item.asnGolII);
        document.getElementById('asnGolIDalamKabupaten').value = formatNumberWithDots(item.asnGolI);
        document.getElementById('keteranganUangHarianDalamKabupaten').value = item.keterangan || '';
    } else {
        formTitle.textContent = 'Tambah Uang Harian Dalam Kabupaten HST';
        form.reset();
    }
    
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    
    setTimeout(() => {
        const firstInput = form.querySelector('input, select, textarea');
        if (firstInput) firstInput.focus();
    }, 100);
}

function closeFormUangHarianDalamKabupaten() {
    const modal = document.getElementById('formUangHarianDalamKabupatenModal');
    const form = document.getElementById('formUangHarianDalamKabupaten');
    if (modal) modal.style.display = 'none';
    if (form) form.reset();
    document.body.style.overflow = '';
    editingUangHarianDalamKabupatenId = null;
}

async function saveUangHarianDalamKabupaten(formData) {
    const uangHarian = {
        dalam_kabupaten: formData.get('dalamKabupaten'),
        bupati: removeDotsFromNumber(formData.get('bupati')),
        wakil_bupati: removeDotsFromNumber(formData.get('wakilBupati')),
        eselon_ii_a: removeDotsFromNumber(formData.get('eselonIIA')),
        eselon_ii_b: removeDotsFromNumber(formData.get('eselonIIB')),
        eselon_iii_a: removeDotsFromNumber(formData.get('eselonIIIA')),
        eselon_iii_b: removeDotsFromNumber(formData.get('eselonIIIB')),
        eselon_iv_a: removeDotsFromNumber(formData.get('eselonIVA')),
        eselon_iv_b: removeDotsFromNumber(formData.get('eselonIVB')),
        asn_gol_ii: removeDotsFromNumber(formData.get('asnGolII')),
        asn_gol_i: removeDotsFromNumber(formData.get('asnGolI')),
        keterangan: formData.get('keteranganUangHarian') || null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
    };
    
    if (supabaseClient) {
        try {
            if (editingUangHarianDalamKabupatenId !== null) {
                const { data, error } = await supabaseClient
                    .from('uang_harian_dalam_kabupaten_hst')
                    .update({
                        dalam_kabupaten: uangHarian.dalam_kabupaten,
                        bupati: uangHarian.bupati,
                        wakil_bupati: uangHarian.wakil_bupati,
                        eselon_ii_a: uangHarian.eselon_ii_a,
                        eselon_ii_b: uangHarian.eselon_ii_b,
                        eselon_iii_a: uangHarian.eselon_iii_a,
                        eselon_iii_b: uangHarian.eselon_iii_b,
                        eselon_iv_a: uangHarian.eselon_iv_a,
                        eselon_iv_b: uangHarian.eselon_iv_b,
                        asn_gol_ii: uangHarian.asn_gol_ii,
                        asn_gol_i: uangHarian.asn_gol_i,
                        keterangan: uangHarian.keterangan,
                        updated_at: new Date().toISOString()
                    })
                    .eq('id', uangHarianDalamKabupatenData[editingUangHarianDalamKabupatenId].id)
                    .select();
                
                if (error) throw error;
                
                if (data && data[0]) {
                    uangHarianDalamKabupatenData[editingUangHarianDalamKabupatenId] = {
                        id: data[0].id,
                        dalamKabupaten: data[0].dalam_kabupaten,
                        bupati: data[0].bupati,
                        wakilBupati: data[0].wakil_bupati,
                        eselonIIA: data[0].eselon_ii_a,
                        eselonIIB: data[0].eselon_ii_b,
                        eselonIIIA: data[0].eselon_iii_a,
                        eselonIIIB: data[0].eselon_iii_b,
                        eselonIVA: data[0].eselon_iv_a,
                        eselonIVB: data[0].eselon_iv_b,
                        asnGolII: data[0].asn_gol_ii,
                        asnGolI: data[0].asn_gol_i,
                        keterangan: data[0].keterangan,
                        created_at: data[0].created_at,
                        updated_at: data[0].updated_at
                    };
                }
            } else {
                const { data, error } = await supabaseClient
                    .from('uang_harian_dalam_kabupaten_hst')
                    .insert([uangHarian])
                    .select();
                
                if (error) throw error;
                
                if (data && data[0]) {
                    uangHarianDalamKabupatenData.push({
                        id: data[0].id,
                        dalamKabupaten: data[0].dalam_kabupaten,
                        bupati: data[0].bupati,
                        wakilBupati: data[0].wakil_bupati,
                        eselonIIA: data[0].eselon_ii_a,
                        eselonIIB: data[0].eselon_ii_b,
                        eselonIIIA: data[0].eselon_iii_a,
                        eselonIIIB: data[0].eselon_iii_b,
                        eselonIVA: data[0].eselon_iv_a,
                        eselonIVB: data[0].eselon_iv_b,
                        asnGolII: data[0].asn_gol_ii,
                        asnGolI: data[0].asn_gol_i,
                        keterangan: data[0].keterangan,
                        created_at: data[0].created_at,
                        updated_at: data[0].updated_at
                    });
                }
            }
        } catch (error) {
            console.error('Error saving to Supabase:', error);
            saveUangHarianDalamKabupatenToLocalStorageFallback(uangHarian);
        }
    } else {
        saveUangHarianDalamKabupatenToLocalStorageFallback(uangHarian);
    }
    
    applyFilterUangHarianDalamKabupaten();
    closeFormUangHarianDalamKabupaten();
}

function saveUangHarianDalamKabupatenToLocalStorageFallback(uangHarian) {
    if (editingUangHarianDalamKabupatenId !== null) {
        uangHarian.id = uangHarianDalamKabupatenData[editingUangHarianDalamKabupatenId].id || Date.now().toString();
        uangHarianDalamKabupatenData[editingUangHarianDalamKabupatenId] = {
            id: uangHarian.id,
            dalamKabupaten: uangHarian.dalam_kabupaten,
            bupati: uangHarian.bupati,
            wakilBupati: uangHarian.wakil_bupati,
            eselonIIA: uangHarian.eselon_ii_a,
            eselonIIB: uangHarian.eselon_ii_b,
            eselonIIIA: uangHarian.eselon_iii_a,
            eselonIIIB: uangHarian.eselon_iii_b,
            eselonIVA: uangHarian.eselon_iv_a,
            eselonIVB: uangHarian.eselon_iv_b,
            asnGolII: uangHarian.asn_gol_ii,
            asnGolI: uangHarian.asn_gol_i,
            keterangan: uangHarian.keterangan,
            created_at: uangHarian.created_at || new Date().toISOString(),
            updated_at: uangHarian.updated_at || new Date().toISOString()
        };
    } else {
        uangHarian.id = Date.now().toString();
        uangHarianDalamKabupatenData.push({
            id: uangHarian.id,
            dalamKabupaten: uangHarian.dalam_kabupaten,
            bupati: uangHarian.bupati,
            wakilBupati: uangHarian.wakil_bupati,
            eselonIIA: uangHarian.eselon_ii_a,
            eselonIIB: uangHarian.eselon_ii_b,
            eselonIIIA: uangHarian.eselon_iii_a,
            eselonIIIB: uangHarian.eselon_iii_b,
            eselonIVA: uangHarian.eselon_iv_a,
            eselonIVB: uangHarian.eselon_iv_b,
            asnGolII: uangHarian.asn_gol_ii,
            asnGolI: uangHarian.asn_gol_i,
            keterangan: uangHarian.keterangan,
            created_at: uangHarian.created_at || new Date().toISOString(),
            updated_at: uangHarian.updated_at || new Date().toISOString()
        });
    }
    saveUangHarianDalamKabupatenToLocalStorage();
}

function editUangHarianDalamKabupaten(index) {
    showFormUangHarianDalamKabupaten(index);
}

async function deleteUangHarianDalamKabupaten(index) {
    if (!confirm('Apakah Anda yakin ingin menghapus data uang harian ini?')) return;
    
    const uangHarian = uangHarianDalamKabupatenData[index];
    
    if (supabaseClient && uangHarian.id) {
        try {
            const { error } = await supabaseClient
                .from('uang_harian_dalam_kabupaten_hst')
                .delete()
                .eq('id', uangHarian.id);
            if (error) throw error;
        } catch (error) {
            console.error('Error deleting from Supabase:', error);
        }
    }
    
    uangHarianDalamKabupatenData.splice(index, 1);
    saveUangHarianDalamKabupatenToLocalStorage();
    applyFilterUangHarianDalamKabupaten();
}

function applyFilterUangHarianDalamKabupaten() {
    const searchTerm = document.getElementById('searchUangHarianDalamKabupaten')?.value.toLowerCase() || '';
    
    filteredUangHarianDalamKabupatenData = uangHarianDalamKabupatenData.filter(item => {
        return item.dalamKabupaten?.toLowerCase().includes(searchTerm) ||
               item.keterangan?.toLowerCase().includes(searchTerm);
    });
    
    renderUangHarianDalamKabupatenTable();
}

function resetFilterUangHarianDalamKabupaten() {
    const searchInput = document.getElementById('searchUangHarianDalamKabupaten');
    if (searchInput) searchInput.value = '';
    applyFilterUangHarianDalamKabupaten();
}

function updateFilterResultCountUangHarianDalamKabupaten(count) {
    const countElement = document.getElementById('filterResultCountUangHarianDalamKabupaten');
    if (countElement) {
        if (count === uangHarianDalamKabupatenData.length) {
            countElement.textContent = `Menampilkan semua ${count} data`;
        } else {
            countElement.textContent = `Menampilkan ${count} dari ${uangHarianDalamKabupatenData.length} data`;
        }
    }
}

function initUangHarianDalamKabupatenForm() {
    if (uangHarianDalamKabupatenFormInitialized) return;
    
    const form = document.getElementById('formUangHarianDalamKabupaten');
    const modal = document.getElementById('formUangHarianDalamKabupatenModal');
    
    if (form) {
        const uangHarianInputs = ['bupatiDalamKabupaten', 'wakilBupatiDalamKabupaten', 'eselonIIADalamKabupaten', 'eselonIIBDalamKabupaten', 'eselonIIIADalamKabupaten', 'eselonIIIBDalamKabupaten', 'eselonIVADalamKabupaten', 'eselonIVBDalamKabupaten', 'asnGolIIDalamKabupaten', 'asnGolIDalamKabupaten'];
        
        uangHarianInputs.forEach(fieldId => {
            const input = document.getElementById(fieldId);
            if (input) {
                input.addEventListener('keypress', (e) => {
                    if (e.key === 'Backspace' || e.key === 'Delete' || e.key === 'Tab' || 
                        e.key === 'Escape' || e.key === 'Enter' || (e.key >= '0' && e.key <= '9')) {
                        return;
                    }
                    e.preventDefault();
                });
                
                input.addEventListener('input', (e) => {
                    const cursorPosition = e.target.selectionStart;
                    const oldValue = e.target.value;
                    const newValue = formatNumberWithDots(e.target.value);
                    const digitsBeforeCursor = oldValue.substring(0, cursorPosition).replace(/[^\d]/g, '').length;
                    let newCursorPosition = 0;
                    let digitCount = 0;
                    
                    for (let i = 0; i < newValue.length; i++) {
                        if (newValue[i] !== '.') {
                            digitCount++;
                            if (digitCount === digitsBeforeCursor) {
                                newCursorPosition = i + 1;
                                break;
                            }
                        }
                    }
                    
                    e.target.value = newValue;
                    e.target.setSelectionRange(newCursorPosition, newCursorPosition);
                });
                
                input.addEventListener('blur', (e) => {
                    e.target.value = formatNumberWithDots(e.target.value);
                });
            }
        });
        
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(form);
            
            if (!formData.get('dalamKabupaten')) {
                alert('Mohon pilih jenis lokasi dalam kabupaten');
                return;
            }
            
            showLoading();
            try {
                await saveUangHarianDalamKabupaten(formData);
            } catch (error) {
                console.error('Error saving uang harian:', error);
                alert('Terjadi kesalahan saat menyimpan data');
            } finally {
                hideLoading();
            }
        });
        
        uangHarianDalamKabupatenFormInitialized = true;
    }
    
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeFormUangHarianDalamKabupaten();
        });
    }
    
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal && modal.style.display === 'flex') {
            closeFormUangHarianDalamKabupaten();
        }
    });
}

window.showFormUangHarianDalamKabupaten = showFormUangHarianDalamKabupaten;
window.closeFormUangHarianDalamKabupaten = closeFormUangHarianDalamKabupaten;
window.editUangHarianDalamKabupaten = editUangHarianDalamKabupaten;
window.deleteUangHarianDalamKabupaten = deleteUangHarianDalamKabupaten;
window.applyFilterUangHarianDalamKabupaten = applyFilterUangHarianDalamKabupaten;
window.resetFilterUangHarianDalamKabupaten = resetFilterUangHarianDalamKabupaten;

// ===== Other Page Data Loading Functions =====
async function loadUsersData() {
    // Implement users data loading
    console.log('Loading users data...');
}



// ===== Analytics Dashboard Variables =====
let analyticsCharts = {
    perjalananPeriode: null,
    perjalananPegawai: null,
    perjalananTujuan: null,
    biayaPeriode: null
};

let analyticsData = {
    suratTugas: [],
    spd: [],
    laporan: [],
    rincianBiaya: [],
    pegawai: []
};

// ===== Analytics Data Loading =====
async function loadAnalyticsData() {
    const startTime = performance.now();
    console.log('⏱️ [Analytics] Mulai loading data...');
    
    try {
        // Load all data in parallel
        await Promise.all([
            loadSuratTugasDataForAnalytics(),
            loadSPDDataForAnalytics(),
            loadLaporanDataForAnalytics(),
            loadRincianBiayaDataForAnalytics(),
            loadPegawaiDataForAnalytics()
        ]);
        
        // Initialize date filters (default: last 12 months)
        initializeAnalyticsDateFilters();
        
        // Process and display analytics
        processAnalyticsData();
        updateAnalyticsStats();
        renderAnalyticsCharts();
        renderAnalyticsSummaryTable();
        
        // Setup event listeners
        setupAnalyticsEventListeners();
        
        const duration = ((performance.now() - startTime) / 1000).toFixed(3);
        console.log(`✅ [Analytics] Loading selesai dalam ${duration}s`);
    } catch (error) {
        console.error('Error loading analytics data:', error);
    }
}

async function loadSuratTugasDataForAnalytics() {
    if (!supabaseClient) {
        analyticsData.suratTugas = suratTugasData || [];
        return;
    }
    if (Array.isArray(suratTugasData) && suratTugasData.length > 0) {
        analyticsData.suratTugas = suratTugasData;
        return;
    }
    try {
        const { data, error } = await supabaseClient
            .from('surat_tugas')
            .select('*')
            .order('created_at', { ascending: false });
        if (error) throw error;
        if (data) {
            analyticsData.suratTugas = data.map(item => ({
                id: item.id,
                nomorSuratTugas: item.nomor_surat_tugas,
                tanggalSuratTugas: item.tanggal_surat_tugas,
                tanggalBerangkat: item.tanggal_berangkat,
                tanggalKembali: item.tanggal_kembali,
                tujuanBerangkat: item.tujuan_berangkat,
                pegawai: item.pegawai || [],
                created_at: item.created_at
            }));
        }
    } catch (error) {
        console.error('Error loading surat tugas for analytics:', error);
        analyticsData.suratTugas = suratTugasData || [];
    }
}

async function loadSPDDataForAnalytics() {
    if (!supabaseClient) {
        analyticsData.spd = spdData || [];
        return;
    }
    if (Array.isArray(spdData) && spdData.length > 0) {
        analyticsData.spd = spdData;
        return;
    }
    try {
        const { data, error } = await supabaseClient
            .from('spd')
            .select('*')
            .order('created_at', { ascending: false });
        if (error) throw error;
        if (data) {
            analyticsData.spd = data.map(item => ({
                id: item.id,
                pegawaiId: item.pegawai_id,
                tempatTujuan: item.tempat_tujuan,
                tanggalBerangkat: item.tanggal_berangkat,
                tanggalKembali: item.tanggal_kembali,
                tingkatBiaya: item.tingkat_biaya,
                created_at: item.created_at
            }));
        }
    } catch (error) {
        console.error('Error loading SPD for analytics:', error);
        analyticsData.spd = spdData || [];
    }
}

async function loadLaporanDataForAnalytics() {
    if (!supabaseClient) {
        analyticsData.laporan = laporanPerjalananData || [];
        return;
    }
    if (Array.isArray(laporanPerjalananData) && laporanPerjalananData.length > 0) {
        analyticsData.laporan = laporanPerjalananData;
        return;
    }
    try {
        const { data, error } = await supabaseClient
            .from('laporan_perjalanan')
            .select('*')
            .order('created_at', { ascending: false });
        if (error) throw error;
        if (data) {
            analyticsData.laporan = data.map(item => ({
                id: item.id,
                created_at: item.created_at
            }));
        }
    } catch (error) {
        console.error('Error loading laporan for analytics:', error);
        analyticsData.laporan = laporanPerjalananData || [];
    }
}

async function loadRincianBiayaDataForAnalytics() {
    // Helper function to parse and normalize summary.total
    const normalizeRincianItem = (item) => {
        const summary = item.summary || {};
        const items = item.items || [];
        let total = 0;
        
        // ALWAYS calculate from items first - this is the source of truth
        const calculatedFromItems = items.reduce((sum, row) => {
            if (!row) return sum;
            const qty = typeof row.qty === 'number' ? row.qty : parseRincianNumber(row.qty || 0);
            const tarif = typeof row.tarif === 'number' ? row.tarif : parseRincianNumber(row.tarif || 0);
            const subtotal = typeof row.subtotal === 'number' && row.subtotal > 0 
                ? row.subtotal 
                : (qty * tarif);
            return sum + (Number.isFinite(subtotal) && subtotal > 0 ? subtotal : 0);
        }, 0);
        
        // Use calculated value from items if available
        if (calculatedFromItems > 0) {
            total = calculatedFromItems;
        } else {
            // Fallback to stored total only if items calculation failed
            let storedTotal = summary.total || 0;
            
            // Parse stored total if it's a string
            if (typeof storedTotal === 'string') {
                if (typeof parseRincianNumber === 'function') {
                    storedTotal = parseRincianNumber(storedTotal);
                } else {
                    // Remove currency symbols and parse Indonesian format
                    // Handle formats like "Rp 1.680.000" or "1.680.000"
                    const cleaned = storedTotal.replace(/[^\d.,]/g, '').replace(/\./g, '').replace(',', '.');
                    storedTotal = parseFloat(cleaned) || 0;
                }
            }
            
            // Only use stored total if it's a reasonable value (>= 1000)
            if (typeof storedTotal === 'number' && storedTotal >= 1000) {
                total = storedTotal;
            }
        }
        
        // Final validation
        if (isNaN(total) || !isFinite(total) || total < 0) {
            total = 0;
        }
        
        // Debug logging for suspicious values
        if (total > 0 && total < 1000) {
            console.warn('⚠️ [Analytics] Low total detected:', {
                id: item.id,
                originalTotal: summary.total,
                calculatedFromItems,
                finalTotal: total,
                itemsCount: items.length,
                items: items
            });
        }
        
        return {
            id: item.id,
            items: items, // Include items for future calculations
            summary: {
                ...summary,
                total: Math.round(total) // Round to avoid decimal issues
            },
            created_at: item.created_at
        };
    };
    
    // Use cached data if available, but normalize it
    if (Array.isArray(rincianBiayaData) && rincianBiayaData.length > 0) {
        analyticsData.rincianBiaya = rincianBiayaData.map(normalizeRincianItem);
        console.log('📊 [Analytics] Loaded rincian biaya from cache:', analyticsData.rincianBiaya.length, 'items');
        return;
    }
    
    if (!supabaseClient) {
        analyticsData.rincianBiaya = [];
        return;
    }
    
    try {
        const { data, error } = await supabaseClient
            .from('rincian_biaya')
            .select('*')
            .order('created_at', { ascending: false });
        if (error) throw error;
        if (data) {
            analyticsData.rincianBiaya = data.map(normalizeRincianItem);
            console.log('📊 [Analytics] Loaded rincian biaya from database:', analyticsData.rincianBiaya.length, 'items');
        } else {
            analyticsData.rincianBiaya = [];
        }
    } catch (error) {
        console.error('Error loading rincian biaya for analytics:', error);
        analyticsData.rincianBiaya = [];
    }
}

async function loadPegawaiDataForAnalytics() {
    const buildAnalyticsPegawai = (list) => (Array.isArray(list) ? list : []).map(item => ({
        id: item.id,
        nama: item.nama_pegawai || item.namaPegawai || item.nama || '',
        nip: item.nip_pegawai || item.nipPegawai || item.nip || ''
    }));

    if (Array.isArray(pegawaiData) && pegawaiData.length > 0) {
        analyticsData.pegawai = buildAnalyticsPegawai(pegawaiData);
        return;
    }

    // Fallback to localStorage if in-memory data is empty
    const stored = localStorage.getItem('pegawaiData');
    if (stored) {
        try {
            const parsed = JSON.parse(stored);
            if (Array.isArray(parsed) && parsed.length > 0) {
                analyticsData.pegawai = buildAnalyticsPegawai(parsed);
                return;
            }
        } catch (e) {
            console.warn('Error parsing pegawaiData from localStorage:', e);
        }
    }

    if (!supabaseClient) {
        analyticsData.pegawai = [];
        return;
    }
    try {
        const { data, error } = await supabaseClient
            .from('pegawai')
            .select('*')
            .order('nama', { ascending: true });
        if (error) throw error;
        if (data) {
            analyticsData.pegawai = buildAnalyticsPegawai(data);
        }
    } catch (error) {
        console.error('Error loading pegawai for analytics:', error);
        analyticsData.pegawai = buildAnalyticsPegawai(pegawaiData || []);
    }
}

function initializeAnalyticsDateFilters() {
    const dateFrom = document.getElementById('analyticsDateFrom');
    const dateTo = document.getElementById('analyticsDateTo');
    
    if (!dateFrom || !dateTo) return;
    
    // Set default: last 12 months
    const today = new Date();
    const lastYear = new Date();
    lastYear.setMonth(today.getMonth() - 12);
    
    dateTo.value = today.toISOString().split('T')[0];
    dateFrom.value = lastYear.toISOString().split('T')[0];
}

function getDateFilter() {
    const dateFrom = document.getElementById('analyticsDateFrom');
    const dateTo = document.getElementById('analyticsDateTo');
    
    return {
        from: dateFrom ? new Date(dateFrom.value) : null,
        to: dateTo ? new Date(dateTo.value) : null
    };
}

function filterDataByDate(data, dateField, dateFilter) {
    if (!dateFilter.from || !dateFilter.to) return data;
    
    return data.filter(item => {
        const itemDate = new Date(item[dateField] || item.created_at);
        return itemDate >= dateFilter.from && itemDate <= dateFilter.to;
    });
}

function processAnalyticsData() {
    const dateFilter = getDateFilter();
    
    // Filter data berdasarkan tanggal
    const filteredSuratTugas = filterDataByDate(analyticsData.suratTugas, 'tanggalSuratTugas', dateFilter);
    const filteredSPD = filterDataByDate(analyticsData.spd, 'tanggalBerangkat', dateFilter);
    const filteredLaporan = filterDataByDate(analyticsData.laporan, 'created_at', dateFilter);
    const filteredRincianBiaya = filterDataByDate(analyticsData.rincianBiaya, 'created_at', dateFilter);
    
    // Store filtered data for charts
    analyticsData.filtered = {
        suratTugas: filteredSuratTugas,
        spd: filteredSPD,
        laporan: filteredLaporan,
        rincianBiaya: filteredRincianBiaya
    };
}

function updateAnalyticsStats() {
    const stats = analyticsData.filtered || {};
    
    // Total Surat Tugas
    const totalSuratTugas = stats.suratTugas?.length || 0;
    const statTotalSuratTugas = document.getElementById('statTotalSuratTugas');
    if (statTotalSuratTugas) {
        statTotalSuratTugas.textContent = totalSuratTugas.toLocaleString('id-ID');
    }
    
    // Total SPD
    const totalSPD = stats.spd?.length || 0;
    const statTotalSPD = document.getElementById('statTotalSPD');
    if (statTotalSPD) {
        statTotalSPD.textContent = totalSPD.toLocaleString('id-ID');
    }
    
    // Total Biaya
    const rincianBiayaList = stats.rincianBiaya || [];
    console.log('📊 [updateAnalyticsStats] Rincian biaya count:', rincianBiayaList.length);
    if (rincianBiayaList.length > 0) {
        console.log('📊 [updateAnalyticsStats] First item:', {
            id: rincianBiayaList[0].id,
            summary: rincianBiayaList[0].summary,
            itemsCount: rincianBiayaList[0].items?.length || 0,
            firstItem: rincianBiayaList[0].items?.[0]
        });
    }
    const totalBiaya = calculateTotalBiaya(rincianBiayaList);
    const statTotalBiaya = document.getElementById('statTotalBiaya');
    if (statTotalBiaya) {
        statTotalBiaya.textContent = formatCurrency(totalBiaya);
        console.log('💰 [updateAnalyticsStats] Total biaya displayed:', formatCurrency(totalBiaya));
    }
    
    // Total Laporan
    const totalLaporan = stats.laporan?.length || 0;
    const statTotalLaporan = document.getElementById('statTotalLaporan');
    if (statTotalLaporan) {
        statTotalLaporan.textContent = totalLaporan.toLocaleString('id-ID');
    }
}

function calculateTotalBiaya(rincianBiayaList) {
    let grandTotal = 0;
    
    rincianBiayaList.forEach((item, index) => {
        const summary = item.summary || {};
        const items = item.items || [];
        let itemTotal = 0;
        
        // ALWAYS calculate from items first - this is the source of truth
        const calculatedFromItems = items.reduce((sum, row) => {
            if (!row) return sum;
            const qty = typeof row.qty === 'number' ? row.qty : parseRincianNumber(row.qty || 0);
            const tarif = typeof row.tarif === 'number' ? row.tarif : parseRincianNumber(row.tarif || 0);
            const subtotal = typeof row.subtotal === 'number' && row.subtotal > 0 
                ? row.subtotal 
                : (qty * tarif);
            return sum + (Number.isFinite(subtotal) && subtotal > 0 ? subtotal : 0);
        }, 0);
        
        // Use calculated value from items if available
        if (calculatedFromItems > 0) {
            itemTotal = calculatedFromItems;
        } else {
            // Fallback to stored total only if items calculation failed
            let storedTotal = summary.total || 0;
            
            // Parse stored total if it's a string
            if (typeof storedTotal === 'string') {
                if (typeof parseRincianNumber === 'function') {
                    storedTotal = parseRincianNumber(storedTotal);
                } else {
                    // Remove currency symbols and parse Indonesian format
                    const cleaned = storedTotal.replace(/[^\d.,]/g, '').replace(/\./g, '').replace(',', '.');
                    storedTotal = parseFloat(cleaned) || 0;
                }
            }
            
            // Only use stored total if it's a reasonable value (>= 1000)
            if (typeof storedTotal === 'number' && storedTotal >= 1000) {
                itemTotal = storedTotal;
            }
        }
        
        // Final validation
        if (isNaN(itemTotal) || !isFinite(itemTotal) || itemTotal < 0) {
            itemTotal = 0;
        }
        
        const roundedTotal = Math.round(itemTotal);
        grandTotal += roundedTotal;
        
        // Debug logging for suspicious values
        if (roundedTotal > 0 && roundedTotal < 1000) {
            console.warn(`⚠️ [calculateTotalBiaya] Low value at index ${index}:`, {
                itemTotal: roundedTotal,
                calculatedFromItems,
                summaryTotal: summary.total,
                items: items
            });
        }
    });
    
    console.log('💰 [calculateTotalBiaya] Total calculated:', grandTotal, 'from', rincianBiayaList.length, 'items');
    return grandTotal;
}

function formatCurrency(amount) {
    // Handle invalid, null, undefined, or zero amounts
    if (amount === null || amount === undefined || amount === '' || isNaN(amount)) {
        return 'Rp 0';
    }
    
    // Ensure amount is a number
    let numAmount = typeof amount === 'number' ? amount : parseFloat(amount);
    
    // If parsing failed or result is NaN, return Rp 0
    if (isNaN(numAmount) || !isFinite(numAmount)) {
        return 'Rp 0';
    }
    
    // Round to nearest integer to avoid decimal places
    numAmount = Math.round(numAmount);
    
    // If amount is 0 or very small (less than 1), return Rp 0
    if (numAmount < 1) {
        return 'Rp 0';
    }
    
    // Format with Indonesian locale, no decimal places
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(numAmount);
}

function renderAnalyticsCharts() {
    // Check if Chart.js is loaded
    if (typeof Chart === 'undefined') {
        console.error('Chart.js belum ter-load. Pastikan CDN Chart.js sudah ditambahkan.');
        return;
    }
    
    try {
        renderChartPerjalananPeriode();
        renderChartPerjalananPegawai();
        renderChartPerjalananTujuan();
        renderChartBiayaPeriode();
    } catch (error) {
        console.error('Error rendering charts:', error);
    }
}

function renderChartPerjalananPeriode() {
    const canvas = document.getElementById('chartPerjalananPeriode');
    if (!canvas) return;
    
    const periodSelect = document.getElementById('chartPeriodSelect');
    const period = periodSelect?.value || 'month';
    
    const stats = analyticsData.filtered || {};
    const spdData = stats.spd || [];
    
    // Group by period
    const grouped = {};
    spdData.forEach(item => {
        const date = new Date(item.tanggalBerangkat || item.created_at);
        let key;
        
        if (period === 'month') {
            key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        } else {
            key = String(date.getFullYear());
        }
        
        if (!grouped[key]) {
            grouped[key] = 0;
        }
        grouped[key]++;
    });
    
    const labels = Object.keys(grouped).sort();
    const data = labels.map(label => grouped[label]);
    
    // Destroy existing chart
    if (analyticsCharts.perjalananPeriode) {
        analyticsCharts.perjalananPeriode.destroy();
    }
    
    // Create new chart
    const ctx = canvas.getContext('2d');
    analyticsCharts.perjalananPeriode = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Jumlah Perjalanan',
                data: data,
                backgroundColor: 'rgba(99, 102, 241, 0.6)',
                borderColor: 'rgba(99, 102, 241, 1)',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    }
                }
            }
        }
    });
}

function renderChartPerjalananPegawai() {
    const canvas = document.getElementById('chartPerjalananPegawai');
    if (!canvas) return;
    
    const stats = analyticsData.filtered || {};
    const spdData = stats.spd || [];
    const pegawaiById = {};
    const pegawaiByNip = {};
    
    analyticsData.pegawai.forEach(p => {
        const pegawaiId = p.id !== undefined && p.id !== null ? String(p.id) : '';
        const pegawaiNip = p.nip !== undefined && p.nip !== null ? String(p.nip) : '';
        const namaPegawai = p.nama || p.nama_pegawai || p.namaPegawai || '';
        if (pegawaiId && namaPegawai) {
            pegawaiById[pegawaiId] = namaPegawai;
        }
        if (pegawaiNip && namaPegawai) {
            pegawaiByNip[pegawaiNip] = namaPegawai;
        }
    });
    
    // Count per pegawai
    const countMap = {};
    spdData.forEach(item => {
        const pegawaiId = item.pegawaiId !== undefined && item.pegawaiId !== null
            ? String(item.pegawaiId)
            : '';
        const nama =
            (pegawaiId && pegawaiById[pegawaiId]) ||
            (pegawaiId && pegawaiByNip[pegawaiId]) ||
            (pegawaiId ? `Pegawai ${pegawaiId}` : 'Unknown');
        countMap[nama] = (countMap[nama] || 0) + 1;
    });
    
    // Get top 10
    const sorted = Object.entries(countMap)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10);
    
    const labels = sorted.map(([nama]) => nama);
    const data = sorted.map(([, count]) => count);
    
    // Destroy existing chart
    if (analyticsCharts.perjalananPegawai) {
        analyticsCharts.perjalananPegawai.destroy();
    }
    
    // Create new chart
    const ctx = canvas.getContext('2d');
    analyticsCharts.perjalananPegawai = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Jumlah Perjalanan',
                data: data,
                backgroundColor: 'rgba(139, 92, 246, 0.6)',
                borderColor: 'rgba(139, 92, 246, 1)',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            indexAxis: 'y',
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                x: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    }
                }
            }
        }
    });
}

function renderChartPerjalananTujuan() {
    const canvas = document.getElementById('chartPerjalananTujuan');
    if (!canvas) return;
    
    const stats = analyticsData.filtered || {};
    const spdData = stats.spd || [];
    
    // Count per tujuan
    const countMap = {};
    spdData.forEach(item => {
        const tujuan = item.tempatTujuan || 'Unknown';
        countMap[tujuan] = (countMap[tujuan] || 0) + 1;
    });
    
    // Get top 10
    const sorted = Object.entries(countMap)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10);
    
    const labels = sorted.map(([tujuan]) => tujuan);
    const data = sorted.map(([, count]) => count);
    
    // Destroy existing chart
    if (analyticsCharts.perjalananTujuan) {
        analyticsCharts.perjalananTujuan.destroy();
    }
    
    // Create new chart
    const ctx = canvas.getContext('2d');
    analyticsCharts.perjalananTujuan = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                label: 'Jumlah Perjalanan',
                data: data,
                backgroundColor: [
                    'rgba(16, 185, 129, 0.6)',
                    'rgba(59, 130, 246, 0.6)',
                    'rgba(245, 158, 11, 0.6)',
                    'rgba(239, 68, 68, 0.6)',
                    'rgba(139, 92, 246, 0.6)',
                    'rgba(236, 72, 153, 0.6)',
                    'rgba(14, 165, 233, 0.6)',
                    'rgba(34, 197, 94, 0.6)',
                    'rgba(251, 146, 60, 0.6)',
                    'rgba(168, 85, 247, 0.6)'
                ],
                borderColor: [
                    'rgba(16, 185, 129, 1)',
                    'rgba(59, 130, 246, 1)',
                    'rgba(245, 158, 11, 1)',
                    'rgba(239, 68, 68, 1)',
                    'rgba(139, 92, 246, 1)',
                    'rgba(236, 72, 153, 1)',
                    'rgba(14, 165, 233, 1)',
                    'rgba(34, 197, 94, 1)',
                    'rgba(251, 146, 60, 1)',
                    'rgba(168, 85, 247, 1)'
                ],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'right'
                }
            }
        }
    });
}

function renderChartBiayaPeriode() {
    const canvas = document.getElementById('chartBiayaPeriode');
    if (!canvas) return;
    
    const stats = analyticsData.filtered || {};
    const rincianBiayaData = stats.rincianBiaya || [];
    
    // Group by month
    const grouped = {};
    rincianBiayaData.forEach(item => {
        const date = new Date(item.created_at);
        const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        
        if (!grouped[key]) {
            grouped[key] = 0;
        }
        
        const summary = item.summary || {};
        const items = item.items || [];
        let total = 0;
        
        // ALWAYS calculate from items first
        const calculatedFromItems = items.reduce((sum, row) => {
            if (!row) return sum;
            const qty = typeof row.qty === 'number' ? row.qty : parseRincianNumber(row.qty || 0);
            const tarif = typeof row.tarif === 'number' ? row.tarif : parseRincianNumber(row.tarif || 0);
            const subtotal = typeof row.subtotal === 'number' && row.subtotal > 0 
                ? row.subtotal 
                : (qty * tarif);
            return sum + (Number.isFinite(subtotal) && subtotal > 0 ? subtotal : 0);
        }, 0);
        
        if (calculatedFromItems > 0) {
            total = calculatedFromItems;
        } else {
            let storedTotal = summary.total || 0;
            if (typeof storedTotal === 'string') {
                storedTotal = typeof parseRincianNumber === 'function' 
                    ? parseRincianNumber(storedTotal)
                    : parseFloat(storedTotal.replace(/[^\d.,]/g, '').replace(/\./g, '').replace(',', '.')) || 0;
            }
            if (typeof storedTotal === 'number' && storedTotal >= 1000) {
                total = storedTotal;
            }
        }
        
        if (isNaN(total) || !isFinite(total) || total < 0) {
            total = 0;
        }
        
        grouped[key] += Math.round(total);
    });
    
    const labels = Object.keys(grouped).sort();
    const data = labels.map(label => grouped[label]);
    
    // Destroy existing chart
    if (analyticsCharts.biayaPeriode) {
        analyticsCharts.biayaPeriode.destroy();
    }
    
    // Create new chart
    const ctx = canvas.getContext('2d');
    analyticsCharts.biayaPeriode = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Total Biaya (Rp)',
                data: data,
                borderColor: 'rgba(245, 158, 11, 1)',
                backgroundColor: 'rgba(245, 158, 11, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return formatCurrency(context.parsed.y);
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return formatCurrency(value);
                        }
                    }
                }
            }
        }
    });
}

function renderAnalyticsSummaryTable() {
    const tbody = document.getElementById('analyticsSummaryTableBody');
    if (!tbody) return;
    
    const stats = analyticsData.filtered || {};
    const spdData = stats.spd || [];
    const rincianBiayaData = stats.rincianBiaya || [];
    
    // Group by month
    const grouped = {};
    spdData.forEach(item => {
        const date = new Date(item.tanggalBerangkat || item.created_at);
        const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        
        if (!grouped[key]) {
            grouped[key] = {
                periode: key,
                jumlahPerjalanan: 0,
                totalBiaya: 0
            };
        }
        grouped[key].jumlahPerjalanan++;
    });
    
    // Add biaya data
    rincianBiayaData.forEach(item => {
        const date = new Date(item.created_at);
        const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        
        if (grouped[key]) {
            const summary = item.summary || {};
            const items = item.items || [];
            let total = 0;
            
            // ALWAYS calculate from items first
            const calculatedFromItems = items.reduce((sum, row) => {
                if (!row) return sum;
                const qty = typeof row.qty === 'number' ? row.qty : parseRincianNumber(row.qty || 0);
                const tarif = typeof row.tarif === 'number' ? row.tarif : parseRincianNumber(row.tarif || 0);
                const subtotal = typeof row.subtotal === 'number' && row.subtotal > 0 
                    ? row.subtotal 
                    : (qty * tarif);
                return sum + (Number.isFinite(subtotal) && subtotal > 0 ? subtotal : 0);
            }, 0);
            
            if (calculatedFromItems > 0) {
                total = calculatedFromItems;
            } else {
                let storedTotal = summary.total || 0;
                if (typeof storedTotal === 'string') {
                    storedTotal = typeof parseRincianNumber === 'function' 
                        ? parseRincianNumber(storedTotal)
                        : parseFloat(storedTotal.replace(/[^\d.,]/g, '').replace(/\./g, '').replace(',', '.')) || 0;
                }
                if (typeof storedTotal === 'number' && storedTotal >= 1000) {
                    total = storedTotal;
                }
            }
            
            if (isNaN(total) || !isFinite(total) || total < 0) {
                total = 0;
            }
            
            grouped[key].totalBiaya += Math.round(total);
        }
    });
    
    const rows = Object.values(grouped)
        .sort((a, b) => a.periode.localeCompare(b.periode))
        .reverse()
        .slice(0, 12); // Last 12 months
    
    tbody.innerHTML = rows.map((row, index) => {
        // Ensure totalBiaya is a valid number
        let totalBiaya = row.totalBiaya || 0;
        
        if (typeof totalBiaya !== 'number') {
            totalBiaya = parseFloat(totalBiaya) || 0;
        }
        
        if (isNaN(totalBiaya) || !isFinite(totalBiaya) || totalBiaya < 0) {
            totalBiaya = 0;
        }
        
        // Round to avoid decimal issues
        totalBiaya = Math.round(totalBiaya);
        
        // Calculate average, ensure it's a valid number
        let rataRata = 0;
        if (row.jumlahPerjalanan > 0 && totalBiaya > 0) {
            rataRata = totalBiaya / row.jumlahPerjalanan;
            rataRata = Math.round(rataRata);
        }
        
        return `
            <tr>
                <td>${index + 1}</td>
                <td>${formatPeriod(row.periode)}</td>
                <td>${row.jumlahPerjalanan.toLocaleString('id-ID')}</td>
                <td>${formatCurrency(totalBiaya)}</td>
                <td>${formatCurrency(rataRata)}</td>
            </tr>
        `;
    }).join('');
    
    if (rows.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="text-center">Tidak ada data</td></tr>';
    }
}

function formatPeriod(period) {
    const [year, month] = period.split('-');
    const monthNames = [
        'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
        'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];
    return `${monthNames[parseInt(month) - 1]} ${year}`;
}

function setupAnalyticsEventListeners() {
    // Filter button
    const btnApplyFilter = document.getElementById('btnApplyFilter');
    if (btnApplyFilter) {
        btnApplyFilter.addEventListener('click', () => {
            processAnalyticsData();
            updateAnalyticsStats();
            renderAnalyticsCharts();
            renderAnalyticsSummaryTable();
        });
    }
    
    // Reset button
    const btnResetFilter = document.getElementById('btnResetFilter');
    if (btnResetFilter) {
        btnResetFilter.addEventListener('click', () => {
            initializeAnalyticsDateFilters();
            processAnalyticsData();
            updateAnalyticsStats();
            renderAnalyticsCharts();
            renderAnalyticsSummaryTable();
        });
    }
    
    // Period select change
    const chartPeriodSelect = document.getElementById('chartPeriodSelect');
    if (chartPeriodSelect) {
        chartPeriodSelect.addEventListener('change', () => {
            renderChartPerjalananPeriode();
        });
    }
    
    // Export buttons
    const btnExportPDF = document.getElementById('btnExportAnalyticsPDF');
    if (btnExportPDF) {
        btnExportPDF.addEventListener('click', exportAnalyticsToPDF);
    }
    
    const btnExportExcel = document.getElementById('btnExportAnalyticsExcel');
    if (btnExportExcel) {
        btnExportExcel.addEventListener('click', exportAnalyticsToExcel);
    }
}

async function exportAnalyticsToPDF() {
    try {
        if (typeof PDFLib === 'undefined') {
            alert('PDF-Lib belum ter-load. Pastikan CDN PDF-Lib sudah ditambahkan.');
            return;
        }
        
        // TODO: Implement PDF export using PDF-Lib
        // This would require creating a PDF document with charts and tables
        alert('Fitur export PDF akan segera tersedia');
    } catch (error) {
        console.error('Error exporting to PDF:', error);
        alert('Error saat export ke PDF: ' + error.message);
    }
}

function exportAnalyticsToExcel() {
    try {
        if (typeof XLSX === 'undefined') {
            alert('XLSX library belum ter-load. Pastikan CDN SheetJS sudah ditambahkan.');
            return;
        }
        
        const stats = analyticsData.filtered || {};
        const spdData = stats.spd || [];
        const rincianBiayaData = stats.rincianBiaya || [];
        
        // Prepare data
        const workbook = XLSX.utils.book_new();
        
        // Summary sheet
        const summaryData = [
            ['Periode', 'Jumlah Perjalanan', 'Total Biaya', 'Rata-rata Biaya']
        ];
        
        const grouped = {};
        spdData.forEach(item => {
            const date = new Date(item.tanggalBerangkat || item.created_at);
            const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            
            if (!grouped[key]) {
                grouped[key] = {
                    periode: formatPeriod(key),
                    jumlahPerjalanan: 0,
                    totalBiaya: 0
                };
            }
            grouped[key].jumlahPerjalanan++;
        });
        
        rincianBiayaData.forEach(item => {
            const date = new Date(item.created_at);
            const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            
            if (grouped[key]) {
                const summary = item.summary || {};
                let total = summary.total || 0;
                
                // Handle different data types
                if (typeof total === 'string') {
                    total = parseFloat(total.replace(/[^\d.,]/g, '').replace(',', '.')) || 0;
                } else if (typeof total !== 'number') {
                    total = 0;
                }
                
                grouped[key].totalBiaya += total;
            }
        });
        
        Object.values(grouped)
            .sort((a, b) => a.periode.localeCompare(b.periode))
            .reverse()
            .forEach(row => {
                const rataRata = row.jumlahPerjalanan > 0 
                    ? row.totalBiaya / row.jumlahPerjalanan 
                    : 0;
                summaryData.push([
                    row.periode,
                    row.jumlahPerjalanan,
                    row.totalBiaya,
                    rataRata
                ]);
            });
        
        const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
        XLSX.utils.book_append_sheet(workbook, summarySheet, 'Ringkasan');
        
        // Export
        const dateFilter = getDateFilter();
        const dateStr = dateFilter.from && dateFilter.to
            ? `${dateFilter.from.toISOString().split('T')[0]}_${dateFilter.to.toISOString().split('T')[0]}`
            : 'all';
        
        XLSX.writeFile(workbook, `Analytics_Laporan_Perjalanan_${dateStr}.xlsx`);
        console.log('✅ Export Excel berhasil');
    } catch (error) {
        console.error('Error exporting to Excel:', error);
        alert('Error saat export ke Excel: ' + error.message);
    }
}

async function loadSettingsData() {
    // Implement settings data loading
    console.log('Loading settings data...');
}

// ===== Window Resize Handler =====
let resizeTimer;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
        // Close sidebar on mobile when window is resized to desktop
        if (window.innerWidth > 768) {
            sidebar.classList.remove('active');
        }
    }, 250);
});

// ===== Initialize App =====
async function initApp() {
    // Initialize navigation
    initNavigation();
    
    // Initialize submenu toggle
    initSubmenuToggle();
    
    // Initialize submenu navigation
    initSubmenuNavigation();
    
    // Initialize pegawai form
    initPegawaiForm();
    
    // Check authentication
    const isAuthenticated = await checkAuth();
    
    if (isAuthenticated) {
        // Load initial page data
        loadPageData('dashboard');
    }
}

// ===== Master Surat Tugas Data Loading Functions =====
let suratTugasData = [];
let filteredSuratTugasData = [];
let editingSuratTugasId = null;
let suratTugasFormInitialized = false;

async function loadSuratTugasData() {
    console.log('=== loadSuratTugasData() START ===');
    console.log('Loading Surat Tugas data...');
    
    try {
        // Re-initialize submenu navigation to ensure it works
        initSubmenuNavigation();
        
        // Ensure page is visible first
        const pageContent = document.querySelector('[data-content="surat-tugas"]');
        if (pageContent) {
            pageContent.style.display = 'block';
            console.log('✓ Surat Tugas page displayed');
            
            // Ensure modal is hidden initially
            const modal = document.getElementById('formSuratTugasModal');
            if (modal) {
                modal.style.display = 'none';
            }
        } else {
            console.error('✗ Surat Tugas page content not found!');
            return;
        }
        
        // Initialize form if not already initialized
        console.log('Initializing surat tugas form...');
        initSuratTugasForm();
        console.log('✓ Surat tugas form initialized');
        
        // Load pegawai and tujuan options
        console.log('Loading pegawai and tujuan options...');
        try {
            await loadPegawaiOptions();
            console.log('✓ Pegawai options loaded');
        } catch (pegawaiError) {
            console.error('Error loading pegawai options:', pegawaiError);
        }
        
        try {
            await loadTujuanOptions();
            console.log('✓ Tujuan options loaded');
        } catch (tujuanError) {
            console.error('Error loading tujuan options:', tujuanError);
        }
        
        // Reset filter on load
        resetFilterSuratTugas();
    
        // Load from Supabase if available
        console.log('Checking supabaseClient:', supabaseClient ? '✓ available' : '✗ not available');
        if (supabaseClient) {
            try {
                console.log('Querying Supabase for surat_tugas data...');
                const { data, error } = await supabaseClient
                    .from('surat_tugas')
                    .select('*')
                    .order('created_at', { ascending: false });
                
                console.log('Supabase query result:', { data, error });
                
                if (error) {
                    console.error('✗ Supabase query error:', error);
                    throw error;
                }
                
                if (data && data.length > 0) {
                    console.log(`✓ Found ${data.length} records in Supabase`);
                    // Convert snake_case from database to camelCase for JavaScript
                    suratTugasData = data.map(item => ({
                        id: item.id,
                        nomorSuratTugas: item.nomor_surat_tugas,
                        tanggalSuratTugas: item.tanggal_surat_tugas,
                        dasarSurat: item.dasar_surat || [],
                        jumlahOrang: item.jumlah_orang,
                        pegawai: item.pegawai || [],
                        maksudPenugasan: item.maksud_penugasan,
                        asalBerangkat: item.asal_berangkat,
                        tujuanBerangkat: item.tujuan_berangkat,
                        tanggalBerangkat: item.tanggal_berangkat,
                        tanggalKembali: item.tanggal_kembali,
                        created_at: item.created_at,
                        updated_at: item.updated_at
                    }));
                    console.log('✓ Data converted. suratTugasData length:', suratTugasData.length);
                    applyFilterSuratTugas();
                } else {
                    console.log('No data found in Supabase, trying localStorage...');
                    loadSuratTugasFromLocalStorage();
                }
            } catch (error) {
                console.error('✗ Error loading surat tugas data from Supabase:', error);
                console.error('Error details:', {
                    message: error.message,
                    details: error.details,
                    hint: error.hint,
                    code: error.code
                });
                // Fallback to localStorage
                loadSuratTugasFromLocalStorage();
            }
        } else {
            console.warn('⚠ Supabase client not available, using localStorage');
            // Use localStorage as fallback
            loadSuratTugasFromLocalStorage();
        }
        
        // Also add event listener to button as backup
        setTimeout(() => {
            const btnTambah = document.getElementById('btnTambahSuratTugas');
            if (btnTambah) {
                btnTambah.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    console.log('Button tambah surat tugas clicked');
                    showFormSuratTugas();
                });
                console.log('✓ Button tambah surat tugas event listener added');
            } else {
                console.warn('⚠ Button tambah surat tugas not found');
            }
        }, 300);
        
        console.log('=== loadSuratTugasData() END ===');
    } catch (error) {
        console.error('✗ Fatal error in loadSuratTugasData:', error);
        console.error('Error stack:', error.stack);
    }
}

function loadSuratTugasFromLocalStorage() {
    const stored = localStorage.getItem('suratTugasData');
    if (stored) {
        try {
            suratTugasData = JSON.parse(stored);
        } catch (e) {
            console.error('Error parsing surat tugas data from localStorage:', e);
            suratTugasData = [];
        }
    } else {
        suratTugasData = [];
    }
    applyFilterSuratTugas();
}

function saveSuratTugasToLocalStorage() {
    localStorage.setItem('suratTugasData', JSON.stringify(suratTugasData));
}

function renderSuratTugasTable() {
    const tbody = document.getElementById('tableSuratTugasBody');
    if (!tbody) {
        console.warn('tableSuratTugasBody not found');
        return;
    }
    
    console.log('Rendering surat tugas table with', filteredSuratTugasData.length, 'items');
    
    if (filteredSuratTugasData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="10" class="text-center">Tidak ada data surat tugas</td></tr>';
        updateFilterResultCountSuratTugas(0);
        return;
    }
    
    const formatDate = (dateString) => {
        if (!dateString) return '-';
        const date = new Date(dateString);
        return date.toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' });
    };
    
    tbody.innerHTML = filteredSuratTugasData.map((item, index) => {
        const originalIndex = suratTugasData.findIndex(s => s.id === item.id);
        return `
        <tr>
            <td>${index + 1}</td>
            <td>${item.nomorSuratTugas || '-'}</td>
            <td>${formatDate(item.tanggalSuratTugas)}</td>
            <td>${item.jumlahOrang || '-'}</td>
            <td>${item.maksudPenugasan || '-'}</td>
            <td>${item.asalBerangkat || '-'}</td>
            <td>${item.tujuanBerangkat || '-'}</td>
            <td>${formatDate(item.tanggalBerangkat)}</td>
            <td>${formatDate(item.tanggalKembali)}</td>
            <td>
                <div class="table-actions">
                    <button class="btn-icon btn-edit" onclick="editSuratTugas(${originalIndex})" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon btn-print" onclick="cetakSuratTugas(${originalIndex})" title="Cetak">
                        <i class="fas fa-print"></i>
                    </button>
                    <button class="btn-icon btn-delete" onclick="deleteSuratTugas(${originalIndex})" title="Hapus">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `;
    }).join('');
    updateFilterResultCountSuratTugas(filteredSuratTugasData.length);
}

async function showFormSuratTugas(suratTugasIndex = null) {
    const modal = document.getElementById('formSuratTugasModal');
    const form = document.getElementById('formSuratTugas');
    const formTitle = document.getElementById('formSuratTugasTitle');
    
    if (!modal) {
        console.error('formSuratTugasModal not found!');
        return;
    }
    if (!form) {
        console.error('formSuratTugas not found!');
        return;
    }
    
    editingSuratTugasId = suratTugasIndex;
    
    // Reset form
    form.reset();
    
    // Load pegawai and tujuan options
    await loadPegawaiOptions();
    await loadTujuanOptions();
    
    if (suratTugasIndex !== null && suratTugasData[suratTugasIndex]) {
        formTitle.textContent = 'Edit Surat Tugas';
        const item = suratTugasData[suratTugasIndex];
        document.getElementById('nomorSuratTugas').value = item.nomorSuratTugas || '';
        document.getElementById('tanggalSuratTugas').value = item.tanggalSuratTugas ? item.tanggalSuratTugas.split('T')[0] : '';
        document.getElementById('jumlahOrang').value = item.jumlahOrang || 1;
        document.getElementById('maksudPenugasan').value = item.maksudPenugasan || '';
        document.getElementById('asalBerangkat').value = item.asalBerangkat || '';
        // Set tujuan berangkat (wait for options to load)
        setTimeout(() => {
            const tujuanSelect = document.getElementById('tujuanBerangkat');
            if (tujuanSelect && item.tujuanBerangkat) {
                tujuanSelect.value = item.tujuanBerangkat;
            }
        }, 100);
        document.getElementById('tanggalBerangkat').value = item.tanggalBerangkat ? item.tanggalBerangkat.split('T')[0] : '';
        document.getElementById('tanggalKembali').value = item.tanggalKembali ? item.tanggalKembali.split('T')[0] : '';
        
        // Set dasar surat
        const dasarSuratContainer = document.getElementById('dasarSuratContainer');
        dasarSuratContainer.innerHTML = '';
        if (item.dasarSurat && item.dasarSurat.length > 0) {
            item.dasarSurat.forEach((dasar, idx) => {
                const div = createDasarSuratItem(dasar);
                dasarSuratContainer.appendChild(div);
            });
        } else {
            dasarSuratContainer.appendChild(createDasarSuratItem(''));
        }
        
        // Set pegawai
        const pegawaiContainer = document.getElementById('pegawaiContainer');
        pegawaiContainer.innerHTML = '';
        if (item.pegawai && item.pegawai.length > 0) {
            item.pegawai.forEach((pegawaiId, idx) => {
                const div = createPegawaiItem(pegawaiId);
                pegawaiContainer.appendChild(div);
            });
        } else {
            pegawaiContainer.appendChild(createPegawaiItem(''));
        }
    } else {
        formTitle.textContent = 'Tambah Surat Tugas';
        // Reset dasar surat and pegawai containers
        const dasarSuratContainer = document.getElementById('dasarSuratContainer');
        dasarSuratContainer.innerHTML = '';
        dasarSuratContainer.appendChild(createDasarSuratItem(''));
        
        const pegawaiContainer = document.getElementById('pegawaiContainer');
        pegawaiContainer.innerHTML = '';
        pegawaiContainer.appendChild(createPegawaiItem(''));
    }
    
    modal.style.display = 'flex';
}

function closeFormSuratTugas() {
    const modal = document.getElementById('formSuratTugasModal');
    if (modal) {
        modal.style.display = 'none';
    }
    editingSuratTugasId = null;
}

function createDasarSuratItem(value = '') {
    const div = document.createElement('div');
    div.className = 'dasar-surat-item';
    div.innerHTML = `
        <input type="text" name="dasarSurat[]" class="form-input" placeholder="Masukkan dasar surat" value="${value}" required>
        <button type="button" class="btn-icon btn-danger" onclick="removeDasarSurat(this)">
            <i class="fas fa-times"></i>
        </button>
    `;
    updateDasarSuratButtons();
    return div;
}

function addDasarSurat() {
    const container = document.getElementById('dasarSuratContainer');
    container.appendChild(createDasarSuratItem(''));
}

function removeDasarSurat(button) {
    const container = document.getElementById('dasarSuratContainer');
    if (container.children.length > 1) {
        button.closest('.dasar-surat-item').remove();
        updateDasarSuratButtons();
    }
}

function updateDasarSuratButtons() {
    const container = document.getElementById('dasarSuratContainer');
    const items = container.querySelectorAll('.dasar-surat-item');
    items.forEach((item, index) => {
        const removeBtn = item.querySelector('.btn-danger');
        if (removeBtn) {
            removeBtn.style.display = items.length > 1 ? 'inline-flex' : 'none';
        }
    });
}

function createPegawaiItem(value = '') {
    const div = document.createElement('div');
    div.className = 'pegawai-item';
    const select = document.createElement('select');
    select.name = 'pegawai[]';
    select.className = 'form-input';
    select.required = true;
    select.innerHTML = '<option value="">Pilih Pegawai</option>';
    
    // Load pegawai options
    if (window.pegawaiData && Array.isArray(window.pegawaiData)) {
        window.pegawaiData.forEach(pegawai => {
            const option = document.createElement('option');
            option.value = pegawai.id;
            // Format: Nama - NIP - Pangkat/Golongan - Jabatan Dinas
            const parts = [];
            if (pegawai.nama_pegawai) parts.push(pegawai.nama_pegawai);
            if (pegawai.nip) parts.push(`NIP: ${pegawai.nip}`);
            if (pegawai.pangkat_golongan) parts.push(pegawai.pangkat_golongan);
            if (pegawai.jabatan_dinas) parts.push(pegawai.jabatan_dinas);
            option.textContent = parts.join(' | ');
            option.setAttribute('data-nama', pegawai.nama_pegawai || '');
            option.setAttribute('data-nip', pegawai.nip || '');
            option.setAttribute('data-pangkat', pegawai.pangkat_golongan || '');
            option.setAttribute('data-jabatan', pegawai.jabatan_dinas || '');
            if (value === pegawai.id) {
                option.selected = true;
            }
            select.appendChild(option);
        });
    }
    
    div.appendChild(select);
    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'btn-icon btn-danger';
    removeBtn.onclick = () => removePegawai(removeBtn);
    removeBtn.innerHTML = '<i class="fas fa-times"></i>';
    div.appendChild(removeBtn);
    updatePegawaiButtons();
    return div;
}

function addPegawai() {
    const container = document.getElementById('pegawaiContainer');
    container.appendChild(createPegawaiItem(''));
}

function removePegawai(button) {
    const container = document.getElementById('pegawaiContainer');
    if (container.children.length > 1) {
        button.closest('.pegawai-item').remove();
        updatePegawaiButtons();
    }
}

function updatePegawaiButtons() {
    const container = document.getElementById('pegawaiContainer');
    const items = container.querySelectorAll('.pegawai-item');
    items.forEach((item, index) => {
        const removeBtn = item.querySelector('.btn-danger');
        if (removeBtn) {
            removeBtn.style.display = items.length > 1 ? 'inline-flex' : 'none';
        }
    });
}

async function loadPegawaiOptions() {
    if (supabaseClient) {
        try {
            const { data, error } = await supabaseClient
                .from('pegawai')
                .select('id, nama_pegawai, nip, pangkat_golongan, jabatan_dinas')
                .order('nama_pegawai', { ascending: true });
            
            if (!error && data) {
                window.pegawaiData = data;
                // Update all pegawai selects
                const selects = document.querySelectorAll('select[name="pegawai[]"]');
                selects.forEach(select => {
                    const currentValue = select.value;
                    select.innerHTML = '<option value="">Pilih Pegawai</option>';
                    data.forEach(pegawai => {
                        const option = document.createElement('option');
                        option.value = pegawai.id;
                        // Format: Nama - NIP - Pangkat/Golongan - Jabatan Dinas
                        const parts = [];
                        if (pegawai.nama_pegawai) parts.push(pegawai.nama_pegawai);
                        if (pegawai.nip) parts.push(`NIP: ${pegawai.nip}`);
                        if (pegawai.pangkat_golongan) parts.push(pegawai.pangkat_golongan);
                        if (pegawai.jabatan_dinas) parts.push(pegawai.jabatan_dinas);
                        option.textContent = parts.join(' | ');
                        option.setAttribute('data-nama', pegawai.nama_pegawai || '');
                        option.setAttribute('data-nip', pegawai.nip || '');
                        option.setAttribute('data-pangkat', pegawai.pangkat_golongan || '');
                        option.setAttribute('data-jabatan', pegawai.jabatan_dinas || '');
                        if (currentValue === pegawai.id) {
                            option.selected = true;
                        }
                        select.appendChild(option);
                    });
                });
            }
        } catch (error) {
            console.error('Error loading pegawai options:', error);
        }
    }
}

async function loadTujuanOptions() {
    if (supabaseClient) {
        try {
            console.log('Loading tujuan options from Supabase...');
            const { data, error } = await supabaseClient
                .from('tujuan')
                .select('id, kota_tujuan')
                .order('kota_tujuan', { ascending: true });
            
            if (error) {
                console.error('Error loading tujuan options:', error);
                throw error;
            }
            
            if (data) {
                console.log(`✓ Found ${data.length} tujuan options`);
                window.tujuanData = data;
                // Update tujuan berangkat select
                const select = document.getElementById('tujuanBerangkat');
                if (select) {
                    const currentValue = select.value;
                    select.innerHTML = '<option value="">Pilih Tujuan</option>';
                    data.forEach(tujuan => {
                        const option = document.createElement('option');
                        option.value = tujuan.kota_tujuan;
                        option.textContent = tujuan.kota_tujuan;
                        if (currentValue === tujuan.kota_tujuan) {
                            option.selected = true;
                        }
                        select.appendChild(option);
                    });
                    console.log('✓ Tujuan options loaded into select');
                } else {
                    console.warn('⚠ tujuanBerangkat select not found');
                }
            } else {
                console.warn('⚠ No tujuan data found');
            }
        } catch (error) {
            console.error('✗ Error loading tujuan options:', error);
            console.error('Error details:', {
                message: error.message,
                details: error.details,
                hint: error.hint,
                code: error.code
            });
        }
    } else {
        console.warn('⚠ Supabase client not available for loading tujuan options');
    }
}

function initSuratTugasForm() {
    if (suratTugasFormInitialized) return;
    
    const form = document.getElementById('formSuratTugas');
    if (!form) return;
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(form);
        await saveSuratTugas(formData);
    });
    
    suratTugasFormInitialized = true;
}

async function saveSuratTugas(formData) {
    console.log('=== saveSuratTugas() START ===');
    
    const form = document.getElementById('formSuratTugas');
    if (!form) {
        console.error('✗ Form not found!');
        alert('Form tidak ditemukan!');
        return;
    }
    
    const dasarSuratInputs = form.querySelectorAll('input[name="dasarSurat[]"]');
    const dasarSurat = Array.from(dasarSuratInputs).map(input => input.value.trim()).filter(v => v);
    console.log('Dasar surat:', dasarSurat);
    
    const pegawaiInputs = form.querySelectorAll('select[name="pegawai[]"]');
    const pegawai = Array.from(pegawaiInputs).map(select => select.value).filter(v => v);
    console.log('Pegawai:', pegawai);
    
    const suratTugas = {
        nomor_surat_tugas: formData.get('nomorSuratTugas'),
        tanggal_surat_tugas: formData.get('tanggalSuratTugas'),
        dasar_surat: dasarSurat,
        jumlah_orang: parseInt(formData.get('jumlahOrang')) || 1,
        pegawai: pegawai,
        maksud_penugasan: formData.get('maksudPenugasan'),
        asal_berangkat: formData.get('asalBerangkat'),
        tujuan_berangkat: formData.get('tujuanBerangkat'),
        tanggal_berangkat: formData.get('tanggalBerangkat'),
        tanggal_kembali: formData.get('tanggalKembali')
    };
    
    console.log('Surat tugas data to save:', suratTugas);
    
    if (supabaseClient) {
        try {
            if (editingSuratTugasId !== null) {
                console.log('Updating existing surat tugas...');
                const { data, error } = await supabaseClient
                    .from('surat_tugas')
                    .update(suratTugas)
                    .eq('id', suratTugasData[editingSuratTugasId].id)
                    .select();
                
                if (error) throw error;
                
                if (data && data[0]) {
                    suratTugasData[editingSuratTugasId] = {
                        id: data[0].id,
                        nomorSuratTugas: data[0].nomor_surat_tugas,
                        tanggalSuratTugas: data[0].tanggal_surat_tugas,
                        dasarSurat: data[0].dasar_surat || [],
                        jumlahOrang: data[0].jumlah_orang,
                        pegawai: data[0].pegawai || [],
                        maksudPenugasan: data[0].maksud_penugasan,
                        asalBerangkat: data[0].asal_berangkat,
                        tujuanBerangkat: data[0].tujuan_berangkat,
                        tanggalBerangkat: data[0].tanggal_berangkat,
                        tanggalKembali: data[0].tanggal_kembali,
                        created_at: data[0].created_at,
                        updated_at: data[0].updated_at
                    };
                    console.log('✓ Data surat tugas berhasil diupdate ke database!');
                }
            } else {
                console.log('Inserting new surat tugas...');
                const { data, error } = await supabaseClient
                    .from('surat_tugas')
                    .insert([suratTugas])
                    .select();
                
                console.log('Insert result:', { data, error });
                
                if (error) {
                    console.error('✗ Supabase insert error:', error);
                    console.error('Error details:', {
                        message: error.message,
                        details: error.details,
                        hint: error.hint,
                        code: error.code
                    });
                    throw error;
                }
                
                if (data && data[0]) {
                    suratTugasData.push({
                        id: data[0].id,
                        nomorSuratTugas: data[0].nomor_surat_tugas,
                        tanggalSuratTugas: data[0].tanggal_surat_tugas,
                        dasarSurat: data[0].dasar_surat || [],
                        jumlahOrang: data[0].jumlah_orang,
                        pegawai: data[0].pegawai || [],
                        maksudPenugasan: data[0].maksud_penugasan,
                        asalBerangkat: data[0].asal_berangkat,
                        tujuanBerangkat: data[0].tujuan_berangkat,
                        tanggalBerangkat: data[0].tanggal_berangkat,
                        tanggalKembali: data[0].tanggal_kembali,
                        created_at: data[0].created_at,
                        updated_at: data[0].updated_at
                    });
                    saveSuratTugasToLocalStorage();
                    console.log('✓ Data surat tugas berhasil disimpan ke database!');
                } else {
                    console.warn('⚠ Data tidak dikembalikan dari Supabase');
                }
            }
            
            // Reload data from Supabase
            if (supabaseClient) {
                try {
                    console.log('Reloading surat tugas data from Supabase...');
                    const { data, error } = await supabaseClient
                        .from('surat_tugas')
                        .select('*')
                        .order('created_at', { ascending: false });
                    
                    if (!error && data) {
                        suratTugasData = data.map(item => ({
                            id: item.id,
                            nomorSuratTugas: item.nomor_surat_tugas,
                            tanggalSuratTugas: item.tanggal_surat_tugas,
                            dasarSurat: item.dasar_surat || [],
                            jumlahOrang: item.jumlah_orang,
                            pegawai: item.pegawai || [],
                            maksudPenugasan: item.maksud_penugasan,
                            asalBerangkat: item.asal_berangkat,
                            tujuanBerangkat: item.tujuan_berangkat,
                            tanggalBerangkat: item.tanggal_berangkat,
                            tanggalKembali: item.tanggal_kembali,
                            created_at: item.created_at,
                            updated_at: item.updated_at
                        }));
                        saveSuratTugasToLocalStorage();
                        console.log('✓ Data reloaded. Total items:', suratTugasData.length);
                    }
                } catch (reloadError) {
                    console.error('Error reloading data:', reloadError);
                }
            }
        } catch (error) {
            console.error('✗ Error saving surat tugas:', error);
            console.error('Error details:', {
                message: error.message,
                details: error.details,
                hint: error.hint,
                code: error.code,
                stack: error.stack
            });
            alert('Error menyimpan ke database: ' + (error.message || 'Unknown error') + '\n\nPeriksa console untuk detail lebih lanjut.');
            return;
        }
    } else {
        console.warn('⚠ Supabase client not available, using localStorage');
        // Fallback to localStorage
        if (editingSuratTugasId !== null) {
            suratTugasData[editingSuratTugasId] = {
                ...suratTugasData[editingSuratTugasId],
                ...suratTugas
            };
        } else {
            suratTugasData.push({
                id: Date.now().toString(),
                ...suratTugas,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            });
        }
        saveSuratTugasToLocalStorage();
    }
    
    applyFilterSuratTugas();
    closeFormSuratTugas();
    console.log('=== saveSuratTugas() END ===');
}

function editSuratTugas(index) {
    showFormSuratTugas(index);
}

async function deleteSuratTugas(index) {
    if (!confirm('Apakah Anda yakin ingin menghapus data surat tugas ini?')) {
        return;
    }
    
    const suratTugas = suratTugasData[index];
    
    if (supabaseClient && suratTugas.id) {
        try {
            const { error } = await supabaseClient
                .from('surat_tugas')
                .delete()
                .eq('id', suratTugas.id);
            
            if (error) throw error;
            console.log('✓ Data surat tugas berhasil dihapus dari database!');
        } catch (error) {
            console.error('Error deleting surat tugas:', error);
            alert('Error menghapus data: ' + (error.message || 'Unknown error'));
            return;
        }
    }
    
    suratTugasData.splice(index, 1);
    saveSuratTugasToLocalStorage();
    applyFilterSuratTugas();
}

function applyFilterSuratTugas() {
    const searchTerm = document.getElementById('searchSuratTugas')?.value.toLowerCase() || '';
    
    filteredSuratTugasData = suratTugasData.filter(item => {
        return item.nomorSuratTugas?.toLowerCase().includes(searchTerm) ||
               item.maksudPenugasan?.toLowerCase().includes(searchTerm) ||
               item.tujuanBerangkat?.toLowerCase().includes(searchTerm) ||
               item.asalBerangkat?.toLowerCase().includes(searchTerm);
    });
    
    console.log('Filter applied:', filteredSuratTugasData.length, 'of', suratTugasData.length, 'items');
    updateFilterResultCountSuratTugas(filteredSuratTugasData.length);
    renderSuratTugasTable();
}

function resetFilterSuratTugas() {
    const searchInput = document.getElementById('searchSuratTugas');
    if (searchInput) searchInput.value = '';
    applyFilterSuratTugas();
}

function updateFilterResultCountSuratTugas(count) {
    const countElement = document.getElementById('filterResultCountSuratTugas');
    if (countElement) {
        if (count === suratTugasData.length) {
            countElement.textContent = `Menampilkan semua ${count} data`;
        } else {
            countElement.textContent = `Menampilkan ${count} dari ${suratTugasData.length} data`;
        }
    }
}

async function cetakSuratTugas(index) {
    console.log('cetakSuratTugas called with index:', index);
    
    if (index === undefined || index === null) {
        alert('Index tidak valid');
        return;
    }
    
    const suratTugas = suratTugasData[index];
    if (!suratTugas) {
        alert('Data surat tugas tidak ditemukan');
        return;
    }
    
    try {
        // Check if pdf-lib is loaded
        if (typeof PDFLib === 'undefined') {
            alert('Library PDF belum dimuat. Silakan refresh halaman.');
            return;
        }
        
        // Show loading
        const loadingMsg = document.createElement('div');
        loadingMsg.style.cssText = 'position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); background: rgba(0,0,0,0.8); color: white; padding: 20px; border-radius: 5px; z-index: 10000;';
        loadingMsg.textContent = '⏳ Memproses PDF...';
        document.body.appendChild(loadingMsg);
        
        // Load template PDF
        const templateResponse = await fetch('Template Surat 3.pdf');
        if (!templateResponse.ok) {
            throw new Error('Template PDF tidak ditemukan');
        }
        const templateBytes = await templateResponse.arrayBuffer();
        
        // Load PDF document
        const pdfDoc = await PDFLib.PDFDocument.load(templateBytes);
        const pages = pdfDoc.getPages();
        const firstPage = pages[0];
        const { width, height } = firstPage.getSize();
        
        // Load pegawai details
        let pegawaiDetails = [];
        if (suratTugas.pegawai && suratTugas.pegawai.length > 0 && supabaseClient) {
            try {
                const { data, error } = await supabaseClient
                    .from('pegawai')
                    .select('id, nama_pegawai, nip, pangkat_golongan, jabatan_dinas')
                    .in('id', suratTugas.pegawai);
                
                if (!error && data) {
                    pegawaiDetails = data;
                }
            } catch (error) {
                console.error('Error loading pegawai details:', error);
            }
        }
        
        // Load penandatangan
        let penandatangan = null;
        if (supabaseClient) {
            try {
                const { data, error } = await supabaseClient
                    .from('penandatangan')
                    .select('*')
                    .limit(1)
                    .single();
                
                if (!error && data) {
                    penandatangan = data;
                }
            } catch (error) {
                console.error('Error loading penandatangan:', error);
            }
        }
        
        // Format dates
        const formatDate = (dateString) => {
            if (!dateString) return '';
            const date = new Date(dateString);
            const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
            const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
            return `${days[date.getDay()]}, ${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
        };
        
        const formatDateShort = (dateString) => {
            if (!dateString) return '';
            const date = new Date(dateString);
            const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
            return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
        };
        
        // Font setup (using Helvetica as default)
        const font = await pdfDoc.embedFont(PDFLib.StandardFonts.Helvetica);
        const fontBold = await pdfDoc.embedFont(PDFLib.StandardFonts.HelveticaBold);
        
        // Helper function to draw text with word wrap
        const drawTextWrapped = (page, text, x, y, options) => {
            const { size = 12, font: textFont = font, maxWidth = width - 100, lineHeight = size * 1.5 } = options;
            const words = text.split(' ');
            let line = '';
            let currentY = y;
            // Approximate: each character is about 0.6 * font size in width
            const charsPerLine = Math.floor(maxWidth / (size * 0.6));
            
            for (let i = 0; i < words.length; i++) {
                const testLine = line + (line.length > 0 ? ' ' : '') + words[i];
                if (testLine.length > charsPerLine && line.length > 0) {
                    page.drawText(line, {
                        x: x,
                        y: currentY,
                        size: size,
                        font: textFont,
                    });
                    line = words[i];
                    currentY -= lineHeight;
                } else {
                    line = testLine;
                }
            }
            if (line.length > 0) {
                page.drawText(line, {
                    x: x,
                    y: currentY,
                    size: size,
                    font: textFont,
                });
                currentY -= lineHeight;
            }
            return currentY;
        };

        // Helper function to get wrapped lines (for pagination)
        const getWrappedLines = (text, maxWidth, size = 12, textFont = font) => {
            const words = text.split(' ').filter(w => w.length > 0);
            const lines = [];
            let currentLine = [];
            for (let i = 0; i < words.length; i++) {
                const testLine = currentLine.length > 0
                    ? currentLine.join(' ') + ' ' + words[i]
                    : words[i];
                const testWidth = textFont.widthOfTextAtSize(testLine, size);
                if (testWidth > maxWidth && currentLine.length > 0) {
                    lines.push(currentLine.join(' '));
                    currentLine = [words[i]];
                } else {
                    currentLine.push(words[i]);
                }
            }
            if (currentLine.length > 0) {
                lines.push(currentLine.join(' '));
            }
            return lines;
        };
        
        // Helper function to draw text with word wrap and justify alignment
        const drawTextWrappedJustified = (page, text, x, y, options) => {
            const { size = 12, font: textFont = font, maxWidth = width - 100, lineHeight = size * 1.5, firstLineIndent = 0 } = options;
            const words = text.split(' ').filter(w => w.length > 0);
            const lines = [];
            let currentLine = [];
            
            // Build lines
            for (let i = 0; i < words.length; i++) {
                const testLine = currentLine.length > 0 
                    ? currentLine.join(' ') + ' ' + words[i]
                    : words[i];
                const testWidth = textFont.widthOfTextAtSize(testLine, size);
                
                if (testWidth > maxWidth && currentLine.length > 0) {
                    lines.push([...currentLine]);
                    currentLine = [words[i]];
                } else {
                    currentLine.push(words[i]);
                }
            }
            if (currentLine.length > 0) {
                lines.push(currentLine);
            }
            
            // Draw lines with justify (except last line)
            let currentY = y;
            for (let i = 0; i < lines.length; i++) {
                const lineWords = lines[i];
                const isLastLine = i === lines.length - 1;
                const lineX = i === 0 ? x + firstLineIndent : x; // First line uses indent, others start at x
                
                if (isLastLine || lineWords.length === 1) {
                    // Last line or single word: left align
                    const lineText = lineWords.join(' ');
                    page.drawText(lineText, {
                        x: lineX,
                        y: currentY,
                        size: size,
                        font: textFont,
                    });
                } else {
                    // Justify: distribute spaces between words
                    const wordsWidth = lineWords.reduce((sum, word) => sum + textFont.widthOfTextAtSize(word, size), 0);
                    const totalSpaces = lineWords.length - 1;
                    const lineMaxWidth = i === 0 ? maxWidth - firstLineIndent : maxWidth;
                    const availableSpace = lineMaxWidth - wordsWidth;
                    const spaceWidth = totalSpaces > 0 ? availableSpace / totalSpaces : 0;
                    
                    let currentX = lineX;
                    for (let j = 0; j < lineWords.length; j++) {
                        page.drawText(lineWords[j], {
                            x: currentX,
                            y: currentY,
                            size: size,
                            font: textFont,
                        });
                        if (j < lineWords.length - 1) {
                            currentX += textFont.widthOfTextAtSize(lineWords[j], size) + spaceWidth;
                        }
                    }
                }
                currentY -= lineHeight;
            }
            
            return currentY;
        };
        
        // Fill in the form fields sesuai template baru
        const extraPageWidth = width;
        const extraPageHeight = height;
        // Start dari bawah garis separator (garis separator ada di template PDF)
        // Kurangi jarak antara garis separator dan judul
        let currentY = height - 150; // Dikurangi dari 250 menjadi 220 untuk lebih dekat dengan garis
        let currentPage = firstPage;
        
        // 1. JUDUL "SURAT TUGAS" (centered, bold, uppercase)
        const titleText = 'SURAT TUGAS';
        const titleWidth = fontBold.widthOfTextAtSize(titleText, 16);
        firstPage.drawText(titleText, {
            x: (width - titleWidth) / 2,
            y: currentY,
            size: 16,
            font: fontBold,
        });
        currentY -= 18; // Spasi 1 antara judul dan nomor (dikurangi dari 25 menjadi 18)
        
        // 2. NOMOR (centered)
        const nomorText = `Nomor : ${suratTugas.nomorSuratTugas || '-'}`;
        const nomorWidth = font.widthOfTextAtSize(nomorText, 12);
        firstPage.drawText(nomorText, {
            x: (width - nomorWidth) / 2,
            y: currentY,
            size: 12,
            font: font,
        });
        currentY -= 35; // Spasi setelah nomor
        
        // 3. DASAR (section pertama)
        const marginLeft = 40;
        const marginRight = 40;
        firstPage.drawText('DASAR :', {
            x: marginLeft,
            y: currentY,
            size: 12,
            font: fontBold,
        });
        currentY -= 25;
        
        if (suratTugas.dasarSurat && suratTugas.dasarSurat.length > 0) {
            suratTugas.dasarSurat.forEach((dasar, idx) => {
                // Extract number prefix and text separately for proper justify
                const numberPrefix = `${idx + 1}. `;
                const numberPrefixWidth = font.widthOfTextAtSize(numberPrefix, 12);
                const textStartX = marginLeft;
                const textMaxWidth = width - (marginLeft + marginRight);
                
                // Draw number prefix
                firstPage.drawText(numberPrefix, {
                    x: marginLeft,
                    y: currentY,
                    size: 12,
                    font: font,
                });
                
                // Draw justified text with first line indent for number prefix
                currentY = drawTextWrappedJustified(firstPage, dasar, textStartX, currentY, { 
                    size: 12, 
                    font: font, 
                    maxWidth: textMaxWidth,
                    firstLineIndent: numberPrefixWidth
                });
                currentY -= 5;
            });
        }
        currentY -= 20;
        
        // 4. MEMERINTAHKAN (section kedua)
        const memerintahkanText = 'MEMERINTAHKAN :';
        const memerintahkanWidth = fontBold.widthOfTextAtSize(memerintahkanText, 14);
        firstPage.drawText(memerintahkanText, {
            x: (width - memerintahkanWidth) / 2,
            y: currentY,
            size: 14,
            font: fontBold,
        });
        currentY -= 30;
        
        // 4a. KEPADA (sub-section)
        firstPage.drawText('KEPADA :', {
            x: 50,
            y: currentY,
            size: 12,
            font: fontBold,
        });
        currentY -= 25;
        
        // Data pegawai (ambil yang pertama atau semua)
        pegawaiDetails.forEach((pegawai, idx) => {
            const labelBaseX = 50;
            const numberColumnWidth = font.widthOfTextAtSize('00.', 12);
            const labelX = labelBaseX + numberColumnWidth + 6;
            const maxLabelWidth = Math.max(
                font.widthOfTextAtSize('Nama', 12),
                font.widthOfTextAtSize('NIP', 12),
                font.widthOfTextAtSize('Pangkat/Gol', 12),
                font.widthOfTextAtSize('Jabatan', 12)
            );
            const colonX = labelX + maxLabelWidth + 8;
            const valueX = colonX + 6;

            // Nomor urut
            const numberPrefix = `${idx + 1}.`;
            firstPage.drawText(numberPrefix, {
                x: labelBaseX,
                y: currentY,
                size: 12,
                font: font,
            });

            // Nama (label + titik dua sejajar)
            firstPage.drawText('Nama', {
                x: labelX,
                y: currentY,
                size: 12,
                font: font,
            });
            firstPage.drawText(':', {
                x: colonX,
                y: currentY,
                size: 12,
                font: font,
            });
            firstPage.drawText(`${pegawai.nama_pegawai || '-'}`, {
                x: valueX,
                y: currentY,
                size: 12,
                font: font,
            });
            currentY -= 20;
            
            // NIP
            firstPage.drawText('NIP', {
                x: labelX,
                y: currentY,
                size: 12,
                font: font,
            });
            firstPage.drawText(':', {
                x: colonX,
                y: currentY,
                size: 12,
                font: font,
            });
            firstPage.drawText(`${pegawai.nip || '-'}`, {
                x: valueX,
                y: currentY,
                size: 12,
                font: font,
            });
            currentY -= 20;
            
            // Pangkat/Golongan
            if (pegawai.pangkat_golongan) {
                firstPage.drawText('Pangkat/Gol', {
                    x: labelX,
                    y: currentY,
                    size: 12,
                    font: font,
                });
                firstPage.drawText(':', {
                    x: colonX,
                    y: currentY,
                    size: 12,
                    font: font,
                });
                firstPage.drawText(`${pegawai.pangkat_golongan}`, {
                    x: valueX,
                    y: currentY,
                    size: 12,
                    font: font,
                });
                currentY -= 20;
            }
            
            // Jabatan
            if (pegawai.jabatan_dinas) {
                firstPage.drawText('Jabatan', {
                    x: labelX,
                    y: currentY,
                    size: 12,
                    font: font,
                });
                firstPage.drawText(':', {
                    x: colonX,
                    y: currentY,
                    size: 12,
                    font: font,
                });
                firstPage.drawText(`${pegawai.jabatan_dinas}`, {
                    x: valueX,
                    y: currentY,
                    size: 12,
                    font: font,
                });
                currentY -= 20;
            }
            
            currentY -= 10; // Spacing antar pegawai
        });
        
        // 5. UNTUK (section ketiga)
        currentY -= 10;
        const untukText = `${suratTugas.maksudPenugasan || 'tugas dinas'} di ${suratTugas.tujuanBerangkat || '-'} pada tanggal ${formatDateShort(suratTugas.tanggalBerangkat)} sampai dengan ${formatDateShort(suratTugas.tanggalKembali)}.`;
        const untukMaxWidth = width - (marginLeft + marginRight);
        const untukLineHeight = 12 * 1.5;
        const untukLines = getWrappedLines(untukText, untukMaxWidth, 12, font);
        const untukBlockHeight = 25 + (untukLines.length * untukLineHeight);
        const pageBottomMargin = 80;
        if (currentY - untukBlockHeight < pageBottomMargin) {
            currentPage = pdfDoc.addPage([extraPageWidth, extraPageHeight]);
            currentY = extraPageHeight - 80;
        }
        
        currentPage.drawText('UNTUK :', {
            x: marginLeft,
            y: currentY,
            size: 12,
            font: fontBold,
        });
        currentY -= 25;
        
        currentY = drawTextWrappedJustified(currentPage, untukText, marginLeft, currentY, {
            size: 12,
            font: font,
            maxWidth: untukMaxWidth
        });
        currentY -= 40;
        
        // Footer - Dikeluarkan di dan Pada Tanggal (kanan)
        // Letakkan footer tepat di bawah "UNTUK", pindah halaman jika tidak muat
        let footerPage = currentPage;
        const footerRightX = width - 250;
        const footerBlockHeight = 120; // perkiraan tinggi blok footer + ttd
        const footerBottomMargin = 60;
        let footerY = currentY - 30;
        if (footerY - footerBlockHeight < footerBottomMargin) {
            footerPage = pdfDoc.addPage([extraPageWidth, extraPageHeight]);
            footerY = extraPageHeight - 140; // letakkan di bagian atas halaman baru
        }
        
        footerPage.drawText('Dikeluarkan di', {
            x: footerRightX,
            y: footerY + 60,
            size: 12,
            font: font,
        });
        footerPage.drawText(': Barabai', {
            x: footerRightX + 120,
            y: footerY + 60,
            size: 12,
            font: font,
        });
        
        footerPage.drawText('Pada Tanggal', {
            x: footerRightX,
            y: footerY + 40,
            size: 12,
            font: font,
        });
        footerPage.drawText(`: ${formatDateShort(suratTugas.tanggalSuratTugas)}`, {
            x: footerRightX + 120,
            y: footerY + 40,
            size: 12,
            font: font,
        });
        
        // Footer - Kepala Dinas dan TTD (kanan)
        const jabatanText = penandatangan ? penandatangan.jabatan_penandatangan : 'Kepala Dinas Komunikasi dan Informatika';
        const jabatanLines = jabatanText.split(' ');
        let jabatanY = footerY + 20;
        
        // Split jabatan jika terlalu panjang
        if (jabatanLines.length > 3) {
            const line1 = jabatanLines.slice(0, Math.ceil(jabatanLines.length / 2)).join(' ');
            const line2 = jabatanLines.slice(Math.ceil(jabatanLines.length / 2)).join(' ');
            footerPage.drawText(line1, {
                x: footerRightX,
                y: jabatanY,
                size: 12,
                font: font,
            });
            jabatanY -= 18;
            footerPage.drawText(line2, {
                x: footerRightX,
                y: jabatanY,
                size: 12,
                font: font,
            });
        } else {
            footerPage.drawText(jabatanText, {
                x: footerRightX,
                y: jabatanY,
                size: 12,
                font: font,
            });
        }
        const ttdGap = 70; // jarak antara jabatan dan nama penandatangan
        jabatanY -= ttdGap;
        
        // Nama penandatangan
        if (penandatangan) {
            const namaText = penandatangan.nama_penandatangan || '';
            footerPage.drawText(namaText.toUpperCase(), {
                x: footerRightX,
                y: jabatanY,
                size: 12,
                font: fontBold,
            });
            jabatanY -= 20;
            
            if (penandatangan.nip_penandatangan) {
                footerPage.drawText(`NIP. ${penandatangan.nip_penandatangan}`, {
                    x: footerRightX,
                    y: jabatanY,
                    size: 12,
                    font: font,
                });
            }
        }
        
        // Save PDF
        const pdfBytes = await pdfDoc.save();
        const blob = new Blob([pdfBytes], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `Surat_Tugas_${(suratTugas.nomorSuratTugas || 'ST').replace(/\s+/g, '_')}_${Date.now()}.pdf`;
        link.click();
        URL.revokeObjectURL(url);
        
        // Remove loading message
        document.body.removeChild(loadingMsg);
        
    } catch (error) {
        console.error('Error exporting to PDF:', error);
        alert('Error saat export PDF: ' + error.message);
    }
}

// Make functions globally available
window.showFormSuratTugas = showFormSuratTugas;
window.closeFormSuratTugas = closeFormSuratTugas;
window.editSuratTugas = editSuratTugas;
window.deleteSuratTugas = deleteSuratTugas;
window.cetakSuratTugas = cetakSuratTugas;
window.applyFilterSuratTugas = applyFilterSuratTugas;
window.resetFilterSuratTugas = resetFilterSuratTugas;
window.addDasarSurat = addDasarSurat;
window.removeDasarSurat = removeDasarSurat;
window.addPegawai = addPegawai;
window.removePegawai = removePegawai;

// ===== Master Penandatangan Data Loading Functions =====
let penandatanganData = [];
let filteredPenandatanganData = [];
let editingPenandatanganId = null;
let penandatanganFormInitialized = false;

async function loadMasterPenandatanganData() {
    console.log('Loading Master Penandatangan data...');
    
    // Re-initialize submenu navigation to ensure it works
    initSubmenuNavigation();
    
    // Ensure page is visible first
    const pageContent = document.querySelector('[data-content="master-penandatangan"]');
    if (pageContent) {
        pageContent.style.display = 'block';
        console.log('Master Penandatangan page displayed');
        
        // Ensure modal is hidden initially
        const modal = document.getElementById('formPenandatanganModal');
        if (modal) {
            modal.style.display = 'none';
        }
    } else {
        console.error('Master Penandatangan page content not found!');
    }
    
    // Initialize form if not already initialized
    initPenandatanganForm();
    
    // Reset filter on load
    resetFilterPenandatangan();
    
    // Load from Supabase if available
    if (supabaseClient) {
        try {
            const { data, error } = await supabaseClient
                .from('penandatangan')
                .select('*')
                .order('created_at', { ascending: true });
            
            if (error) throw error;
            
            if (data) {
                // Convert snake_case from database to camelCase for JavaScript
                penandatanganData = data.map(item => ({
                    id: item.id,
                    pegawaiId: item.pegawai_id,
                    namaPenandatangan: item.nama_penandatangan,
                    jabatanPenandatangan: item.jabatan_penandatangan,
                    nipPenandatangan: item.nip_penandatangan,
                    golonganPenandatangan: item.golongan,
                    keterangan: item.keterangan,
                    created_at: item.created_at,
                    updated_at: item.updated_at
                }));
                applyFilterPenandatangan();
            } else {
                loadPenandatanganFromLocalStorage();
            }
        } catch (error) {
            console.error('Error loading penandatangan data:', error);
            // Fallback to localStorage
            loadPenandatanganFromLocalStorage();
        }
    } else {
        // Use localStorage as fallback
        loadPenandatanganFromLocalStorage();
    }
    
    // Also add event listener to button as backup
    setTimeout(() => {
        const btnTambah = document.getElementById('btnTambahPenandatangan');
        if (btnTambah) {
            btnTambah.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('Button tambah penandatangan clicked');
                showFormPenandatangan();
            });
            console.log('Button tambah penandatangan event listener added');
        } else {
            console.warn('Button tambah penandatangan not found');
        }
    }, 300);
}

function loadPenandatanganFromLocalStorage() {
    const stored = localStorage.getItem('penandatanganData');
    if (stored) {
        try {
            penandatanganData = JSON.parse(stored);
        } catch (e) {
            console.error('Error parsing penandatangan data from localStorage:', e);
            penandatanganData = [];
        }
    } else {
        penandatanganData = [];
    }
    applyFilterPenandatangan();
}

function savePenandatanganToLocalStorage() {
    localStorage.setItem('penandatanganData', JSON.stringify(penandatanganData));
}

function renderPenandatanganTable() {
    const tbody = document.getElementById('tablePenandatanganBody');
    if (!tbody) {
        console.warn('tablePenandatanganBody not found');
        return;
    }
    
    console.log('Rendering penandatangan table with', filteredPenandatanganData.length, 'items');
    
    if (filteredPenandatanganData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="text-center">Tidak ada data penandatangan</td></tr>';
        updateFilterResultCountPenandatangan(0);
        return;
    }
    
    tbody.innerHTML = filteredPenandatanganData.map((item, index) => {
        const originalIndex = penandatanganData.findIndex(p => p.id === item.id);
        const createdDate = item.created_at ? new Date(item.created_at).toLocaleDateString('id-ID') : '-';
        return `
        <tr>
            <td>${index + 1}</td>
            <td>${item.namaPenandatangan || '-'}</td>
            <td>${item.jabatanPenandatangan || '-'}</td>
            <td>${item.nipPenandatangan || '-'}</td>
            <td>${item.golonganPenandatangan || '-'}</td>
            <td>${item.keterangan || '-'}</td>
            <td>${createdDate}</td>
            <td>
                <div class="table-actions">
                    <button class="btn-icon btn-edit" onclick="editPenandatangan(${originalIndex})" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon btn-delete" onclick="deletePenandatangan(${originalIndex})" title="Hapus">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `;
    }).join('');
    updateFilterResultCountPenandatangan(filteredPenandatanganData.length);
}

async function showFormPenandatangan(penandatanganIndex = null) {
    const modal = document.getElementById('formPenandatanganModal');
    const form = document.getElementById('formPenandatangan');
    const formTitle = document.getElementById('formPenandatanganTitle');
    
    if (!modal) {
        console.error('formPenandatanganModal not found!');
        return;
    }
    if (!form) {
        console.error('formPenandatangan not found!');
        return;
    }
    
    // Load pegawai options
    await loadPegawaiOptionsForPenandatangan();
    
    editingPenandatanganId = penandatanganIndex;
    
    if (penandatanganIndex !== null && penandatanganData[penandatanganIndex]) {
        formTitle.textContent = 'Edit Penandatangan';
        const item = penandatanganData[penandatanganIndex];
        const selectPegawai = document.getElementById('pegawaiPenandatangan');
        if (selectPegawai && item.pegawaiId) {
            selectPegawai.value = item.pegawaiId;
            // Trigger change event to auto-fill fields
            selectPegawai.dispatchEvent(new Event('change'));
        }
        document.getElementById('jabatanPenandatangan').value = item.jabatanPenandatangan || '';
        document.getElementById('nipPenandatangan').value = item.nipPenandatangan || '';
        document.getElementById('golonganPenandatangan').value = item.golonganPenandatangan || '';
        document.getElementById('keteranganPenandatangan').value = item.keterangan || '';
    } else {
        formTitle.textContent = 'Tambah Penandatangan';
        form.reset();
    }
    
    modal.style.display = 'flex';
}

function closeFormPenandatangan() {
    const modal = document.getElementById('formPenandatanganModal');
    if (modal) {
        modal.style.display = 'none';
    }
    editingPenandatanganId = null;
}

function initPenandatanganForm() {
    if (penandatanganFormInitialized) return;
    
    const form = document.getElementById('formPenandatangan');
    if (!form) return;
    
    // Event listener for pegawai dropdown change - auto-fill fields
    const selectPegawai = document.getElementById('pegawaiPenandatangan');
    if (selectPegawai) {
        selectPegawai.addEventListener('change', function() {
            const selectedOption = this.options[this.selectedIndex];
            if (selectedOption && selectedOption.value) {
                const nama = selectedOption.getAttribute('data-nama') || '';
                const nip = selectedOption.getAttribute('data-nip') || '';
                const pangkat = selectedOption.getAttribute('data-pangkat') || '';
                const jabatan = selectedOption.getAttribute('data-jabatan') || '';
                
                document.getElementById('jabatanPenandatangan').value = jabatan;
                document.getElementById('nipPenandatangan').value = nip;
                document.getElementById('golonganPenandatangan').value = pangkat;
            } else {
                document.getElementById('jabatanPenandatangan').value = '';
                document.getElementById('nipPenandatangan').value = '';
                document.getElementById('golonganPenandatangan').value = '';
            }
        });
    }
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(form);
        await savePenandatangan(formData);
    });
    
    penandatanganFormInitialized = true;
}

async function loadPegawaiOptionsForPenandatangan() {
    if (supabaseClient) {
        try {
            const { data, error } = await supabaseClient
                .from('pegawai')
                .select('id, nama_pegawai, nip, pangkat_golongan, jabatan_dinas')
                .order('nama_pegawai', { ascending: true });
            
            if (!error && data) {
                const selectPegawai = document.getElementById('pegawaiPenandatangan');
                if (selectPegawai) {
                    const currentValue = selectPegawai.value;
                    selectPegawai.innerHTML = '<option value="">Pilih Pegawai</option>';
                    data.forEach(pegawai => {
                        const option = document.createElement('option');
                        option.value = pegawai.id;
                        option.textContent = pegawai.nama_pegawai || '';
                        option.setAttribute('data-nama', pegawai.nama_pegawai || '');
                        option.setAttribute('data-nip', pegawai.nip || '');
                        option.setAttribute('data-pangkat', pegawai.pangkat_golongan || '');
                        option.setAttribute('data-jabatan', pegawai.jabatan_dinas || '');
                        if (currentValue === pegawai.id) {
                            option.selected = true;
                        }
                        selectPegawai.appendChild(option);
                    });
                }
            }
        } catch (error) {
            console.error('Error loading pegawai options for penandatangan:', error);
        }
    }
}

async function savePenandatangan(formData) {
    const pegawaiId = formData.get('pegawaiPenandatangan');
    const selectedOption = document.getElementById('pegawaiPenandatangan').options[document.getElementById('pegawaiPenandatangan').selectedIndex];
    const namaPenandatangan = selectedOption ? selectedOption.getAttribute('data-nama') : '';
    
    const penandatangan = {
        pegawai_id: pegawaiId || null,
        nama_penandatangan: namaPenandatangan,
        jabatan_penandatangan: formData.get('jabatanPenandatangan'),
        nip_penandatangan: formData.get('nipPenandatangan') || null,
        golongan: formData.get('golonganPenandatangan') || null,
        keterangan: formData.get('keteranganPenandatangan') || null
    };
    
    if (supabaseClient) {
        try {
            if (editingPenandatanganId !== null) {
                const { data, error } = await supabaseClient
                    .from('penandatangan')
                    .update(penandatangan)
                    .eq('id', penandatanganData[editingPenandatanganId].id)
                    .select();
                
                if (error) throw error;
                
                if (data && data[0]) {
                    penandatanganData[editingPenandatanganId] = {
                        id: data[0].id,
                        pegawaiId: data[0].pegawai_id,
                        namaPenandatangan: data[0].nama_penandatangan,
                        jabatanPenandatangan: data[0].jabatan_penandatangan,
                        nipPenandatangan: data[0].nip_penandatangan,
                        golonganPenandatangan: data[0].golongan,
                        keterangan: data[0].keterangan,
                        created_at: data[0].created_at,
                        updated_at: data[0].updated_at
                    };
                    console.log('✓ Data penandatangan berhasil diupdate ke database!');
                }
            } else {
                const { data, error } = await supabaseClient
                    .from('penandatangan')
                    .insert([penandatangan])
                    .select();
                
                if (error) throw error;
                
                if (data && data[0]) {
                    penandatanganData.push({
                        id: data[0].id,
                        pegawaiId: data[0].pegawai_id,
                        namaPenandatangan: data[0].nama_penandatangan,
                        jabatanPenandatangan: data[0].jabatan_penandatangan,
                        nipPenandatangan: data[0].nip_penandatangan,
                        golonganPenandatangan: data[0].golongan,
                        keterangan: data[0].keterangan,
                        created_at: data[0].created_at,
                        updated_at: data[0].updated_at
                    });
                    savePenandatanganToLocalStorage();
                    console.log('✓ Data penandatangan berhasil disimpan ke database!');
                }
            }
            
            // Reload data from Supabase
            if (supabaseClient) {
                try {
                    const { data, error } = await supabaseClient
                        .from('penandatangan')
                        .select('*')
                        .order('created_at', { ascending: true });
                    
                    if (!error && data) {
                        penandatanganData = data.map(item => ({
                            id: item.id,
                            pegawaiId: item.pegawai_id,
                            namaPenandatangan: item.nama_penandatangan,
                            jabatanPenandatangan: item.jabatan_penandatangan,
                            nipPenandatangan: item.nip_penandatangan,
                            golonganPenandatangan: item.golongan,
                            keterangan: item.keterangan,
                            created_at: item.created_at,
                            updated_at: item.updated_at
                        }));
                        savePenandatanganToLocalStorage();
                    }
                } catch (reloadError) {
                    console.error('Error reloading data:', reloadError);
                }
            }
        } catch (error) {
            console.error('Error saving penandatangan:', error);
            alert('Error menyimpan ke database: ' + (error.message || 'Unknown error'));
        }
    } else {
        // Fallback to localStorage
        if (editingPenandatanganId !== null) {
            penandatanganData[editingPenandatanganId] = {
                ...penandatanganData[editingPenandatanganId],
                ...penandatangan
            };
        } else {
            penandatanganData.push({
                id: Date.now().toString(),
                ...penandatangan,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            });
        }
        savePenandatanganToLocalStorage();
    }
    
    applyFilterPenandatangan();
    closeFormPenandatangan();
}

function editPenandatangan(index) {
    showFormPenandatangan(index);
}

async function deletePenandatangan(index) {
    if (!confirm('Apakah Anda yakin ingin menghapus data penandatangan ini?')) {
        return;
    }
    
    const penandatangan = penandatanganData[index];
    
    if (supabaseClient && penandatangan.id) {
        try {
            const { error } = await supabaseClient
                .from('penandatangan')
                .delete()
                .eq('id', penandatangan.id);
            
            if (error) throw error;
            console.log('✓ Data penandatangan berhasil dihapus dari database!');
        } catch (error) {
            console.error('Error deleting penandatangan:', error);
            alert('Error menghapus data: ' + (error.message || 'Unknown error'));
            return;
        }
    }
    
    penandatanganData.splice(index, 1);
    savePenandatanganToLocalStorage();
    applyFilterPenandatangan();
}

function applyFilterPenandatangan() {
    const searchTerm = document.getElementById('searchPenandatangan')?.value.toLowerCase() || '';
    
    filteredPenandatanganData = penandatanganData.filter(item => {
        return item.namaPenandatangan?.toLowerCase().includes(searchTerm) ||
               item.jabatanPenandatangan?.toLowerCase().includes(searchTerm) ||
               item.nipPenandatangan?.toLowerCase().includes(searchTerm) ||
               item.keterangan?.toLowerCase().includes(searchTerm);
    });
    
    console.log('Filter applied:', filteredPenandatanganData.length, 'of', penandatanganData.length, 'items');
    updateFilterResultCountPenandatangan(filteredPenandatanganData.length);
    renderPenandatanganTable();
}

function resetFilterPenandatangan() {
    const searchInput = document.getElementById('searchPenandatangan');
    if (searchInput) searchInput.value = '';
    applyFilterPenandatangan();
}

function updateFilterResultCountPenandatangan(count) {
    const countElement = document.getElementById('filterResultCountPenandatangan');
    if (countElement) {
        if (count === penandatanganData.length) {
            countElement.textContent = `Menampilkan semua ${count} data`;
        } else {
            countElement.textContent = `Menampilkan ${count} dari ${penandatanganData.length} data`;
        }
    }
}

// Make functions globally available
window.showFormPenandatangan = showFormPenandatangan;
window.closeFormPenandatangan = closeFormPenandatangan;
window.editPenandatangan = editPenandatangan;
window.deletePenandatangan = deletePenandatangan;
window.applyFilterPenandatangan = applyFilterPenandatangan;
window.resetFilterPenandatangan = resetFilterPenandatangan;

window.showFormNamaDinas = showFormNamaDinas;
window.closeFormNamaDinas = closeFormNamaDinas;
window.editNamaDinas = editNamaDinas;
window.deleteNamaDinas = deleteNamaDinas;
window.applyFilterNamaDinas = applyFilterNamaDinas;
window.resetFilterNamaDinas = resetFilterNamaDinas;

// ===== Master Nama Dinas Data Loading Functions =====
let namaDinasData = [];
let filteredNamaDinasData = [];
let editingNamaDinasId = null;
let namaDinasFormInitialized = false;

async function loadMasterNamaDinasData() {
    console.log('Loading Master Nama Dinas data...');
    
    // Re-initialize submenu navigation to ensure it works
    initSubmenuNavigation();
    
    // Ensure page is visible first
    const pageContent = document.querySelector('[data-content="master-nama-dinas"]');
    if (pageContent) {
        pageContent.style.display = 'block';
        console.log('Master Nama Dinas page displayed');
        
        const modal = document.getElementById('formNamaDinasModal');
        if (modal) {
            modal.style.display = 'none';
        }
    } else {
        console.error('Master Nama Dinas page content not found!');
    }
    
    initNamaDinasForm();
    resetFilterNamaDinas();
    
    if (supabaseClient) {
        try {
            const { data, error } = await supabaseClient
                .from('nama_dinas')
                .select('*')
                .order('created_at', { ascending: false });
            
            if (error) throw error;
            
            if (data) {
                namaDinasData = data.map(item => ({
                    id: item.id,
                    instansi: item.instansi,
                    perangkatDaerah: item.perangkat_daerah,
                    alamat: item.alamat,
                    kota: item.kota,
                    provinsi: item.provinsi,
                    kodePos: item.kode_pos,
                    telepon: item.telepon,
                    faksimile: item.faksimile,
                    laman: item.laman,
                    email: item.email,
                    createdAt: item.created_at
                }));
                saveNamaDinasToLocalStorage();
            }
        } catch (error) {
            console.error('Error loading nama dinas data from Supabase:', error);
            loadNamaDinasFromLocalStorage();
        }
    } else {
        loadNamaDinasFromLocalStorage();
    }
    
    applyFilterNamaDinas();
}

function loadNamaDinasFromLocalStorage() {
    const stored = localStorage.getItem('namaDinasData');
    if (stored) {
        try {
            namaDinasData = JSON.parse(stored);
        } catch (e) {
            console.error('Error parsing nama dinas data from localStorage:', e);
            namaDinasData = [];
        }
    } else {
        namaDinasData = [];
    }
}

function saveNamaDinasToLocalStorage() {
    localStorage.setItem('namaDinasData', JSON.stringify(namaDinasData));
}

function initNamaDinasForm() {
    if (namaDinasFormInitialized) return;
    
    const form = document.getElementById('formNamaDinas');
    if (!form) {
        console.warn('formNamaDinas not found');
        return;
    }
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(form);
        await saveNamaDinas(formData);
    });
    
    namaDinasFormInitialized = true;
}

function showFormNamaDinas(index = null) {
    const modal = document.getElementById('formNamaDinasModal');
    const form = document.getElementById('formNamaDinas');
    const formTitle = document.getElementById('formNamaDinasTitle');
    if (!modal || !form) return;
    
    editingNamaDinasId = index;
    if (index !== null && namaDinasData[index]) {
        formTitle.textContent = 'Edit Nama Dinas';
        const item = namaDinasData[index];
        document.getElementById('instansiNamaDinas').value = item.instansi || '';
        document.getElementById('perangkatDaerahNamaDinas').value = item.perangkatDaerah || '';
        document.getElementById('alamatNamaDinas').value = item.alamat || '';
        document.getElementById('kotaNamaDinas').value = item.kota || '';
        document.getElementById('provinsiNamaDinas').value = item.provinsi || '';
        document.getElementById('kodePosNamaDinas').value = item.kodePos || '';
        document.getElementById('teleponNamaDinas').value = item.telepon || '';
        document.getElementById('faksimileNamaDinas').value = item.faksimile || '';
        document.getElementById('lamanNamaDinas').value = item.laman || '';
        document.getElementById('emailNamaDinas').value = item.email || '';
    } else {
        formTitle.textContent = 'Tambah Nama Dinas';
        form.reset();
    }
    
    modal.style.display = 'flex';
}

function closeFormNamaDinas() {
    const modal = document.getElementById('formNamaDinasModal');
    if (modal) modal.style.display = 'none';
    editingNamaDinasId = null;
}

async function saveNamaDinas(formData) {
    const payload = {
        instansi: formData.get('instansiNamaDinas'),
        perangkat_daerah: formData.get('perangkatDaerahNamaDinas'),
        alamat: formData.get('alamatNamaDinas'),
        kota: formData.get('kotaNamaDinas') || null,
        provinsi: formData.get('provinsiNamaDinas') || null,
        kode_pos: formData.get('kodePosNamaDinas') || null,
        telepon: formData.get('teleponNamaDinas') || null,
        faksimile: formData.get('faksimileNamaDinas') || null,
        laman: formData.get('lamanNamaDinas') || null,
        email: formData.get('emailNamaDinas') || null
    };
    
    try {
        if (supabaseClient) {
            if (editingNamaDinasId !== null && namaDinasData[editingNamaDinasId]?.id) {
                const { data, error } = await supabaseClient
                    .from('nama_dinas')
                    .update(payload)
                    .eq('id', namaDinasData[editingNamaDinasId].id)
                    .select('*')
                    .limit(1);
                
                if (error) throw error;
                if (data && data[0]) {
                    namaDinasData[editingNamaDinasId] = {
                        id: data[0].id,
                        instansi: data[0].instansi,
                        perangkatDaerah: data[0].perangkat_daerah,
                        alamat: data[0].alamat,
                        kota: data[0].kota,
                        provinsi: data[0].provinsi,
                        kodePos: data[0].kode_pos,
                        telepon: data[0].telepon,
                        faksimile: data[0].faksimile,
                        laman: data[0].laman,
                        email: data[0].email,
                        createdAt: data[0].created_at
                    };
                }
            } else {
                const { data, error } = await supabaseClient
                    .from('nama_dinas')
                    .insert([payload])
                    .select('*')
                    .limit(1);
                
                if (error) throw error;
                if (data && data[0]) {
                    namaDinasData.unshift({
                        id: data[0].id,
                        instansi: data[0].instansi,
                        perangkatDaerah: data[0].perangkat_daerah,
                        alamat: data[0].alamat,
                        kota: data[0].kota,
                        provinsi: data[0].provinsi,
                        kodePos: data[0].kode_pos,
                        telepon: data[0].telepon,
                        faksimile: data[0].faksimile,
                        laman: data[0].laman,
                        email: data[0].email,
                        createdAt: data[0].created_at
                    });
                }
            }
        } else {
            const localItem = {
                id: editingNamaDinasId !== null ? namaDinasData[editingNamaDinasId]?.id : `local-${Date.now()}`,
                instansi: payload.instansi,
                perangkatDaerah: payload.perangkat_daerah,
                alamat: payload.alamat,
                kota: payload.kota,
                provinsi: payload.provinsi,
                kodePos: payload.kode_pos,
                telepon: payload.telepon,
                faksimile: payload.faksimile,
                laman: payload.laman,
                email: payload.email,
                createdAt: new Date().toISOString()
            };
            if (editingNamaDinasId !== null) {
                namaDinasData[editingNamaDinasId] = localItem;
            } else {
                namaDinasData.unshift(localItem);
            }
        }
        
        saveNamaDinasToLocalStorage();
        applyFilterNamaDinas();
        closeFormNamaDinas();
    } catch (error) {
        console.error('Error saving nama dinas:', error);
        alert('Error menyimpan data: ' + (error.message || 'Unknown error'));
    }
}

async function deleteNamaDinas(index) {
    if (!confirm('Apakah Anda yakin ingin menghapus data nama dinas ini?')) return;
    
    const item = namaDinasData[index];
    if (!item) return;
    
    try {
        if (supabaseClient && item.id) {
            const { error } = await supabaseClient
                .from('nama_dinas')
                .delete()
                .eq('id', item.id);
            if (error) throw error;
        }
        
        namaDinasData.splice(index, 1);
        saveNamaDinasToLocalStorage();
        applyFilterNamaDinas();
    } catch (error) {
        console.error('Error deleting nama dinas:', error);
        alert('Error menghapus data: ' + (error.message || 'Unknown error'));
    }
}

function renderNamaDinasTable() {
    const tbody = document.getElementById('tableNamaDinasBody');
    if (!tbody) return;
    
    if (filteredNamaDinasData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center">Tidak ada data nama dinas</td></tr>';
        updateFilterResultCountNamaDinas(0);
        return;
    }
    
    tbody.innerHTML = filteredNamaDinasData.map((item, index) => {
        const originalIndex = namaDinasData.findIndex(d => d.id === item.id);
        const alamatParts = [item.alamat, item.kota, item.provinsi, item.kodePos].filter(Boolean);
        const kontakParts = [
            item.telepon ? `Telp: ${item.telepon}` : null,
            item.faksimile ? `Faks: ${item.faksimile}` : null,
            item.laman ? `Laman: ${item.laman}` : null,
            item.email ? `Email: ${item.email}` : null
        ].filter(Boolean);
        
        return `
        <tr>
            <td>${index + 1}</td>
            <td>${item.instansi || '-'}</td>
            <td>${item.perangkatDaerah || '-'}</td>
            <td>${alamatParts.join('<br>') || '-'}</td>
            <td>${kontakParts.join('<br>') || '-'}</td>
            <td>
                <div class="table-actions">
                    <button class="btn-icon btn-edit" onclick="editNamaDinas(${originalIndex})" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon btn-delete" onclick="deleteNamaDinas(${originalIndex})" title="Hapus">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
        `;
    }).join('');
    
    updateFilterResultCountNamaDinas(filteredNamaDinasData.length);
}

function applyFilterNamaDinas() {
    const searchTerm = document.getElementById('searchNamaDinas')?.value.toLowerCase() || '';
    filteredNamaDinasData = namaDinasData.filter(item => {
        const haystack = [
            item.instansi,
            item.perangkatDaerah,
            item.alamat,
            item.kota,
            item.provinsi
        ].filter(Boolean).join(' ').toLowerCase();
        return haystack.includes(searchTerm);
    });
    renderNamaDinasTable();
}

function resetFilterNamaDinas() {
    const searchInput = document.getElementById('searchNamaDinas');
    if (searchInput) searchInput.value = '';
    applyFilterNamaDinas();
}

function updateFilterResultCountNamaDinas(count) {
    const countElement = document.getElementById('filterResultCountNamaDinas');
    if (countElement) {
        if (count === namaDinasData.length) {
            countElement.textContent = `Menampilkan semua ${count} data`;
        } else {
            countElement.textContent = `Menampilkan ${count} dari ${namaDinasData.length} data`;
        }
    }
}

function editNamaDinas(index) {
    showFormNamaDinas(index);
}

// ===== Master SPD Data Loading Functions =====
let spdData = [];
let filteredSPDData = [];
let editingSPDId = null;
let spdFormInitialized = false;

async function loadSPDData() {
    console.log('Loading SPD data...');
    
    // Re-initialize submenu navigation to ensure it works
    initSubmenuNavigation();
    
    // Ensure page is visible first
    const pageContent = document.querySelector('[data-content="spd"]');
    if (pageContent) {
        pageContent.style.display = 'block';
        console.log('SPD page displayed');
        
        // Ensure modal is hidden initially
        const modal = document.getElementById('formSPDModal');
        if (modal) {
            modal.style.display = 'none';
        }
    } else {
        console.error('SPD page content not found!');
    }
    
    // Initialize form if not already initialized
    initSPDForm();
    
    // Load pegawai data for display in table
    await loadPegawaiOptionsForSPD();
    
    // Tidak perlu preload tingkat biaya karena sekarang manual input
    
    // Reset filter on load
    resetFilterSPD();
    
    // Load from Supabase if available
    if (supabaseClient) {
        try {
            const { data, error } = await supabaseClient
                .from('spd')
                .select('*')
                .order('created_at', { ascending: false });
            
            if (error) throw error;
            
            if (data) {
                // Convert snake_case from database to camelCase for JavaScript
                spdData = data.map(item => ({
                    id: item.id,
                    lembarKe: item.lembar_ke,
                    kodeNo: item.kode_no,
                    nomorSPD: item.nomor_spd,
                    nomorUrutSPD: item.nomor_urut_spd,
                    pejabatPembuatKomitmenId: item.pejabat_pembuat_komitmen_id || item.pejabat_pembuat_komitmen,
                    pegawaiId: item.pegawai_id,
                    pangkatGolongan: item.pangkat_golongan,
                    jabatanInstansi: item.jabatan_instansi,
                    tingkatBiaya: item.tingkat_biaya,
                    maksudPerjalananDinas: item.maksud_perjalanan_dinas,
                    alatAngkut: item.alat_angkut,
                    tempatBerangkat: item.tempat_berangkat,
                    tempatTujuan: item.tempat_tujuan,
                    lamanyaPerjalanan: item.lamanya_perjalanan,
                    tanggalBerangkat: item.tanggal_berangkat,
                    tanggalKembali: item.tanggal_kembali,
                    pengikut: item.pengikut || [],
                    pembebananInstansi: item.pembebanan_instansi,
                    pembebananAkun: item.pembebanan_akun,
                    dikeluarkanDi: item.dikeluarkan_di,
                    tanggalDikeluarkan: item.tanggal_dikeluarkan,
                    created_at: item.created_at,
                    updated_at: item.updated_at
                }));
                applyFilterSPD();
            } else {
                loadSPDFromLocalStorage();
            }
        } catch (error) {
            console.error('Error loading SPD data:', error);
            // Fallback to localStorage
            loadSPDFromLocalStorage();
        }
    } else {
        // Use localStorage as fallback
        loadSPDFromLocalStorage();
    }
    
    // Also add event listener to button as backup
    setTimeout(() => {
        const btnTambah = document.getElementById('btnTambahSPD');
        if (btnTambah) {
            btnTambah.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('Button tambah SPD clicked');
                showFormSPD();
            });
            console.log('Button tambah SPD event listener added');
        } else {
            console.warn('Button tambah SPD not found');
        }
    }, 300);
}

function loadSPDFromLocalStorage() {
    const stored = localStorage.getItem('spdData');
    if (stored) {
        try {
            spdData = JSON.parse(stored);
        } catch (e) {
            console.error('Error parsing SPD data from localStorage:', e);
            spdData = [];
        }
    } else {
        spdData = [];
    }
    applyFilterSPD();
}

function saveSPDToLocalStorage() {
    localStorage.setItem('spdData', JSON.stringify(spdData));
}

function getNextNomorUrutSPD(pegawaiId) {
    if (!pegawaiId) return '';
    const maxNumber = spdData.reduce((maxVal, item) => {
        if (item.pegawaiId !== pegawaiId) return maxVal;
        const val = parseInt(item.nomorUrutSPD, 10);
        return Number.isFinite(val) ? Math.max(maxVal, val) : maxVal;
    }, 0);
    return maxNumber + 1;
}

function getNextNomorSPDSequence() {
    const maxNumber = spdData.reduce((maxVal, item) => {
        const nomor = (item.nomorSPD || '').toString().trim();
        const match = nomor.match(/^(\d+)/);
        if (!match) return maxVal;
        const val = parseInt(match[1], 10);
        return Number.isFinite(val) ? Math.max(maxVal, val) : maxVal;
    }, 0);
    return maxNumber + 1;
}

function buildNomorSPD(sequence, dateInput) {
    const year = dateInput ? new Date(dateInput).getFullYear() : new Date().getFullYear();
    const seq = String(sequence || 1).padStart(3, '0');
    return `${seq}/SPD-DTS/DISKOMINFOSP/${year}`;
}

function setAutoNomorSPD(options = {}) {
    const nomorInput = document.getElementById('nomorSPD');
    if (!nomorInput) return;
    const shouldForce = options.force === true;
    const isManual = nomorInput.dataset.manual === 'true';
    if (isManual && !shouldForce) return;
    if (nomorInput.value && !shouldForce) return;
    const tanggalInput = document.getElementById('tanggalDikeluarkan');
    const sequence = options.sequence || getNextNomorSPDSequence();
    nomorInput.value = buildNomorSPD(sequence, tanggalInput?.value);
    nomorInput.dataset.manual = 'false';
    nomorInput.dataset.sequence = sequence.toString();
}

function updateSPDFieldsForPegawai(pegawaiId) {
    const spdForm = document.getElementById('formSPD');
    const pangkatField = spdForm?.querySelector('input[name="pangkatGolongan"]') || spdForm?.querySelector('#pangkatGolongan');
    const jabatanField = spdForm?.querySelector('input[name="jabatanInstansi"]') || spdForm?.querySelector('#jabatanInstansi');
    if (!pegawaiId) {
        if (pangkatField) pangkatField.value = '';
        if (jabatanField) jabatanField.value = '';
        return;
    }

    let pangkat = '';
    let jabatan = '';

    if (window.pegawaiData) {
        const pegawai = window.pegawaiData.find(p => p.id === pegawaiId);
        if (pegawai) {
            pangkat = pegawai.pangkat_golongan || pegawai.pangkatGolongan || pegawai.pangkat || pegawai.golongan || '';
            jabatan = pegawai.jabatan_dinas || pegawai.jabatanDinas || '';
        }
    } else {
        const pegawaiSelect = spdForm?.querySelector('#pegawaiSPD') || document.getElementById('pegawaiSPD');
        const selectedOption = pegawaiSelect?.options[pegawaiSelect.selectedIndex];
        if (selectedOption) {
            pangkat = selectedOption.getAttribute('data-pangkat') || '';
            jabatan = selectedOption.getAttribute('data-jabatan') || '';
        }
    }
    // Fallback to option attributes if data not found
    if (!pangkat || !jabatan) {
        const pegawaiSelect = spdForm?.querySelector('#pegawaiSPD') || document.getElementById('pegawaiSPD');
        const selectedOption = pegawaiSelect?.options[pegawaiSelect.selectedIndex];
        if (selectedOption) {
            if (!pangkat) pangkat = selectedOption.getAttribute('data-pangkat') || '';
            if (!jabatan) jabatan = selectedOption.getAttribute('data-jabatan') || '';
        }
    }

    if (pangkatField) pangkatField.value = pangkat;
    if (jabatanField) jabatanField.value = jabatan;
}

function renderSPDTable() {
    const tbody = document.getElementById('tableSPDBody');
    if (!tbody) {
        console.warn('tableSPDBody not found');
        return;
    }
    
    console.log('Rendering SPD table with', filteredSPDData.length, 'items');
    
    if (filteredSPDData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="text-center">Tidak ada data SPD</td></tr>';
        updateFilterResultCountSPD(0);
        return;
    }
    
    const formatDate = (dateString) => {
        if (!dateString) return '-';
        const date = new Date(dateString);
        return date.toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' });
    };
    
    tbody.innerHTML = filteredSPDData.map((item, index) => {
        const originalIndex = spdData.findIndex(s => s.id === item.id);
        // Get pegawai name if available
        let pegawaiName = item.pegawaiId || '-';
        if (window.pegawaiData && item.pegawaiId) {
            const pegawai = window.pegawaiData.find(p => p.id === item.pegawaiId);
            if (pegawai) {
                pegawaiName = pegawai.nama_pegawai || item.pegawaiId;
            }
        }
        return `
        <tr>
            <td>${index + 1}</td>
            <td>${item.nomorUrutSPD || '-'}</td>
            <td>${item.nomorSPD || '-'}</td>
            <td>${formatDate(item.created_at)}</td>
            <td>${pegawaiName}</td>
            <td>${item.tempatTujuan || '-'}</td>
            <td>${formatDate(item.tanggalBerangkat)}</td>
            <td>${formatDate(item.tanggalKembali)}</td>
            <td>
                <div class="table-actions">
                    <button class="btn-icon btn-edit" onclick="editSPD(${originalIndex})" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon btn-print print-page-1" onclick="cetakSPDPage(${originalIndex}, 1)" title="Cetak Halaman 1">
                        <i class="fas fa-print"></i>
                    </button>
                    <button class="btn-icon btn-print print-page-2" onclick="cetakSPDPage(${originalIndex}, 2)" title="Cetak Halaman 2">
                        <i class="fas fa-file-pdf"></i>
                    </button>
                    <button class="btn-icon btn-delete" onclick="deleteSPD(${originalIndex})" title="Hapus">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `;
    }).join('');
    updateFilterResultCountSPD(filteredSPDData.length);
}

async function showFormSPD(spdIndex = null) {
    const modal = document.getElementById('formSPDModal');
    const form = document.getElementById('formSPD');
    const formTitle = document.getElementById('formSPDTitle');
    
    if (!modal) {
        console.error('formSPDModal not found!');
        return;
    }
    if (!form) {
        console.error('formSPD not found!');
        return;
    }
    
    editingSPDId = spdIndex;
    
    // Load options FIRST before reset to ensure data is available
    console.log('Loading options for SPD form...');
    await loadPegawaiOptionsForSPD();
    // Tingkat biaya sekarang sudah hardcoded di HTML, tidak perlu load dari database
    await loadTujuanOptionsForSPD();
    await loadNamaDinasOptionsForSPD();
    await loadProgramAkunOptionsForSPD();
    
    // Reset form AFTER options are loaded
    form.reset();
    
    // Pastikan tingkat biaya select enabled dan bisa diklik
    const tingkatBiayaSelect = document.getElementById('tingkatBiaya');
    if (tingkatBiayaSelect) {
        tingkatBiayaSelect.disabled = false;
        tingkatBiayaSelect.removeAttribute('disabled');
        tingkatBiayaSelect.style.pointerEvents = 'auto';
        tingkatBiayaSelect.style.cursor = 'pointer';
        console.log('✓ Tingkat biaya dropdown ready dengan', tingkatBiayaSelect.options.length - 1, 'options');
    } else {
        console.error('⚠️ Select element tingkatBiaya tidak ditemukan!');
    }
    
    // Setup pegawai change event to auto-fill pangkat and jabatan (only once)
    const pegawaiSelect = document.getElementById('pegawaiSPD');
    if (pegawaiSelect && !pegawaiSelect.hasAttribute('data-listener-added')) {
        pegawaiSelect.setAttribute('data-listener-added', 'true');
        pegawaiSelect.addEventListener('change', function() {
            const selectedPegawaiId = this.value;
            console.log('Pegawai changed:', selectedPegawaiId);
            if (editingSPDId === null) {
                const nomorUrutInput = document.getElementById('nomorUrutSPD');
                if (nomorUrutInput) {
                    nomorUrutInput.value = selectedPegawaiId ? getNextNomorUrutSPD(selectedPegawaiId) : '';
                }
                setAutoNomorSPD();
            }
            updateSPDFieldsForPegawai(selectedPegawaiId);
        });
    }

    const nomorSPDInput = document.getElementById('nomorSPD');
    if (nomorSPDInput && !nomorSPDInput.hasAttribute('data-listener-added')) {
        nomorSPDInput.setAttribute('data-listener-added', 'true');
        nomorSPDInput.addEventListener('input', () => {
            nomorSPDInput.dataset.manual = 'true';
        });
    }

    const tanggalDikeluarkanInput = document.getElementById('tanggalDikeluarkan');
    if (tanggalDikeluarkanInput && !tanggalDikeluarkanInput.hasAttribute('data-listener-added')) {
        tanggalDikeluarkanInput.setAttribute('data-listener-added', 'true');
        tanggalDikeluarkanInput.addEventListener('change', () => {
            const nomorSPD = document.getElementById('nomorSPD');
            if (nomorSPD?.dataset.manual === 'false') {
                const sequence = parseInt(nomorSPD.dataset.sequence, 10) || getNextNomorSPDSequence();
                setAutoNomorSPD({ force: true, sequence });
            }
        });
    }
    
    if (spdIndex !== null && spdData[spdIndex]) {
        formTitle.textContent = 'Edit SPD';
        const item = spdData[spdIndex];
        document.getElementById('lembarKe').value = item.lembarKe || 1;
        document.getElementById('kodeNo').value = item.kodeNo || '';
        const nomorSPDInputEdit = document.getElementById('nomorSPD');
        if (nomorSPDInputEdit) {
            nomorSPDInputEdit.value = item.nomorSPD || '';
            const match = (item.nomorSPD || '').toString().match(/^(\d+)/);
            if (match) {
                nomorSPDInputEdit.dataset.sequence = match[1];
            }
            nomorSPDInputEdit.dataset.manual = 'true';
        }
        document.getElementById('nomorUrutSPD').value = item.nomorUrutSPD || '';
        // Set pejabat pembuat komitmen (wait for options to load)
        setTimeout(() => {
            const pejabatSelect = document.getElementById('pejabatPembuatKomitmen');
            if (pejabatSelect && item.pejabatPembuatKomitmenId) {
                pejabatSelect.value = item.pejabatPembuatKomitmenId;
            }
        }, 100);
        
        // Set pegawai and auto-fill pangkat/jabatan
        setTimeout(() => {
            const pegawaiSelect = document.getElementById('pegawaiSPD');
            if (pegawaiSelect && item.pegawaiId) {
                pegawaiSelect.value = item.pegawaiId;
                // Trigger change event to auto-fill pangkat and jabatan
                pegawaiSelect.dispatchEvent(new Event('change'));
            }
        }, 150);
        
        // Set tingkat biaya (dropdown dengan options hardcoded)
        const tingkatBiayaSelect = document.getElementById('tingkatBiaya');
        if (tingkatBiayaSelect && item.tingkatBiaya) {
            tingkatBiayaSelect.value = item.tingkatBiaya || '';
            tingkatBiayaSelect.disabled = false;
            console.log('✓ Tingkat biaya di-set ke:', item.tingkatBiaya);
        }
        
        document.getElementById('maksudPerjalananDinas').value = item.maksudPerjalananDinas || '';
        document.getElementById('alatAngkut').value = item.alatAngkut || '';
        document.getElementById('tempatBerangkat').value = item.tempatBerangkat || '';
        document.getElementById('tempatTujuan').value = item.tempatTujuan || '';
        document.getElementById('lamanyaPerjalanan').value = item.lamanyaPerjalanan || '';
        document.getElementById('tanggalBerangkatSPD').value = item.tanggalBerangkat ? item.tanggalBerangkat.split('T')[0] : '';
        document.getElementById('tanggalKembaliSPD').value = item.tanggalKembali ? item.tanggalKembali.split('T')[0] : '';
        const instansiSelect = document.getElementById('pembebananInstansi');
        if (instansiSelect) instansiSelect.value = item.pembebananInstansi || '';
        const akunSelect = document.getElementById('pembebananAkun');
        if (akunSelect) akunSelect.value = item.pembebananAkun || '';
        const dikeluarkanDiInput = document.getElementById('dikeluarkanDi');
        if (dikeluarkanDiInput) dikeluarkanDiInput.value = item.dikeluarkanDi || '';
        const tanggalDikeluarkanInput = document.getElementById('tanggalDikeluarkan');
        if (tanggalDikeluarkanInput) {
            tanggalDikeluarkanInput.value = item.tanggalDikeluarkan ? item.tanggalDikeluarkan.split('T')[0] : '';
        }
        
        // Set pengikut
        const pengikutContainer = document.getElementById('pengikutContainer');
        pengikutContainer.innerHTML = '';
        if (item.pengikut && item.pengikut.length > 0) {
            item.pengikut.forEach((pengikut, idx) => {
                const div = createPengikutItem(pengikut.nama, pengikut.tanggalLahir, pengikut.keterangan);
                pengikutContainer.appendChild(div);
            });
        } else {
            pengikutContainer.appendChild(createPengikutItem('', '', ''));
        }
    } else {
        formTitle.textContent = 'Tambah SPD';
        const nomorUrutInput = document.getElementById('nomorUrutSPD');
        if (nomorUrutInput) nomorUrutInput.value = '';
        setAutoNomorSPD({ force: true });
        // Reset pengikut container
        const pengikutContainer = document.getElementById('pengikutContainer');
        pengikutContainer.innerHTML = '';
        pengikutContainer.appendChild(createPengikutItem('', '', ''));
    }
    
    modal.style.display = 'flex';
    
    // Final check: Pastikan tingkat biaya dropdown ready setelah modal ditampilkan
    setTimeout(() => {
        const tingkatBiayaSelect = document.getElementById('tingkatBiaya');
        if (tingkatBiayaSelect) {
            // Pastikan select enabled dan bisa diklik
            tingkatBiayaSelect.disabled = false;
            tingkatBiayaSelect.removeAttribute('disabled');
            tingkatBiayaSelect.style.pointerEvents = 'auto';
            tingkatBiayaSelect.style.cursor = 'pointer';
            
            console.log('✅ Final check - Tingkat biaya dropdown ready:', {
                disabled: tingkatBiayaSelect.disabled,
                optionsCount: tingkatBiayaSelect.options.length,
                currentValue: tingkatBiayaSelect.value
            });
        }
    }, 100);
}

function closeFormSPD() {
    const modal = document.getElementById('formSPDModal');
    if (modal) {
        modal.style.display = 'none';
    }
    editingSPDId = null;
}

function createPengikutItem(nama = '', tanggalLahir = '', keterangan = '') {
    const div = document.createElement('div');
    div.className = 'pengikut-item';
    div.innerHTML = `
        <div class="form-row">
            <div class="form-group">
                <input type="text" name="pengikutNama[]" class="form-input" placeholder="Nama" value="${nama}">
            </div>
            <div class="form-group">
                <input type="date" name="pengikutTanggalLahir[]" class="form-input" placeholder="Tanggal Lahir" value="${tanggalLahir ? tanggalLahir.split('T')[0] : ''}">
            </div>
            <div class="form-group">
                <input type="text" name="pengikutKeterangan[]" class="form-input" placeholder="Keterangan" value="${keterangan}">
            </div>
            <div class="form-group" style="flex: 0 0 auto;">
                <button type="button" class="btn-icon btn-danger" onclick="removePengikut(this)">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        </div>
    `;
    updatePengikutButtons();
    return div;
}

function addPengikut() {
    const container = document.getElementById('pengikutContainer');
    container.appendChild(createPengikutItem('', '', ''));
}

function removePengikut(button) {
    const container = document.getElementById('pengikutContainer');
    if (container.children.length > 1) {
        button.closest('.pengikut-item').remove();
        updatePengikutButtons();
    }
}

function updatePengikutButtons() {
    const container = document.getElementById('pengikutContainer');
    const items = container.querySelectorAll('.pengikut-item');
    items.forEach((item, index) => {
        const removeBtn = item.querySelector('.btn-danger');
        if (removeBtn) {
            removeBtn.style.display = items.length > 1 ? 'inline-flex' : 'none';
        }
    });
}

async function loadPegawaiOptionsForSPD() {
    if (supabaseClient) {
        try {
            const { data, error } = await supabaseClient
                .from('pegawai')
                .select('id, nama_pegawai, nip, pangkat_golongan, jabatan_dinas')
                .order('nama_pegawai', { ascending: true });
            
            if (!error && data) {
                window.pegawaiData = data;
                
                // Load pegawai untuk field "Pegawai yang melaksanakan perjalanan dinas"
                const selectPegawai = document.getElementById('pegawaiSPD');
                if (selectPegawai) {
                    const currentValuePegawai = selectPegawai.value;
                    selectPegawai.innerHTML = '<option value="">Pilih Pegawai</option>';
                    data.forEach(pegawai => {
                        const option = document.createElement('option');
                        option.value = pegawai.id;
                        option.textContent = `${pegawai.nama_pegawai} / ${pegawai.nip || ''}`;
                        option.setAttribute('data-pangkat', pegawai.pangkat_golongan || pegawai.pangkatGolongan || pegawai.pangkat || pegawai.golongan || '');
                        option.setAttribute('data-jabatan', pegawai.jabatan_dinas || pegawai.jabatanDinas || '');
                        if (currentValuePegawai === pegawai.id) {
                            option.selected = true;
                        }
                        selectPegawai.appendChild(option);
                    });
                    if (currentValuePegawai) {
                        updateSPDFieldsForPegawai(currentValuePegawai);
                    }
                }
                
                // Load pegawai untuk field "Pejabat Pembuat Komitmen"
                const selectPejabat = document.getElementById('pejabatPembuatKomitmen');
                if (selectPejabat) {
                    const currentValuePejabat = selectPejabat.value;
                    selectPejabat.innerHTML = '<option value="">Pilih Pejabat Pembuat Komitmen</option>';
                    data.forEach(pegawai => {
                        const option = document.createElement('option');
                        option.value = pegawai.id;
                        // Format: Nama / NIP - Jabatan Dinas
                        const parts = [];
                        if (pegawai.nama_pegawai) parts.push(pegawai.nama_pegawai);
                        if (pegawai.nip) parts.push(`NIP: ${pegawai.nip}`);
                        if (pegawai.jabatan_dinas) parts.push(`- ${pegawai.jabatan_dinas}`);
                        option.textContent = parts.join(' ');
                        option.setAttribute('data-nama', pegawai.nama_pegawai || '');
                        option.setAttribute('data-nip', pegawai.nip || '');
                        option.setAttribute('data-jabatan', pegawai.jabatan_dinas || '');
                        if (currentValuePejabat === pegawai.id) {
                            option.selected = true;
                        }
                        selectPejabat.appendChild(option);
                    });
                }
            }
        } catch (error) {
            console.error('Error loading pegawai options:', error);
        }
    }
}

async function loadTingkatBiayaOptions() {
    const select = document.getElementById('tingkatBiaya');
    if (!select) {
        console.error('Select element dengan id "tingkatBiaya" tidak ditemukan!');
        return;
    }

    const populateSelect = (dataList) => {
        if (!select) return;
        const currentValue = select.value;
        select.innerHTML = '<option value="">Pilih Tingkat Biaya</option>';
        
        if (!dataList || dataList.length === 0) {
            console.warn('Tidak ada data tingkat biaya untuk di-populate');
            return;
        }
        
        console.log(`Mem-populate ${dataList.length} tingkat biaya ke select`);
        (dataList || []).forEach(tingkat => {
            // Coba berbagai kemungkinan nama field
            const label = tingkat.nama_tingkat || tingkat.namaTingkat || tingkat.nama_tingkat_biaya || 
                         (tingkat.tingkat ? `Tingkat ${tingkat.tingkat}` : '') || '';
            if (!label) {
                console.warn('Tingkat biaya tanpa label:', tingkat);
                return;
            }
            const option = document.createElement('option');
            option.value = label;
            option.textContent = label;
            if (currentValue === label) {
                option.selected = true;
            }
            select.appendChild(option);
        });
        
        console.log(`✓ Tingkat biaya options berhasil di-populate: ${select.options.length - 1} options`);
        
        // Pastikan select tidak disabled setelah populate (khusus untuk Chrome)
        select.disabled = false;
        select.removeAttribute('disabled');
        select.readOnly = false;
        select.setAttribute('readonly', 'false');
        select.style.pointerEvents = 'auto';
        select.style.cursor = 'pointer';
        select.style.zIndex = '1000';
        select.style.position = 'relative';
        select.setAttribute('tabindex', '0');
        
        // Pastikan parent tidak menghalangi
        const formGroup = select.closest('.form-group');
        if (formGroup) {
            formGroup.style.pointerEvents = 'auto';
            formGroup.style.zIndex = '1000';
        }
    };

    // Coba load dari Supabase dulu
    if (supabaseClient) {
        try {
            console.log('Loading tingkat biaya dari Supabase...');
            const { data, error } = await supabaseClient
                .from('tingkat_biaya')
                .select('id, tingkat, nama_tingkat, nama_tingkat_biaya')
                .order('nama_tingkat', { ascending: true });
            
            if (error) {
                console.warn('Supabase tingkat_biaya error:', error.message || error);
                // Fallback ke localStorage
                loadTingkatBiayaFromLocalStorage();
                if (tingkatBiayaData && tingkatBiayaData.length > 0) {
                    populateSelect(tingkatBiayaData);
                } else {
                    console.error('Tidak ada data tingkat biaya di localStorage juga!');
                }
                return;
            }
            
            if (data && data.length > 0) {
                console.log(`✓ Berhasil load ${data.length} tingkat biaya dari Supabase`);
                populateSelect(data);
                return;
            } else {
                console.warn('Data tingkat biaya kosong dari Supabase, coba localStorage...');
            }
        } catch (error) {
            console.error('Error loading tingkat biaya options:', error);
        }
    }
    
    // Fallback ke localStorage
    console.log('Menggunakan data dari localStorage...');
    loadTingkatBiayaFromLocalStorage();
    if (tingkatBiayaData && tingkatBiayaData.length > 0) {
        populateSelect(tingkatBiayaData);
    } else {
        console.error('⚠️ Tidak ada data tingkat biaya tersedia! Pastikan data sudah di-input di Master Tingkat Biaya.');
        // Setidaknya pastikan select element ada dan bisa diklik
        select.disabled = false;
        select.innerHTML = '<option value="">Pilih Tingkat Biaya (Data belum tersedia)</option>';
    }
}

async function loadTujuanOptionsForSPD() {
    if (supabaseClient) {
        try {
            const { data, error } = await supabaseClient
                .from('tujuan')
                .select('id, kota_tujuan')
                .order('kota_tujuan', { ascending: true });
            
            if (!error && data) {
                const select = document.getElementById('tempatTujuan');
                if (select) {
                    const currentValue = select.value;
                    select.innerHTML = '<option value="">Pilih Tujuan</option>';
                    data.forEach(tujuan => {
                        const option = document.createElement('option');
                        option.value = tujuan.kota_tujuan;
                        option.textContent = tujuan.kota_tujuan;
                        if (currentValue === tujuan.kota_tujuan) {
                            option.selected = true;
                        }
                        select.appendChild(option);
                    });
                }
            }
        } catch (error) {
            console.error('Error loading tujuan options:', error);
        }
    }
}

async function loadNamaDinasOptionsForSPD() {
    const select = document.getElementById('pembebananInstansi');
    if (!select) return;

    const currentValue = select.value;
    let dataList = [];

    if (supabaseClient) {
        try {
            const { data, error } = await supabaseClient
                .from('nama_dinas')
                .select('instansi, perangkat_daerah')
                .order('created_at', { ascending: false });
            if (!error && data) {
                dataList = data.map(item => ({
                    instansi: item.instansi,
                    perangkatDaerah: item.perangkat_daerah
                }));
            }
        } catch (error) {
            console.error('Error loading nama dinas options:', error);
        }
    }

    if (!dataList.length) {
        loadNamaDinasFromLocalStorage();
        dataList = Array.isArray(namaDinasData) ? namaDinasData : [];
    }

    select.innerHTML = '<option value="">Pilih Instansi</option>';
    dataList.forEach(item => {
        const perangkatDaerah = item.perangkatDaerah || '';
        const fallbackInstansi = item.instansi || '';
        const optionValue = perangkatDaerah || fallbackInstansi;
        const option = document.createElement('option');
        option.value = optionValue;
        option.textContent = optionValue || '-';
        if (currentValue && currentValue === option.value) {
            option.selected = true;
        }
        select.appendChild(option);
    });

    if (!currentValue && dataList.length === 1) {
        const perangkatDaerah = dataList[0].perangkatDaerah || '';
        const fallbackInstansi = dataList[0].instansi || '';
        select.value = perangkatDaerah || fallbackInstansi;
    }
}

async function loadProgramAkunOptionsForSPD() {
    const select = document.getElementById('pembebananAkun');
    if (!select) return;

    const currentValue = select.value;
    let dataList = [];

    if (supabaseClient) {
        try {
            const { data, error } = await supabaseClient
                .from('program')
                .select('kode_rekening, uraian_kode_rekening')
                .order('kode_rekening', { ascending: true });
            if (!error && data) {
                dataList = data.map(item => ({
                    kodeRekening: item.kode_rekening,
                    uraianKodeRekening: item.uraian_kode_rekening
                }));
            }
        } catch (error) {
            console.error('Error loading program akun options:', error);
        }
    }

    if (!dataList.length) {
        loadProgramFromLocalStorage();
        dataList = Array.isArray(programData) ? programData : [];
    }

    select.innerHTML = '<option value="">Pilih Kode Rekening</option>';
    dataList.forEach(item => {
        const kode = item.kodeRekening || '';
        const uraian = item.uraianKodeRekening || '';
        const option = document.createElement('option');
        option.value = kode;
        option.textContent = uraian ? `${kode} - ${uraian}` : kode || '-';
        if (currentValue && currentValue === option.value) {
            option.selected = true;
        }
        select.appendChild(option);
    });
}

function initSPDForm() {
    if (spdFormInitialized) return;
    
    const form = document.getElementById('formSPD');
    if (!form) return;
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(form);
        await saveSPD(formData);
    });
    
    spdFormInitialized = true;
}

async function saveSPD(formData) {
    console.log('=== saveSPD() START ===');
    
    const form = document.getElementById('formSPD');
    if (!form) {
        console.error('✗ Form not found!');
        return;
    }
    
    const pengikutInputs = form.querySelectorAll('input[name="pengikutNama[]"]');
    const pengikut = [];
    pengikutInputs.forEach((input, index) => {
        const nama = input.value.trim();
        const tanggalLahirInput = form.querySelectorAll('input[name="pengikutTanggalLahir[]"]')[index];
        const keteranganInput = form.querySelectorAll('input[name="pengikutKeterangan[]"]')[index];
        if (nama) {
            pengikut.push({
                nama: nama,
                tanggalLahir: tanggalLahirInput ? tanggalLahirInput.value : '',
                keterangan: keteranganInput ? keteranganInput.value.trim() : ''
            });
        }
    });
    
    const spd = {
        lembar_ke: parseInt(formData.get('lembarKe')) || 1,
        kode_no: formData.get('kodeNo') || '',
        nomor_spd: formData.get('nomorSPD'),
        nomor_urut_spd: parseInt(formData.get('nomorUrutSPD')) || null,
        pejabat_pembuat_komitmen_id: formData.get('pejabatPembuatKomitmen'),
        pegawai_id: formData.get('pegawaiSPD'),
        pangkat_golongan: formData.get('pangkatGolongan') || '',
        jabatan_instansi: formData.get('jabatanInstansi') || '',
        tingkat_biaya: formData.get('tingkatBiaya'),
        maksud_perjalanan_dinas: formData.get('maksudPerjalananDinas'),
        alat_angkut: formData.get('alatAngkut'),
        tempat_berangkat: formData.get('tempatBerangkat'),
        tempat_tujuan: formData.get('tempatTujuan'),
        lamanya_perjalanan: parseInt(formData.get('lamanyaPerjalanan')) || 1,
        tanggal_berangkat: formData.get('tanggalBerangkatSPD'),
        tanggal_kembali: formData.get('tanggalKembaliSPD'),
        pengikut: pengikut,
        pembebanan_instansi: formData.get('pembebananInstansi'),
        pembebanan_akun: formData.get('pembebananAkun'),
        dikeluarkan_di: formData.get('dikeluarkanDi'),
        tanggal_dikeluarkan: formData.get('tanggalDikeluarkan')
    };
    
    console.log('SPD data to save:', spd);
    
    if (supabaseClient) {
        try {
            if (editingSPDId !== null) {
                console.log('Updating existing SPD...');
                const { data, error } = await supabaseClient
                    .from('spd')
                    .update(spd)
                    .eq('id', spdData[editingSPDId].id)
                    .select();
                
                if (error) throw error;
                
                if (data && data[0]) {
                    spdData[editingSPDId] = {
                        id: data[0].id,
                        lembarKe: data[0].lembar_ke,
                        kodeNo: data[0].kode_no,
                        nomorSPD: data[0].nomor_spd,
                        nomorUrutSPD: data[0].nomor_urut_spd,
                        pejabatPembuatKomitmenId: data[0].pejabat_pembuat_komitmen_id || data[0].pejabat_pembuat_komitmen,
                        pegawaiId: data[0].pegawai_id,
                        pangkatGolongan: data[0].pangkat_golongan,
                        jabatanInstansi: data[0].jabatan_instansi,
                        tingkatBiaya: data[0].tingkat_biaya,
                        maksudPerjalananDinas: data[0].maksud_perjalanan_dinas,
                        alatAngkut: data[0].alat_angkut,
                        tempatBerangkat: data[0].tempat_berangkat,
                        tempatTujuan: data[0].tempat_tujuan,
                        lamanyaPerjalanan: data[0].lamanya_perjalanan,
                        tanggalBerangkat: data[0].tanggal_berangkat,
                        tanggalKembali: data[0].tanggal_kembali,
                        pengikut: data[0].pengikut || [],
                        pembebananInstansi: data[0].pembebanan_instansi,
                        pembebananAkun: data[0].pembebanan_akun,
                        dikeluarkanDi: data[0].dikeluarkan_di,
                        tanggalDikeluarkan: data[0].tanggal_dikeluarkan,
                        created_at: data[0].created_at,
                        updated_at: data[0].updated_at
                    };
                    console.log('✓ Data SPD berhasil diupdate ke database!');
                }
            } else {
                console.log('Inserting new SPD...');
                const { data, error } = await supabaseClient
                    .from('spd')
                    .insert([spd])
                    .select();
                
                if (error) throw error;
                
                if (data && data[0]) {
                    spdData.push({
                        id: data[0].id,
                        lembarKe: data[0].lembar_ke,
                        kodeNo: data[0].kode_no,
                        nomorSPD: data[0].nomor_spd,
                        nomorUrutSPD: data[0].nomor_urut_spd,
                        pejabatPembuatKomitmenId: data[0].pejabat_pembuat_komitmen_id || data[0].pejabat_pembuat_komitmen,
                        pegawaiId: data[0].pegawai_id,
                        pangkatGolongan: data[0].pangkat_golongan,
                        jabatanInstansi: data[0].jabatan_instansi,
                        tingkatBiaya: data[0].tingkat_biaya,
                        maksudPerjalananDinas: data[0].maksud_perjalanan_dinas,
                        alatAngkut: data[0].alat_angkut,
                        tempatBerangkat: data[0].tempat_berangkat,
                        tempatTujuan: data[0].tempat_tujuan,
                        lamanyaPerjalanan: data[0].lamanya_perjalanan,
                        tanggalBerangkat: data[0].tanggal_berangkat,
                        tanggalKembali: data[0].tanggal_kembali,
                        pengikut: data[0].pengikut || [],
                        pembebananInstansi: data[0].pembebanan_instansi,
                        pembebananAkun: data[0].pembebanan_akun,
                        dikeluarkanDi: data[0].dikeluarkan_di,
                        tanggalDikeluarkan: data[0].tanggal_dikeluarkan,
                        created_at: data[0].created_at,
                        updated_at: data[0].updated_at
                    });
                    saveSPDToLocalStorage();
                    console.log('✓ Data SPD berhasil disimpan ke database!');
                }
            }
            
            // Reload data
            await loadSPDData();
        } catch (error) {
            console.error('✗ Error saving SPD:', error);
            alert('Error menyimpan ke database: ' + (error.message || 'Unknown error'));
        }
    } else {
        // Fallback to localStorage
        if (editingSPDId !== null) {
            spdData[editingSPDId] = {
                ...spdData[editingSPDId],
                lembarKe: spd.lembar_ke,
                kodeNo: spd.kode_no,
                nomorSPD: spd.nomor_spd,
                nomorUrutSPD: spd.nomor_urut_spd,
                pejabatPembuatKomitmenId: spd.pejabat_pembuat_komitmen_id,
                pegawaiId: spd.pegawai_id,
                pangkatGolongan: spd.pangkat_golongan,
                jabatanInstansi: spd.jabatan_instansi,
                tingkatBiaya: spd.tingkat_biaya,
                maksudPerjalananDinas: spd.maksud_perjalanan_dinas,
                alatAngkut: spd.alat_angkut,
                tempatBerangkat: spd.tempat_berangkat,
                tempatTujuan: spd.tempat_tujuan,
                lamanyaPerjalanan: spd.lamanya_perjalanan,
                tanggalBerangkat: spd.tanggal_berangkat,
                tanggalKembali: spd.tanggal_kembali,
                pengikut: spd.pengikut || [],
                pembebananInstansi: spd.pembebanan_instansi,
                pembebananAkun: spd.pembebanan_akun,
                dikeluarkanDi: spd.dikeluarkan_di,
                tanggalDikeluarkan: spd.tanggal_dikeluarkan,
                updated_at: new Date().toISOString()
            };
        } else {
            spdData.push({
                id: Date.now().toString(),
                lembarKe: spd.lembar_ke,
                kodeNo: spd.kode_no,
                nomorSPD: spd.nomor_spd,
                nomorUrutSPD: spd.nomor_urut_spd,
                pejabatPembuatKomitmenId: spd.pejabat_pembuat_komitmen_id,
                pegawaiId: spd.pegawai_id,
                pangkatGolongan: spd.pangkat_golongan,
                jabatanInstansi: spd.jabatan_instansi,
                tingkatBiaya: spd.tingkat_biaya,
                maksudPerjalananDinas: spd.maksud_perjalanan_dinas,
                alatAngkut: spd.alat_angkut,
                tempatBerangkat: spd.tempat_berangkat,
                tempatTujuan: spd.tempat_tujuan,
                lamanyaPerjalanan: spd.lamanya_perjalanan,
                tanggalBerangkat: spd.tanggal_berangkat,
                tanggalKembali: spd.tanggal_kembali,
                pengikut: spd.pengikut || [],
                pembebananInstansi: spd.pembebanan_instansi,
                pembebananAkun: spd.pembebanan_akun,
                dikeluarkanDi: spd.dikeluarkan_di,
                tanggalDikeluarkan: spd.tanggal_dikeluarkan,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            });
        }
        saveSPDToLocalStorage();
        applyFilterSPD();
    }
    
    closeFormSPD();
    console.log('=== saveSPD() END ===');
}

function editSPD(index) {
    showFormSPD(index);
}

async function cetakSPD(index, pageChoice = 1) {
    if (index === undefined || index === null) {
        alert('Index tidak valid');
        return;
    }

    const spd = spdData[index];
    if (!spd) {
        alert('Data SPD tidak ditemukan');
        return;
    }

    try {
        if (typeof PDFLib === 'undefined') {
            alert('Library PDF belum dimuat. Silakan refresh halaman.');
            return;
        }

        const loadingMsg = document.createElement('div');
        loadingMsg.style.cssText = 'position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); background: rgba(0,0,0,0.8); color: white; padding: 20px; border-radius: 5px; z-index: 10000;';
        loadingMsg.textContent = '⏳ Memproses PDF SPD...';
        document.body.appendChild(loadingMsg);

        const usePage2Template = pageChoice === 2;
        let pdfDoc;
        let page;
        const pageWidth = 612; // F4 width (approx)
        const pageHeight = 936; // F4 height (approx)
        if (usePage2Template) {
            try {
                const templateBytes = await fetch('halaman 2.pdf').then(r => r.arrayBuffer());
                pdfDoc = await PDFLib.PDFDocument.load(templateBytes);
                page = pdfDoc.getPage(0);
            } catch (e) {
                console.warn('Template halaman 2 tidak ditemukan, gunakan halaman 1.', e);
                pdfDoc = await PDFLib.PDFDocument.create();
                page = pdfDoc.addPage([pageWidth, pageHeight]);
            }
        } else {
            pdfDoc = await PDFLib.PDFDocument.create();
            page = pdfDoc.addPage([pageWidth, pageHeight]);
        }
        const { width, height } = page.getSize();

        // If using page 2 template, export as-is to avoid overlap
        if (usePage2Template) {
            const pdfBytes = await pdfDoc.save();
            const blob = new Blob([pdfBytes], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `SPD_${(spd.nomorSPD || 'SPD').replace(/\s+/g, '_')}_Hal2_${Date.now()}.pdf`;
            link.click();
            URL.revokeObjectURL(url);
            document.body.removeChild(loadingMsg);
            return;
        }

        const font = await pdfDoc.embedFont(PDFLib.StandardFonts.Helvetica);
        const fontBold = await pdfDoc.embedFont(PDFLib.StandardFonts.HelveticaBold);

        const drawTextWrappedSimple = (p, text, x, y, maxWidth, size = 10, textFont = font, lineHeight = size * 1.3) => {
            const words = (text || '').toString().split(' ');
            let line = '';
            let currentY = y;
            for (let i = 0; i < words.length; i++) {
                const testLine = line + (line ? ' ' : '') + words[i];
                const testWidth = textFont.widthOfTextAtSize(testLine, size);
                if (testWidth > maxWidth && line) {
                    p.drawText(line, { x, y: currentY, size, font: textFont });
                    line = words[i];
                    currentY -= lineHeight;
                } else {
                    line = testLine;
                }
            }
            if (line) {
                p.drawText(line, { x, y: currentY, size, font: textFont });
                currentY -= lineHeight;
            }
            return currentY;
        };
        const wrapTextLines = (text, maxWidth, size = 10, textFont = font) => {
            const words = (text || '').toString().split(' ');
            const lines = [];
            let line = '';
            for (let i = 0; i < words.length; i++) {
                const testLine = line + (line ? ' ' : '') + words[i];
                const testWidth = textFont.widthOfTextAtSize(testLine, size);
                if (testWidth > maxWidth && line) {
                    lines.push(line);
                    line = words[i];
                } else {
                    line = testLine;
                }
            }
            if (line) lines.push(line);
            return lines;
        };
        const toLines = (text) => {
            if (Array.isArray(text)) return text.map(line => (line || '').toString().replace(/\r/g, ''));
            return (text || '').toString().split('\n').map(line => line.replace(/\r/g, ''));
        };
        const toTitleCase = (text) => {
            return (text || '')
                .toString()
                .toLowerCase()
                .split(/\s+/)
                .filter(Boolean)
                .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                .join(' ');
        };
        const drawLines = (p, lines, x, y, size = 10, textFont = font, lineHeight = size * 1.3) => {
            lines.forEach((line, idx) => {
                const safeLine = (line || '').toString();
                if (safeLine) {
                    p.drawText(safeLine, { x, y: y - idx * lineHeight, size, font: textFont });
                }
            });
        };

        const formatDate = (dateString) => {
            if (!dateString) return '';
            const date = new Date(dateString);
            const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
            return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
        };

        // Load master nama dinas
        let namaDinas = null;
        if (supabaseClient) {
            try {
                const { data, error } = await supabaseClient
                    .from('nama_dinas')
                    .select('*')
                    .order('created_at', { ascending: false })
                    .limit(1);
                if (!error && data && data[0]) {
                    namaDinas = data[0];
                }
            } catch (error) {
                console.error('Error loading nama dinas for SPD:', error);
            }
        }
        if (!namaDinas) {
            loadNamaDinasFromLocalStorage();
            if (Array.isArray(namaDinasData) && namaDinasData.length > 0) {
                namaDinas = {
                    instansi: namaDinasData[0].instansi,
                    perangkat_daerah: namaDinasData[0].perangkatDaerah,
                    alamat: namaDinasData[0].alamat,
                    kota: namaDinasData[0].kota,
                    provinsi: namaDinasData[0].provinsi,
                    kode_pos: namaDinasData[0].kodePos,
                    telepon: namaDinasData[0].telepon,
                    faksimile: namaDinasData[0].faksimile,
                    laman: namaDinasData[0].laman,
                    email: namaDinasData[0].email
                };
            }
        }

        // Header (Kop)
        const margin = 40;
        let headerTop = height - 50;
        let logoWidth = 50;
        let logoHeight = 50;
        try {
            const logoBytes = await fetch('logo barabai.png').then(r => r.arrayBuffer());
            const logoImage = await pdfDoc.embedPng(logoBytes);
            page.drawImage(logoImage, {
                x: margin,
                y: headerTop - logoHeight,
                width: logoWidth,
                height: logoHeight
            });
        } catch (e) {
            // ignore logo if missing
        }

        const instansiText = (namaDinas?.instansi || 'PEMERINTAH KABUPATEN HULU SUNGAI TENGAH').toUpperCase();
        const perangkatTextRaw = (namaDinas?.perangkat_daerah || 'NAMA PERANGKAT DAERAH').toUpperCase();
        const perangkatText = perangkatTextRaw.replace('INFORMATIKA,', 'INFORMATIKA,\n');
        const instansiWidth = font.widthOfTextAtSize(instansiText, 15);
        const instansiX = (width - instansiWidth) / 2;
        const instansiY = headerTop - 12;
        page.drawText(instansiText, { x: instansiX, y: instansiY, size: 15, font });
        const perangkatLines = toLines(perangkatText);
        let perangkatY = headerTop - 32;
        perangkatLines.forEach(line => {
            const lineWidth = fontBold.widthOfTextAtSize(line, 16);
            page.drawText(line, { x: (width - lineWidth) / 2, y: perangkatY, size: 16, font: fontBold });
            perangkatY -= 18;
        });

        const alamatParts = [
            namaDinas?.alamat,
            namaDinas?.kota,
            namaDinas?.provinsi,
            namaDinas?.kode_pos ? `Kode Pos ${namaDinas.kode_pos}` : null
        ].filter(Boolean).join(', ');
        const kontakLine1 = [
            namaDinas?.telepon ? `Telepon ${namaDinas.telepon}` : null,
            namaDinas?.faksimile ? `Faksimile ${namaDinas.faksimile}` : null
        ].filter(Boolean).join(' , ');
        const kontakLine2 = [
            namaDinas?.laman ? `Laman ${namaDinas.laman}` : null,
            namaDinas?.email ? `Pos-el ${namaDinas.email}` : null
        ].filter(Boolean).join(' , ');

        let headerY = headerTop - 44 - (perangkatLines.length - 1) * 18;
        const alamatLines = wrapTextLines(alamatParts || 'Alamat ...', width - margin * 2, 11, font);
        alamatLines.forEach(line => {
            const lineWidth = font.widthOfTextAtSize(line, 11);
            page.drawText(line, { x: (width - lineWidth) / 2, y: headerY, size: 11, font });
            headerY -= 14;
        });
        const kontakLines = [
            ...(kontakLine1 ? [kontakLine1] : []),
            ...(kontakLine2 ? [kontakLine2] : [])
        ];
        kontakLines.forEach(line => {
            const lineWidth = font.widthOfTextAtSize(line, 11);
            page.drawText(line, { x: (width - lineWidth) / 2, y: headerY + 2, size: 11, font });
            headerY -= 12;
        });

        // Garis header
        const lineY1 = headerY + 4;
        const lineY2 = lineY1 - 3;
        // upper thin, lower thick
        page.drawLine({ start: { x: margin, y: lineY1 }, end: { x: width - margin, y: lineY1 }, thickness: 0.6 });
        page.drawLine({ start: { x: margin, y: lineY2 }, end: { x: width - margin, y: lineY2 }, thickness: 2 });

        // Header kanan: lembar/kode/nomor
        const rightX = width - margin - 200;
        let headInfoY = lineY2 - 20;
        const drawLabelValue = (label, value) => {
            page.drawText(label, { x: rightX, y: headInfoY, size: 10, font: font });
            const displayValue = value ? value : '................';
            page.drawText(`: ${displayValue}`, { x: rightX + 80, y: headInfoY, size: 10, font: font });
            headInfoY -= 14;
        };
        drawLabelValue('Lembar ke', spd.lembarKe);
        drawLabelValue('Kode No.', spd.kodeNo);
        drawLabelValue('Nomor', spd.nomorSPD);

        // Judul
        const titleText = 'SURAT PERJALANAN DINAS (SPD)';
        const titleWidth = fontBold.widthOfTextAtSize(titleText, 12);
        const titleY = lineY2 - 72;
        page.drawText(titleText, { x: (width - titleWidth) / 2, y: titleY, size: 12, font: fontBold });

        // Table layout
        const tableX = margin;
        let tableY = titleY - 20;
        const tableWidth = width - margin * 2;
        const colNo = 24;
        const colLabel = 265;
        const colValue = tableWidth - colNo - colLabel;
        const rowHeights = [26, 36, 52, 28, 26, 40, 56, 50, 42, 30];

        const drawRow = (rowIndex, noText, labelText, valueLines) => {
            const labelLines = labelText?.includes('\n')
                ? toLines(labelText)
                : wrapTextLines(labelText, colLabel - 12, 10, font);
            const valueLineList = valueLines?.includes('\n')
                ? toLines(valueLines)
                : wrapTextLines(valueLines, colValue - 12, 10, font);
            const lineHeight = 12;
            const maxLines = Math.max(labelLines.length, valueLineList.length, 1);
            const contentHeight = 14 + (maxLines - 1) * lineHeight + 10;
            const rowHeight = Math.max(rowHeights[rowIndex], contentHeight);
            const yTop = tableY;
            const yBottom = tableY - rowHeight;
            // outer row
            page.drawRectangle({ x: tableX, y: yBottom, width: tableWidth, height: rowHeight, borderWidth: 0.6, borderColor: PDFLib.rgb(0,0,0) });
            // verticals
            page.drawLine({ start: { x: tableX + colNo, y: yTop }, end: { x: tableX + colNo, y: yBottom }, thickness: 0.6 });
            page.drawLine({ start: { x: tableX + colNo + colLabel, y: yTop }, end: { x: tableX + colNo + colLabel, y: yBottom }, thickness: 0.6 });
            // No
            page.drawText(noText, { x: tableX + 7, y: yTop - 18, size: 10, font });
            // Label
            drawLines(page, labelLines, tableX + colNo + 6, yTop - 14, 10, font, lineHeight);
            // Value
            drawLines(page, valueLineList, tableX + colNo + colLabel + 6, yTop - 14, 10, font, lineHeight);
            tableY = yBottom;
        };

        // Resolve pegawai names
        const getPegawaiById = (id) => window.pegawaiData?.find(p => p.id === id);
        const pegawaiPelaksana = getPegawaiById(spd.pegawaiId);
        const pejabatPK = getPegawaiById(spd.pejabatPembuatKomitmenId);

        drawRow(0, '1', 'Pejabat Pembuat Komitmen', pejabatPK ? `${pejabatPK.nama_pegawai || ''} / ${pejabatPK.nip || ''}` : '');
        drawRow(1, '2', 'Nama/NIP Pegawai yang melaksanakan perjalanan dinas', pegawaiPelaksana ? `${pegawaiPelaksana.nama_pegawai || ''} / ${pegawaiPelaksana.nip || ''}` : '');
        drawRow(2, '3', 'a. Pangkat dan Golongan\nb. Jabatan/Instansi\nc. Tingkat Biaya Perjalanan Dinas', `a. ${spd.pangkatGolongan || ''}\nb. ${spd.jabatanInstansi || ''}\nc. ${spd.tingkatBiaya || ''}`);
        drawRow(3, '4', 'Maksud Perjalanan Dinas', spd.maksudPerjalananDinas || '');
        drawRow(4, '5', 'Alat angkut yang dipergunakan', spd.alatAngkut || '');
        drawRow(5, '6', 'a. Tempat berangkat\nb. Tempat tujuan', `a. ${spd.tempatBerangkat || ''}\nb. ${spd.tempatTujuan || ''}`);
        drawRow(6, '7', 'a. Lamanya Perjalanan Dinas\nb. Tanggal berangkat\nc. Tanggal harus kembali/tiba di tempat baru', `a. ${spd.lamanyaPerjalanan || ''} hari\nb. ${formatDate(spd.tanggalBerangkat)}\nc. ${formatDate(spd.tanggalKembali)}`);

        // Pengikut row (No 8)
        const pengikutRowHeight = rowHeights[7];
        const yTopPengikut = tableY;
        const yBottomPengikut = tableY - pengikutRowHeight;
        page.drawRectangle({ x: tableX, y: yBottomPengikut, width: tableWidth, height: pengikutRowHeight, borderWidth: 0.6, borderColor: PDFLib.rgb(0,0,0) });
        page.drawLine({ start: { x: tableX + colNo, y: yTopPengikut }, end: { x: tableX + colNo, y: yBottomPengikut }, thickness: 0.6 });
        page.drawLine({ start: { x: tableX + colNo + colLabel, y: yTopPengikut }, end: { x: tableX + colNo + colLabel, y: yBottomPengikut }, thickness: 0.6 });
        page.drawText('8', { x: tableX + 7, y: yTopPengikut - 18, size: 10, font });
        const valueStartX = tableX + colNo + colLabel;
        const tanggalColWidth = Math.floor(colValue * 0.5);
        const ketColWidth = colValue - tanggalColWidth;
        const tanggalColX = valueStartX;
        const ketColX = valueStartX + tanggalColWidth;
        page.drawText('Pengikut : Nama', { x: tableX + colNo + 6, y: yTopPengikut - 14, size: 10, font });
        page.drawText('Tanggal Lahir', { x: tanggalColX + 6, y: yTopPengikut - 14, size: 10, font });
        page.drawText('Keterangan', { x: ketColX + 6, y: yTopPengikut - 14, size: 10, font });
        // separator line for header
        page.drawLine({ start: { x: tableX + colNo, y: yTopPengikut - 20 }, end: { x: tableX + tableWidth, y: yTopPengikut - 20 }, thickness: 0.6 });
        // vertical line inside pengikut value columns
        page.drawLine({ start: { x: ketColX, y: yTopPengikut }, end: { x: ketColX, y: yBottomPengikut }, thickness: 0.6 });
        // list pengikut (max 5 lines)
        const pengikutList = Array.isArray(spd.pengikut) ? spd.pengikut : [];
        const startYList = yTopPengikut - 34;
        const lineStep = 12;
        for (let i = 0; i < 2; i++) {
            const item = pengikutList[i];
            const lineY = startYList - i * lineStep;
            page.drawText(`${i + 1}.`, { x: tableX + colNo + 6, y: lineY, size: 10, font });
            if (item) {
                page.drawText(item.nama || '', { x: tableX + colNo + 24, y: lineY, size: 10, font });
                page.drawText(item.tanggalLahir ? formatDate(item.tanggalLahir) : '', { x: tanggalColX + 6, y: lineY, size: 10, font });
                page.drawText(item.keterangan || '', { x: ketColX + 6, y: lineY, size: 10, font });
            }
        }
        tableY = yBottomPengikut;

        const instansiTitle = toTitleCase(spd.pembebananInstansi || '');
        let instansiDisplay = instansiTitle;
        if (instansiDisplay) {
            // Normalize placement: line break after "Informatika," and "Kab. HST" after "Persandian"
            instansiDisplay = instansiDisplay.replace(/kab\.?\s*hst/gi, '').replace(/\s{2,}/g, ' ').trim();
            instansiDisplay = instansiDisplay.replace(/komunikasi,\s*/ig, 'Komunikasi, ');
            instansiDisplay = instansiDisplay.replace(/informatika,\s*/ig, 'Informatika, ');
            instansiDisplay = instansiDisplay.replace(/\s+statistik/ig, '\n    Statistik');
            if (/persandian/i.test(instansiDisplay)) {
                instansiDisplay = instansiDisplay.replace(/persandian/ig, 'Persandian Kab. HST');
            } else if (!/kab\.?\s*hst/i.test(instansiDisplay)) {
                instansiDisplay = `${instansiDisplay}\nKab. HST`;
            }
        }
        drawRow(8, '9', 'Pembebanan Anggaran\n a. Instansi\n b. Akun', `a. ${instansiDisplay}\nb. ${spd.pembebananAkun || ''}`);
        drawRow(9, '10', 'Keterangan lain - lain', '');

        // Footer
        const footerY = tableY - 28;
        const footerX = width - margin - 210;
        const dikeluarkanText = spd.dikeluarkanDi || '';
        const tanggalText = spd.tanggalDikeluarkan ? formatDate(spd.tanggalDikeluarkan) : '';
        const pejabatNama = pejabatPK?.nama_pegawai || '';
        const pejabatNip = pejabatPK?.nip || '';
        page.drawText('Dikeluarkan di', { x: footerX, y: footerY, size: 10, font });
        page.drawText(':', { x: footerX + 90, y: footerY, size: 10, font });
        page.drawText(dikeluarkanText || '....................', { x: footerX + 100, y: footerY, size: 10, font });
        page.drawText('Tanggal', { x: footerX, y: footerY - 14, size: 10, font });
        page.drawText(':', { x: footerX + 90, y: footerY - 14, size: 10, font });
        page.drawText(tanggalText || '....................', { x: footerX + 100, y: footerY - 14, size: 10, font });
        page.drawText('Pejabat Pembuat Komitmen', { x: footerX, y: footerY - 30, size: 10, font });
        page.drawText(pejabatNama || '................................', { x: footerX + 10, y: footerY - 80, size: 10, font });
        page.drawText(pejabatNip ? `NIP ${pejabatNip}` : 'NIP', { x: footerX + 10, y: footerY - 94, size: 10, font });
        // footnote removed

        const pdfBytes = await pdfDoc.save();
        const blob = new Blob([pdfBytes], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `SPD_${(spd.nomorSPD || 'SPD').replace(/\s+/g, '_')}_${Date.now()}.pdf`;
        link.click();
        URL.revokeObjectURL(url);

        document.body.removeChild(loadingMsg);
    } catch (error) {
        console.error('Error exporting SPD to PDF:', error);
        alert('Error saat export SPD: ' + error.message);
    }
}

async function deleteSPD(index) {
    if (!confirm('Apakah Anda yakin ingin menghapus data SPD ini?')) {
        return;
    }
    
    const spd = spdData[index];
    
    if (supabaseClient && spd.id) {
        try {
            const { error } = await supabaseClient
                .from('spd')
                .delete()
                .eq('id', spd.id);
            
            if (error) throw error;
            console.log('✓ Data SPD berhasil dihapus dari database!');
        } catch (error) {
            console.error('Error deleting SPD:', error);
            alert('Error menghapus data: ' + (error.message || 'Unknown error'));
            return;
        }
    }
    
    spdData.splice(index, 1);
    saveSPDToLocalStorage();
    applyFilterSPD();
}

function applyFilterSPD() {
    const searchTerm = document.getElementById('searchSPD')?.value.toLowerCase() || '';
    
    filteredSPDData = spdData.filter(item => {
        return item.nomorSPD?.toLowerCase().includes(searchTerm) ||
               String(item.nomorUrutSPD || '').toLowerCase().includes(searchTerm) ||
               item.tempatTujuan?.toLowerCase().includes(searchTerm) ||
               item.tujuan?.toLowerCase().includes(searchTerm) ||
               item.pegawaiId?.toLowerCase().includes(searchTerm);
    });
    
    console.log('Filter applied:', filteredSPDData.length, 'of', spdData.length, 'items');
    updateFilterResultCountSPD(filteredSPDData.length);
    renderSPDTable();
}

function resetFilterSPD() {
    const searchInput = document.getElementById('searchSPD');
    if (searchInput) searchInput.value = '';
    applyFilterSPD();
}

function updateFilterResultCountSPD(count) {
    const countElement = document.getElementById('filterResultCountSPD');
    if (countElement) {
        if (count === spdData.length) {
            countElement.textContent = `Menampilkan semua ${count} data`;
        } else {
            countElement.textContent = `Menampilkan ${count} dari ${spdData.length} data`;
        }
    }
}

// ===== Rincian Biaya Perjalanan Dinas (List + Form) =====
let rincianBiayaDraft = null;
let rincianBiayaData = [];
let editingRincianBiayaId = null;
let rincianBiayaInitialized = false;
const rincianBiayaListKey = 'rincianBiayaData';

const getRincianKategoriOptions = () => {
    const items = Array.isArray(akomodasiData) ? akomodasiData : [];
    const labels = items
        .map(item => item.jenisAkomodasi || item.jenis_akomodasi || '')
        .map(label => label.trim())
        .filter(Boolean);
    const unique = Array.from(new Set(labels)).sort((a, b) => a.localeCompare(b, 'id-ID'));
    return unique;
};

function formatRincianCurrency(value) {
    if (!value || value === 0) return 'Rp 0';
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value);
}

function parseRincianNumber(value) {
    const raw = (value || '').toString().trim();
    if (!raw) return 0;
    const normalized = raw.replace(/[^\d,.-]/g, '');
    if (!normalized) return 0;

    // Handle formats like "1.680.000,50" or "1,680,000.50"
    if (normalized.includes(',') && normalized.includes('.')) {
        const noThousands = normalized.replace(/\./g, '').replace(',', '.');
        const parsed = parseFloat(noThousands);
        return Number.isFinite(parsed) ? parsed : 0;
    }

    // Handle Indonesian thousand separators like "1.680.000"
    const dotParts = normalized.split('.');
    if (dotParts.length > 1 && dotParts[dotParts.length - 1].length === 3) {
        const parsed = parseFloat(normalized.replace(/\./g, ''));
        return Number.isFinite(parsed) ? parsed : 0;
    }

    // Handle comma decimal "1680,5"
    const parsed = parseFloat(normalized.replace(',', '.'));
    return Number.isFinite(parsed) ? parsed : 0;
}

function formatRincianDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return dateString;
    return date.toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' });
}

function toTerbilang(value) {
    const angka = Math.max(0, Math.round(value || 0));
    if (angka === 0) return 'Nol Rupiah';
    const satuan = ['', 'Satu', 'Dua', 'Tiga', 'Empat', 'Lima', 'Enam', 'Tujuh', 'Delapan', 'Sembilan', 'Sepuluh', 'Sebelas'];
    const terbilang = (n) => {
        if (n < 12) return satuan[n];
        if (n < 20) return `${terbilang(n - 10)} Belas`;
        if (n < 100) return `${terbilang(Math.floor(n / 10))} Puluh ${terbilang(n % 10)}`;
        if (n < 200) return `Seratus ${terbilang(n - 100)}`;
        if (n < 1000) return `${terbilang(Math.floor(n / 100))} Ratus ${terbilang(n % 100)}`;
        if (n < 2000) return `Seribu ${terbilang(n - 1000)}`;
        if (n < 1000000) return `${terbilang(Math.floor(n / 1000))} Ribu ${terbilang(n % 1000)}`;
        if (n < 1000000000) return `${terbilang(Math.floor(n / 1000000))} Juta ${terbilang(n % 1000000)}`;
        if (n < 1000000000000) return `${terbilang(Math.floor(n / 1000000000))} Miliar ${terbilang(n % 1000000000)}`;
        return `${terbilang(Math.floor(n / 1000000000000))} Triliun ${terbilang(n % 1000000000000)}`;
    };
    return `${terbilang(angka).replace(/\s+/g, ' ').trim()} Rupiah`;
}

function getPegawaiNameById(pegawaiId) {
    if (!pegawaiId) return '';
    const found = (pegawaiData || []).find(item => item.id === pegawaiId);
    if (found) {
        return found.nama_pegawai || found.namaPegawai || found.nama || '';
    }
    const stored = localStorage.getItem('pegawaiData');
    if (stored) {
        try {
            const parsed = JSON.parse(stored);
            const localItem = parsed.find(item => item.id === pegawaiId);
            return localItem?.nama_pegawai || localItem?.namaPegawai || localItem?.nama || '';
        } catch (e) {
            console.warn('Error parsing pegawai data for rincian biaya:', e);
        }
    }
    return '';
}

function getPegawaiById(pegawaiId) {
    if (!pegawaiId) return null;
    return (pegawaiData || []).find(item => item.id === pegawaiId) || null;
}

async function loadPegawaiDataForRincian() {
    const startTime = performance.now();
    if (!supabaseClient) return;
    if (Array.isArray(pegawaiData) && pegawaiData.length > 0) {
        const duration = ((performance.now() - startTime) / 1000).toFixed(3);
        console.log(`⚡ [Pegawai] Data sudah di-cache (${pegawaiData.length} records) - ${duration}s`);
        return;
    }
    try {
        const { data, error } = await supabaseClient
            .from('pegawai')
            .select('*')
            .order('created_at', { ascending: false });
        if (error) throw error;
        if (data) {
            pegawaiData = data;
        }
        const duration = ((performance.now() - startTime) / 1000).toFixed(3);
        console.log(`📊 [Pegawai] Load dari database: ${duration}s (${pegawaiData.length} records)`);
    } catch (error) {
        console.error('Error loading pegawai data for rincian biaya:', error);
    }
}

async function loadAkomodasiDataForRincian() {
    if (Array.isArray(akomodasiData) && akomodasiData.length > 0) return;
    if (supabaseClient) {
        try {
            const { data, error } = await supabaseClient
                .from('akomodasi')
                .select('*')
                .order('jenis_akomodasi', { ascending: true });
            if (error) throw error;
            if (data) {
                akomodasiData = data.map(item => ({
                    id: item.id,
                    jenisAkomodasi: item.jenis_akomodasi,
                    keterangan: item.keterangan,
                    created_at: item.created_at,
                    updated_at: item.updated_at
                }));
                return;
            }
        } catch (error) {
            console.error('Error loading akomodasi data for rincian biaya:', error);
        }
    }
    const stored = localStorage.getItem('akomodasiData');
    if (stored) {
        try {
            akomodasiData = JSON.parse(stored);
        } catch (e) {
            console.warn('Error parsing akomodasi data for rincian biaya:', e);
            akomodasiData = [];
        }
    } else {
        akomodasiData = [];
    }
}

async function loadPenandatanganDataForRincian() {
    const startTime = performance.now();
    if (Array.isArray(penandatanganData) && penandatanganData.length > 0) {
        const duration = ((performance.now() - startTime) / 1000).toFixed(3);
        console.log(`⚡ [Penandatangan] Data sudah di-cache (${penandatanganData.length} records) - ${duration}s`);
        return;
    }
    if (supabaseClient) {
        try {
            const { data, error } = await supabaseClient
                .from('penandatangan')
                .select('*')
                .order('created_at', { ascending: true });
            if (error) throw error;
            if (data) {
                penandatanganData = data.map(item => ({
                    id: item.id,
                    pegawaiId: item.pegawai_id,
                    namaPenandatangan: item.nama_penandatangan,
                    jabatanPenandatangan: item.jabatan_penandatangan,
                    nipPenandatangan: item.nip_penandatangan,
                    golonganPenandatangan: item.golongan,
                    keterangan: item.keterangan,
                    created_at: item.created_at,
                    updated_at: item.updated_at
                }));
                const duration = ((performance.now() - startTime) / 1000).toFixed(3);
                console.log(`📊 [Penandatangan] Load dari database: ${duration}s (${penandatanganData.length} records)`);
                return;
            }
        } catch (error) {
            console.error('Error loading penandatangan data for rincian biaya:', error);
        }
    }
    const stored = localStorage.getItem('penandatanganData');
    if (stored) {
        try {
            penandatanganData = JSON.parse(stored);
        } catch (e) {
            console.warn('Error parsing penandatangan data for rincian biaya:', e);
            penandatanganData = [];
        }
    } else {
        penandatanganData = [];
    }
}

function buildKategoriOptions(selected = '') {
    const options = ['<option value="">Pilih Kategori</option>'];
    const kategoriList = getRincianKategoriOptions();
    if (kategoriList.length === 0) {
        options.push('<option value="" disabled>(Belum ada data akomodasi)</option>');
    } else {
        kategoriList.forEach(label => {
            const isSelected = label === selected ? 'selected' : '';
            options.push(`<option value="${label}" ${isSelected}>${label}</option>`);
        });
    }
    return options.join('');
}

function getDefaultSatuan(kategori) {
    return '';
}

function renderRincianBiayaTable() {
    const tbody = document.getElementById('rincianBiayaTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    const items = Array.isArray(rincianBiayaDraft?.items) ? rincianBiayaDraft.items : [];
    if (items.length === 0) {
        addRincianBiayaRow();
        return;
    }
    items.forEach((item, index) => {
        const row = createRincianBiayaRow(item, index);
        tbody.appendChild(row);
    });
    updateRincianRowNumbers();
    updateRincianSummary();
}

function createRincianBiayaRow(item = {}, index = 0) {
    const tr = document.createElement('tr');
    tr.dataset.rincianRow = 'true';
    tr.innerHTML = `
        <td class="rincian-no">${index + 1}</td>
        <td><select class="form-input rincian-field rincian-kategori" data-field="kategori"></select></td>
        <td><input type="text" class="form-input rincian-field rincian-satuan" data-field="satuan" placeholder="Satuan"></td>
        <td><input type="number" class="form-input rincian-field rincian-qty" data-field="qty" min="0" step="1"></td>
        <td><input type="number" class="form-input rincian-field rincian-tarif" data-field="tarif" min="0" step="1"></td>
        <td><input type="text" class="form-input rincian-field rincian-subtotal" data-field="subtotal" readonly></td>
        <td><input type="text" class="form-input rincian-field rincian-keterangan" data-field="keterangan" placeholder="Opsional"></td>
        <td>
            <button type="button" class="btn-icon btn-danger rincian-remove" title="Hapus baris">
                <i class="fas fa-times"></i>
            </button>
        </td>
    `;

    const kategoriSelect = tr.querySelector('.rincian-kategori');
    const satuanInput = tr.querySelector('.rincian-satuan');
    const qtyInput = tr.querySelector('.rincian-qty');
    const tarifInput = tr.querySelector('.rincian-tarif');
    const keteranganInput = tr.querySelector('.rincian-keterangan');

    kategoriSelect.innerHTML = buildKategoriOptions(item.kategori);
    satuanInput.value = item.satuan || getDefaultSatuan(item.kategori);
    qtyInput.value = item.qty || '';
    tarifInput.value = item.tarif || '';
    keteranganInput.value = item.keterangan || '';

    updateRincianRowSubtotal(tr);
    return tr;
}

function addRincianBiayaRow(item = {}) {
    const tbody = document.getElementById('rincianBiayaTableBody');
    if (!tbody) return;
    const emptyRow = tbody.querySelector('.rincian-empty');
    if (emptyRow) emptyRow.remove();
    const row = createRincianBiayaRow(item, tbody.children.length);
    tbody.appendChild(row);
    updateRincianRowNumbers();
    updateRincianSummary();
}

function updateRincianRowNumbers() {
    const rows = document.querySelectorAll('#rincianBiayaTableBody tr[data-rincian-row="true"], #rincianBiayaTableBody tr[data-rincian-row]');
    rows.forEach((row, index) => {
        const noCell = row.querySelector('.rincian-no');
        if (noCell) noCell.textContent = index + 1;
    });
}

function updateRincianRowSubtotal(row) {
    const qty = parseRincianNumber(row.querySelector('.rincian-qty')?.value);
    const tarif = parseRincianNumber(row.querySelector('.rincian-tarif')?.value);
    const subtotal = qty * tarif;
    const subtotalInput = row.querySelector('.rincian-subtotal');
    if (subtotalInput) {
        subtotalInput.value = formatRincianCurrency(subtotal);
        subtotalInput.dataset.raw = subtotal.toString();
    }
}

function updateRincianSummary() {
    const subtotalInputs = document.querySelectorAll('#rincianBiayaTableBody .rincian-subtotal');
    const total = Array.from(subtotalInputs).reduce((sum, input) => {
        const raw = parseRincianNumber(input.dataset.raw);
        return sum + raw;
    }, 0);
    const totalInput = document.getElementById('rincianTotal');
    const terbilangInput = document.getElementById('rincianTerbilang');
    if (totalInput) totalInput.value = formatRincianCurrency(total);
    if (terbilangInput) terbilangInput.value = toTerbilang(total);
    applyTotalAutoFields(total);
}

function setInputValueAuto(input, value) {
    if (!input) return;
    if (input.dataset.manual === 'true') return;
    input.value = value;
}

function applyTotalAutoFields(totalValue) {
    const formatted = formatRincianCurrency(totalValue);
    setInputValueAuto(document.getElementById('rincianTelahDibayar'), formatted);
    setInputValueAuto(document.getElementById('rincianTelahMenerima'), formatted);
    setInputValueAuto(document.getElementById('rincianDitetapkan'), formatted);
    setInputValueAuto(document.getElementById('rincianSisa'), formatted);
}

function applyPegawaiAutoFields(pegawaiId) {
    const pegawai = getPegawaiById(pegawaiId);
    if (!pegawai) return;
    const penerimaNama = document.getElementById('rincianPenerimaNama');
    const penerimaNip = document.getElementById('rincianPenerimaNip');
    const pegawaiNip = document.getElementById('rincianNipPegawai');
    setInputValueAuto(penerimaNama, pegawai.nama_pegawai || pegawai.namaPegawai || pegawai.nama || '');
    setInputValueAuto(penerimaNip, pegawai.nip || pegawai.nip_pegawai || '');
    setInputValueAuto(pegawaiNip, pegawai.nip || pegawai.nip_pegawai || '');
}

function applyBendaharaAutoFields() {
    if (!Array.isArray(pegawaiData) || pegawaiData.length === 0) return;
    const bendahara = pegawaiData.find(item => {
        const jabatan = (item.jabatan_dinas || item.jabatanDinas || '').toString().toLowerCase();
        return jabatan.includes('bendahara');
    });
    if (!bendahara) return;
    const bendaharaNama = document.getElementById('rincianBendaharaNama');
    const bendaharaNip = document.getElementById('rincianBendaharaNip');
    setInputValueAuto(bendaharaNama, bendahara.nama_pegawai || bendahara.namaPegawai || bendahara.nama || '');
    setInputValueAuto(bendaharaNip, bendahara.nip || bendahara.nip_pegawai || '');
}

function applyPenggunaAnggaranAutoFields() {
    if (!Array.isArray(penandatanganData) || penandatanganData.length === 0) return;
    const kandidat = penandatanganData.find(item => (item.jabatanPenandatangan || '').toLowerCase().includes('pengguna anggaran')) || penandatanganData[0];
    if (!kandidat) return;
    const paNama = document.getElementById('rincianPenggunaAnggaranNama');
    const paNip = document.getElementById('rincianPenggunaAnggaranNip');
    setInputValueAuto(paNama, kandidat.namaPenandatangan || '');
    setInputValueAuto(paNip, kandidat.nipPenandatangan || '');
}

function collectRincianItems() {
    const rows = document.querySelectorAll('#rincianBiayaTableBody tr[data-rincian-row="true"], #rincianBiayaTableBody tr[data-rincian-row]');
    return Array.from(rows).map(row => {
        const kategori = row.querySelector('.rincian-kategori')?.value || '';
        const satuan = row.querySelector('.rincian-satuan')?.value || '';
        const qty = parseRincianNumber(row.querySelector('.rincian-qty')?.value);
        const tarif = parseRincianNumber(row.querySelector('.rincian-tarif')?.value);
        const keterangan = row.querySelector('.rincian-keterangan')?.value || '';
        return {
            kategori,
            satuan,
            qty,
            tarif,
            subtotal: qty * tarif,
            keterangan
        };
    }).filter(item => item.kategori || item.qty || item.tarif || item.keterangan);
}

function collectRincianPayment() {
    return {
        telahDibayar: document.getElementById('rincianTelahDibayar')?.value || '',
        telahMenerima: document.getElementById('rincianTelahMenerima')?.value || '',
        bendaharaNama: document.getElementById('rincianBendaharaNama')?.value || '',
        bendaharaNip: document.getElementById('rincianBendaharaNip')?.value || '',
        penerimaNama: document.getElementById('rincianPenerimaNama')?.value || '',
        penerimaNip: document.getElementById('rincianPenerimaNip')?.value || '',
        ditetapkan: document.getElementById('rincianDitetapkan')?.value || '',
        dibayarSemula: document.getElementById('rincianDibayarSemula')?.value || '',
        sisa: document.getElementById('rincianSisa')?.value || '',
        penggunaAnggaranNama: document.getElementById('rincianPenggunaAnggaranNama')?.value || '',
        penggunaAnggaranNip: document.getElementById('rincianPenggunaAnggaranNip')?.value || ''
    };
}

function syncRincianBiayaDraft() {
    const header = {
        spdId: document.getElementById('rincianSpdId')?.value || '',
        tanggal: document.getElementById('rincianTanggal')?.value || '',
        namaPegawai: document.getElementById('rincianNamaPegawai')?.value || '',
        nipPegawai: document.getElementById('rincianNipPegawai')?.value || '',
        tujuanTanggal: document.getElementById('rincianTujuanTanggal')?.value || ''
    };
    rincianBiayaDraft = {
        header,
        items: collectRincianItems(),
        payment: collectRincianPayment(),
        summary: {
            total: parseRincianNumber(document.getElementById('rincianTotal')?.value),
            terbilang: document.getElementById('rincianTerbilang')?.value || ''
        }
    };
}

function resetRincianBiayaDraft() {
    rincianBiayaDraft = { header: {}, items: [], payment: {}, summary: {} };
    renderRincianHeader();
    renderRincianPayment();
    renderRincianBiayaTable();
    updateRincianSummary();
}

function renderRincianHeader() {
    const header = rincianBiayaDraft?.header || {};
    const spdSelect = document.getElementById('rincianSpdId');
    if (spdSelect) spdSelect.value = header.spdId || '';
    const tanggalInput = document.getElementById('rincianTanggal');
    const namaInput = document.getElementById('rincianNamaPegawai');
    const nipInput = document.getElementById('rincianNipPegawai');
    const tujuanInput = document.getElementById('rincianTujuanTanggal');
    if (tanggalInput) tanggalInput.value = header.tanggal || '';
    if (namaInput) namaInput.value = header.namaPegawai || '';
    if (nipInput) nipInput.value = header.nipPegawai || '';
    if (tujuanInput) tujuanInput.value = header.tujuanTanggal || '';
}

function renderRincianPayment() {
    const payment = rincianBiayaDraft?.payment || {};
    const fieldMap = {
        rincianTelahDibayar: payment.telahDibayar,
        rincianTelahMenerima: payment.telahMenerima,
        rincianBendaharaNama: payment.bendaharaNama,
        rincianBendaharaNip: payment.bendaharaNip,
        rincianPenerimaNama: payment.penerimaNama,
        rincianPenerimaNip: payment.penerimaNip,
        rincianDitetapkan: payment.ditetapkan,
        rincianDibayarSemula: payment.dibayarSemula,
        rincianSisa: payment.sisa,
        rincianPenggunaAnggaranNama: payment.penggunaAnggaranNama,
        rincianPenggunaAnggaranNip: payment.penggunaAnggaranNip
    };
    Object.keys(fieldMap).forEach((id) => {
        const input = document.getElementById(id);
        if (input) input.value = fieldMap[id] || '';
    });
}

async function loadRincianBiayaList() {
    if (supabaseClient) {
        try {
            const { data, error } = await supabaseClient
                .from('rincian_biaya')
                .select('*')
                .order('created_at', { ascending: false });
            if (error) throw error;
            if (data) {
                rincianBiayaData = data.map(item => {
                    const summary = item.summary || {};
                    let total = summary.total || 0;
                    
                    // If total is missing or 0, try to calculate from items
                    if (!total || total === 0) {
                        const items = item.items || [];
                        total = items.reduce((sum, row) => {
                            const qty = typeof row.qty === 'number' ? row.qty : parseRincianNumber(row.qty || 0);
                            const tarif = typeof row.tarif === 'number' ? row.tarif : parseRincianNumber(row.tarif || 0);
                            const subtotal = typeof row.subtotal === 'number' ? row.subtotal : (qty * tarif);
                            return sum + (Number.isFinite(subtotal) ? subtotal : 0);
                        }, 0);
                    }
                    
                    // Ensure total is a valid number
                    if (typeof total === 'string') {
                        if (typeof parseRincianNumber === 'function') {
                            total = parseRincianNumber(total);
                        } else {
                            total = parseFloat(total.replace(/[^\d.,]/g, '').replace(/\./g, '').replace(',', '.')) || 0;
                        }
                    } else if (typeof total !== 'number') {
                        total = 0;
                    }
                    
                    if (isNaN(total) || !isFinite(total) || total < 0) {
                        total = 0;
                    }
                    
                    return {
                        id: item.id,
                        header: {
                            spdId: item.spd_id,
                            spdNomor: item.spd_nomor,
                            tanggal: item.tanggal,
                            namaPegawai: item.nama_pegawai,
                            nipPegawai: item.nip_pegawai,
                            tujuanTanggal: item.tujuan_tanggal
                        },
                        items: item.items || [],
                        payment: item.payment || {},
                        summary: {
                            ...summary,
                            total: Math.round(total)
                        },
                        created_at: item.created_at,
                        updated_at: item.updated_at
                    };
                });
            }
        } catch (error) {
            console.error('Error loading rincian biaya data:', error);
            loadRincianBiayaListFromLocalStorage();
        }
    } else {
        loadRincianBiayaListFromLocalStorage();
    }
    renderRincianBiayaList();
}

function loadRincianBiayaListFromLocalStorage() {
    const stored = localStorage.getItem(rincianBiayaListKey);
    if (stored) {
        try {
            rincianBiayaData = JSON.parse(stored);
        } catch (e) {
            console.warn('Error parsing rincian biaya list:', e);
            rincianBiayaData = [];
        }
    } else {
        rincianBiayaData = [];
    }
}

function saveRincianBiayaList() {
    localStorage.setItem(rincianBiayaListKey, JSON.stringify(rincianBiayaData));
}

function renderRincianBiayaList() {
    const tbody = document.getElementById('tableRincianBiayaBody');
    if (!tbody) return;
    if (!Array.isArray(rincianBiayaData) || rincianBiayaData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center">Tidak ada data rincian biaya</td></tr>';
        return;
    }

    tbody.innerHTML = rincianBiayaData.map((item, index) => {
        const header = item.header || {};
        const items = Array.isArray(item.items) ? item.items : [];
        const totalFromItems = items.reduce((sum, row) => {
            const qty = parseRincianNumber(row.qty);
            const tarif = parseRincianNumber(row.tarif);
            const subtotalRaw = Number.isFinite(row.subtotal) ? row.subtotal : parseRincianNumber(row.subtotal);
            const subtotal = subtotalRaw || (qty * tarif);
            return sum + (Number.isFinite(subtotal) ? subtotal : 0);
        }, 0);
        const total = totalFromItems || parseRincianNumber(item.summary?.total) || 0;
        return `
        <tr>
            <td>${index + 1}</td>
            <td>${header.spdNomor || '-'}</td>
            <td>${header.tanggal || '-'}</td>
            <td>${header.namaPegawai || '-'}</td>
            <td>${header.tujuanTanggal || '-'}</td>
            <td>${formatRincianCurrency(total)}</td>
            <td>
                <div class="table-actions">
                    <button class="btn-icon btn-edit" onclick="editRincianBiaya(${index})" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon btn-print" onclick="cetakRincianBiaya(${index})" title="Cetak PDF">
                        <i class="fas fa-print"></i>
                    </button>
                    <button class="btn-icon btn-delete" onclick="deleteRincianBiaya(${index})" title="Hapus">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `;
    }).join('');
}

function ensureRincianSourceData() {
    if (!Array.isArray(spdData) || spdData.length === 0) {
        loadSPDFromLocalStorage();
    }
}

async function loadSPDDataForRincian() {
    const startTime = performance.now();
    if (!supabaseClient) {
        ensureRincianSourceData();
        return;
    }
    if (Array.isArray(spdData) && spdData.length > 0) {
        const duration = ((performance.now() - startTime) / 1000).toFixed(3);
        console.log(`⚡ [SPD] Data sudah di-cache (${spdData.length} records) - ${duration}s`);
        return;
    }
    try {
        const { data, error } = await supabaseClient
            .from('spd')
            .select('*')
            .order('created_at', { ascending: false });
        if (error) throw error;
        if (data) {
            spdData = data.map(item => ({
                id: item.id,
                lembarKe: item.lembar_ke,
                kodeNo: item.kode_no,
                nomorSPD: item.nomor_spd,
                nomorUrutSPD: item.nomor_urut_spd,
                pejabatPembuatKomitmenId: item.pejabat_pembuat_komitmen_id || item.pejabat_pembuat_komitmen,
                pegawaiId: item.pegawai_id,
                pangkatGolongan: item.pangkat_golongan,
                jabatanInstansi: item.jabatan_instansi,
                tingkatBiaya: item.tingkat_biaya,
                maksudPerjalananDinas: item.maksud_perjalanan_dinas,
                alatAngkut: item.alat_angkut,
                tempatBerangkat: item.tempat_berangkat,
                tempatTujuan: item.tempat_tujuan,
                lamanyaPerjalanan: item.lamanya_perjalanan,
                tanggalBerangkat: item.tanggal_berangkat,
                tanggalKembali: item.tanggal_kembali,
                pengikut: item.pengikut || [],
                pembebananInstansi: item.pembebanan_instansi,
                pembebananAkun: item.pembebanan_akun,
                dikeluarkanDi: item.dikeluarkan_di,
                tanggalDikeluarkan: item.tanggal_dikeluarkan,
                created_at: item.created_at,
                updated_at: item.updated_at
            }));
        }
        const duration = ((performance.now() - startTime) / 1000).toFixed(3);
        console.log(`📊 [SPD] Load dari database: ${duration}s (${spdData.length} records)`);
    } catch (error) {
        console.error('Error loading SPD data for rincian biaya:', error);
        ensureRincianSourceData();
    }
}


function populateRincianSpdOptions() {
    const select = document.getElementById('rincianSpdId');
    if (!select) return;
    select.innerHTML = '<option value="">Pilih Nomor SPD</option>';
    spdData.forEach(item => {
        const pegawaiName = getPegawaiNameById(item.pegawaiId);
        const label = `${item.nomorSPD || 'SPD'}${pegawaiName ? ` - ${pegawaiName}` : ''}`;
        const option = document.createElement('option');
        option.value = item.id || item.nomorSPD || '';
        option.textContent = label;
        select.appendChild(option);
    });
}

function applyRincianFromSPD(spdId) {
    const spd = spdData.find(item => item.id === spdId) || spdData.find(item => item.nomorSPD === spdId);
    if (!spd) return;
    const tanggal = spd.tanggalDikeluarkan || spd.tanggalBerangkat || spd.created_at || '';
    const namaPegawai = getPegawaiNameById(spd.pegawaiId);
    const tanggalBerangkat = formatRincianDate(spd.tanggalBerangkat);
    const tanggalKembali = formatRincianDate(spd.tanggalKembali);
    const tujuan = spd.tempatTujuan || '';
    const tujuanTanggal = [tujuan, tanggalBerangkat && tanggalKembali ? `${tanggalBerangkat} s.d. ${tanggalKembali}` : tanggalBerangkat || tanggalKembali].filter(Boolean).join(' | ');

    const tanggalInput = document.getElementById('rincianTanggal');
    const namaInput = document.getElementById('rincianNamaPegawai');
    const tujuanInput = document.getElementById('rincianTujuanTanggal');
    if (tanggalInput) tanggalInput.value = formatRincianDate(tanggal);
    if (namaInput) namaInput.value = namaPegawai;
    if (tujuanInput) tujuanInput.value = tujuanTanggal;

    applyPegawaiAutoFields(spd.pegawaiId);
}

async function showFormRincianBiaya(index = null) {
    const modal = document.getElementById('formRincianBiayaModal');
    const form = document.getElementById('formRincianBiaya');
    const formTitle = document.getElementById('formRincianBiayaTitle');
    if (!modal || !form) return;

    await loadSPDDataForRincian();
    await loadPegawaiDataForRincian();
    await loadAkomodasiDataForRincian();
    await loadPenandatanganDataForRincian();
    populateRincianSpdOptions();

    editingRincianBiayaId = index;
    if (index !== null && rincianBiayaData[index]) {
        formTitle.textContent = 'Edit Rincian Biaya';
        rincianBiayaDraft = JSON.parse(JSON.stringify(rincianBiayaData[index]));
        renderRincianHeader();
        renderRincianPayment();
        renderRincianBiayaTable();
        updateRincianSummary();
        if (rincianBiayaDraft?.header?.spdId) {
            applyRincianFromSPD(rincianBiayaDraft.header.spdId);
        }
    } else {
        formTitle.textContent = 'Tambah Rincian Biaya';
        form.reset();
        resetRincianBiayaDraft();
    }

    applyBendaharaAutoFields();
    applyPenggunaAnggaranAutoFields();

    modal.style.display = 'flex';
}

function closeFormRincianBiaya() {
    const modal = document.getElementById('formRincianBiayaModal');
    if (modal) modal.style.display = 'none';
}

function saveRincianBiaya() {
    syncRincianBiayaDraft();
    const spd = spdData.find(item => item.id === rincianBiayaDraft.header.spdId) || spdData.find(item => item.nomorSPD === rincianBiayaDraft.header.spdId);
    const spdNomor = spd?.nomorSPD || '';
    const payload = {
        spd_id: rincianBiayaDraft.header.spdId || null,
        spd_nomor: spdNomor || null,
        tanggal: rincianBiayaDraft.header.tanggal || null,
        nama_pegawai: rincianBiayaDraft.header.namaPegawai || null,
        nip_pegawai: rincianBiayaDraft.header.nipPegawai || null,
        tujuan_tanggal: rincianBiayaDraft.header.tujuanTanggal || null,
        items: rincianBiayaDraft.items || [],
        payment: rincianBiayaDraft.payment || {},
        summary: rincianBiayaDraft.summary || {}
    };

    const saveLocalRecord = () => {
        const record = {
            id: editingRincianBiayaId !== null && rincianBiayaData[editingRincianBiayaId]
                ? rincianBiayaData[editingRincianBiayaId].id
                : Date.now().toString(),
            header: {
                ...rincianBiayaDraft.header,
                spdNomor
            },
            items: rincianBiayaDraft.items || [],
            payment: rincianBiayaDraft.payment || {},
            summary: rincianBiayaDraft.summary || {},
            created_at: editingRincianBiayaId !== null && rincianBiayaData[editingRincianBiayaId]
                ? rincianBiayaData[editingRincianBiayaId].created_at
                : new Date().toISOString(),
            updated_at: new Date().toISOString()
        };

        if (editingRincianBiayaId !== null && rincianBiayaData[editingRincianBiayaId]) {
            rincianBiayaData[editingRincianBiayaId] = record;
        } else {
            rincianBiayaData.push(record);
        }
        saveRincianBiayaList();
        renderRincianBiayaList();
        closeFormRincianBiaya();
    };

    if (supabaseClient) {
        const doSave = async () => {
            if (editingRincianBiayaId !== null && rincianBiayaData[editingRincianBiayaId]?.id) {
                const { data, error } = await supabaseClient
                    .from('rincian_biaya')
                    .update(payload)
                    .eq('id', rincianBiayaData[editingRincianBiayaId].id)
                    .select();
                if (error) throw error;
                if (data && data[0]) {
                    await loadRincianBiayaList();
                }
            } else {
                const { data, error } = await supabaseClient
                    .from('rincian_biaya')
                    .insert([payload])
                    .select();
                if (error) throw error;
                if (data && data[0]) {
                    await loadRincianBiayaList();
                }
            }
            closeFormRincianBiaya();
        };

        doSave().catch((error) => {
            console.error('Error saving rincian biaya:', error);
            alert('Error menyimpan ke database, disimpan ke localStorage.');
            saveLocalRecord();
        });
    } else {
        saveLocalRecord();
    }
}

function editRincianBiaya(index) {
    showFormRincianBiaya(index);
}

function deleteRincianBiaya(index) {
    if (!confirm('Hapus data rincian biaya ini?')) return;
    const record = rincianBiayaData[index];
    if (!record) return;

    if (supabaseClient && record.id) {
        supabaseClient
            .from('rincian_biaya')
            .delete()
            .eq('id', record.id)
            .then(({ error }) => {
                if (error) {
                    throw error;
                }
                rincianBiayaData.splice(index, 1);
                saveRincianBiayaList();
                renderRincianBiayaList();
            })
            .catch((error) => {
                console.error('Error deleting rincian biaya:', error);
                alert('Error menghapus data: ' + (error.message || 'Unknown error'));
            });
    } else {
        rincianBiayaData.splice(index, 1);
        saveRincianBiayaList();
        renderRincianBiayaList();
    }
}

async function cetakRincianBiaya(index) {
    if (index === undefined || index === null) {
        alert('Index tidak valid');
        return;
    }
    const record = rincianBiayaData[index];
    if (!record) {
        alert('Data rincian biaya tidak ditemukan');
        return;
    }

    try {
        if (typeof PDFLib === 'undefined') {
            alert('Library PDF belum dimuat. Silakan refresh halaman.');
            return;
        }

        const loadingMsg = document.createElement('div');
        loadingMsg.style.cssText = 'position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); background: rgba(0,0,0,0.8); color: white; padding: 20px; border-radius: 5px; z-index: 10000;';
        loadingMsg.textContent = '⏳ Memproses PDF Rincian Biaya...';
        document.body.appendChild(loadingMsg);

        const pdfDoc = await PDFLib.PDFDocument.create();
        const pageWidth = 612;
        const pageHeight = 936;
        const page = pdfDoc.addPage([pageWidth, pageHeight]);
        const { width, height } = page.getSize();
        const font = await pdfDoc.embedFont(PDFLib.StandardFonts.Helvetica);
        const fontBold = await pdfDoc.embedFont(PDFLib.StandardFonts.HelveticaBold);

        const wrapTextLines = (text, maxWidth, size = 10, textFont = font) => {
            const words = (text || '').toString().split(' ');
            const lines = [];
            let line = '';
            for (let i = 0; i < words.length; i++) {
                const testLine = line + (line ? ' ' : '') + words[i];
                const testWidth = textFont.widthOfTextAtSize(testLine, size);
                if (testWidth > maxWidth && line) {
                    lines.push(line);
                    line = words[i];
                } else {
                    line = testLine;
                }
            }
            if (line) lines.push(line);
            return lines;
        };
        const toLines = (text) => {
            if (Array.isArray(text)) return text.map(line => (line || '').toString().replace(/\r/g, ''));
            return (text || '').toString().split('\n').map(line => line.replace(/\r/g, ''));
        };
        const drawLines = (p, lines, x, y, size = 10, textFont = font, lineHeight = size * 1.3) => {
            lines.forEach((line, idx) => {
                const safeLine = (line || '').toString();
                if (safeLine) {
                    p.drawText(safeLine, { x, y: y - idx * lineHeight, size, font: textFont });
                }
            });
        };

        // Load master nama dinas (kop)
        let namaDinas = null;
        if (supabaseClient) {
            try {
                const { data, error } = await supabaseClient
                    .from('nama_dinas')
                    .select('*')
                    .order('created_at', { ascending: false })
                    .limit(1);
                if (!error && data && data[0]) {
                    namaDinas = data[0];
                }
            } catch (error) {
                console.error('Error loading nama dinas for rincian biaya:', error);
            }
        }
        if (!namaDinas) {
            loadNamaDinasFromLocalStorage();
            if (Array.isArray(namaDinasData) && namaDinasData.length > 0) {
                namaDinas = {
                    instansi: namaDinasData[0].instansi,
                    perangkat_daerah: namaDinasData[0].perangkatDaerah,
                    alamat: namaDinasData[0].alamat,
                    kota: namaDinasData[0].kota,
                    provinsi: namaDinasData[0].provinsi,
                    kode_pos: namaDinasData[0].kodePos,
                    telepon: namaDinasData[0].telepon,
                    faksimile: namaDinasData[0].faksimile,
                    laman: namaDinasData[0].laman,
                    email: namaDinasData[0].email
                };
            }
        }

        // Header (Kop) - reuse SPD style
        const margin = 40;
        let headerTop = height - 50;
        let logoWidth = 50;
        let logoHeight = 50;
        try {
            const logoBytes = await fetch('logo barabai.png').then(r => r.arrayBuffer());
            const logoImage = await pdfDoc.embedPng(logoBytes);
            page.drawImage(logoImage, {
                x: margin,
                y: headerTop - logoHeight,
                width: logoWidth,
                height: logoHeight
            });
        } catch (e) {
            // ignore logo if missing
        }

        const instansiText = (namaDinas?.instansi || 'PEMERINTAH KABUPATEN HULU SUNGAI TENGAH').toUpperCase();
        const perangkatTextRaw = (namaDinas?.perangkat_daerah || 'NAMA PERANGKAT DAERAH').toUpperCase();
        const perangkatText = perangkatTextRaw.replace('INFORMATIKA,', 'INFORMATIKA,\n');
        const instansiWidth = font.widthOfTextAtSize(instansiText, 15);
        page.drawText(instansiText, { x: (width - instansiWidth) / 2, y: headerTop - 12, size: 15, font });
        const perangkatLines = toLines(perangkatText);
        let perangkatY = headerTop - 32;
        perangkatLines.forEach(line => {
            const lineWidth = fontBold.widthOfTextAtSize(line, 16);
            page.drawText(line, { x: (width - lineWidth) / 2, y: perangkatY, size: 16, font: fontBold });
            perangkatY -= 18;
        });

        const alamatParts = [
            namaDinas?.alamat,
            namaDinas?.kota,
            namaDinas?.provinsi,
            namaDinas?.kode_pos ? `Kode Pos ${namaDinas.kode_pos}` : null
        ].filter(Boolean).join(', ');
        const kontakLine1 = [
            namaDinas?.telepon ? `Telepon ${namaDinas.telepon}` : null,
            namaDinas?.faksimile ? `Faksimile ${namaDinas.faksimile}` : null
        ].filter(Boolean).join(' , ');
        const kontakLine2 = [
            namaDinas?.laman ? `Laman ${namaDinas.laman}` : null,
            namaDinas?.email ? `Pos-el ${namaDinas.email}` : null
        ].filter(Boolean).join(' , ');

        let headerY = headerTop - 44 - (perangkatLines.length - 1) * 18;
        const alamatLines = wrapTextLines(alamatParts || 'Alamat ...', width - margin * 2, 11, font);
        alamatLines.forEach(line => {
            const lineWidth = font.widthOfTextAtSize(line, 11);
            page.drawText(line, { x: (width - lineWidth) / 2, y: headerY, size: 11, font });
            headerY -= 14;
        });
        const kontakLines = [
            ...(kontakLine1 ? [kontakLine1] : []),
            ...(kontakLine2 ? [kontakLine2] : [])
        ];
        kontakLines.forEach(line => {
            const lineWidth = font.widthOfTextAtSize(line, 11);
            page.drawText(line, { x: (width - lineWidth) / 2, y: headerY + 2, size: 11, font });
            headerY -= 12;
        });

        const lineY1 = headerY + 4;
        const lineY2 = lineY1 - 3;
        page.drawLine({ start: { x: margin, y: lineY1 }, end: { x: width - margin, y: lineY1 }, thickness: 0.6 });
        page.drawLine({ start: { x: margin, y: lineY2 }, end: { x: width - margin, y: lineY2 }, thickness: 2 });

        const titleText = 'RINCIAN BIAYA PERJALANAN DINAS';
        const titleWidth = fontBold.widthOfTextAtSize(titleText, 12);
        const titleY = lineY2 - 26;
        page.drawText(titleText, { x: (width - titleWidth) / 2, y: titleY, size: 12, font: fontBold });

        const header = record.header || {};
        let infoY = titleY - 22;
        page.drawText('SPD Nomor', { x: margin, y: infoY, size: 10, font });
        page.drawText(`: ${header.spdNomor || '-'}`, { x: margin + 90, y: infoY, size: 10, font });
        infoY -= 14;
        page.drawText('Tanggal', { x: margin, y: infoY, size: 10, font });
        page.drawText(`: ${header.tanggal || '-'}`, { x: margin + 90, y: infoY, size: 10, font });

        // Table layout
        const tableX = margin;
        let tableY = infoY - 18;
        const tableWidth = width - margin * 2;
        const colNo = 24;
        const colJumlah = 120;
        const colKet = 90;
        const colUraian = tableWidth - colNo - colJumlah - colKet;
        const lineHeight = 12;

        const drawRow = (noText, uraianLines, jumlahText, ketText, isHeader = false, rowHeightOverride = null) => {
            const uraianList = Array.isArray(uraianLines) ? uraianLines : wrapTextLines(uraianLines, colUraian - 10, 10, font);
            const ketList = Array.isArray(ketText) ? ketText : wrapTextLines(ketText || '', colKet - 8, 10, font);
            const jumlahLines = jumlahText ? wrapTextLines(jumlahText, colJumlah - 8, 10, font) : [''];
            const maxLines = Math.max(uraianList.length, ketList.length, jumlahLines.length, 1);
            const rowHeight = rowHeightOverride || Math.max(20, 10 + maxLines * lineHeight);
            const yTop = tableY;
            const yBottom = tableY - rowHeight;
            page.drawRectangle({ x: tableX, y: yBottom, width: tableWidth, height: rowHeight, borderWidth: 0.6, borderColor: PDFLib.rgb(0, 0, 0) });
            page.drawLine({ start: { x: tableX + colNo, y: yTop }, end: { x: tableX + colNo, y: yBottom }, thickness: 0.6 });
            page.drawLine({ start: { x: tableX + colNo + colUraian, y: yTop }, end: { x: tableX + colNo + colUraian, y: yBottom }, thickness: 0.6 });
            page.drawLine({ start: { x: tableX + colNo + colUraian + colJumlah, y: yTop }, end: { x: tableX + colNo + colUraian + colJumlah, y: yBottom }, thickness: 0.6 });

            if (isHeader) {
                const headerY = yTop - 14;
                const drawCentered = (text, startX, width) => {
                    const textWidth = fontBold.widthOfTextAtSize(text, 10);
                    const centerX = startX + (width - textWidth) / 2;
                    page.drawText(text, { x: centerX, y: headerY, size: 10, font: fontBold });
                };
                drawCentered('No', tableX, colNo);
                drawCentered('Perincian Biaya', tableX + colNo, colUraian);
                drawCentered('Jumlah', tableX + colNo + colUraian, colJumlah);
                drawCentered('Ket', tableX + colNo + colUraian + colJumlah, colKet);
            } else {
                page.drawText(noText || '', { x: tableX + 6, y: yTop - 14, size: 10, font });
                drawLines(page, uraianList, tableX + colNo + 6, yTop - 14, 10, font, lineHeight);
                if (jumlahText) {
                    jumlahLines.forEach((line, idx) => {
                        const amountWidth = font.widthOfTextAtSize(line, 10);
                        const amountX = tableX + colNo + colUraian + colJumlah - 6 - amountWidth;
                        page.drawText(line, { x: amountX, y: yTop - 14 - idx * lineHeight, size: 10, font });
                    });
                }
                drawLines(page, ketList, tableX + colNo + colUraian + colJumlah + 6, yTop - 14, 10, font, lineHeight);
            }
            tableY = yBottom;
        };

        drawRow('', '', '', '', true, 24);

        const items = Array.isArray(record.items) ? record.items : [];
        const totalFromItems = items.reduce((sum, item) => {
            const qty = parseRincianNumber(item.qty);
            const tarif = parseRincianNumber(item.tarif);
            const subtotalRaw = Number.isFinite(item.subtotal) ? item.subtotal : parseRincianNumber(item.subtotal);
            const subtotal = subtotalRaw || (qty * tarif);
            return sum + (Number.isFinite(subtotal) ? subtotal : 0);
        }, 0);

        items.forEach((item, idx) => {
            const lines = [];
            if (item.kategori) {
                lines.push(item.kategori);
            }
            const qty = parseRincianNumber(item.qty);
            const tarif = parseRincianNumber(item.tarif);
            const satuan = item.satuan || '';
            let detailLine = '';
            if (qty && tarif) {
                detailLine = `${qty} x ${satuan || 'satuan'} x ${formatRincianCurrency(tarif)}`;
            } else if (item.keterangan) {
                detailLine = item.keterangan;
            }
            if (detailLine) {
                lines.push(detailLine);
            }
            const uraianLines = lines.flatMap(line => wrapTextLines(line, colUraian - 10, 10, font));
            const subtotalRaw = Number.isFinite(item.subtotal) ? item.subtotal : parseRincianNumber(item.subtotal);
            const subtotal = subtotalRaw || (qty * tarif);
            const jumlahText = subtotal ? formatRincianCurrency(subtotal) : '';
            drawRow(String(idx + 1), uraianLines, jumlahText, item.keterangan || '', false);
        });

        const totalValue = totalFromItems || record.summary?.total || 0;
        drawRow('', ['JUMLAH'], formatRincianCurrency(totalValue), '', false, 24);

        const terbilangY = tableY - 14;
        page.drawText('Terbilang :', { x: margin, y: terbilangY, size: 10, font });
        const terbilangText = record.summary?.terbilang || toTerbilang(totalValue);
        const terbilangLines = wrapTextLines(terbilangText, width - margin * 2 - 80, 10, font);
        drawLines(page, terbilangLines, margin + 70, terbilangY, 10, font, lineHeight);

        let footerY = terbilangY - (terbilangLines.length * lineHeight) - 18;
        const leftX = margin;
        const rightX = width / 2 + 10;
        const payment = record.payment || {};
        const totalText = formatRincianCurrency(totalValue);

        const rightColX = width - margin - 180;
        page.drawText(`Barabai, ${header.tanggalKembali || ''}`, { x: rightColX, y: footerY, size: 10, font });
        footerY -= 14;
        page.drawText('Telah dibayar uang sejumlah :', { x: leftX, y: footerY, size: 10, font });
        page.drawText('Telah menerima jumlah uang sebesar :', { x: rightColX, y: footerY, size: 10, font });
        footerY -= 16;
        page.drawText(payment.telahDibayar || totalText, { x: leftX, y: footerY, size: 10, fontBold });
        page.drawText(payment.telahMenerima || totalText, { x: rightColX, y: footerY, size: 10, fontBold });

        footerY -= 22;
        page.drawText('Bendahara Pengeluaran', { x: leftX, y: footerY, size: 10, font });
        page.drawText('Yang Menerima', { x: rightColX, y: footerY, size: 10, font });

        footerY -= 60;
        page.drawText(payment.bendaharaNama || '', { x: leftX, y: footerY, size: 10, fontBold });
        page.drawText(payment.penerimaNama || header.namaPegawai || '', { x: rightColX, y: footerY, size: 10, fontBold });
        footerY -= 14;
        page.drawText(payment.bendaharaNip ? `NIP. ${payment.bendaharaNip}` : 'NIP.', { x: leftX, y: footerY, size: 9, font });
        page.drawText(payment.penerimaNip ? `NIP. ${payment.penerimaNip}` : 'NIP.', { x: rightColX, y: footerY, size: 9, font });

        footerY -= 28;
        page.drawLine({
            start: { x: margin, y: footerY + 18 },
            end: { x: width - margin, y: footerY + 18 },
            thickness: 1,
            color: PDFLib.rgb(0, 0, 0)
        });
        const rampungTitle = 'PERHITUNGAN SPD RAMPUNG';
        const rampungWidth = fontBold.widthOfTextAtSize(rampungTitle, 10);
        page.drawText(rampungTitle, { x: (width - rampungWidth) / 2, y: footerY, size: 10, font: fontBold });
        footerY -= 24;

        const labelX = margin;
        const valueX = margin + 140;
        page.drawText('Ditetapkan sejumlah', { x: labelX, y: footerY, size: 10, font });
        page.drawText(`: ${payment.ditetapkan || totalText}`, { x: valueX, y: footerY, size: 10, font });
        footerY -= 14;
        page.drawText('Yang telah dibayar semula', { x: labelX, y: footerY, size: 10, font });
        page.drawText(`: ${payment.dibayarSemula || 'Rp 0'}`, { x: valueX, y: footerY, size: 10, font });
        footerY -= 14;
        page.drawText('Sisa kurang/lebih', { x: labelX, y: footerY, size: 10, font });
        page.drawText(`: ${payment.sisa || totalText}`, { x: valueX, y: footerY, size: 10, font });

        const paY = footerY - 40;
        page.drawText('Pengguna Anggaran', { x: width - margin - 180, y: paY, size: 10, font });
        page.drawText(payment.penggunaAnggaranNama || '', { x: width - margin - 180, y: paY - 46, size: 10, fontBold });
        page.drawText(payment.penggunaAnggaranNip ? `NIP. ${payment.penggunaAnggaranNip}` : 'NIP.', { x: width - margin - 180, y: paY - 60, size: 9, font });

        const pdfBytes = await pdfDoc.save();
        const blob = new Blob([pdfBytes], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `Rincian_Biaya_${(header.spdNomor || 'SPD').replace(/\s+/g, '_')}_${Date.now()}.pdf`;
        link.click();
        URL.revokeObjectURL(url);
        document.body.removeChild(loadingMsg);
    } catch (error) {
        console.error('Error exporting rincian biaya to PDF:', error);
        alert('Error saat export PDF: ' + error.message);
    }
}

async function initRincianBiayaPage() {
    const form = document.getElementById('formRincianBiaya');
    if (!form) return;

    const modal = document.getElementById('formRincianBiayaModal');
    if (modal) modal.style.display = 'none';

    await loadSPDDataForRincian();
    await loadPegawaiDataForRincian();
    await loadAkomodasiDataForRincian();
    await loadPenandatanganDataForRincian();
    populateRincianSpdOptions();
    renderRincianBiayaList();

    if (rincianBiayaInitialized) {
        return;
    }
    rincianBiayaInitialized = true;

    const spdSelect = document.getElementById('rincianSpdId');
    const tambahBtn = document.getElementById('btnTambahRincianBiaya');
    const tbody = document.getElementById('rincianBiayaTableBody');
    const autoFields = [
        'rincianTelahDibayar',
        'rincianTelahMenerima',
        'rincianDitetapkan',
        'rincianBendaharaNama',
        'rincianBendaharaNip',
        'rincianPenerimaNama',
        'rincianPenerimaNip',
        'rincianPenggunaAnggaranNama',
        'rincianPenggunaAnggaranNip',
        'rincianSisa'
    ];
    autoFields.forEach((id) => {
        const input = document.getElementById(id);
        if (input && !input.dataset.listenerAdded) {
            input.dataset.listenerAdded = 'true';
            input.addEventListener('input', () => {
                input.dataset.manual = 'true';
            });
        }
    });

    if (spdSelect) {
        spdSelect.addEventListener('change', () => {
            applyRincianFromSPD(spdSelect.value);
            syncRincianBiayaDraft();
        });
    }

    if (tambahBtn) {
        tambahBtn.addEventListener('click', () => {
            addRincianBiayaRow();
            syncRincianBiayaDraft();
        });
    }

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        saveRincianBiaya();
    });

    if (tbody) {
        tbody.addEventListener('input', (e) => {
            if (e.target.classList.contains('rincian-qty') || e.target.classList.contains('rincian-tarif')) {
                const row = e.target.closest('tr');
                if (row) {
                    updateRincianRowSubtotal(row);
                    updateRincianSummary();
                }
            }
            syncRincianBiayaDraft();
        });

        tbody.addEventListener('change', (e) => {
            const row = e.target.closest('tr');
            if (!row) return;
            if (e.target.classList.contains('rincian-kategori')) {
                const satuanInput = row.querySelector('.rincian-satuan');
                if (satuanInput && !satuanInput.value) {
                    satuanInput.value = getDefaultSatuan(e.target.value);
                }
            }
            updateRincianRowSubtotal(row);
            updateRincianSummary();
            syncRincianBiayaDraft();
        });

        tbody.addEventListener('click', (e) => {
            const removeBtn = e.target.closest('.rincian-remove');
            if (!removeBtn) return;
            const row = removeBtn.closest('tr');
            if (row) {
                row.remove();
                const remainingRows = tbody.querySelectorAll('tr[data-rincian-row], tr[data-rincian-row="true"]');
                if (remainingRows.length === 0) {
                    addRincianBiayaRow();
                }
                updateRincianRowNumbers();
                updateRincianSummary();
                syncRincianBiayaDraft();
            }
        });
    }

    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeFormRincianBiaya();
            }
        });
    }

    applyBendaharaAutoFields();
    applyPenggunaAnggaranAutoFields();
}

function toggleSPDPrintMenu(event, index) {
    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }
    const menu = document.getElementById(`spdPrintMenu-${index}`);
    if (!menu) return;
    const isOpen = menu.classList.contains('open');
    document.querySelectorAll('.print-menu-dropdown.open').forEach(el => el.classList.remove('open'));
    if (!isOpen) {
        menu.classList.add('open');
    }
}

function cetakSPDPage(index, pageChoice) {
    const menu = document.getElementById(`spdPrintMenu-${index}`);
    if (menu) menu.classList.remove('open');
    cetakSPD(index, pageChoice);
}

// Make functions globally available
window.showFormSPD = showFormSPD;
window.closeFormSPD = closeFormSPD;
window.cetakSPD = cetakSPD;
window.cetakSPDPage = cetakSPDPage;
window.toggleSPDPrintMenu = toggleSPDPrintMenu;
window.editSPD = editSPD;
window.deleteSPD = deleteSPD;
window.applyFilterSPD = applyFilterSPD;
window.resetFilterSPD = resetFilterSPD;
window.addPengikut = addPengikut;
window.removePengikut = removePengikut;
window.showFormRincianBiaya = showFormRincianBiaya;
window.closeFormRincianBiaya = closeFormRincianBiaya;
window.editRincianBiaya = editRincianBiaya;
window.deleteRincianBiaya = deleteRincianBiaya;
window.cetakRincianBiaya = cetakRincianBiaya;

// ===== Daftar Pengeluaran Riil (List + Form) =====
let pengeluaranRiilDraft = null;
let pengeluaranRiilData = [];
let editingPengeluaranRiilId = null;
let pengeluaranRiilInitialized = false;
const pengeluaranRiilListKey = 'pengeluaranRiilData';

function renderPengeluaranItemTable() {
    const tbody = document.getElementById('pengeluaranItemTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    const items = Array.isArray(pengeluaranRiilDraft?.items) ? pengeluaranRiilDraft.items : [];
    if (items.length === 0) {
        addPengeluaranItem();
        return;
    }
    items.forEach((item, index) => {
        const row = createPengeluaranItemRow(item, index);
        tbody.appendChild(row);
    });
    updatePengeluaranRowNumbers();
    updatePengeluaranSummary();
}

function createPengeluaranItemRow(item = {}, index = 0) {
    const tr = document.createElement('tr');
    tr.dataset.pengeluaranRow = 'true';
    tr.innerHTML = `
        <td class="text-center pengeluaran-no">${index + 1}</td>
        <td>
            <textarea class="form-input pengeluaran-uraian" rows="2" placeholder="Uraian biaya...">${item.uraian || ''}</textarea>
        </td>
        <td>
            <input type="number" class="form-input pengeluaran-jumlah" value="${item.jumlah || 0}" min="0" placeholder="0">
        </td>
        <td class="text-center">
            <button type="button" class="btn-icon btn-delete pengeluaran-remove" title="Hapus">
                <i class="fas fa-trash"></i>
            </button>
        </td>
    `;
    return tr;
}

function addPengeluaranItem(item = {}) {
    const tbody = document.getElementById('pengeluaranItemTableBody');
    if (!tbody) return;
    const emptyRow = tbody.querySelector('.pengeluaran-empty');
    if (emptyRow) emptyRow.remove();
    const row = createPengeluaranItemRow(item, tbody.children.length);
    tbody.appendChild(row);
    updatePengeluaranRowNumbers();
    updatePengeluaranSummary();
}

function updatePengeluaranRowNumbers() {
    const tbody = document.getElementById('pengeluaranItemTableBody');
    if (!tbody) return;
    const rows = tbody.querySelectorAll('tr[data-pengeluaran-row]');
    rows.forEach((row, idx) => {
        const noCell = row.querySelector('.pengeluaran-no');
        if (noCell) noCell.textContent = idx + 1;
    });
}

function updatePengeluaranSummary() {
    const tbody = document.getElementById('pengeluaranItemTableBody');
    if (!tbody) return;
    const rows = tbody.querySelectorAll('tr[data-pengeluaran-row]');
    let total = 0;
    rows.forEach(row => {
        const jumlah = parseFloat(row.querySelector('.pengeluaran-jumlah')?.value) || 0;
        total += jumlah;
    });
    const totalDisplay = document.getElementById('pengeluaranTotalDisplay');
    const terbilangInput = document.getElementById('pengeluaranTerbilang');
    if (totalDisplay) totalDisplay.textContent = formatRincianCurrency(total);
    if (terbilangInput) terbilangInput.value = toTerbilang(total);
    if (pengeluaranRiilDraft) {
        pengeluaranRiilDraft.summary = { total, terbilang: toTerbilang(total) };
    }
}

function syncPengeluaranRiilDraft() {
    const header = {
        spdId: document.getElementById('pengeluaranSpdId')?.value || '',
        tanggalSPD: document.getElementById('pengeluaranTanggalSPD')?.value || '',
        namaPegawai: document.getElementById('pengeluaranNamaPegawai')?.value || '',
        nipPegawai: document.getElementById('pengeluaranNipPegawai')?.value || '',
        pangkat: document.getElementById('pengeluaranPangkat')?.value || '',
        jabatan: document.getElementById('pengeluaranJabatan')?.value || ''
    };
    const items = [];
    const rows = document.querySelectorAll('#pengeluaranItemTableBody tr[data-pengeluaran-row]');
    rows.forEach(row => {
        items.push({
            uraian: row.querySelector('.pengeluaran-uraian')?.value || '',
            jumlah: parseFloat(row.querySelector('.pengeluaran-jumlah')?.value) || 0
        });
    });
    const payment = {
        penggunaAnggaranNama: document.getElementById('pengeluaranPenggunaAnggaranNama')?.value || '',
        penggunaAnggaranNip: document.getElementById('pengeluaranPenggunaAnggaranNip')?.value || ''
    };
    pengeluaranRiilDraft = {
        header,
        items,
        payment,
        summary: pengeluaranRiilDraft?.summary || {}
    };
}

function resetPengeluaranRiilDraft() {
    pengeluaranRiilDraft = { header: {}, items: [], payment: {}, summary: {} };
    renderPengeluaranHeader();
    renderPengeluaranPayment();
    renderPengeluaranItemTable();
    updatePengeluaranSummary();
}

function renderPengeluaranHeader() {
    const h = pengeluaranRiilDraft?.header || {};
    const spdSelect = document.getElementById('pengeluaranSpdId');
    if (spdSelect) spdSelect.value = h.spdId || '';
    const tanggalInput = document.getElementById('pengeluaranTanggalSPD');
    if (tanggalInput) tanggalInput.value = h.tanggalSPD || '';
    const namaInput = document.getElementById('pengeluaranNamaPegawai');
    if (namaInput) namaInput.value = h.namaPegawai || '';
    const nipInput = document.getElementById('pengeluaranNipPegawai');
    if (nipInput) nipInput.value = h.nipPegawai || '';
    const pangkatInput = document.getElementById('pengeluaranPangkat');
    if (pangkatInput) pangkatInput.value = h.pangkat || '';
    const jabatanInput = document.getElementById('pengeluaranJabatan');
    if (jabatanInput) jabatanInput.value = h.jabatan || '';
}

function renderPengeluaranPayment() {
    const p = pengeluaranRiilDraft?.payment || {};
    const paNama = document.getElementById('pengeluaranPenggunaAnggaranNama');
    const paNip = document.getElementById('pengeluaranPenggunaAnggaranNip');
    
    // Only set if draft has values, otherwise let auto-fill handle it
    if (p.penggunaAnggaranNama) {
        if (paNama) paNama.value = p.penggunaAnggaranNama;
    }
    if (p.penggunaAnggaranNip) {
        if (paNip) paNip.value = p.penggunaAnggaranNip;
    }
}

function populatePengeluaranSpdOptions() {
    const select = document.getElementById('pengeluaranSpdId');
    if (!select) return;
    select.innerHTML = '<option value="">Pilih Nomor SPD</option>';
    if (Array.isArray(spdData)) {
        spdData.forEach(spd => {
            const opt = document.createElement('option');
            opt.value = spd.id;
            opt.textContent = spd.nomorSPD || spd.nomor_spd || spd.id;
            select.appendChild(opt);
        });
    }
}

function applyPengeluaranFromSPD(spdId) {
    const spd = spdData.find(item => item.id === spdId) || spdData.find(item => item.nomorSPD === spdId);
    if (!spd) return;
    
    // Set tanggal SPD
    const tanggalInput = document.getElementById('pengeluaranTanggalSPD');
    const tanggalValue = spd.tanggalDikeluarkan || spd.tanggal_dikeluarkan || spd.tanggalSPD || spd.tanggal_spd || spd.tanggalBerangkat || spd.tanggal_berangkat || '';
    if (tanggalInput) tanggalInput.value = formatRincianDate(tanggalValue);
    
    // Get pegawai data
    const pegawaiId = spd.pegawaiId || spd.pegawai_id;
    if (pegawaiId) {
        applyPengeluaranPegawaiAutoFields(pegawaiId, spd);
    } else {
        // If no pegawaiId, try to get data from SPD directly
        applyPengeluaranFromSPDDirect(spd);
    }
}

function applyPengeluaranFromSPDDirect(spd) {
    if (!spd) return;
    const namaInput = document.getElementById('pengeluaranNamaPegawai');
    if (namaInput) namaInput.value = spd.namaPegawai || spd.nama_pegawai || '';
    const nipInput = document.getElementById('pengeluaranNipPegawai');
    if (nipInput) nipInput.value = spd.nipPegawai || spd.nip_pegawai || spd.nip || '';
    const pangkatInput = document.getElementById('pengeluaranPangkat');
    if (pangkatInput) pangkatInput.value = spd.pangkatGolongan || spd.pangkat_golongan || spd.pangkat || '';
    const jabatanInput = document.getElementById('pengeluaranJabatan');
    if (jabatanInput) jabatanInput.value = spd.jabatanInstansi || spd.jabatan_instansi || spd.jabatan || spd.jabatanDinas || spd.jabatan_dinas || '';
}

function applyPengeluaranPegawaiAutoFields(pegawaiId, spd = null) {
    let pegawai = null;
    if (Array.isArray(pegawaiData)) {
        pegawai = pegawaiData.find(p => p.id === pegawaiId);
    }
    if (!pegawai) {
        const stored = localStorage.getItem('pegawaiData');
        if (stored) {
            try {
                const parsed = JSON.parse(stored);
                pegawai = parsed.find(p => p.id === pegawaiId);
            } catch (e) {}
        }
    }
    
    const namaInput = document.getElementById('pengeluaranNamaPegawai');
    const nipInput = document.getElementById('pengeluaranNipPegawai');
    const pangkatInput = document.getElementById('pengeluaranPangkat');
    const jabatanInput = document.getElementById('pengeluaranJabatan');
    
    if (pegawai) {
        if (namaInput) namaInput.value = pegawai.nama_pegawai || pegawai.namaPegawai || pegawai.nama || '';
        if (nipInput) nipInput.value = pegawai.nip || pegawai.nip_pegawai || '';
        if (pangkatInput) pangkatInput.value = pegawai.pangkat_golongan || pegawai.pangkatGolongan || pegawai.pangkat_gol || pegawai.pangkatGol || pegawai.pangkat || '';
        if (jabatanInput) jabatanInput.value = pegawai.jabatan_dinas || pegawai.jabatanDinas || pegawai.jabatan || '';
    } else if (spd) {
        // Fallback to SPD data if pegawai not found
        applyPengeluaranFromSPDDirect(spd);
    }
}

function applyPengeluaranPenggunaAnggaranAutoFields() {
    if (!Array.isArray(penandatanganData) || penandatanganData.length === 0) {
        // Try to load from localStorage if not available
        const stored = localStorage.getItem('penandatanganData');
        if (stored) {
            try {
                const parsed = JSON.parse(stored);
                if (Array.isArray(parsed) && parsed.length > 0) {
                    penandatanganData = parsed;
                }
            } catch (e) {}
        }
    }
    
    if (!Array.isArray(penandatanganData) || penandatanganData.length === 0) return;
    
    // Find Pengguna Anggaran
    const pa = penandatanganData.find(p => {
        const jabatan = (p.jabatan_penandatangan || p.jabatanPenandatangan || p.jabatan || '').toLowerCase();
        return jabatan.includes('pengguna anggaran') || jabatan.includes('pa') || jabatan.includes('kepala');
    });
    
    if (pa) {
        const paNama = document.getElementById('pengeluaranPenggunaAnggaranNama');
        const paNip = document.getElementById('pengeluaranPenggunaAnggaranNip');
        
        // Always fill the fields (overwrite placeholder values)
        if (paNama) paNama.value = pa.nama_penandatangan || pa.namaPenandatangan || pa.nama || '';
        if (paNip) paNip.value = pa.nip_penandatangan || pa.nipPenandatangan || pa.nip || '';
    }
}

async function loadPengeluaranRiilList() {
    if (supabaseClient) {
        try {
            const { data, error } = await supabaseClient
                .from('pengeluaran_riil')
                .select('*')
                .order('created_at', { ascending: false });
            if (error) throw error;
            if (data) {
                pengeluaranRiilData = data.map(item => ({
                    id: item.id,
                    header: item.header || {},
                    items: item.items || [],
                    payment: item.payment || {},
                    summary: item.summary || {},
                    created_at: item.created_at,
                    updated_at: item.updated_at
                }));
            }
        } catch (error) {
            console.error('Error loading pengeluaran riil data:', error);
            loadPengeluaranRiilListFromLocalStorage();
        }
    } else {
        loadPengeluaranRiilListFromLocalStorage();
    }
    renderPengeluaranRiilList();
}

function loadPengeluaranRiilListFromLocalStorage() {
    const stored = localStorage.getItem(pengeluaranRiilListKey);
    if (stored) {
        try {
            pengeluaranRiilData = JSON.parse(stored);
        } catch (e) {
            console.warn('Error parsing pengeluaran riil list:', e);
            pengeluaranRiilData = [];
        }
    } else {
        pengeluaranRiilData = [];
    }
}

function savePengeluaranRiilList() {
    localStorage.setItem(pengeluaranRiilListKey, JSON.stringify(pengeluaranRiilData));
}

function renderPengeluaranRiilList() {
    const tbody = document.getElementById('tablePengeluaranRiilBody');
    if (!tbody) return;
    if (!Array.isArray(pengeluaranRiilData) || pengeluaranRiilData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center">Tidak ada data pengeluaran riil</td></tr>';
        return;
    }

    tbody.innerHTML = '';
    pengeluaranRiilData.forEach((record, index) => {
        const header = record.header || {};
        const summary = record.summary || {};
        const total = summary.total || 0;

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${index + 1}</td>
            <td>${header.spdNomor || header.spdId || '-'}</td>
            <td>${header.namaPegawai || '-'}</td>
            <td>${header.nipPegawai || '-'}</td>
            <td>${header.jabatan || '-'}</td>
            <td>${formatRincianCurrency(total)}</td>
            <td>
                <div class="table-actions">
                    <button class="btn-icon btn-edit" onclick="editPengeluaranRiil(${index})" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon btn-print" onclick="cetakPengeluaranRiil(${index})" title="Cetak PDF">
                        <i class="fas fa-print"></i>
                    </button>
                    <button class="btn-icon btn-delete" onclick="deletePengeluaranRiil(${index})" title="Hapus">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

async function showFormPengeluaranRiil(index = null) {
    const modal = document.getElementById('formPengeluaranRiilModal');
    const form = document.getElementById('formPengeluaranRiil');
    const formTitle = document.getElementById('formPengeluaranRiilTitle');
    if (!modal || !form) return;

    await loadSPDDataForRincian();
    await loadPegawaiDataForRincian();
    await loadPenandatanganDataForRincian();
    populatePengeluaranSpdOptions();

    editingPengeluaranRiilId = index;
    if (index !== null && pengeluaranRiilData[index]) {
        formTitle.textContent = 'Edit Pengeluaran Riil';
        pengeluaranRiilDraft = JSON.parse(JSON.stringify(pengeluaranRiilData[index]));
        renderPengeluaranHeader();
        renderPengeluaranPayment();
        renderPengeluaranItemTable();
        updatePengeluaranSummary();
        if (pengeluaranRiilDraft?.header?.spdId) {
            applyPengeluaranFromSPD(pengeluaranRiilDraft.header.spdId);
        }
    } else {
        formTitle.textContent = 'Tambah Pengeluaran Riil';
        form.reset();
        resetPengeluaranRiilDraft();
        // Apply auto-fill after reset for new form
        applyPengeluaranPenggunaAnggaranAutoFields();
    }

    // Always try to fill Pengguna Anggaran if empty
    applyPengeluaranPenggunaAnggaranAutoFields();
    modal.style.display = 'flex';
}

function closeFormPengeluaranRiil() {
    const modal = document.getElementById('formPengeluaranRiilModal');
    if (modal) modal.style.display = 'none';
}

function savePengeluaranRiil() {
    syncPengeluaranRiilDraft();
    const spd = spdData.find(item => item.id === pengeluaranRiilDraft.header.spdId) || spdData.find(item => item.nomorSPD === pengeluaranRiilDraft.header.spdId);
    const spdNomor = spd?.nomorSPD || '';
    const payload = {
        header: { ...pengeluaranRiilDraft.header, spdNomor },
        items: pengeluaranRiilDraft.items || [],
        payment: pengeluaranRiilDraft.payment || {},
        summary: pengeluaranRiilDraft.summary || {},
        updated_at: new Date().toISOString()
    };

    const saveLocalRecord = () => {
        const record = {
            id: editingPengeluaranRiilId !== null && pengeluaranRiilData[editingPengeluaranRiilId]
                ? pengeluaranRiilData[editingPengeluaranRiilId].id
                : Date.now().toString(),
            header: { ...pengeluaranRiilDraft.header, spdNomor },
            items: pengeluaranRiilDraft.items || [],
            payment: pengeluaranRiilDraft.payment || {},
            summary: pengeluaranRiilDraft.summary || {},
            created_at: editingPengeluaranRiilId !== null && pengeluaranRiilData[editingPengeluaranRiilId]
                ? pengeluaranRiilData[editingPengeluaranRiilId].created_at
                : new Date().toISOString(),
            updated_at: new Date().toISOString()
        };

        if (editingPengeluaranRiilId !== null && pengeluaranRiilData[editingPengeluaranRiilId]) {
            pengeluaranRiilData[editingPengeluaranRiilId] = record;
        } else {
            pengeluaranRiilData.push(record);
        }
        savePengeluaranRiilList();
        renderPengeluaranRiilList();
        closeFormPengeluaranRiil();
    };

    if (supabaseClient) {
        const doSave = async () => {
            if (editingPengeluaranRiilId !== null && pengeluaranRiilData[editingPengeluaranRiilId]?.id) {
                const { data, error } = await supabaseClient
                    .from('pengeluaran_riil')
                    .update(payload)
                    .eq('id', pengeluaranRiilData[editingPengeluaranRiilId].id)
                    .select();
                if (error) throw error;
                if (data && data[0]) {
                    await loadPengeluaranRiilList();
                }
            } else {
                const { data, error } = await supabaseClient
                    .from('pengeluaran_riil')
                    .insert([payload])
                    .select();
                if (error) throw error;
                if (data && data[0]) {
                    await loadPengeluaranRiilList();
                }
            }
            closeFormPengeluaranRiil();
        };

        doSave().catch((error) => {
            console.error('Error saving pengeluaran riil:', error);
            alert('Error menyimpan ke database, disimpan ke localStorage.');
            saveLocalRecord();
        });
    } else {
        saveLocalRecord();
    }
}

function editPengeluaranRiil(index) {
    showFormPengeluaranRiil(index);
}

function deletePengeluaranRiil(index) {
    if (!confirm('Hapus data pengeluaran riil ini?')) return;
    const record = pengeluaranRiilData[index];
    if (!record) return;

    if (supabaseClient && record.id) {
        supabaseClient
            .from('pengeluaran_riil')
            .delete()
            .eq('id', record.id)
            .then(({ error }) => {
                if (error) {
                    throw error;
                }
                pengeluaranRiilData.splice(index, 1);
                savePengeluaranRiilList();
                renderPengeluaranRiilList();
            })
            .catch((error) => {
                console.error('Error deleting pengeluaran riil:', error);
                alert('Error menghapus data: ' + (error.message || 'Unknown error'));
            });
    } else {
        pengeluaranRiilData.splice(index, 1);
        savePengeluaranRiilList();
        renderPengeluaranRiilList();
    }
}

async function cetakPengeluaranRiil(index) {
    if (index === undefined || index === null) {
        alert('Index tidak valid');
        return;
    }
    const record = pengeluaranRiilData[index];
    if (!record) {
        alert('Data pengeluaran riil tidak ditemukan');
        return;
    }

    try {
        if (typeof PDFLib === 'undefined') {
            alert('Library PDF belum dimuat. Silakan refresh halaman.');
            return;
        }

        const loadingMsg = document.createElement('div');
        loadingMsg.style.cssText = 'position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); background: rgba(0,0,0,0.8); color: white; padding: 20px; border-radius: 5px; z-index: 10000;';
        loadingMsg.textContent = '⏳ Memproses PDF Pengeluaran Riil...';
        document.body.appendChild(loadingMsg);

        const pdfDoc = await PDFLib.PDFDocument.create();
        const pageWidth = 612;
        const pageHeight = 936;
        const page = pdfDoc.addPage([pageWidth, pageHeight]);
        const { width, height } = page.getSize();
        const font = await pdfDoc.embedFont(PDFLib.StandardFonts.Helvetica);
        const fontBold = await pdfDoc.embedFont(PDFLib.StandardFonts.HelveticaBold);
        const fontItalic = await pdfDoc.embedFont(PDFLib.StandardFonts.HelveticaOblique);

        const margin = 40;
        const header = record.header || {};
        const items = record.items || [];
        const payment = record.payment || {};
        const summary = record.summary || {};

        // Helper function to convert text to lines
        const toLines = (text) => {
            return (text || '').toString().split('\n').map(line => line.replace(/\r/g, ''));
        };

        // Helper function to wrap text
        const wrapTextLines = (text, maxWidth, size = 10, textFont = font) => {
            const words = (text || '').toString().split(' ');
            const lines = [];
            let currentLine = '';
            words.forEach(word => {
                const testLine = currentLine ? `${currentLine} ${word}` : word;
                const testWidth = textFont.widthOfTextAtSize(testLine, size);
                if (testWidth <= maxWidth) {
                    currentLine = testLine;
                } else {
                    if (currentLine) lines.push(currentLine);
                    currentLine = word;
                }
            });
            if (currentLine) lines.push(currentLine);
            return lines;
        };

        // Load master nama dinas (kop)
        let namaDinas = null;
        if (supabaseClient) {
            try {
                const { data, error } = await supabaseClient
                    .from('nama_dinas')
                    .select('*')
                    .order('created_at', { ascending: false })
                    .limit(1);
                if (!error && data && data[0]) {
                    namaDinas = data[0];
                }
            } catch (error) {
                console.error('Error loading nama dinas for pengeluaran riil:', error);
            }
        }
        if (!namaDinas) {
            loadNamaDinasFromLocalStorage();
            if (Array.isArray(namaDinasData) && namaDinasData.length > 0) {
                namaDinas = {
                    instansi: namaDinasData[0].instansi,
                    perangkat_daerah: namaDinasData[0].perangkatDaerah,
                    alamat: namaDinasData[0].alamat,
                    kota: namaDinasData[0].kota,
                    provinsi: namaDinasData[0].provinsi,
                    kode_pos: namaDinasData[0].kodePos,
                    telepon: namaDinasData[0].telepon,
                    faksimile: namaDinasData[0].faksimile,
                    laman: namaDinasData[0].laman,
                    email: namaDinasData[0].email
                };
            }
        }

        // Header (Kop) - sama persis dengan SPD
        let headerTop = height - 50;
        let logoWidth = 50;
        let logoHeight = 50;
        
        // Try to load logo
        try {
            const logoBytes = await fetch('logo barabai.png').then(r => r.arrayBuffer());
            const logoImage = await pdfDoc.embedPng(logoBytes);
            page.drawImage(logoImage, {
                x: margin,
                y: headerTop - logoHeight,
                width: logoWidth,
                height: logoHeight
            });
        } catch (e) {
            // ignore logo if missing
        }

        // Instansi (Pemerintah Kabupaten) - size 15 seperti SPD
        const instansiText = (namaDinas?.instansi || 'PEMERINTAH KABUPATEN HULU SUNGAI TENGAH').toUpperCase();
        const instansiWidth = font.widthOfTextAtSize(instansiText, 15);
        page.drawText(instansiText, { x: (width - instansiWidth) / 2, y: headerTop - 12, size: 15, font });

        // Perangkat Daerah (Nama Dinas) - handle line break untuk "INFORMATIKA,"
        const perangkatTextRaw = (namaDinas?.perangkat_daerah || 'DINAS KOMUNIKASI DAN INFORMATIKA').toUpperCase();
        const perangkatText = perangkatTextRaw.replace('INFORMATIKA,', 'INFORMATIKA,\n');
        const perangkatLines = toLines(perangkatText);
        let perangkatY = headerTop - 32;
        perangkatLines.forEach(line => {
            const lineWidth = fontBold.widthOfTextAtSize(line, 16);
            page.drawText(line, { x: (width - lineWidth) / 2, y: perangkatY, size: 16, font: fontBold });
            perangkatY -= 18;
        });

        // Alamat lengkap dengan provinsi
        const alamatParts = [
            namaDinas?.alamat,
            namaDinas?.kota,
            namaDinas?.provinsi,
            namaDinas?.kode_pos ? `Kode Pos ${namaDinas.kode_pos}` : null
        ].filter(Boolean).join(', ');
        
        // Kontak line 1 (Telepon, Faksimile)
        const kontakLine1 = [
            namaDinas?.telepon ? `Telepon ${namaDinas.telepon}` : null,
            namaDinas?.faksimile ? `Faksimile ${namaDinas.faksimile}` : null
        ].filter(Boolean).join(' , ');
        
        // Kontak line 2 (Laman, Pos-el)
        const kontakLine2 = [
            namaDinas?.laman ? `Laman ${namaDinas.laman}` : null,
            namaDinas?.email ? `Pos-el ${namaDinas.email}` : null
        ].filter(Boolean).join(' , ');

        let kopY = headerTop - 44 - (perangkatLines.length - 1) * 18;
        const alamatLines = wrapTextLines(alamatParts || 'Alamat ...', width - margin * 2, 11, font);
        alamatLines.forEach(line => {
            const lineWidth = font.widthOfTextAtSize(line, 11);
            page.drawText(line, { x: (width - lineWidth) / 2, y: kopY, size: 11, font });
            kopY -= 14;
        });
        
        const kontakLines = [
            ...(kontakLine1 ? [kontakLine1] : []),
            ...(kontakLine2 ? [kontakLine2] : [])
        ];
        kontakLines.forEach(line => {
            const lineWidth = font.widthOfTextAtSize(line, 11);
            page.drawText(line, { x: (width - lineWidth) / 2, y: kopY + 2, size: 11, font });
            kopY -= 12;
        });

        // Garis header - upper thin (0.6), lower thick (2) seperti SPD
        const lineY1 = kopY + 4;
        const lineY2 = lineY1 - 3;
        page.drawLine({ start: { x: margin, y: lineY1 }, end: { x: width - margin, y: lineY1 }, thickness: 0.6 });
        page.drawLine({ start: { x: margin, y: lineY2 }, end: { x: width - margin, y: lineY2 }, thickness: 2 });

        let currentY = lineY2 - 25;

        // Title
        const title = 'DAFTAR PENGELUARAN RIIL';
        const titleWidth = fontBold.widthOfTextAtSize(title, 12);
        page.drawText(title, { x: (width - titleWidth) / 2, y: currentY, size: 12, font: fontBold });

        currentY -= 30;

        // Intro text
        page.drawText('Yang bertanda tangan di bawah ini :', { x: margin, y: currentY, size: 10, font });
        currentY -= 20;

        // Pegawai info
        const labelX = margin + 20;
        const colonX = margin + 100;
        const valueX = margin + 110;

        page.drawText('Nama', { x: labelX, y: currentY, size: 10, font });
        page.drawText(':', { x: colonX, y: currentY, size: 10, font });
        page.drawText(header.namaPegawai || '', { x: valueX, y: currentY, size: 10, font: fontBold });
        currentY -= 14;

        page.drawText('NIP', { x: labelX, y: currentY, size: 10, font });
        page.drawText(':', { x: colonX, y: currentY, size: 10, font });
        page.drawText(header.nipPegawai || '', { x: valueX, y: currentY, size: 10, font });
        currentY -= 14;

        page.drawText('Pangkat/Gol', { x: labelX, y: currentY, size: 10, font });
        page.drawText(':', { x: colonX, y: currentY, size: 10, font });
        page.drawText(header.pangkat || '', { x: valueX, y: currentY, size: 10, font });
        currentY -= 14;

        page.drawText('Jabatan', { x: labelX, y: currentY, size: 10, font });
        page.drawText(':', { x: colonX, y: currentY, size: 10, font });
        page.drawText(header.jabatan || '', { x: valueX, y: currentY, size: 10, font });

        currentY -= 25;

        // SPD reference
        const spdNomor = header.spdNomor || header.spdId || '';
        const tanggalSPD = header.tanggalSPD || '';
        page.drawText(`Berdasarkan Surat Perjalanan Dinas (SPD) Nomor: ${spdNomor} Tanggal ${tanggalSPD},`, { x: margin, y: currentY, size: 10, font });
        currentY -= 14;
        page.drawText('dengan ini kami menyatakan dengan sesungguhnya bahwa :', { x: margin, y: currentY, size: 10, font });

        currentY -= 20;

        // Point 1
        page.drawText('1.', { x: margin, y: currentY, size: 10, font });
        page.drawText('Biaya di bawah ini yang tidak dapat diperoleh bukti-bukti pengeluarannya, meliputi :', { x: margin + 15, y: currentY, size: 10, font });

        currentY -= 20;

        // Table
        const tableX = margin;
        const tableWidth = width - margin * 2;
        const colNo = 30;
        const colUraian = tableWidth - colNo - 80;
        const colJumlah = 80;
        const rowHeight = 20;

        // Table header
        const headerY = currentY;
        page.drawRectangle({ x: tableX, y: headerY - rowHeight, width: tableWidth, height: rowHeight, borderWidth: 0.6, borderColor: PDFLib.rgb(0, 0, 0) });
        page.drawLine({ start: { x: tableX + colNo, y: headerY }, end: { x: tableX + colNo, y: headerY - rowHeight }, thickness: 0.6 });
        page.drawLine({ start: { x: tableX + colNo + colUraian, y: headerY }, end: { x: tableX + colNo + colUraian, y: headerY - rowHeight }, thickness: 0.6 });

        page.drawText('No', { x: tableX + 8, y: headerY - 14, size: 9, font: fontBold });
        page.drawText('Uraian', { x: tableX + colNo + colUraian / 2 - 15, y: headerY - 14, size: 9, font: fontBold });
        page.drawText('Jumlah', { x: tableX + colNo + colUraian + 20, y: headerY - 14, size: 9, font: fontBold });

        currentY = headerY - rowHeight;

        // Table rows
        let totalJumlah = 0;
        items.forEach((item, idx) => {
            const yTop = currentY;
            const yBottom = currentY - rowHeight;
            page.drawRectangle({ x: tableX, y: yBottom, width: tableWidth, height: rowHeight, borderWidth: 0.6, borderColor: PDFLib.rgb(0, 0, 0) });
            page.drawLine({ start: { x: tableX + colNo, y: yTop }, end: { x: tableX + colNo, y: yBottom }, thickness: 0.6 });
            page.drawLine({ start: { x: tableX + colNo + colUraian, y: yTop }, end: { x: tableX + colNo + colUraian, y: yBottom }, thickness: 0.6 });

            page.drawText(String(idx + 1), { x: tableX + 12, y: currentY - 14, size: 9, font });
            
            // Wrap uraian text
            const uraianText = item.uraian || '';
            page.drawText(uraianText.substring(0, 60), { x: tableX + colNo + 5, y: currentY - 14, size: 9, font });

            const jumlah = item.jumlah || 0;
            totalJumlah += jumlah;
            page.drawText(`Rp ${jumlah.toLocaleString('id-ID')}`, { x: tableX + colNo + colUraian + 5, y: currentY - 14, size: 9, font });

            currentY -= rowHeight;
        });

        // Total row
        const totalYTop = currentY;
        const totalYBottom = currentY - rowHeight;
        page.drawRectangle({ x: tableX, y: totalYBottom, width: tableWidth, height: rowHeight, borderWidth: 0.6, borderColor: PDFLib.rgb(0, 0, 0) });
        page.drawLine({ start: { x: tableX + colNo + colUraian, y: totalYTop }, end: { x: tableX + colNo + colUraian, y: totalYBottom }, thickness: 0.6 });
        page.drawText('JUMLAH', { x: tableX + colNo + colUraian / 2 - 20, y: currentY - 14, size: 9, font: fontBold });
        page.drawText(`Rp ${totalJumlah.toLocaleString('id-ID')}`, { x: tableX + colNo + colUraian + 5, y: currentY - 14, size: 9, font: fontBold });
        currentY = totalYBottom; // Set currentY to bottom of total row

        // Terbilang - dengan jarak yang cukup dari tabel
        currentY -= 15;
        page.drawText('Terbilang :', { x: margin, y: currentY, size: 10, font });
        currentY -= 14;
        const terbilangText = summary.terbilang || toTerbilang(totalJumlah);
        page.drawText(terbilangText, { x: margin + 20, y: currentY, size: 10, font: fontItalic });

        currentY -= 25;

        // Point 2 - dengan teks justify
        page.drawText('2.', { x: margin, y: currentY, size: 10, font });
        
        // Fungsi untuk menggambar teks justify
        const drawJustifiedText = (p, text, x, y, maxWidth, size, textFont, isLastLine = false) => {
            const words = text.split(' ');
            if (isLastLine || words.length === 1) {
                // Baris terakhir atau hanya 1 kata, rata kiri saja
                p.drawText(text, { x, y, size, font: textFont });
                return;
            }
            
            // Hitung total lebar kata
            let totalWordsWidth = 0;
            words.forEach(word => {
                totalWordsWidth += textFont.widthOfTextAtSize(word, size);
            });
            
            // Hitung spasi tambahan per gap
            const totalSpaces = words.length - 1;
            const extraSpace = (maxWidth - totalWordsWidth) / totalSpaces;
            
            // Gambar setiap kata dengan spasi yang disesuaikan
            let currentX = x;
            words.forEach((word, idx) => {
                p.drawText(word, { x: currentX, y, size, font: textFont });
                currentX += textFont.widthOfTextAtSize(word, size);
                if (idx < words.length - 1) {
                    currentX += extraSpace;
                }
            });
        };
        
        const point2Text = 'Jumlah uang tersebut pada angka 1 diatas benar-benar dikeluarkan untuk pelaksanaan perjalanan dinas dimaksud dan apabila di kemudian hari terdapat kelebihan atas pembayaran, kami bersedia untuk menyetorkan kembali kelebihan tersebut ke Kas Negara.';
        const point2MaxWidth = width - margin * 2 - 15;
        const point2Words = point2Text.split(' ');
        const point2Lines = [];
        let tempLine = '';
        
        point2Words.forEach(word => {
            const testLine = tempLine ? `${tempLine} ${word}` : word;
            if (font.widthOfTextAtSize(testLine, 10) <= point2MaxWidth) {
                tempLine = testLine;
            } else {
                if (tempLine) point2Lines.push(tempLine);
                tempLine = word;
            }
        });
        if (tempLine) point2Lines.push(tempLine);
        
        let point2Y = currentY;
        point2Lines.forEach((line, idx) => {
            const isLast = idx === point2Lines.length - 1;
            drawJustifiedText(page, line, margin + 15, point2Y, point2MaxWidth, 10, font, isLast);
            point2Y -= 14;
        });

        currentY = point2Y - 10;

        // Closing statement - juga justify
        const closingText = 'Demikian pernyataan ini kami buat dengan sebenarnya, untuk dipergunakan sebagaimana mestinya.';
        page.drawText(closingText, { x: margin, y: currentY, size: 10, font });

        currentY -= 30;

        // Signatures
        const rightColX = width - margin - 180;
        page.drawText('Barabai ,', { x: rightColX, y: currentY, size: 10, font });

        currentY -= 20;

        // Left signature (Mengetahui)
        page.drawText('Mengetahui / Menyetujui :', { x: margin, y: currentY, size: 10, font });
        page.drawText('Pelaksana Surat Perjalanan Dinas', { x: rightColX, y: currentY, size: 10, font });
        currentY -= 14;
        page.drawText('Pengguna Anggaran', { x: margin, y: currentY, size: 10, font });

        currentY -= 50;

        // Names
        page.drawText(payment.penggunaAnggaranNama || '', { x: margin, y: currentY, size: 10, font: fontBold });
        page.drawText(header.namaPegawai || '', { x: rightColX, y: currentY, size: 10, font: fontBold });
        currentY -= 14;

        // NIPs
        const paNip = payment.penggunaAnggaranNip || '';
        page.drawText(paNip ? `NIP. ${paNip}` : '', { x: margin, y: currentY, size: 9, font });
        const pelaksanaNip = header.nipPegawai || '';
        page.drawText(pelaksanaNip ? `NIP. ${pelaksanaNip}` : '', { x: rightColX, y: currentY, size: 9, font });

        // Save PDF
        const pdfBytes = await pdfDoc.save();
        const blob = new Blob([pdfBytes], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `Pengeluaran_Riil_${(header.spdNomor || 'SPD').replace(/\s+/g, '_')}_${Date.now()}.pdf`;
        link.click();
        URL.revokeObjectURL(url);
        document.body.removeChild(loadingMsg);
    } catch (error) {
        console.error('Error exporting pengeluaran riil to PDF:', error);
        alert('Error saat export PDF: ' + error.message);
    }
}

async function initPengeluaranRiilPage() {
    const form = document.getElementById('formPengeluaranRiil');
    if (!form) return;

    const modal = document.getElementById('formPengeluaranRiilModal');
    if (modal) modal.style.display = 'none';

    await loadSPDDataForRincian();
    await loadPegawaiDataForRincian();
    await loadPenandatanganDataForRincian();
    populatePengeluaranSpdOptions();
    renderPengeluaranRiilList();

    if (pengeluaranRiilInitialized) {
        return;
    }
    pengeluaranRiilInitialized = true;

    const spdSelect = document.getElementById('pengeluaranSpdId');
    if (spdSelect) {
        spdSelect.addEventListener('change', (e) => {
            applyPengeluaranFromSPD(e.target.value);
            syncPengeluaranRiilDraft();
        });
    }

    const tambahBtn = document.getElementById('btnTambahPengeluaranItem');
    const tbody = document.getElementById('pengeluaranItemTableBody');

    if (tambahBtn) {
        tambahBtn.addEventListener('click', () => {
            addPengeluaranItem();
            syncPengeluaranRiilDraft();
        });
    }

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        savePengeluaranRiil();
    });

    if (tbody) {
        tbody.addEventListener('input', (e) => {
            if (e.target.classList.contains('pengeluaran-jumlah') || e.target.classList.contains('pengeluaran-uraian')) {
                updatePengeluaranSummary();
            }
            syncPengeluaranRiilDraft();
        });

        tbody.addEventListener('click', (e) => {
            const removeBtn = e.target.closest('.pengeluaran-remove');
            if (!removeBtn) return;
            const row = removeBtn.closest('tr');
            if (row) {
                row.remove();
                const remainingRows = tbody.querySelectorAll('tr[data-pengeluaran-row]');
                if (remainingRows.length === 0) {
                    addPengeluaranItem();
                }
                updatePengeluaranRowNumbers();
                updatePengeluaranSummary();
                syncPengeluaranRiilDraft();
            }
        });
    }

    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeFormPengeluaranRiil();
            }
        });
    }

    applyPengeluaranPenggunaAnggaranAutoFields();
}

// Make Pengeluaran Riil functions globally available
window.showFormPengeluaranRiil = showFormPengeluaranRiil;
window.closeFormPengeluaranRiil = closeFormPengeluaranRiil;
window.editPengeluaranRiil = editPengeluaranRiil;
window.deletePengeluaranRiil = deletePengeluaranRiil;
window.cetakPengeluaranRiil = cetakPengeluaranRiil;

// ===== Laporan Perjalanan Dinas (List + Form) =====
let laporanPerjalananDraft = null;
let laporanPerjalananData = [];
let editingLaporanPerjalananId = null;
let laporanPerjalananInitialized = false;
const laporanPerjalananListKey = 'laporanPerjalananData';
let laporanDokumentasiFiles = [];
let laporanHasilList = [];

// ===== Hasil Yang Dicapai Functions =====
function renderHasilTable() {
    const tbody = document.getElementById('hasilTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    const hasil = laporanHasilList.length > 0 ? laporanHasilList : (laporanPerjalananDraft?.header?.hasil || []);
    if (hasil.length === 0) {
        addHasilItem();
        return;
    }
    hasil.forEach((item, index) => {
        const row = createHasilRow(item, index);
        tbody.appendChild(row);
    });
    updateHasilRowNumbers();
}

function createHasilRow(item = '', index = 0) {
    const tr = document.createElement('tr');
    tr.dataset.hasilRow = 'true';
    tr.innerHTML = `
        <td class="text-center hasil-no">${index + 1}</td>
        <td>
            <textarea class="form-input hasil-text" rows="2" placeholder="Hasil yang dicapai..." style="text-align: justify;">${item || ''}</textarea>
        </td>
        <td class="text-center">
            <button type="button" class="btn-icon btn-delete hasil-remove" title="Hapus">
                <i class="fas fa-trash"></i>
            </button>
        </td>
    `;
    return tr;
}

function addHasilItem(item = '') {
    const tbody = document.getElementById('hasilTableBody');
    if (!tbody) return;
    const emptyRow = tbody.querySelector('.hasil-empty');
    if (emptyRow) emptyRow.remove();
    const row = createHasilRow(item, tbody.children.length);
    tbody.appendChild(row);
    updateHasilRowNumbers();
}

function updateHasilRowNumbers() {
    const tbody = document.getElementById('hasilTableBody');
    if (!tbody) return;
    const rows = tbody.querySelectorAll('tr[data-hasil-row]');
    rows.forEach((row, idx) => {
        const noCell = row.querySelector('.hasil-no');
        if (noCell) noCell.textContent = idx + 1;
    });
}

function getHasilList() {
    const hasil = [];
    const rows = document.querySelectorAll('#hasilTableBody tr[data-hasil-row]');
    rows.forEach(row => {
        const text = row.querySelector('.hasil-text')?.value || '';
        if (text.trim()) {
            hasil.push(text.trim());
        }
    });
    return hasil;
}

function renderPembuatLaporanTable() {
    const tbody = document.getElementById('pembuatLaporanTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    const pembuat = Array.isArray(laporanPerjalananDraft?.pembuat) ? laporanPerjalananDraft.pembuat : [];
    if (pembuat.length === 0) {
        addPembuatLaporan();
        return;
    }
    pembuat.forEach((item, index) => {
        const row = createPembuatLaporanRow(item, index);
        tbody.appendChild(row);
    });
    updatePembuatRowNumbers();
}

function createPembuatLaporanRow(item = {}, index = 0) {
    const tr = document.createElement('tr');
    tr.dataset.pembuatRow = 'true';
    tr.innerHTML = `
        <td class="text-center pembuat-no">${index + 1}</td>
        <td>
            <input type="text" class="form-input pembuat-nama" value="${item.nama || ''}" placeholder="Nama pembuat laporan">
        </td>
        <td>
            <input type="text" class="form-input pembuat-nip" value="${item.nip || ''}" placeholder="NIP">
        </td>
        <td class="text-center">
            <button type="button" class="btn-icon btn-delete pembuat-remove" title="Hapus">
                <i class="fas fa-trash"></i>
            </button>
        </td>
    `;
    return tr;
}

function addPembuatLaporan(item = {}) {
    const tbody = document.getElementById('pembuatLaporanTableBody');
    if (!tbody) return;
    const emptyRow = tbody.querySelector('.pembuat-empty');
    if (emptyRow) emptyRow.remove();
    const row = createPembuatLaporanRow(item, tbody.children.length);
    tbody.appendChild(row);
    updatePembuatRowNumbers();
}

function updatePembuatRowNumbers() {
    const tbody = document.getElementById('pembuatLaporanTableBody');
    if (!tbody) return;
    const rows = tbody.querySelectorAll('tr[data-pembuat-row]');
    rows.forEach((row, idx) => {
        const noCell = row.querySelector('.pembuat-no');
        if (noCell) noCell.textContent = idx + 1;
    });
}

function syncLaporanPerjalananDraft() {
    const header = {
        suratTugasId: document.getElementById('laporanSuratTugasId')?.value || '',
        dasar: document.getElementById('laporanDasar')?.value || '',
        maksud: document.getElementById('laporanMaksud')?.value || '',
        lamaPerjalanan: document.getElementById('laporanLamaPerjalanan')?.value || '',
        tanggalBerangkat: document.getElementById('laporanTanggalBerangkat')?.value || '',
        tanggalKembali: document.getElementById('laporanTanggalKembali')?.value || '',
        tujuan: document.getElementById('laporanTujuan')?.value || '',
        hasil: getHasilList(),
        disampaikanKepada: document.getElementById('laporanDisampaikanKepada')?.value || ''
    };
    
    const pembuat = [];
    const rows = document.querySelectorAll('#pembuatLaporanTableBody tr[data-pembuat-row]');
    rows.forEach(row => {
        const nama = row.querySelector('.pembuat-nama')?.value || '';
        const nip = row.querySelector('.pembuat-nip')?.value || '';
        if (nama || nip) {
            pembuat.push({ nama, nip });
        }
    });
    
    const mengetahui = {
        jabatan: document.getElementById('laporanMengetahuiJabatan')?.value || '',
        nama: document.getElementById('laporanMengetahuiNama')?.value || '',
        nip: document.getElementById('laporanMengetahuiNip')?.value || ''
    };
    
    laporanPerjalananDraft = {
        header,
        pembuat,
        mengetahui,
        dokumentasi: laporanPerjalananDraft?.dokumentasi || []
    };
}

function resetLaporanPerjalananDraft() {
    laporanPerjalananDraft = { header: { hasil: [] }, pembuat: [], mengetahui: {}, dokumentasi: [] };
    laporanDokumentasiFiles = [];
    laporanHasilList = [];
    renderLaporanHeader();
    renderHasilTable();
    renderPembuatLaporanTable();
    renderLaporanMengetahui();
    clearDokumentasiPreview();
}

function renderLaporanHeader() {
    const h = laporanPerjalananDraft?.header || {};
    const suratTugasSelect = document.getElementById('laporanSuratTugasId');
    if (suratTugasSelect) suratTugasSelect.value = h.suratTugasId || '';
    
    document.getElementById('laporanDasar').value = h.dasar || '';
    document.getElementById('laporanMaksud').value = h.maksud || '';
    document.getElementById('laporanLamaPerjalanan').value = h.lamaPerjalanan || '';
    document.getElementById('laporanTanggalBerangkat').value = h.tanggalBerangkat || '';
    document.getElementById('laporanTanggalKembali').value = h.tanggalKembali || '';
    document.getElementById('laporanTujuan').value = h.tujuan || '';
    document.getElementById('laporanDisampaikanKepada').value = h.disampaikanKepada || '';
    
    // Render hasil list
    const hasil = h.hasil || [];
    laporanHasilList = [...hasil];
    renderHasilTable();
}

function renderLaporanMengetahui() {
    const m = laporanPerjalananDraft?.mengetahui || {};
    document.getElementById('laporanMengetahuiJabatan').value = m.jabatan || '';
    document.getElementById('laporanMengetahuiNama').value = m.nama || '';
    document.getElementById('laporanMengetahuiNip').value = m.nip || '';
}

function clearDokumentasiPreview() {
    const preview = document.getElementById('dokumentasiPreview');
    if (preview) preview.innerHTML = '';
    const fileInput = document.getElementById('laporanDokumentasi');
    if (fileInput) fileInput.value = '';
}

async function handleDokumentasiUpload(event) {
    const files = Array.from(event.target.files);
    const preview = document.getElementById('dokumentasiPreview');
    if (!preview) return;
    
    // Limit to 6 files
    const totalFiles = laporanDokumentasiFiles.length + files.length;
    if (totalFiles > 6) {
        alert('Maksimal 6 foto dokumentasi!');
        return;
    }
    
    const convertImageToJpegDataUrl = async (blob, maxDim = 1280, quality = 0.7) => {
        const loadBitmap = async () => {
            if (typeof createImageBitmap === 'function') {
                try {
                    return await createImageBitmap(blob);
                } catch (e) {}
            }
            return await new Promise((resolve, reject) => {
                const img = new Image();
                img.onload = () => resolve(img);
                img.onerror = reject;
                img.src = URL.createObjectURL(blob);
            });
        };

        const img = await loadBitmap();
        const width = img.width || img.naturalWidth;
        const height = img.height || img.naturalHeight;
        const scale = Math.min(1, maxDim / Math.max(width, height));
        const targetW = Math.round(width * scale);
        const targetH = Math.round(height * scale);

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, targetW, targetH);
        return canvas.toDataURL('image/jpeg', quality);
    };

    for (const file of files) {
        if (!file.type.startsWith('image/')) continue;
        let sourceFile = file;
        const isHeic = /heic|heif/i.test(file.type) || /\.heic$/i.test(file.name);
        if (isHeic) {
            if (typeof heic2any === 'function') {
                try {
                    const converted = await heic2any({
                        blob: file,
                        toType: 'image/jpeg',
                        quality: 0.8
                    });
                    sourceFile = new File([converted], file.name.replace(/\.heic$/i, '.jpg'), { type: 'image/jpeg' });
                } catch (e) {
                    console.warn('Gagal konversi HEIC:', e);
                    alert('File HEIC tidak bisa diproses. Mohon upload JPG/PNG.');
                    continue;
                }
            } else {
                alert('File HEIC tidak didukung. Mohon upload JPG/PNG.');
                continue;
            }
        }

        try {
            const dataUrl = await convertImageToJpegDataUrl(sourceFile, 1280, 0.7);
            laporanDokumentasiFiles.push({
                name: sourceFile.name,
                data: dataUrl
            });
            renderDokumentasiPreview();
        } catch (e) {
            console.warn('Gagal kompres gambar:', e);
            alert('Gagal memproses foto. Coba foto lain atau JPG/PNG.');
        }
    }
}

function renderDokumentasiPreview() {
    const preview = document.getElementById('dokumentasiPreview');
    if (!preview) return;
    
    preview.innerHTML = laporanDokumentasiFiles.map((file, idx) => `
        <div style="position: relative; width: 100px; height: 100px; border: 1px solid #ddd; border-radius: 4px; overflow: hidden;">
            <img src="${file.data}" style="width: 100%; height: 100%; object-fit: cover;">
            <button type="button" onclick="removeDokumentasi(${idx})" style="position: absolute; top: 2px; right: 2px; background: red; color: white; border: none; border-radius: 50%; width: 20px; height: 20px; cursor: pointer; font-size: 12px;">&times;</button>
        </div>
    `).join('');
}

function removeDokumentasi(index) {
    laporanDokumentasiFiles.splice(index, 1);
    renderDokumentasiPreview();
}

function populateLaporanSuratTugasOptions() {
    const select = document.getElementById('laporanSuratTugasId');
    if (!select) return;
    select.innerHTML = '<option value="">Pilih Nomor Surat Tugas</option>';
    if (Array.isArray(suratTugasData)) {
        suratTugasData.forEach(st => {
            const opt = document.createElement('option');
            opt.value = st.id;
            opt.textContent = st.nomorSuratTugas || st.nomor_surat_tugas || st.id;
            select.appendChild(opt);
        });
    }
}

function applyLaporanFromSuratTugas(suratTugasId) {
    const st = suratTugasData.find(item => item.id === suratTugasId);
    if (!st) return;
    
    // Set Dasar - dari dasar_surat (bisa array atau string)
    let dasarText = '';
    const dasarSurat = st.dasarSurat || st.dasar_surat;
    if (Array.isArray(dasarSurat)) {
        dasarText = dasarSurat.join('\n');
    } else if (dasarSurat) {
        dasarText = dasarSurat;
    } else {
        // Fallback ke nomor surat tugas
        dasarText = `Surat Tugas Nomor: ${st.nomorSuratTugas || st.nomor_surat_tugas || ''} Tanggal ${formatRincianDate(st.tanggalSuratTugas || st.tanggal_surat_tugas || '')}`;
    }
    document.getElementById('laporanDasar').value = dasarText;
    
    // Set Maksud - dari maksud_penugasan
    const maksudText = st.maksudPenugasan || st.maksud_penugasan || st.uraianTugas || st.uraian_tugas || st.maksud || '';
    document.getElementById('laporanMaksud').value = maksudText;
    
    // Set Tujuan dari surat tugas
    const tujuanST = st.tujuanBerangkat || st.tujuan_berangkat || '';
    const asalST = st.asalBerangkat || st.asal_berangkat || '';
    
    // Find related SPD
    const relatedSPD = spdData.find(spd => {
        const stId = st.id;
        // Check if SPD references this Surat Tugas
        return spd.suratTugasId === stId || spd.surat_tugas_id === stId;
    });
    
    // Ambil tanggal dari SPD atau Surat Tugas
    const tglBerangkat = relatedSPD?.tanggalBerangkat || relatedSPD?.tanggal_berangkat || st.tanggalBerangkat || st.tanggal_berangkat || '';
    const tglKembali = relatedSPD?.tanggalKembali || relatedSPD?.tanggal_kembali || st.tanggalKembali || st.tanggal_kembali || '';
    
    // Set tanggal
    document.getElementById('laporanTanggalBerangkat').value = formatRincianDate(tglBerangkat);
    document.getElementById('laporanTanggalKembali').value = formatRincianDate(tglKembali);
    
    // Hitung lama perjalanan otomatis
    let lamaPerjalanan = relatedSPD?.lamanyaPerjalanan || relatedSPD?.lamanya_perjalanan || '';
    if (!lamaPerjalanan && tglBerangkat && tglKembali) {
        try {
            const dateBerangkat = new Date(tglBerangkat);
            const dateKembali = new Date(tglKembali);
            const diffTime = Math.abs(dateKembali - dateBerangkat);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; // +1 karena termasuk hari berangkat
            lamaPerjalanan = `${diffDays} hari`;
        } catch (e) {
            console.warn('Error calculating lama perjalanan:', e);
        }
    }
    document.getElementById('laporanLamaPerjalanan').value = lamaPerjalanan;
    
    // Set tujuan
    document.getElementById('laporanTujuan').value = relatedSPD?.tempatTujuan || relatedSPD?.tempat_tujuan || tujuanST || '';
    
    // Auto-fill pembuat laporan from pegawai in surat tugas
    const pembuatList = st.pegawaiList || st.pegawai_list || st.pegawai || [];
    if (pembuatList.length > 0) {
        laporanPerjalananDraft.pembuat = [];
        pembuatList.forEach(p => {
            const pegawaiId = typeof p === 'string' ? p : (p.pegawaiId || p.pegawai_id || p.id || p);
            const pegawai = pegawaiData.find(pg => pg.id === pegawaiId);
            if (pegawai) {
                laporanPerjalananDraft.pembuat.push({
                    nama: pegawai.nama_pegawai || pegawai.namaPegawai || pegawai.nama || '',
                    nip: pegawai.nip || ''
                });
            }
        });
        renderPembuatLaporanTable();
    }
}

function applyLaporanMengetahuiAutoFields() {
    if (!Array.isArray(penandatanganData) || penandatanganData.length === 0) return;
    
    // Find Kepala Dinas or similar
    const kepala = penandatanganData.find(p => {
        const jabatan = (p.jabatan_penandatangan || p.jabatanPenandatangan || p.jabatan || '').toLowerCase();
        return jabatan.includes('kepala') || jabatan.includes('kadis');
    });
    
    if (kepala) {
        const jabatanInput = document.getElementById('laporanMengetahuiJabatan');
        const namaInput = document.getElementById('laporanMengetahuiNama');
        const nipInput = document.getElementById('laporanMengetahuiNip');
        const disampaikanInput = document.getElementById('laporanDisampaikanKepada');
        
        const jabatanKepala = kepala.jabatan_penandatangan || kepala.jabatanPenandatangan || '';
        
        if (jabatanInput && !jabatanInput.value) jabatanInput.value = jabatanKepala;
        if (namaInput && !namaInput.value) namaInput.value = kepala.nama_penandatangan || kepala.namaPenandatangan || '';
        if (nipInput && !nipInput.value) nipInput.value = kepala.nip_penandatangan || kepala.nipPenandatangan || '';
        if (disampaikanInput && !disampaikanInput.value) {
            const withKab = /kab\.?\s*hst/i.test(jabatanKepala) ? jabatanKepala : `${jabatanKepala} Kab. HST`;
            disampaikanInput.value = withKab;
        }
    }
}

async function loadLaporanPerjalananList() {
    const startTime = performance.now();
    console.log('⏱️ [Laporan Perjalanan] Mulai load data dari database...');
    
    if (supabaseClient) {
        try {
            const { data, error } = await supabaseClient
                .from('laporan_perjalanan')
                .select('*')
                .order('created_at', { ascending: false });
            if (error) throw error;
            if (data) {
                laporanPerjalananData = data.map(item => ({
                    id: item.id,
                    header: item.header || {},
                    pembuat: item.pembuat || [],
                    mengetahui: item.mengetahui || {},
                    dokumentasi: item.dokumentasi || [],
                    created_at: item.created_at,
                    updated_at: item.updated_at
                }));
            }
        } catch (error) {
            console.error('Error loading laporan perjalanan data:', error);
            laporanPerjalananData = [];
        }
    } else {
        laporanPerjalananData = [];
    }
    
    const renderStartTime = performance.now();
    renderLaporanPerjalananList();
    const renderEndTime = performance.now();
    
    const loadDuration = ((renderStartTime - startTime) / 1000).toFixed(3);
    const renderDuration = ((renderEndTime - renderStartTime) / 1000).toFixed(3);
    const totalDuration = ((renderEndTime - startTime) / 1000).toFixed(3);
    
    console.log(`📊 [Laporan Perjalanan] Load data: ${loadDuration}s | Render: ${renderDuration}s | Total: ${totalDuration}s`);
    console.log(`📈 [Laporan Perjalanan] Jumlah data: ${laporanPerjalananData.length} record`);
}

function loadLaporanPerjalananListFromLocalStorage() {
    // LocalStorage dimatikan agar tidak membingungkan
    laporanPerjalananData = [];
}

function saveLaporanPerjalananList() {
    // LocalStorage dimatikan agar tidak membingungkan
}

function renderLaporanPerjalananList() {
    const tbody = document.getElementById('tableLaporanPerjalananBody');
    if (!tbody) return;
    if (!Array.isArray(laporanPerjalananData) || laporanPerjalananData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center">Tidak ada data laporan perjalanan</td></tr>';
        return;
    }

    tbody.innerHTML = '';
    laporanPerjalananData.forEach((record, index) => {
        const header = record.header || {};
        const pembuat = record.pembuat || [];
        const pembuatNames = pembuat.map(p => p.nama).filter(Boolean).join(', ');

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${index + 1}</td>
            <td>${header.suratTugasNomor || header.suratTugasId || '-'}</td>
            <td>${(header.maksud || '-').substring(0, 40)}${(header.maksud || '').length > 40 ? '...' : ''}</td>
            <td>${header.tujuan || '-'}</td>
            <td>${header.tanggalBerangkat || '-'}</td>
            <td>${pembuatNames || '-'}</td>
            <td>
                <div class="table-actions">
                    <button class="btn-icon btn-edit" onclick="editLaporanPerjalanan(${index})" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon btn-print" onclick="cetakLaporanPerjalanan(${index})" title="Cetak PDF">
                        <i class="fas fa-print"></i>
                    </button>
                    <button class="btn-icon btn-delete" onclick="deleteLaporanPerjalanan(${index})" title="Hapus">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

async function loadSuratTugasDataForLaporan() {
    const startTime = performance.now();
    if (!supabaseClient) return;
    if (Array.isArray(suratTugasData) && suratTugasData.length > 0) {
        const duration = ((performance.now() - startTime) / 1000).toFixed(3);
        console.log(`⚡ [Surat Tugas] Data sudah di-cache (${suratTugasData.length} records) - ${duration}s`);
        return;
    }
    try {
        const { data, error } = await supabaseClient
            .from('surat_tugas')
            .select('*')
            .order('created_at', { ascending: false });
        if (error) throw error;
        if (data) {
            suratTugasData = data.map(item => ({
                id: item.id,
                nomorSuratTugas: item.nomor_surat_tugas,
                tanggalSuratTugas: item.tanggal_surat_tugas,
                dasarSurat: item.dasar_surat,
                maksudPenugasan: item.maksud_penugasan,
                asalBerangkat: item.asal_berangkat,
                tujuanBerangkat: item.tujuan_berangkat,
                tanggalBerangkat: item.tanggal_berangkat,
                tanggalKembali: item.tanggal_kembali,
                jumlahOrang: item.jumlah_orang,
                pegawai: item.pegawai || [],
                uraianTugas: item.uraian_tugas,
                pegawaiList: item.pegawai_list || item.pegawai || [],
                created_at: item.created_at
            }));
        }
        const duration = ((performance.now() - startTime) / 1000).toFixed(3);
        console.log(`📊 [Surat Tugas] Load dari database: ${duration}s (${suratTugasData.length} records)`);
    } catch (error) {
        console.error('Error loading surat tugas for laporan:', error);
    }
}

async function showFormLaporanPerjalanan(index = null) {
    const modal = document.getElementById('formLaporanPerjalananModal');
    const form = document.getElementById('formLaporanPerjalanan');
    const formTitle = document.getElementById('formLaporanPerjalananTitle');
    if (!modal || !form) return;

    // Load all data in parallel for faster form opening
    await Promise.all([
        loadSuratTugasDataForLaporan(),
        loadSPDDataForRincian(),
        loadPegawaiDataForRincian(),
        loadPenandatanganDataForRincian()
    ]);
    populateLaporanSuratTugasOptions();

    editingLaporanPerjalananId = index;
    if (index !== null && laporanPerjalananData[index]) {
        formTitle.textContent = 'Edit Laporan Perjalanan';
        laporanPerjalananDraft = JSON.parse(JSON.stringify(laporanPerjalananData[index]));
        laporanDokumentasiFiles = laporanPerjalananDraft.dokumentasi || [];
        laporanHasilList = laporanPerjalananDraft.header?.hasil || [];
        renderLaporanHeader();
        renderHasilTable();
        renderPembuatLaporanTable();
        renderLaporanMengetahui();
        renderDokumentasiPreview();
    } else {
        formTitle.textContent = 'Tambah Laporan Perjalanan';
        form.reset();
        laporanHasilList = [];
        resetLaporanPerjalananDraft();
        applyLaporanMengetahuiAutoFields();
    }

    modal.style.display = 'flex';
}

function closeFormLaporanPerjalanan() {
    const modal = document.getElementById('formLaporanPerjalananModal');
    if (modal) modal.style.display = 'none';
}

function showLaporanLoading(message) {
    const existing = document.getElementById('laporanLoadingOverlay');
    if (existing) existing.remove();
    const loadingMsg = document.createElement('div');
    loadingMsg.id = 'laporanLoadingOverlay';
    loadingMsg.style.cssText = 'position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); background: rgba(0,0,0,0.8); color: white; padding: 16px 20px; border-radius: 6px; z-index: 10000;';
    loadingMsg.textContent = message || 'Harap tunggu...';
    document.body.appendChild(loadingMsg);
    return loadingMsg;
}

function hideLaporanLoading() {
    const existing = document.getElementById('laporanLoadingOverlay');
    if (existing?.parentNode) {
        existing.parentNode.removeChild(existing);
    }
}

async function saveLaporanPerjalanan() {
    const form = document.getElementById('formLaporanPerjalanan');
    if (form?.dataset?.saving === 'true') {
        return;
    }
    if (form) {
        form.dataset.saving = 'true';
    }
    const submitBtn = form?.querySelector('button[type="submit"]');
    if (submitBtn) {
        submitBtn.disabled = true;
    }
    showLaporanLoading('Harap tunggu, menyimpan laporan...');

    const finishSave = () => {
        if (form) {
            form.dataset.saving = 'false';
        }
        if (submitBtn) {
            submitBtn.disabled = false;
        }
        hideLaporanLoading();
    };

    syncLaporanPerjalananDraft();
    
    // Get surat tugas nomor
    const st = suratTugasData.find(item => item.id === laporanPerjalananDraft.header.suratTugasId);
    const suratTugasNomor = st?.nomorSuratTugas || st?.nomor_surat_tugas || '';
    
    const payload = {
        header: { ...laporanPerjalananDraft.header, suratTugasNomor },
        pembuat: laporanPerjalananDraft.pembuat || [],
        mengetahui: laporanPerjalananDraft.mengetahui || {},
        dokumentasi: laporanDokumentasiFiles,
        updated_at: new Date().toISOString()
    };

    if (supabaseClient) {
        const doSave = async () => {
            if (editingLaporanPerjalananId !== null && laporanPerjalananData[editingLaporanPerjalananId]?.id) {
                const { data, error } = await supabaseClient
                    .from('laporan_perjalanan')
                    .update(payload)
                    .eq('id', laporanPerjalananData[editingLaporanPerjalananId].id)
                    .select();
                if (error) throw error;
                if (data && data[0]) {
                    await loadLaporanPerjalananList();
                }
            } else {
                const { data, error } = await supabaseClient
                    .from('laporan_perjalanan')
                    .insert([payload])
                    .select();
                if (error) throw error;
                if (data && data[0]) {
                    await loadLaporanPerjalananList();
                }
            }
            closeFormLaporanPerjalanan();
        };

        try {
            await doSave();
        } catch (error) {
            console.error('Error saving laporan perjalanan:', error);
            alert('Error menyimpan ke database: ' + (error.message || 'Unknown error'));
        } finally {
            finishSave();
        }
    } else {
        alert('Supabase belum terhubung. Data tidak disimpan.');
        finishSave();
    }
}

function editLaporanPerjalanan(index) {
    showFormLaporanPerjalanan(index);
}

function deleteLaporanPerjalanan(index) {
    if (document.body?.dataset?.laporanDeleting === 'true') return;
    if (!confirm('Hapus data laporan perjalanan ini?')) return;
    const record = laporanPerjalananData[index];
    if (!record) return;

    document.body.dataset.laporanDeleting = 'true';
    showLaporanLoading('Harap tunggu, menghapus laporan...');

    const finishDelete = () => {
        document.body.dataset.laporanDeleting = 'false';
        hideLaporanLoading();
    };

    if (supabaseClient && record.id) {
        supabaseClient
            .from('laporan_perjalanan')
            .delete()
            .eq('id', record.id)
            .then(({ error }) => {
                if (error) throw error;
                laporanPerjalananData.splice(index, 1);
                renderLaporanPerjalananList();
            })
            .catch((error) => {
                console.error('Error deleting laporan perjalanan:', error);
                alert('Error menghapus data: ' + (error.message || 'Unknown error'));
            })
            .finally(() => finishDelete());
    } else {
        alert('Supabase belum terhubung. Data tidak dapat dihapus.');
        finishDelete();
    }
}

async function cetakLaporanPerjalanan(index) {
    if (index === undefined || index === null) {
        alert('Index tidak valid');
        return;
    }
    const record = laporanPerjalananData[index];
    if (!record) {
        alert('Data laporan perjalanan tidak ditemukan');
        return;
    }

    try {
        if (typeof PDFLib === 'undefined') {
            alert('Library PDF belum dimuat. Silakan refresh halaman.');
            return;
        }

        const loadingMsg = document.createElement('div');
        loadingMsg.style.cssText = 'position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); background: rgba(0,0,0,0.8); color: white; padding: 20px; border-radius: 5px; z-index: 10000;';
        loadingMsg.textContent = '⏳ Memproses PDF Laporan Perjalanan...';
        document.body.appendChild(loadingMsg);

        const pdfDoc = await PDFLib.PDFDocument.create();
        const pageWidth = 612;
        const pageHeight = 936;
        let page = pdfDoc.addPage([pageWidth, pageHeight]);
        const { width, height } = page.getSize();
        const font = await pdfDoc.embedFont(PDFLib.StandardFonts.Helvetica);
        const fontBold = await pdfDoc.embedFont(PDFLib.StandardFonts.HelveticaBold);
        const fontItalic = await pdfDoc.embedFont(PDFLib.StandardFonts.HelveticaOblique);

        const margin = 40;
        const header = record.header || {};
        const pembuat = record.pembuat || [];
        const mengetahui = record.mengetahui || {};
        const dokumentasi = record.dokumentasi || [];

        // Helper functions
        const toLines = (text) => (text || '').toString().split('\n').map(line => line.replace(/\r/g, ''));
        const normalizePdfText = (text) => (text || '').toString().replace(/\s+/g, ' ').trim();
        const wrapTextLines = (text, maxWidth, size = 10, textFont = font) => {
            const words = normalizePdfText(text).split(' ').filter(Boolean);
            const lines = [];
            let line = '';
            words.forEach(word => {
                const testLine = line ? `${line} ${word}` : word;
                if (textFont.widthOfTextAtSize(testLine, size) <= maxWidth) {
                    line = testLine;
                } else {
                    if (line) lines.push(line);
                    line = word;
                }
            });
            if (line) lines.push(line);
            return lines;
        };
        const drawJustifiedText = (text, x, y, maxWidth, size = 10, textFont = font, lineGap = 14) => {
            const words = normalizePdfText(text).split(' ').filter(Boolean);
            if (words.length === 0) return { height: 0 };
            const lines = [];
            let lineWords = [];
            let lineWidth = 0;
            words.forEach(word => {
                const wordWidth = textFont.widthOfTextAtSize(word, size);
                const spaceWidth = textFont.widthOfTextAtSize(' ', size);
                const testWidth = lineWords.length === 0 ? wordWidth : lineWidth + spaceWidth + wordWidth;
                if (testWidth <= maxWidth) {
                    lineWords.push(word);
                    lineWidth = testWidth;
                } else {
                    lines.push(lineWords);
                    lineWords = [word];
                    lineWidth = wordWidth;
                }
            });
            if (lineWords.length > 0) lines.push(lineWords);

            lines.forEach((lineWordsArr, idx) => {
                const isLastLine = idx === lines.length - 1;
                const lineText = lineWordsArr.join(' ');
                if (isLastLine || lineWordsArr.length === 1) {
                    page.drawText(lineText, { x, y: y - (idx * lineGap), size, font: textFont });
                    return;
                }
                const wordsWidth = lineWordsArr.reduce((sum, w) => sum + textFont.widthOfTextAtSize(w, size), 0);
                const gaps = lineWordsArr.length - 1;
                const extraSpace = maxWidth - wordsWidth;
                const spaceWidth = extraSpace / gaps;
                let cursorX = x;
                lineWordsArr.forEach((w, wIdx) => {
                    page.drawText(w, { x: cursorX, y: y - (idx * lineGap), size, font: textFont });
                    cursorX += textFont.widthOfTextAtSize(w, size);
                    if (wIdx < gaps) cursorX += spaceWidth;
                });
            });
            return { height: lines.length * lineGap };
        };

        // Load nama dinas
        let namaDinas = null;
        if (supabaseClient) {
            try {
                const { data, error } = await supabaseClient.from('nama_dinas').select('*').order('created_at', { ascending: false }).limit(1);
                if (!error && data && data[0]) namaDinas = data[0];
            } catch (e) {}
        }
        if (!namaDinas) {
            loadNamaDinasFromLocalStorage();
            if (Array.isArray(namaDinasData) && namaDinasData.length > 0) {
                namaDinas = {
                    instansi: namaDinasData[0].instansi,
                    perangkat_daerah: namaDinasData[0].perangkatDaerah,
                    alamat: namaDinasData[0].alamat,
                    kota: namaDinasData[0].kota,
                    provinsi: namaDinasData[0].provinsi,
                    kode_pos: namaDinasData[0].kodePos,
                    telepon: namaDinasData[0].telepon,
                    faksimile: namaDinasData[0].faksimile,
                    laman: namaDinasData[0].laman,
                    email: namaDinasData[0].email
                };
            }
        }

        // Header (Kop) - sama persis dengan SPD
        let headerTop = height - 50;
        let logoWidth = 50;
        let logoHeight = 50;
        
        // Try to load logo
        try {
            const logoBytes = await fetch('logo barabai.png').then(r => r.arrayBuffer());
            const logoImage = await pdfDoc.embedPng(logoBytes);
            page.drawImage(logoImage, {
                x: margin,
                y: headerTop - logoHeight,
                width: logoWidth,
                height: logoHeight
            });
        } catch (e) {
            // ignore logo if missing
        }

        // Instansi (Pemerintah Kabupaten) - size 15 seperti SPD
        const instansiText = (namaDinas?.instansi || 'PEMERINTAH KABUPATEN HULU SUNGAI TENGAH').toUpperCase();
        const instansiWidth = font.widthOfTextAtSize(instansiText, 15);
        page.drawText(instansiText, { x: (width - instansiWidth) / 2, y: headerTop - 12, size: 15, font });

        // Perangkat Daerah (Nama Dinas) - handle line break untuk "INFORMATIKA,"
        const perangkatTextRaw = (namaDinas?.perangkat_daerah || 'DINAS KOMUNIKASI DAN INFORMATIKA').toUpperCase();
        const perangkatText = perangkatTextRaw.replace('INFORMATIKA,', 'INFORMATIKA,\n');
        const perangkatLines = toLines(perangkatText);
        let perangkatY = headerTop - 32;
        perangkatLines.forEach(line => {
            const lineWidth = fontBold.widthOfTextAtSize(line, 16);
            page.drawText(line, { x: (width - lineWidth) / 2, y: perangkatY, size: 16, font: fontBold });
            perangkatY -= 18;
        });

        // Alamat lengkap dengan provinsi
        const alamatParts = [
            namaDinas?.alamat,
            namaDinas?.kota,
            namaDinas?.provinsi,
            namaDinas?.kode_pos ? `Kode Pos ${namaDinas.kode_pos}` : null
        ].filter(Boolean).join(', ');
        
        // Kontak line 1 (Telepon, Faksimile)
        const kontakLine1 = [
            namaDinas?.telepon ? `Telepon ${namaDinas.telepon}` : null,
            namaDinas?.faksimile ? `Faksimile ${namaDinas.faksimile}` : null
        ].filter(Boolean).join(' , ');
        
        // Kontak line 2 (Laman, Pos-el)
        const kontakLine2 = [
            namaDinas?.laman ? `Laman ${namaDinas.laman}` : null,
            namaDinas?.email ? `Pos-el ${namaDinas.email}` : null
        ].filter(Boolean).join(' , ');

        let kopY = headerTop - 44 - (perangkatLines.length - 1) * 18;
        const alamatLines = wrapTextLines(alamatParts || 'Alamat ...', width - margin * 2, 11, font);
        alamatLines.forEach(line => {
            const lineWidth = font.widthOfTextAtSize(line, 11);
            page.drawText(line, { x: (width - lineWidth) / 2, y: kopY, size: 11, font });
            kopY -= 14;
        });
        
        const kontakLines = [
            ...(kontakLine1 ? [kontakLine1] : []),
            ...(kontakLine2 ? [kontakLine2] : [])
        ];
        kontakLines.forEach(line => {
            const lineWidth = font.widthOfTextAtSize(line, 11);
            page.drawText(line, { x: (width - lineWidth) / 2, y: kopY + 2, size: 11, font });
            kopY -= 12;
        });

        // Garis header - upper thin (0.6), lower thick (2) seperti SPD
        const lineY1 = kopY + 4;
        const lineY2 = lineY1 - 3;
        page.drawLine({ start: { x: margin, y: lineY1 }, end: { x: width - margin, y: lineY1 }, thickness: 0.6 });
        page.drawLine({ start: { x: margin, y: lineY2 }, end: { x: width - margin, y: lineY2 }, thickness: 2 });

        let currentY = lineY2 - 25;

        // Title
        const title = 'LAPORAN PERJALANAN DINAS';
        page.drawText(title, { x: (width - fontBold.widthOfTextAtSize(title, 12)) / 2, y: currentY, size: 12, font: fontBold });
        currentY -= 25;

        // Content
        const labelX = margin;
        const colonX = margin + 150;
        const valueX = margin + 160;
        const maxValueWidth = width - valueX - margin;
        const contentTop = height - 60;
        const bottomMargin = 80;
        const ensureSpace = (yPos, neededHeight) => {
            if (yPos - neededHeight < bottomMargin) {
                page = pdfDoc.addPage([pageWidth, pageHeight]);
                return contentTop;
            }
            return yPos;
        };

        // 1. Dasar
        page.drawText('1.', { x: labelX, y: currentY, size: 10, font });
        page.drawText('Dasar', { x: labelX + 15, y: currentY, size: 10, font });
        page.drawText(':', { x: colonX, y: currentY, size: 10, font });
        const dasarLines = wrapTextLines(header.dasar || '', maxValueWidth, 10, font);
        dasarLines.forEach((line, idx) => {
            page.drawText(line, { x: valueX, y: currentY - (idx * 14), size: 10, font });
        });
        currentY -= Math.max(dasarLines.length * 14, 14) + 5;

        // 2. Maksud
        page.drawText('2.', { x: labelX, y: currentY, size: 10, font });
        page.drawText('Maksud Perjalanan Dinas', { x: labelX + 15, y: currentY, size: 10, font });
        page.drawText(':', { x: colonX, y: currentY, size: 10, font });
        const maksudLines = wrapTextLines(header.maksud || '', maxValueWidth, 10, font);
        maksudLines.forEach((line, idx) => {
            page.drawText(line, { x: valueX, y: currentY - (idx * 14), size: 10, font });
        });
        currentY -= Math.max(maksudLines.length * 14, 14) + 10;

        // 3. Detail Perjalanan
        page.drawText('3.', { x: labelX, y: currentY, size: 10, font });
        page.drawText('a. Lama Perjalanan', { x: labelX + 15, y: currentY, size: 10, font });
        page.drawText(':', { x: colonX, y: currentY, size: 10, font });
        page.drawText(header.lamaPerjalanan || '', { x: valueX, y: currentY, size: 10, font });
        currentY -= 14;

        page.drawText('b. Tanggal Berangkat', { x: labelX + 15, y: currentY, size: 10, font });
        page.drawText(':', { x: colonX, y: currentY, size: 10, font });
        page.drawText(header.tanggalBerangkat || '', { x: valueX, y: currentY, size: 10, font });
        currentY -= 14;

        page.drawText('c. Tanggal Kembali', { x: labelX + 15, y: currentY, size: 10, font });
        page.drawText(':', { x: colonX, y: currentY, size: 10, font });
        page.drawText(header.tanggalKembali || '', { x: valueX, y: currentY, size: 10, font });
        currentY -= 18;

        // 4. Tujuan
        page.drawText('4.', { x: labelX, y: currentY, size: 10, font });
        page.drawText('Tujuan', { x: labelX + 15, y: currentY, size: 10, font });
        page.drawText(':', { x: colonX, y: currentY, size: 10, font });
        page.drawText(header.tujuan || '', { x: valueX, y: currentY, size: 10, font });
        currentY -= 18;

        // 5. Hasil Yang Dicapai
        page.drawText('5.', { x: labelX, y: currentY, size: 10, font });
        page.drawText('Hasil Yang Dicapai', { x: labelX + 15, y: currentY, size: 10, font });
        page.drawText(':', { x: colonX, y: currentY, size: 10, font });
        const hasil = header.hasil || [];
        const numberGap = 16;
        let hasilY = currentY;
        hasil.forEach((h, idx) => {
            const cleanHasil = normalizePdfText(h);
            if (!cleanHasil) return;
            const lineCount = wrapTextLines(cleanHasil, maxValueWidth - numberGap, 10, font).length || 1;
            const blockHeight = Math.max(lineCount * 14, 14);
            hasilY = ensureSpace(hasilY, blockHeight + 6);
            page.drawText(`${idx + 1}.`, { x: valueX, y: hasilY, size: 10, font });
            drawJustifiedText(
                cleanHasil,
                valueX + numberGap,
                hasilY,
                maxValueWidth - numberGap,
                10,
                font,
                14
            );
            hasilY -= blockHeight;
        });
        currentY = hasilY - 10;

        // 6. Disampaikan Kepada
        const labelDisampaikan = 'Laporan ini disampaikan kepada';
        const labelMaxWidth = colonX - (labelX + 15) - 4;
        const labelLines = wrapTextLines(labelDisampaikan, labelMaxWidth, 10, font);
        const disampaikanLines = wrapTextLines(header.disampaikanKepada || '', maxValueWidth, 10, font);
        const lineCount = Math.max(labelLines.length, disampaikanLines.length, 1);
        currentY = ensureSpace(currentY, lineCount * 14 + 15);

        page.drawText('6.', { x: labelX, y: currentY, size: 10, font });
        labelLines.forEach((line, idx) => {
            page.drawText(line, { x: labelX + 15, y: currentY - (idx * 14), size: 10, font });
        });
        page.drawText(':', { x: colonX, y: currentY, size: 10, font });
        disampaikanLines.forEach((line, idx) => {
            page.drawText(line, { x: valueX, y: currentY - (idx * 14), size: 10, font });
        });
        currentY -= lineCount * 14 + 15;

        // Closing statement
        currentY = ensureSpace(currentY, 40);
        page.drawText('Demikian laporan perjalan dinas ini dibuat untuk diketahui dan sebagai bahan seperlunya.', { x: margin, y: currentY, size: 10, font });
        currentY -= 30;

        // Signatures
        const signatureHeight = 120 + (pembuat.length * 80);
        currentY = ensureSpace(currentY, signatureHeight);
        const rightColX = width - margin - 180;
        page.drawText('Yang membuat laporan,', { x: rightColX, y: currentY, size: 10, font });
        currentY -= 20;

        // Mengetahui (left)
        page.drawText('Mengetahui :', { x: margin, y: currentY, size: 10, font });
        currentY -= 14;
        
        const mengetahuiJabatan = mengetahui.jabatan || 'Kepala Dinas';
        const mengetahuiJabatanLines = toLines(mengetahuiJabatan.replace('Informatika,', 'Informatika,\n')).map(line => line.trimStart());
        mengetahuiJabatanLines.forEach((line, idx) => {
            page.drawText(line, { x: margin, y: currentY - (idx * 14), size: 10, font });
        });
        currentY -= (mengetahuiJabatanLines.length - 1) * 14;

        // Pembuat laporan (right) - bisa multiple
        let pembuatY = currentY + 14;
        const pembuatBlockHeight = 80;
        pembuat.forEach((p, idx) => {
            if (p.nama) {
                const lineY = pembuatY - (idx * pembuatBlockHeight);
                page.drawText(`${idx + 1}. Nama       : ${p.nama}`, { x: rightColX, y: lineY, size: 10, font });
                page.drawText('   Tanda tangan :', { x: rightColX, y: lineY - 14, size: 10, font });
            }
        });

        currentY -= 50;

        // Nama penandatangan mengetahui
        page.drawText(`${mengetahui.nama || 'NAMA'}`, { x: margin, y: currentY, size: 10, font });
        currentY -= 14;
        page.drawText(`NIP. ${mengetahui.nip || ''}`, { x: margin, y: currentY, size: 9, font });

        // Page 2 for documentation if any
        if (dokumentasi.length > 0) {
            const page2 = pdfDoc.addPage([pageWidth, pageHeight]);
            let docY = height - 50;
            
            page2.drawText('DOKUMENTASI KEGIATAN', { x: (width - fontBold.widthOfTextAtSize('DOKUMENTASI KEGIATAN', 14)) / 2, y: docY, size: 14, font: fontBold });
            docY -= 30;

            const photoWidth = 180;
            const photoHeight = 135;
            const photosPerRow = 2;
            const photoGap = 20;

            const getDocData = (doc) => {
                if (!doc) return '';
                if (typeof doc === 'string') return doc;
                return doc.data || doc.base64 || doc.url || '';
            };

            for (let i = 0; i < dokumentasi.length && i < 6; i++) {
                const doc = dokumentasi[i];
                const rawData = getDocData(doc);
                if (rawData) {
                    try {
                        let image;
                        let data = rawData;
                        if (!data.startsWith('data:image/')) {
                            data = `data:image/jpeg;base64,${data}`;
                        }
                        if (data.startsWith('data:image/png')) {
                            image = await pdfDoc.embedPng(data);
                        } else {
                            image = await pdfDoc.embedJpg(data);
                        }
                        
                        const col = i % photosPerRow;
                        const row = Math.floor(i / photosPerRow);
                        const x = margin + col * (photoWidth + photoGap);
                        const y = docY - row * (photoHeight + photoGap + 20) - photoHeight;
                        
                        page2.drawImage(image, { x, y, width: photoWidth, height: photoHeight });
                        page2.drawText(`Foto ${i + 1}`, { x: x + photoWidth / 2 - 15, y: y - 15, size: 9, font });
                    } catch (e) {
                        console.warn('Error embedding image:', e);
                    }
                }
            }
        }

        const pdfBytes = await pdfDoc.save();
        const blob = new Blob([pdfBytes], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `Laporan_Perjalanan_${Date.now()}.pdf`;
        link.click();
        URL.revokeObjectURL(url);
        document.body.removeChild(loadingMsg);
    } catch (error) {
        console.error('Error exporting laporan perjalanan to PDF:', error);
        alert('Error saat export PDF: ' + error.message);
    }
}

async function initLaporanPerjalananPage() {
    const initStartTime = performance.now();
    console.log('⏱️ [Laporan Perjalanan] Mulai inisialisasi halaman...');
    
    const form = document.getElementById('formLaporanPerjalanan');
    if (!form) return;

    const modal = document.getElementById('formLaporanPerjalananModal');
    if (modal) modal.style.display = 'none';

    // Load all data in parallel for faster initialization
    const dataLoadStartTime = performance.now();
    await Promise.all([
        loadSuratTugasDataForLaporan(),
        loadSPDDataForRincian(),
        loadPegawaiDataForRincian(),
        loadPenandatanganDataForRincian()
    ]);
    const dataLoadEndTime = performance.now();
    const dataLoadDuration = ((dataLoadEndTime - dataLoadStartTime) / 1000).toFixed(3);
    console.log(`📊 [Laporan Perjalanan] Load data form (parallel): ${dataLoadDuration}s`);
    
    const populateStartTime = performance.now();
    populateLaporanSuratTugasOptions();
    const populateEndTime = performance.now();
    const populateDuration = ((populateEndTime - populateStartTime) / 1000).toFixed(3);
    
    const initEndTime = performance.now();
    const initDuration = ((initEndTime - initStartTime) / 1000).toFixed(3);
    console.log(`📊 [Laporan Perjalanan] Populate options: ${populateDuration}s`);
    console.log(`✅ [Laporan Perjalanan] Inisialisasi halaman selesai: ${initDuration}s`);
    // renderLaporanPerjalananList() is already called in loadLaporanPerjalananList(), no need to call again

    if (laporanPerjalananInitialized) return;
    laporanPerjalananInitialized = true;

    // Surat Tugas change handler
    const stSelect = document.getElementById('laporanSuratTugasId');
    if (stSelect) {
        stSelect.addEventListener('change', (e) => {
            applyLaporanFromSuratTugas(e.target.value);
            syncLaporanPerjalananDraft();
        });
    }

    // Tambah hasil handler
    const tambahHasilBtn = document.getElementById('btnTambahHasil');
    if (tambahHasilBtn) {
        tambahHasilBtn.addEventListener('click', () => {
            addHasilItem();
            syncLaporanPerjalananDraft();
        });
    }

    // Hasil table event delegation
    const hasilTbody = document.getElementById('hasilTableBody');
    if (hasilTbody) {
        hasilTbody.addEventListener('click', (e) => {
            const removeBtn = e.target.closest('.hasil-remove');
            if (removeBtn) {
                const row = removeBtn.closest('tr');
                if (row) {
                    row.remove();
                    const remaining = hasilTbody.querySelectorAll('tr[data-hasil-row]');
                    if (remaining.length === 0) addHasilItem();
                    updateHasilRowNumbers();
                    syncLaporanPerjalananDraft();
                }
            }
        });

        hasilTbody.addEventListener('input', () => syncLaporanPerjalananDraft());
    }

    // Tambah pembuat handler
    const tambahPembuatBtn = document.getElementById('btnTambahPembuatLaporan');
    if (tambahPembuatBtn) {
        tambahPembuatBtn.addEventListener('click', () => {
            addPembuatLaporan();
            syncLaporanPerjalananDraft();
        });
    }

    // Dokumentasi upload handler
    const docInput = document.getElementById('laporanDokumentasi');
    if (docInput) {
        docInput.addEventListener('change', handleDokumentasiUpload);
    }

    // Pembuat table event delegation
    const pembuatTbody = document.getElementById('pembuatLaporanTableBody');
    if (pembuatTbody) {
        pembuatTbody.addEventListener('click', (e) => {
            const removeBtn = e.target.closest('.pembuat-remove');
            if (removeBtn) {
                const row = removeBtn.closest('tr');
                if (row) {
                    row.remove();
                    const remaining = pembuatTbody.querySelectorAll('tr[data-pembuat-row]');
                    if (remaining.length === 0) addPembuatLaporan();
                    updatePembuatRowNumbers();
                    syncLaporanPerjalananDraft();
                }
            }
        });

        pembuatTbody.addEventListener('input', () => syncLaporanPerjalananDraft());
    }

    // Form submit
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        saveLaporanPerjalanan();
    });

    // Modal close on overlay click
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeFormLaporanPerjalanan();
        });
    }
}

// Make Laporan Perjalanan functions globally available
window.showFormLaporanPerjalanan = showFormLaporanPerjalanan;
window.closeFormLaporanPerjalanan = closeFormLaporanPerjalanan;
window.editLaporanPerjalanan = editLaporanPerjalanan;
window.deleteLaporanPerjalanan = deleteLaporanPerjalanan;
window.cetakLaporanPerjalanan = cetakLaporanPerjalanan;
window.removeDokumentasi = removeDokumentasi;

// ===== Real-time Subscriptions (Optional) =====
function setupRealtimeSubscriptions() {
    if (!supabaseClient) return;
    
    // Example: Subscribe to real-time changes
    // You can customize this based on your needs
    
    // Subscribe to users table changes
    supabaseClient
        .channel('users-changes')
        .on('postgres_changes', 
            { event: '*', schema: 'public', table: 'users' },
            (payload) => {
                console.log('Users table changed:', payload);
                // Update UI accordingly
            }
        )
        .subscribe();
}

// ===== Initialize when DOM is ready =====
function initializeApp() {
    // Wait a bit to ensure all elements are rendered
    setTimeout(() => {
        initApp();
    }, 100);
}

initAuthView();
initTheme();
setupLandingEffects();

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    initializeApp();
}

// Initialize real-time subscriptions after a delay
setTimeout(setupRealtimeSubscriptions, 1000);

// Also try to initialize on window load as backup
window.addEventListener('load', () => {
    setTimeout(() => {
        initSubmenuToggle();
        initSubmenuNavigation();
    }, 200);
});
