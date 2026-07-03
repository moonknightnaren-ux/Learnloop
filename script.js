  const courses = [
  {
    id: 1,
    title: 'Product Design Essentials',
    category: 'design',
    instructor: 'Sophia Allen',
    duration: '8 weeks',
    price: 10707,
    description: 'Learn design fundamentals, prototyping, and user research for modern products.'
  },
  {
    id: 2,
    title: 'Full-Stack Web Development',
    category: 'development',
    instructor: 'Rafael Martin',
    duration: '12 weeks',
    price: 14857,
    description: 'Build responsive web apps with HTML, CSS, JavaScript, and backend APIs.'
  },
  {
    id: 3,
    title: 'Marketing Strategy & Growth',
    category: 'marketing',
    instructor: 'Lina Novak',
    duration: '6 weeks',
    price: 9047,
    description: 'Master customer research, campaigns, and digital growth tactics.'
  },
  {
    id: 4,
    title: 'Remote Team Leadership',
    category: 'business',
    instructor: 'Mira Chen',
    duration: '5 weeks',
    price: 8217,
    description: 'Lead distributed teams with clarity, culture, and high-impact execution.'
  },
  {
    id: 5,
    title: 'Advanced JavaScript Fundamentals',
    category: 'development',
    instructor: 'Rafael Martin',
    duration: '7 weeks',
    price: 11537,
    description: 'Deepen your JavaScript skills with real-world components and patterns.'
  },
  {
    id: 6,
    title: 'Brand Storytelling for Creators',
    category: 'marketing',
    instructor: 'Lina Novak',
    duration: '4 weeks',
    price: 7387,
    description: 'Tell memorable stories, grow audiences, and explain your value clearly.'
  },
  {
    id: 7,
    title: 'AI Product Management',
    category: 'business',
    instructor: 'Nia Kapoor',
    duration: '6 weeks',
    price: 12457,
    description: 'Build AI product roadmaps, manage data-driven launches, and lead cross-functional teams.'
  },
  {
    id: 8,
    title: 'Data Visualization with Python',
    category: 'development',
    instructor: 'Kenji Patel',
    duration: '6 weeks',
    price: 9827,
    description: 'Create interactive dashboards, reports, and data stories using Python plotting libraries.'
  }
];

let currentCourses = courses;

async function fetchSupabaseCourses() {
  if (window.learnloopSupabase && typeof window.learnloopSupabase.fetchCoursesAbove3000 === 'function') {
    const { data, error } = await window.learnloopSupabase.fetchCoursesAbove3000();
    if (!error && Array.isArray(data) && data.length) {
      return data.map(course => ({
        ...course,
        price: Number(course.price)
      }));
    }
  }
  return [];
}

async function initCourses() {
  const remoteCourses = await fetchSupabaseCourses();
  if (remoteCourses.length) {
    currentCourses = remoteCourses;
  }
  renderCourses(currentCourses);
}

function formatPrice(amount){
  try{
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
  }catch(e){
    return '₹' + amount;
  }
}

const courseGrid = document.getElementById('course-grid');
const searchInput = document.getElementById('course-search');
const filterSelect = document.getElementById('category-filter');
const toast = document.getElementById('toast');
const pageGlow = document.getElementById('page-glow');

if (pageGlow) {
  let glowTimer;

  const showGlow = (x, y) => {
    pageGlow.style.left = `${x}px`;
    pageGlow.style.top = `${y}px`;
    document.body.classList.add('glow-active');
    clearTimeout(glowTimer);
    glowTimer = setTimeout(() => {
      document.body.classList.remove('glow-active');
    }, 180);
  };

  const interactiveSelector = 'a, button, input, select, textarea, summary, [role="button"], [tabindex]:not([tabindex="-1"])';

  const triggerInteractiveGlow = target => {
    let element = null;

    if (target instanceof Element) {
      element = target.closest(interactiveSelector);
    } else if (target && target.nodeType === Node.ELEMENT_NODE) {
      element = target.closest(interactiveSelector);
    } else if (target && target.parentElement) {
      element = target.parentElement.closest(interactiveSelector);
    }

    if (!element) return;

    element.classList.remove('interactive-glow');
    void element.offsetWidth;
    element.classList.add('interactive-glow');

    clearTimeout(element.glowTimeout);
    element.glowTimeout = setTimeout(() => {
      element.classList.remove('interactive-glow');
    }, 450);
  };

  window.addEventListener('pointermove', event => showGlow(event.clientX, event.clientY));
  window.addEventListener('pointerdown', event => {
    showGlow(event.clientX, event.clientY);
    triggerInteractiveGlow(event.target);
  });
  window.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ' || event.key === 'Spacebar') {
      triggerInteractiveGlow(document.activeElement);
    }
  });
  window.addEventListener('touchmove', event => {
    if (event.touches[0]) {
      showGlow(event.touches[0].clientX, event.touches[0].clientY);
    }
  }, { passive: true });
  window.addEventListener('touchstart', event => {
    if (event.touches[0]) {
      showGlow(event.touches[0].clientX, event.touches[0].clientY);
    }
  }, { passive: true });
}

function renderCourses(items) {
  if (!items.length) {
    courseGrid.innerHTML = '<p class="empty-state">No courses match your search.</p>';
    return;
  }

  courseGrid.innerHTML = items
    .map(course => `
      <article class="course-card">
        <div class="course-card-header">
          <span>${course.category}</span>
          <div class="course-badge">${course.duration}</div>
        </div>
        <h3>${course.title}</h3>
        <p>${course.description}</p>
        <div class="course-card-footer">
          <div class="course-meta">
            <div class="meta">Instructor: ${course.instructor}</div>
            <div class="meta">Duration: ${course.duration}</div>
          </div>
          <div class="course-action">
            <div class="price">${formatPrice(course.price)}</div>
            <button data-enroll="${course.id}">Enroll</button>
          </div>
        </div>
      </article>
    `)
    .join('');
  
    // Header session integration: show profile link when signed in
    (function(){
      function getCurrent(){
        return JSON.parse(localStorage.getItem('learnloop_current') || sessionStorage.getItem('learnloop_current') || 'null');
      }
      const cur = getCurrent();
      const profileLink = document.getElementById('profile-link');
      const signoutBtn = document.getElementById('signout-btn');
      const dashboardBanner = document.getElementById('dashboard-banner');
      if(cur){
        if(profileLink){ profileLink.style.display = 'inline-block'; }
        if(signoutBtn){ signoutBtn.style.display = 'inline-block'; signoutBtn.addEventListener('click', ()=>{ if(window.learnloop && window.learnloop.logout){ window.learnloop.logout(); } else { localStorage.removeItem('learnloop_current'); sessionStorage.removeItem('learnloop_current'); location.href='login.html'; } }); }
        if(dashboardBanner){ dashboardBanner.style.display = 'block'; }
      }
    })();
}

function filterCourses() {
  const query = searchInput.value.trim().toLowerCase();
  const category = filterSelect.value;

  const filtered = currentCourses.filter(course => {
    const matchesQuery =
      course.title.toLowerCase().includes(query) ||
      course.description.toLowerCase().includes(query) ||
      course.instructor.toLowerCase().includes(query);

    const matchesCategory = category === 'all' || course.category === category;
    return matchesQuery && matchesCategory;
  });

  renderCourses(filtered);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('active');
  clearTimeout(toast.dismissTimeout);
  toast.dismissTimeout = setTimeout(() => {
    toast.classList.remove('active');
  }, 2300);
}

function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem('learnloop_current') || sessionStorage.getItem('learnloop_current') || 'null');
  } catch {
    return null;
  }
}

const timetableForm = document.getElementById('timetable-form');
const timetableTitle = document.getElementById('timetable-title');
const timetableDate = document.getElementById('timetable-date');
const timetableTime = document.getElementById('timetable-time');
const timetableNotes = document.getElementById('timetable-notes');
const timetableList = document.getElementById('timetable-list');
const clearTimetableBtn = document.getElementById('clear-timetable');

function getTimetableEntries() {
  try {
    return JSON.parse(localStorage.getItem('learnloop_timetable') || '[]');
  } catch {
    return [];
  }
}

function saveTimetableEntries(entries) {
  localStorage.setItem('learnloop_timetable', JSON.stringify(entries));
}

function renderTimetable() {
  if (!timetableList) return;

  const entries = getTimetableEntries().sort((a, b) => {
    const left = `${a.date}T${a.time}`;
    const right = `${b.date}T${b.time}`;
    return left.localeCompare(right);
  });

  if (!entries.length) {
    timetableList.innerHTML = '<div class="empty-timetable">No study sessions saved yet. Add one above to build your plan.</div>';
    return;
  }

  timetableList.innerHTML = entries.map(entry => {
    const dateLabel = new Date(`${entry.date}T${entry.time}`).toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short'
    });
    return `
      <div class="timetable-item">
        <strong>${entry.title}</strong>
        <small>${dateLabel}</small>
        ${entry.notes ? `<p>${entry.notes}</p>` : ''}
      </div>
    `;
  }).join('');
}

function togglePlannerVisibility() {
  const plannerSection = document.getElementById('planner');
  const currentUser = getCurrentUser();

  if (!plannerSection) return;

  if (!currentUser) {
    plannerSection.style.display = 'none';
    return;
  }

  plannerSection.style.display = 'block';

  if (!timetableForm || !timetableDate || !timetableTime) return;

  const today = new Date();
  const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  timetableDate.value = localDate;
  timetableTime.value = '09:00';

  if (!timetableForm.dataset.bound) {
    timetableForm.addEventListener('submit', event => {
      event.preventDefault();
      const entry = {
        title: timetableTitle.value.trim(),
        date: timetableDate.value,
        time: timetableTime.value,
        notes: timetableNotes.value.trim()
      };

      if (!entry.title || !entry.date || !entry.time) return;

      const entries = getTimetableEntries();
      entries.push(entry);
      saveTimetableEntries(entries);
      timetableForm.reset();
      timetableDate.value = localDate;
      timetableTime.value = '09:00';
      renderTimetable();
      showToast('Timetable saved.');
    });

    clearTimetableBtn?.addEventListener('click', () => {
      localStorage.removeItem('learnloop_timetable');
      renderTimetable();
      showToast('Timetable cleared.');
    });

    timetableForm.dataset.bound = 'true';
  }

  renderTimetable();
}

togglePlannerVisibility();

courseGrid.addEventListener('click', event => {
  const enrollId = event.target.dataset.enroll;
  if (!enrollId) return;
  const course = currentCourses.find(item => item.id === Number(enrollId));
  if (!course) return;

  const currentUser = getCurrentUser();
  if (!currentUser) {
    const redirectTo = course.id === 1 ? 'payment-product-design.html' : `payment.html?courseId=${course.id}`;
    localStorage.setItem('learnloop_pending_enroll', JSON.stringify({ redirectTo }));
    showToast('Please sign in to enroll.');
    setTimeout(() => {
      window.location.href = `login.html?redirect=${encodeURIComponent(redirectTo)}`;
    }, 900);
    return;
  }

  if (course.id === 1) {
    window.location.href = 'payment-product-design.html';
  } else {
    window.location.href = `payment.html?courseId=${course.id}`;
  }
});

searchInput.addEventListener('input', filterCourses);
filterSelect.addEventListener('change', filterCourses);

initCourses();
// Existing code in script.js

// other functions...
// chatbot code...
// search code...
