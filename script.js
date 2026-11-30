// Emiliano and Ved's Task
'use strict';

function el(tag, text = '', className = '') {
  const node = document.createElement(tag);

  node.textContent = text;

  if (className) {
    node.className = className;
  }

  return node;
}

function feedback(id, message) {
  const node = document.getElementById(id);

  if (node) {
    node.textContent = message;
  }
}

// ========================================
// HOME PAGE FUNCTIONALITY
// ========================================

function initHome() {

  const form = document.getElementById('route-form');
  const list = document.getElementById('route-list');
  const courseInput = document.getElementById('course-code');
  const startInput = document.getElementById('start-building');
  const endInput = document.getElementById('end-building');

  if (!form || !list || !courseInput ||
      !startInput || !endInput) {
    return;
  }


  const buildings = [
    'Babbio Center',
    'Burchard Hall',
    'Howe Center',
    'Edwin A. Stevens Hall',
    'Kidde Hall'
  ];


  const tips = {
    'Howe Center|Babbio Center':
      'Follow the main campus paths toward Babbio Center.',

    'Howe Center|Burchard Hall':
      'Follow the main campus paths toward Burchard Hall.',

    'Babbio Center|Burchard Hall':
      'Use the pedestrian paths connecting the academic buildings.',

    'Burchard Hall|Edwin A. Stevens Hall':
      'These buildings are near one another; follow posted campus signs.'
  };

  
  const buildingCards = document.querySelectorAll(
    '.building-card .card-link[data-building]'
  );

  buildingCards.forEach(card => {

    card.addEventListener('click', event => {

      event.preventDefault();

      const building = card.dataset.building;

      if (!buildings.includes(building)) {
        return;
      }

      endInput.value = building;

      feedback(
        'route-feedback',
        `Selected ${building} as your destination.`
      );

      document.getElementById('route-planner')
        .scrollIntoView({ behavior: 'smooth' });

      endInput.focus({ preventScroll: true });

    });

  });

 
  form.addEventListener('submit', event => {

    event.preventDefault();

    const course = courseInput.value.trim();
    const start = startInput.value;
    const destination = endInput.value;

    const errors = [];

  
    if (course.length < 2 || course.length > 80) {

      errors.push(
        'Enter a course and room between 2 and 80 characters.'
      );

    }


    if (!buildings.includes(start) ||
        !buildings.includes(destination)) {

      errors.push('Select both buildings.');

    } else if (start === destination) {

      errors.push('Choose two different buildings.');

    }

   
    if (errors.length > 0) {

      feedback('route-feedback', errors.join(' '));

      return;

    }

  
    const card = el('article', '', 'building-card');

    const content = el('div', '', 'card-content');

    const heading = el(
      'h3',
      `${course}: ${start} → ${destination}`
    );

    content.append(heading);

  
    const routeKey = `${start}|${destination}`;

    const tip = tips[routeKey] ||
      'Consult campus signage and walking directions for the best pedestrian path.';

    content.append(el('p', tip));

   
    const origin = encodeURIComponent(
      start + ', Stevens Institute of Technology, Hoboken, NJ'
    );

    const target = encodeURIComponent(
      destination + ', Stevens Institute of Technology, Hoboken, NJ'
    );

    const directions = el(
      'a',
      'View Walking Directions',
      'directions-link'
    );

    directions.href =
      'https://www.google.com/maps/dir/?api=1' +
      '&origin=' + origin +
      '&destination=' + target +
      '&travelmode=walking';

    directions.target = '_blank';
    directions.rel = 'noopener noreferrer';

    content.append(directions);


    const remove = el(
      'button',
      'Remove Route',
      'btn-secondary'
    );

    remove.type = 'button';

    remove.addEventListener('click', () => {

      card.remove();

      feedback('route-feedback', 'Route removed.');

    });

    content.append(remove);

    card.append(content);

    list.prepend(card);

    form.reset();

    feedback(
      'route-feedback',
      `Added route for ${course}.`
    );

  });

  form.addEventListener('reset', () => {

    feedback('route-feedback', 'Form cleared.');

  });

}

// ========================================
// DEPARTMENTS PAGE FUNCTIONALITY
// ========================================

function initDepartments() {

  const search = document.getElementById('search');
  const schoolFilter = document.getElementById('school-filter');
  const results = document.getElementById('results');
  const count = document.getElementById('result-count');
  const empty = document.getElementById('empty');
  const form = document.getElementById('program-form');
  const clear = document.getElementById('clear');

  const programInput = document.getElementById('program-name');
  const schoolInput = document.getElementById('school-select');
  const confirmation = document.getElementById('confirm-program');

  if (!search || !schoolFilter || !results ||
      !count || !empty || !form || !clear ||
      !programInput || !schoolInput || !confirmation) {

    return;

  }

  const schools = {
    engineering: 'Engineering & Science',
    computing: 'Computing',
    business: 'Business',
    hass: 'Humanities & Arts',
    professional: 'Professional Education'
  };

  const programs = [

    ['Biomedical Engineering', 'engineering'],
    ['Chemical Engineering', 'engineering'],
    ['Civil Engineering', 'engineering'],
    ['Electrical and Computer Engineering', 'engineering'],
    ['Mechanical Engineering', 'engineering'],
    ['Physics', 'engineering'],
    ['Mathematics', 'engineering'],

    ['Computer Science', 'computing'],
    ['Artificial Intelligence', 'computing'],
    ['Cybersecurity', 'computing'],

    ['Finance', 'business'],
    ['Business & Technology', 'business'],
    ['Quantitative Finance', 'business'],

    ['Music and Technology', 'hass'],
    ['Philosophy', 'hass'],

    ['Computer Science (graduate)', 'professional']

  ].map(([name, school]) => ({
    name,
    school,
    suggested: false
  }));

  function render() {

    const term = search.value.trim().toLowerCase();

    const school = schoolFilter.value;

    const matches = programs.filter(program => {

      const matchesSchool =
        school === 'all' || program.school === school;

      const matchesSearch =
        (program.name + ' ' + schools[program.school])
          .toLowerCase()
          .includes(term);

      return matchesSchool && matchesSearch;

    });

    results.replaceChildren();

    matches.forEach(program => {

      const card = el('article', '', 'card');

      card.append(el('h3', program.name));

      card.append(el('p', schools[program.school]));

      if (program.suggested) {

        card.append(
          el('p', 'Student suggestion — not verified')
        );

      }

      results.append(card);

    });

    count.textContent =
      `${matches.length} result${matches.length === 1 ? '' : 's'}`;

    
    empty.hidden = matches.length !== 0;

  }

  search.addEventListener('input', render);
  schoolFilter


  schoolFilter.addEventListener('change', render);


  clear.addEventListener('click', () => {

    search.value = '';

    schoolFilter.value = 'all';

    render();

    search.focus();

  });

  form.addEventListener('submit', event => {

    event.preventDefault();
    const name = programInput.value.trim();
    const school = schoolInput.value;
    const confirmed = confirmation.checked;

    if (name.length < 2 || name.length > 100) {

      feedback(
        'form-feedback',
        'Enter a program name between 2 and 100 characters.'
      );

      return;

    }

    if (!Object.hasOwn(schools, school)) {

      feedback(
        'form-feedback',
        'Please choose a valid school.'
      );

      return;

    }

    if (!confirmed) {

      feedback(
        'form-feedback',
        'Please confirm that this is a student suggestion.'
      );

      return;

    }

    const duplicate = programs.some(program =>

      program.name.toLowerCase() === name.toLowerCase() &&
      program.school === school

    );

    if (duplicate) {

      feedback(
        'form-feedback',
        'This program already exists in the selected school.'
      );

      return;

    }

    programs.push({
      name: name,
      school: school,
      suggested: true
    });

    form.reset();

    search.value = '';

    schoolFilter.value = school;

    render();

    feedback(
      'form-feedback',
      `${name} added as a student suggestion.`
    );

  });

  form.addEventListener('reset', () => {

    feedback('form-feedback', 'Form cleared.');

  });

  render();

}

// ========================================
// PAGE INITIALIZATION
// ========================================


if (document.body.dataset.page === 'home') {

  initHome();

}

if (document.body.dataset.page === 'departments') {

  initDepartments();

}

