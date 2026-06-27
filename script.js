// script.js — ABYSS & ECHO : collapsible navigation, scroll effects, back-to-top, accessibility
// fully compatible with updated index.html and style.css

document.addEventListener('DOMContentLoaded', () => {
  
  // ========== DOM REFERENCES ==========
  const header = document.getElementById('siteHeader');
  const navToggle = document.getElementById('navToggle');
  const mainNav = document.getElementById('mainNav');
  const backToTop = document.getElementById('backToTop');
  const allNavLinks = document.querySelectorAll('.nav-list a');
  
  // ========== FOOTER YEAR AUTO-UPDATE ==========
  const footerYear = document.querySelector('.footer-year');
  if (footerYear) {
    footerYear.textContent = new Date().getFullYear();
  }
  
  // ========== COLLAPSIBLE NAVIGATION TOGGLE ==========
  if (navToggle && mainNav) {
    navToggle.addEventListener('click', () => {
      const isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
      
      // Toggle states
      navToggle.setAttribute('aria-expanded', !isExpanded);
      
      if (isExpanded) {
        // Closing
        mainNav.classList.remove('nav-open');
        navToggle.querySelector('.nav-toggle-icon').textContent = '▼';
      } else {
        // Opening
        mainNav.classList.add('nav-open');
        navToggle.querySelector('.nav-toggle-icon').textContent = '▲';
        
        // Focus first link for keyboard users
        const firstLink = mainNav.querySelector('a');
        if (firstLink) {
          setTimeout(() => firstLink.focus(), 100);
        }
      }
    });
    
    // Close nav when a link is clicked (mobile-friendly)
    allNavLinks.forEach(link => {
      link.addEventListener('click', () => {
        if (mainNav.classList.contains('nav-open')) {
          mainNav.classList.remove('nav-open');
          navToggle.setAttribute('aria-expanded', 'false');
          navToggle.querySelector('.nav-toggle-icon').textContent = '▼';
        }
      });
    });
    
    // Close nav when clicking outside
    document.addEventListener('click', (e) => {
      if (mainNav.classList.contains('nav-open')) {
        const clickedInside = header.contains(e.target);
        if (!clickedInside) {
          mainNav.classList.remove('nav-open');
          navToggle.setAttribute('aria-expanded', 'false');
          navToggle.querySelector('.nav-toggle-icon').textContent = '▼';
        }
      }
    });
    
    // Close nav on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mainNav.classList.contains('nav-open')) {
        mainNav.classList.remove('nav-open');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.querySelector('.nav-toggle-icon').textContent = '▼';
        navToggle.focus(); // Return focus to toggle button
      }
    });
  }
  
  // ========== STICKY HEADER SCROLL EFFECT ==========
  window.addEventListener('scroll', () => {
    const scrollPosition = window.pageYOffset;
    
    // Header shadow on scroll
    if (header) {
      if (scrollPosition > 50) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    }
    
    // Back to top button visibility
    if (backToTop) {
      if (scrollPosition > 600) {
        backToTop.classList.add('visible');
      } else {
        backToTop.classList.remove('visible');
      }
    }
    
    // Update active nav link
    updateActiveNavLink(scrollPosition);
  }, { passive: true });
  
  // ========== BACK TO TOP BUTTON ==========
  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
      // Focus the top of the page for accessibility
      document.querySelector('.site-title')?.focus();
    });
  }
  
  // ========== ACTIVE NAV LINK HIGHLIGHT ==========
  function updateActiveNavLink(scrollPosition) {
    const navHeight = header ? header.offsetHeight : 64;
    const offset = scrollPosition + navHeight + 50;
    
    // Collect all section IDs from nav links
    const sectionIds = [];
    allNavLinks.forEach(link => {
      const href = link.getAttribute('href');
      if (href && href.startsWith('#')) {
        sectionIds.push(href.substring(1));
      }
    });
    
    // Find which section is currently in view
    let currentSection = '';
    
    for (const id of sectionIds) {
      const section = document.getElementById(id);
      if (section) {
        const sectionTop = section.offsetTop;
        const sectionBottom = sectionTop + section.offsetHeight;
        
        if (offset >= sectionTop && offset < sectionBottom) {
          currentSection = id;
          break;
        }
      }
    }
    
    // Update nav link styles
    allNavLinks.forEach(link => {
      const linkHref = link.getAttribute('href');
      if (linkHref && linkHref.substring(1) === currentSection) {
        link.classList.add('nav-active');
      } else {
        link.classList.remove('nav-active');
      }
    });
  }
  
  // ========== SMOOTH SCROLL OFFSET FOR NAV LINKS ==========
  allNavLinks.forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href');
      if (!targetId || targetId === '#') return;
      
      const targetElement = document.querySelector(targetId);
      if (!targetElement) return;
      
      e.preventDefault();
      
      const navHeight = header ? header.offsetHeight : 64;
      const targetPosition = targetElement.getBoundingClientRect().top + window.pageYOffset - navHeight - 16;
      
      window.scrollTo({
        top: targetPosition,
        behavior: 'smooth'
      });
      
      // Accessibility: focus the target section after scroll
      targetElement.setAttribute('tabindex', '-1');
      targetElement.focus({ preventScroll: true });
    });
  });
  
  // ========== INTERSECTION OBSERVER FOR SECTION REVEAL ANIMATIONS ==========
  const sections = document.querySelectorAll('section');
  
  const sectionObserverOptions = {
    root: null,
    rootMargin: '0px 0px -60px 0px',
    threshold: 0.08
  };
  
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        sectionObserver.unobserve(entry.target);
      }
    });
  }, sectionObserverOptions);
  
  sections.forEach(section => {
    section.style.opacity = '0';
    section.style.transform = 'translateY(22px)';
    section.style.transition = 'opacity 0.7s ease-out, transform 0.7s ease-out';
    sectionObserver.observe(section);
  });
  
  // ========== TIMELINE ENTRY STAGGERED REVEAL ==========
  const timelineEntries = document.querySelectorAll('.timeline-entry');
  
  const timelineObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, index) => {
      if (entry.isIntersecting) {
        // Stagger the animation
        setTimeout(() => {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateX(0)';
        }, index * 60);
        timelineObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });
  
  timelineEntries.forEach(entry => {
    entry.style.opacity = '0';
    entry.style.transform = 'translateX(-18px)';
    entry.style.transition = 'opacity 0.55s ease, transform 0.55s ease';
    timelineObserver.observe(entry);
  });
  
  // ========== PROFILE CARD MOBILE DETAILS TOGGLE ==========
  const profileCards = document.querySelectorAll('.profile-card');
  
  profileCards.forEach(card => {
    const detailsPanel = card.querySelector('.profile-details');
    if (!detailsPanel) return;
    
    // Initialize ARIA for accessibility
    detailsPanel.setAttribute('aria-expanded', 'true');
    detailsPanel.setAttribute('role', 'region');
    detailsPanel.setAttribute('aria-label', 'Justice outcome details');
    
    // On small screens, allow tap/click to toggle details visibility
    card.addEventListener('click', function(e) {
      // Only toggle on mobile viewports
      if (window.innerWidth > 800) return;
      // Don't toggle when clicking links inside the card
      if (e.target.closest('a')) return;
      // Don't toggle when clicking inside the details panel
      if (e.target.closest('.profile-details')) return;
      
      const isExpanded = detailsPanel.getAttribute('aria-expanded') === 'true';
      detailsPanel.setAttribute('aria-expanded', !isExpanded);
      
      if (isExpanded) {
        // Collapse
        detailsPanel.style.maxHeight = '0px';
        detailsPanel.style.opacity = '0';
        detailsPanel.style.padding = '0';
        detailsPanel.style.marginTop = '0';
        detailsPanel.style.overflow = 'hidden';
      } else {
        // Expand
        detailsPanel.style.maxHeight = detailsPanel.scrollHeight + 'px';
        detailsPanel.style.opacity = '1';
        detailsPanel.style.padding = '1.3rem';
        detailsPanel.style.marginTop = '1rem';
        detailsPanel.style.overflow = 'visible';
      }
    });
    
    // Set transition properties for smooth animation
    detailsPanel.style.transition = 'max-height 0.4s ease, opacity 0.35s ease, padding 0.35s ease, margin 0.35s ease';
  });
  
  // ========== KEYBOARD SHORTCUTS ==========
  document.addEventListener('keydown', (e) => {
    // Alt + N: toggle navigation
    if (e.altKey && e.key === 'n') {
      e.preventDefault();
      navToggle?.click();
    }
    
    // Alt + T: scroll to top
    if (e.altKey && e.key === 't') {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    
    // Escape: close mobile expanded details panels
    if (e.key === 'Escape') {
      document.querySelectorAll('.profile-details[aria-expanded="false"]').forEach(panel => {
        panel.setAttribute('aria-expanded', 'true');
        panel.style.maxHeight = panel.scrollHeight + 'px';
        panel.style.opacity = '1';
        panel.style.padding = '1.3rem';
        panel.style.overflow = 'visible';
      });
    }
  });
  
  // ========== RESIZE HANDLER ==========
  let resizeTimeout;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      // Reset mobile detail panels on resize
      if (window.innerWidth > 800) {
        document.querySelectorAll('.profile-details').forEach(panel => {
          panel.setAttribute('aria-expanded', 'true');
          panel.style.maxHeight = '';
          panel.style.opacity = '1';
          panel.style.padding = '1.3rem';
          panel.style.marginTop = '';
          panel.style.overflow = 'visible';
        });
      }
    }, 250);
  });
  
  // ========== CONSOLE ARCHIVAL EASTER EGG ==========
  console.log(
    '%c ABYSS & ECHO %c • criminological archive •',
    'background:#0c0b0f;color:#b49450;font-size:1.1rem;padding:6px 14px;' +
    'border:1px solid #8b1e2b;font-family:Georgia,serif;letter-spacing:1px;',
    'color:#b7b0a0;font-style:italic;'
  );
  console.log(
    '%c Navigation: %cClick "Navigate" button %c• %cAlt+N to toggle %c• %cAlt+T for top %c• %cEsc to close',
    'color:#b49450;',
    'color:#e8e3d9;',
    'color:#7a7365;',
    'color:#e8e3d9;',
    'color:#7a7365;',
    'color:#e8e3d9;',
    'color:#7a7365;',
    'color:#e8e3d9;'
  );
  console.log(
    '%c This resource exists for education, prevention, and understanding. ' +
    'Knowledge of darkness is a step toward reducing harm in the world.',
    'color:#7a7365;font-style:italic;padding:4px 0;'
  );
  
}); // end DOMContentLoaded