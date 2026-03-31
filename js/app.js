import { courses } from './constants.js';

// State Management
let visibleCourses = [...courses.slice(0, 6)];
let currentPage = 1;
const coursesPerPage = 6;
let loading = false;

// Theme Management
const initTheme = () => {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);
};

const toggleTheme = () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon(newTheme);
};

const updateThemeIcon = (theme) => {
    const icon = document.querySelector('.theme-toggle i');
    if (icon) {
        icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    }
};

// Navbar Logic
const handleScrollNavbar = () => {
    const navbar = document.getElementById('navbar');
    if (window.scrollY > 50) {
        navbar.classList.add('shrink');
    } else {
        navbar.classList.remove('shrink');
    }
};

// Hamburger Menu
const toggleMobileMenu = () => {
    const mobileMenu = document.getElementById('mobileMenu');
    mobileMenu.classList.toggle('open');
};

// Course Rendering
const renderCourses = (courseList) => {
    const grid = document.getElementById('courseGrid');
    if (!grid) return;
    
    grid.innerHTML = '';
    courseList.forEach(course => {
        const li = document.createElement('li');
        li.className = 'course-card reveal';
        li.innerHTML = `
            <h3>${course.title}</h3>
            <p>Category: ${course.category} | Level: ${course.level} | Rating: ${course.rating}/5</p>
            <span class="price-badge">${course.price}</span>
            <div class="course-footer">
                <button class="cta-btn secondary">Enroll Now</button>
            </div>
        `;
        li.addEventListener('click', () => {
            console.log(`Opening preview for ${course.title}`);
        });
        grid.appendChild(li);
        
        // Trigger reveal for new items
        setTimeout(() => li.classList.add('active'), 100);
    });
};

// Filtering Logic
const applyFilters = (filter, searchTerm) => {
    let filtered = courses.filter(course => {
        const matchesFilter = filter === 'all' || course.category === filter || course.level === filter;
        const matchesSearch = course.title.toLowerCase().includes(searchTerm);
        return matchesFilter && matchesSearch;
    });
    visibleCourses = filtered.slice(0, coursesPerPage * currentPage);
    renderCourses(visibleCourses);
};

// Infinite Scroll
const handleInfiniteScroll = () => {
    if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 1000 && !loading) {
        loading = true;
        const grid = document.getElementById('courseGrid');
        
        // Add skeleton loaders
        for (let i = 0; i < 3; i++) {
            const skeleton = document.createElement('li');
            skeleton.className = 'course-card skeleton';
            skeleton.style.height = '200px';
            grid.appendChild(skeleton);
        }

        setTimeout(() => {
            currentPage++;
            const searchTerm = document.getElementById('searchInput').value.toLowerCase();
            const activeFilter = document.querySelector('.filter-btn.active').dataset.filter;
            
            let filtered = courses.filter(course => {
                const matchesFilter = activeFilter === 'all' || course.category === activeFilter || course.level === activeFilter;
                const matchesSearch = course.title.toLowerCase().includes(searchTerm);
                return matchesFilter && matchesSearch;
            });

            visibleCourses = filtered.slice(0, coursesPerPage * currentPage);
            renderCourses(visibleCourses);
            loading = false;
        }, 1000);
    }
};

// Intersection Observer for Animations
const initObservers = () => {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, observerOptions);

    document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

    // Counter Observer
    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el = entry.target;
                if (el.dataset.progress) {
                    animateProgressCircle(el);
                }
                if (el.dataset.streak || el.dataset.xp) {
                    animateCounter(el, parseInt(el.dataset.streak || el.dataset.xp));
                }
                if (el.dataset.xpPercent) {
                    el.style.width = el.dataset.xpPercent + '%';
                }
                counterObserver.unobserve(el);
            }
        });
    }, observerOptions);

    document.querySelectorAll('[data-progress], [data-streak], [data-xp], [data-xp-percent]').forEach(el => {
        counterObserver.observe(el);
    });
};

const animateCounter = (el, target, duration = 2000) => {
    let start = 0;
    const increment = target / (duration / 16);
    const timer = setInterval(() => {
        start += increment;
        if (start >= target) {
            start = target;
            clearInterval(timer);
        }
        el.textContent = Math.floor(start) + (el.dataset.unit || '');
    }, 16);
};

const animateProgressCircle = (el) => {
    const progress = parseFloat(el.dataset.progress);
    const circle = el.closest('.progress-circle').querySelector('.progress');
    const circumference = 2 * Math.PI * 40;
    circle.style.strokeDashoffset = circumference * (1 - progress / 100);
    animateCounter(el, progress);
};

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    renderCourses(visibleCourses);
    initObservers();

    // Event Listeners
    window.addEventListener('scroll', () => {
        handleScrollNavbar();
        handleInfiniteScroll();
    });

    document.getElementById('hamburger').addEventListener('click', toggleMobileMenu);

    const themeToggleBtn = document.createElement('button');
    themeToggleBtn.className = 'theme-toggle';
    themeToggleBtn.innerHTML = '<i class="fas fa-sun"></i>';
    themeToggleBtn.addEventListener('click', toggleTheme);
    document.body.appendChild(themeToggleBtn);

    // Search
    let searchTimeout;
    const searchInput = document.getElementById('searchInput');
    searchInput.addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            const activeFilter = document.querySelector('.filter-btn.active').dataset.filter;
            applyFilters(activeFilter, e.target.value.toLowerCase());
        }, 300);
    });

    // Filters
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            applyFilters(e.target.dataset.filter, searchInput.value.toLowerCase());
        });
    });

    // Heatmap Bug Fix and Interaction
    document.querySelectorAll('.heatmap-day').forEach(day => {
        day.addEventListener('mouseenter', () => {
            if (!day.classList.contains('active')) {
                day.style.background = 'var(--accent-pink)';
            }
        });
        day.addEventListener('mouseleave', () => {
            if (!day.classList.contains('active')) {
                day.style.background = 'var(--glass-bg)';
            }
        });
    });

    // Smooth Scroll
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
                // Update active link
                document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
                this.classList.add('active');
            }
        });
    });
});
