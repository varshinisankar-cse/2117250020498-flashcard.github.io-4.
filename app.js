document.addEventListener('DOMContentLoaded', () => {
  const statusBar = document.getElementById('status-bar');
  const infoPanel = document.getElementById('info-panel');
  const panelTitle = document.getElementById('panel-title');
  const panelBody = document.getElementById('panel-body');
  const closePanelBtn = document.getElementById('close-panel-btn');
  const programSideBtn = document.getElementById('program-side-btn');
  const bookSectionNav = document.getElementById('book-section-nav');

  const targetBook = document.getElementById('target-book');
  const targetCar = document.getElementById('target-car');
  const targetProgram = document.getElementById('target-program');
  const bookDisplay = document.getElementById('book-display');
  const carDisplay = document.getElementById('car-display');
  const scene = document.querySelector('a-scene');

  const bookSections = {
    graph: document.getElementById('book-3d-graph'),
    laws: document.getElementById('book-four-laws'),
    loop: document.getElementById('book-habit-loop')
  };

  let activeMode = null;
  const lostTimers = {};
  const GRACE_PERIOD_MS = 3000;

  const BOOK_SECTIONS = {
    graph: {
      title: '1% Growth',
      summary: 'Improving by just 1% each day compounds over time. Small habits may seem insignificant at first, but consistent improvement creates remarkable long-term growth.',
      questions: [
        { q: '1. What happens when a person improves by 1% every day?', options: ['Small gains compound over time', 'There is no change', 'Progress becomes slower every day'], answer: 0 },
        { q: '2. What does the early period of slow visible progress represent?', options: ['The Habit Loop', 'The Plateau of Latent Potential', 'The Two-Minute Rule'], answer: 1 },
        { q: '3. What is the main lesson of the 1% improvement idea?', options: ['Only big changes matter', 'Consistency creates long-term results', 'Results must be immediate'], answer: 1 }
      ]
    },
    laws: {
      title: 'Four Laws of Behaviour Change',
      summary: 'James Clear presents four laws for building good habits: make it obvious, make it attractive, make it easy, and make it satisfying.',
      questions: [
        { q: '1. What is the first law of behaviour change?', options: ['Make it obvious', 'Make it difficult', 'Make it invisible'], answer: 0 },
        { q: '2. Which law focuses on making a habit more appealing?', options: ['Make it easy', 'Make it attractive', 'Make it satisfying'], answer: 1 },
        { q: '3. Which sequence correctly lists the four laws?', options: ['Plan, Do, Check, Act', 'Cue, Craving, Response, Reward', 'Obvious, Attractive, Easy, Satisfying'], answer: 2 }
      ]
    },
    loop: {
      title: 'The Habit Loop',
      summary: 'A habit follows four stages: Cue, Craving, Response, and Reward. The cue starts the behaviour, the craving gives it a reason, the response is the action, and the reward satisfies the desire.',
      questions: [
        { q: '1. Which stage starts the habit loop?', options: ['Reward', 'Cue', 'Response'], answer: 1 },
        { q: '2. What is the actual action performed in a habit loop?', options: ['Response', 'Craving', 'Cue'], answer: 0 },
        { q: '3. Which stage helps satisfy the craving?', options: ['Cue', 'Reward', 'Environment'], answer: 1 }
      ]
    }
  };

  // Retains the Java program quiz supplied in the original project.
  const PROGRAM_QUIZ = {
    title: 'Java Program (class del) — Summary & Quiz',
    summary: "Reads integer n with Scanner, prints 'invalid input!!' if n < 0, otherwise loops i from 0 to 100 adding i into sum and printing sum each step before the details banner.",
    questions: [
      { q: '1. What is printed first if the user enters a negative integer (for example, n = -5)?', options: ['0', 'invalid input!!', 'Sum up to -5'], answer: 1 },
      { q: '2. When n is non-negative, what upper bound controls the for loop in this program?', options: ['i < n', 'i <= n', 'i <= 100'], answer: 2 },
      { q: '3. Where is System.out.println(sum) placed inside the loop?', options: ['Inside the for loop, printing running totals on each iteration', 'After the for loop finishes, printing only the final sum', 'Inside the if (n < 0) block'], answer: 0 }
    ]
  };

  function cancelLostTimer(key) {
    if (lostTimers[key]) {
      clearTimeout(lostTimers[key]);
      delete lostTimers[key];
    }
  }

  function hidePanel() {
    infoPanel.classList.remove('visible');
    panelBody.innerHTML = '';
  }

  function setBookSection(section) {
    Object.entries(bookSections).forEach(([name, entity]) => {
      entity.setAttribute('visible', name === section);
    });
    bookSectionNav.querySelectorAll('button[data-section]').forEach(button => {
      button.classList.toggle('active', button.dataset.section === section);
    });
    const data = BOOK_SECTIONS[section];
    if (data) renderQuizContent(data, 'book');
  }

  function renderQuizContent(data, type) {
    panelTitle.textContent = data.title;
    panelBody.innerHTML = '';
    const summary = document.createElement('p');
    summary.className = 'summary-text';
    summary.textContent = data.summary;
    panelBody.appendChild(summary);

    data.questions.forEach((question, questionIndex) => {
      const card = document.createElement('div');
      card.className = 'question-card';
      const questionTitle = document.createElement('div');
      questionTitle.className = 'q-title';
      questionTitle.textContent = question.q;
      card.appendChild(questionTitle);

      question.options.forEach((option, optionIndex) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'opt-btn';
        button.textContent = option;
        button.addEventListener('click', () => {
          const buttons = card.querySelectorAll('.opt-btn');
          buttons.forEach((item, index) => {
            item.disabled = true;
            if (index === question.answer) item.classList.add('correct');
            else if (index === optionIndex) item.classList.add('wrong');
          });
          const feedback = document.createElement('div');
          feedback.className = 'answer-feedback';
          feedback.textContent = optionIndex === question.answer ? 'Correct!' : 'Not quite. The correct answer is highlighted.';
          card.appendChild(feedback);
        });
        card.appendChild(button);
      });
      panelBody.appendChild(card);
    });

    bookSectionNav.style.display = type === 'book' ? 'flex' : 'none';
    infoPanel.classList.add('visible');
  }

  function showBookPanel(section = 'graph') {
    bookSectionNav.style.display = 'flex';
    setBookSection(section);
  }

  function showProgramPanel() {
    bookSectionNav.style.display = 'none';
    renderQuizContent(PROGRAM_QUIZ, 'program');
  }

  function holdDisplayForGracePeriod(key, display, onExpired) {
    cancelLostTimer(key);
    // Keep the marker's last transform and its child visible for three seconds.
    lostTimers[key] = setTimeout(() => {
      display.setAttribute('visible', false);
      delete lostTimers[key];
      if (onExpired) onExpired();
    }, GRACE_PERIOD_MS);
  }

  // Atomic Habits marker.
  targetBook.addEventListener('targetFound', () => {
    cancelLostTimer('book');
    activeMode = 'book';
    bookDisplay.setAttribute('visible', true);
    statusBar.textContent = 'Detected: Atomic Habits (3D Sections + Quiz)';
    showBookPanel('graph');
  });

  targetBook.addEventListener('targetLost', () => {
    if (activeMode === 'book') {
      activeMode = null;
      holdDisplayForGracePeriod('book', bookDisplay, hidePanel);
      statusBar.textContent = 'Atomic Habits held for 3 seconds while marker is out of view';
    }
  });

  // Vintage car marker.
  targetCar.addEventListener('targetFound', () => {
    cancelLostTimer('car');
    activeMode = 'car';
    carDisplay.setAttribute('visible', true);
    statusBar.textContent = 'Vintage Car detected — fixed to the marker';
    hidePanel();
  });

  targetCar.addEventListener('targetLost', () => {
    if (activeMode === 'car') {
      activeMode = null;
      holdDisplayForGracePeriod('car', carDisplay);
      statusBar.textContent = 'Car held for 3 seconds while marker is out of view';
    }
  });

  // Java program marker and manual fallback button.
  targetProgram.addEventListener('targetFound', () => {
    activeMode = 'program';
    statusBar.textContent = 'Detected: Java Program Sheet';
    showProgramPanel();
  });
  targetProgram.addEventListener('targetLost', () => {
    if (activeMode === 'program') {
      activeMode = null;
      statusBar.textContent = 'Point camera at Atomic Habits, Car, or Program';
    }
  });
  programSideBtn.addEventListener('click', () => {
    activeMode = 'program';
    statusBar.textContent = 'Manual Mode: Java Program Quiz';
    showProgramPanel();
  });

  bookSectionNav.querySelectorAll('button[data-section]').forEach(button => {
    button.addEventListener('click', () => setBookSection(button.dataset.section));
  });
  closePanelBtn.addEventListener('click', hidePanel);

  // Report model-load problems directly in the status pill for easier diagnosis.
  const carModel = document.getElementById('car-model');
  carModel.addEventListener('model-loaded', () => {
    console.info('Vintage car GLB model loaded successfully.');
  });
  carModel.addEventListener('model-error', event => {
    console.error('Vintage car model failed to load:', event.detail);
    statusBar.textContent = 'Car model failed to load — check the models folder and Console';
  });

  scene.addEventListener('renderstart', () => {
    console.info('AR scene rendering started.');
  });
});
