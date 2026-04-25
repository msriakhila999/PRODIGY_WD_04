// main.js

document.addEventListener('DOMContentLoaded', () => {
    // -----------------------------------------
    // 0. Theme Toggle Logic
    // -----------------------------------------
    const themeToggleBtn = document.getElementById('theme-toggle');
    const themeToggleMobileBtn = document.getElementById('theme-toggle-mobile');
    const htmlElement = document.documentElement;

    // Check for saved user preference, if any, on load of the website
    const currentTheme = localStorage.getItem('theme');
    if (currentTheme) {
        if (currentTheme === 'dark') {
            htmlElement.classList.add('dark');
        } else {
            htmlElement.classList.remove('dark');
        }
    } else {
        // Default to dark mode if no preference
        htmlElement.classList.add('dark');
    }

    function toggleTheme() {
        if (htmlElement.classList.contains('dark')) {
            htmlElement.classList.remove('dark');
            localStorage.setItem('theme', 'light');
            updateParticleColor(false);
        } else {
            htmlElement.classList.add('dark');
            localStorage.setItem('theme', 'dark');
            updateParticleColor(true);
        }
    }

    themeToggleBtn.addEventListener('click', toggleTheme);
    themeToggleMobileBtn.addEventListener('click', toggleTheme);

    // -----------------------------------------
    // 1. Mobile Menu Toggle
    // -----------------------------------------
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    const mobileLinks = document.querySelectorAll('.mobile-link');

    mobileMenuBtn.addEventListener('click', () => {
        mobileMenu.classList.toggle('hidden');
    });

    mobileLinks.forEach(link => {
        link.addEventListener('click', () => {
            mobileMenu.classList.add('hidden');
        });
    });

    // -----------------------------------------
    // 2. Sticky Navbar & Active Link
    // -----------------------------------------
    const navbar = document.getElementById('navbar');
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-link');

    window.addEventListener('scroll', () => {
        // Navbar padding effect on scroll
        if (window.scrollY > 50) {
            navbar.classList.add('py-0');
            navbar.classList.remove('py-2');
        } else {
            navbar.classList.add('py-2');
            navbar.classList.remove('py-0');
        }

        // Active link switching
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (scrollY >= sectionTop - 200) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            // Tailwind removes these classes, so we rely on the specific nav-link styles in CSS
            // but we can toggle an 'active' class for the pseudo-element underline
            link.classList.remove('active');
            if (link.getAttribute('href').includes(current)) {
                link.classList.add('active');
            }
        });
    });

    // -----------------------------------------
    // 3. GSAP Animations
    // -----------------------------------------
    gsap.registerPlugin(ScrollTrigger);

    // Hero Section Animations
    const heroTl = gsap.timeline();
    heroTl.from('.hero-content h1', { y: 50, opacity: 0, duration: 1, ease: 'power3.out', delay: 0.2 })
          .from('.hero-content p', { y: 30, opacity: 0, duration: 0.8, ease: 'power3.out' }, '-=0.6')
          .from('.hero-content .flex a', { y: 20, opacity: 0, duration: 0.6, stagger: 0.1, ease: 'back.out(1.7)' }, '-=0.4')
          .from('.profile-glow', { scale: 0, opacity: 0, duration: 1, ease: 'elastic.out(1, 0.5)' }, '-=1');

    // Scroll Reveal Animations
    const revealElements = document.querySelectorAll('.gs-reveal');
    revealElements.forEach((el) => {
        gsap.fromTo(el, 
            { y: 50, opacity: 0 },
            {
                y: 0,
                opacity: 1,
                duration: 0.8,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: el,
                    start: 'top 85%',
                    toggleActions: 'play none none reverse'
                }
            }
        );
    });

    // -----------------------------------------
    // 4. Three.js - Minimal 3D Element
    // -----------------------------------------
    const bgCanvas = document.getElementById('bg-canvas');
    const bgScene = new THREE.Scene();
    const bgCamera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const bgRenderer = new THREE.WebGLRenderer({ canvas: bgCanvas, alpha: true, antialias: true });
    
    bgRenderer.setSize(window.innerWidth, window.innerHeight);
    bgRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Minimal Geometry (Icosahedron)
    const geometry = new THREE.IcosahedronGeometry(2, 0);
    
    const isDark = htmlElement.classList.contains('dark');
    
    // Material with wireframe
    const material = new THREE.MeshBasicMaterial({
        color: isDark ? 0x0ea5e9 : 0x2563eb, // cyan (dark) / blue (light)
        wireframe: true,
        transparent: true,
        opacity: isDark ? 0.2 : 0.1
    });

    const mesh = new THREE.Mesh(geometry, material);
    
    // Position it
    bgScene.add(mesh);
    bgCamera.position.z = 5;

    // Function to dynamically update color
    function updateParticleColor(isDarkMode) {
        if (isDarkMode) {
            material.color.setHex(0x0ea5e9);
            material.opacity = 0.2;
        } else {
            material.color.setHex(0x2563eb);
            material.opacity = 0.1;
        }
    }
    // Keep the name updateParticleColor as it's called by the theme toggle
    window.updateParticleColor = updateParticleColor;

    // Mouse interaction for parallax
    let mouseX = 0;
    let mouseY = 0;
    
    document.addEventListener('mousemove', (event) => {
        mouseX = (event.clientX / window.innerWidth) - 0.5;
        mouseY = (event.clientY / window.innerHeight) - 0.5;
    });

    const clock = new THREE.Clock();

    function animateBg() {
        requestAnimationFrame(animateBg);
        const elapsedTime = clock.getElapsedTime();

        // Slow rotation and floating
        mesh.rotation.y = elapsedTime * 0.1;
        mesh.rotation.x = elapsedTime * 0.05;
        mesh.position.y = Math.sin(elapsedTime * 0.5) * 0.2;

        // Subtle parallax effect based on mouse
        bgCamera.position.x += (mouseX * 0.5 - bgCamera.position.x) * 0.05;
        bgCamera.position.y += (-mouseY * 0.5 - bgCamera.position.y) * 0.05;
        bgCamera.lookAt(bgScene.position);

        bgRenderer.render(bgScene, bgCamera);
    }
    animateBg();

    // Resize handler
    window.addEventListener('resize', () => {
        bgCamera.aspect = window.innerWidth / window.innerHeight;
        bgCamera.updateProjectionMatrix();
        bgRenderer.setSize(window.innerWidth, window.innerHeight);
    });
});
