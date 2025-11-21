
document.addEventListener('DOMContentLoaded', function() {
  
  // ========================================
  // 1. YEAR DISPLAY IN FOOTER
  // ========================================
  const yearSpan = document.getElementById('year');
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }

  // ========================================
  // 2. SMOOTH SCROLLING FOR NAVIGATION
  // ========================================
  const navLinks = document.querySelectorAll('a[href^="#"]');
  
  navLinks.forEach(link => {
    link.addEventListener('click', function(e) {
      const href = this.getAttribute('href');
      
      // Don't prevent default for empty # links
      if (href === '#') return;
      
      e.preventDefault();
      
      const targetId = href.substring(1);
      const targetSection = document.getElementById(targetId);
      
      if (targetSection) {
        // Get header height for offset
        const header = document.querySelector('.site-header');
        const headerHeight = header ? header.offsetHeight : 0;
        
        // Calculate position with offset
        const targetPosition = targetSection.offsetTop - headerHeight - 20;
        
        // Smooth scroll
        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });
      }
    });
  });

  // ========================================
  // 3. ACTIVE NAVIGATION HIGHLIGHTING
  // ========================================
  function highlightActiveSection() {
    const sections = document.querySelectorAll('section[id]');
    const navItems = document.querySelectorAll('.nav-links a');
    
    let current = '';
    const scrollPosition = window.scrollY + 150;
    
    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;
      
      if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
        current = section.getAttribute('id');
      }
    });
    
    navItems.forEach(item => {
      item.classList.remove('active');
      const href = item.getAttribute('href');
      if (href === `#${current}`) {
        item.classList.add('active');
      }
    });
  }
  
  window.addEventListener('scroll', highlightActiveSection);

  // ========================================
  // 4. THEME TOGGLE FUNCTIONALITY
  // ========================================
  const themeToggle = document.getElementById('theme-toggle');
  
  // Check for saved theme preference or default to 'dark'
  const currentTheme = localStorage.getItem('theme') || 'dark';
  document.body.classList.toggle('light', currentTheme === 'light');
  
  if (themeToggle) {
    // Update button text based on current theme
    themeToggle.textContent = currentTheme === 'light' ? '🌙' : '☀️';
    
    themeToggle.addEventListener('click', function() {
      // Toggle theme
      document.body.classList.toggle('light');
      
      // Save preference
      const newTheme = document.body.classList.contains('light') ? 'light' : 'dark';
      localStorage.setItem('theme', newTheme);
      
      // Update button
      this.textContent = newTheme === 'light' ? '🌙' : '☀️';
    });
  }

  // ========================================
  // 5. CONTACT FORM HANDLING
  // ========================================
  const contactForm = document.querySelector('.contact-form');
  
  if (contactForm) {
    // FormSubmit.co handles the submission natively via POST
    // We just add visual feedback for better UX
    contactForm.addEventListener('submit', function(e) {
      const submitBtn = this.querySelector('button[type="submit"]');
      const originalText = submitBtn.textContent;
      
      // Show loading state
      submitBtn.disabled = true;
      submitBtn.textContent = 'Envoi en cours...';
      
      // Note: Form will redirect after submission
      // FormSubmit.co will handle the actual email sending
    });
  }

  
  // ========================================
  // 6. SCROLL ANIMATIONS (FADE IN ON SCROLL)
  // ========================================
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };
  
  const observer = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('fade-in');
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);
  
  // Observe project cards and sections
  document.querySelectorAll('.project-card, .section').forEach(el => {
    el.classList.add('fade-in-target');
    observer.observe(el);
  });

  // ========================================
  // 7. MOBILE MENU TOGGLE (if needed)
  // ========================================
  // Add a mobile menu button if viewport is small
  function setupMobileMenu() {
    const nav = document.querySelector('.nav');
    const navLinks = document.querySelector('.nav-links');
    
    // Check if mobile menu button already exists
    if (document.querySelector('.mobile-menu-btn')) return;
    
    // Create mobile menu button
    const menuBtn = document.createElement('button');
    menuBtn.className = 'mobile-menu-btn';
    menuBtn.setAttribute('aria-label', 'Toggle menu');
    menuBtn.innerHTML = '☰';
    
    // Insert button before nav links
    navLinks.parentNode.insertBefore(menuBtn, navLinks);
    
    // Toggle menu on click
    menuBtn.addEventListener('click', function() {
      navLinks.classList.toggle('mobile-open');
      this.innerHTML = navLinks.classList.contains('mobile-open') ? '✕' : '☰';
    });
    
    // Close menu when clicking a link
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('mobile-open');
        menuBtn.innerHTML = '☰';
      });
    });
  }
  
  // Initialize mobile menu if on mobile
  if (window.innerWidth <= 900) {
    setupMobileMenu();
  }
  
  // Re-check on resize
  window.addEventListener('resize', function() {
    if (window.innerWidth <= 900 && !document.querySelector('.mobile-menu-btn')) {
      setupMobileMenu();
    }
  });

  // ========================================
  // 8. HEADER SHADOW ON SCROLL
  // ========================================
  window.addEventListener('scroll', function() {
    const header = document.querySelector('.site-header');
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  const spotlight = document.getElementById('spotlight');
  document.addEventListener('mousemove', e => {
    spotlight.style.setProperty('--x', e.clientX + 'px');
    spotlight.style.setProperty('--y', e.clientY + 'px');
  });

});


document.addEventListener('DOMContentLoaded', function() {

  // ========================================
  // SMOOTH IMAGE LOADING
  // ========================================
  
  const images = document.querySelectorAll('.project-thumb');
  
  images.forEach(img => {
    // If image is already loaded
    if (img.complete) {
      img.classList.add('loaded');
    } else {
      // Wait for image to load
      img.addEventListener('load', function() {
        this.classList.add('loaded');
      });
      
      // Handle error - show placeholder
      img.addEventListener('error', function() {
        console.log('Failed to load image:', this.src);
        // Create fallback
        const parent = this.parentElement;
        if (parent.classList.contains('project-card-media')) {
          const fallback = document.createElement('div');
          fallback.className = 'thumb';
          fallback.textContent = 'IMG';
          parent.appendChild(fallback);
          this.style.display = 'none';
        }
      });
    }
  });
  
  // ========================================
  // LAZY LOADING FOR IMAGES (PERFORMANCE)
  // ========================================
  
  if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          if (img.dataset.src) {
            img.src = img.dataset.src;
            img.removeAttribute('data-src');
          }
          observer.unobserve(img);
        }
      });
    });
    
    // Observe all images with data-src attribute
    document.querySelectorAll('img[data-src]').forEach(img => {
      imageObserver.observe(img);
    });
  }

});
