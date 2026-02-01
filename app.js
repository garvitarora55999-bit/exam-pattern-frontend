(function() {
  'use strict';

  if (document.getElementById('exam-form')) {
    handleFormPage();
  }

  if (document.getElementById('high-priority-results')) {
    handleResultsPage();
  }

  function handleFormPage() {
    const form = document.getElementById('exam-form');
    const loading = document.getElementById('loading');

    form.addEventListener('submit', function(e) {
      e.preventDefault();

      const formData = new FormData(form);
      const data = {};
      formData.forEach(function(value, key) {
        data[key] = value;
      });

      form.classList.add('hidden');
      loading.classList.remove('hidden');

      fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      })
      .then(function(response) {
        if (!response.ok) {
          throw new Error('Request failed');
        }
        return response.json();
      })
      .then(function(results) {
        sessionStorage.setItem('analysisResults', JSON.stringify(results));
        window.location.href = 'results.html';
      })
      .catch(function() {
        loading.classList.add('hidden');
        form.classList.remove('hidden');
        alert('Failed to fetch analysis results.');
      });
    });
  }

  function handleResultsPage() {
    const stored = sessionStorage.getItem('analysisResults');
    
    if (!stored) {
      return;
    }

    const data = JSON.parse(stored);

    const metaSection = document.querySelector('.meta');
    if (metaSection) {
      const paragraphs = metaSection.querySelectorAll('p');
      if (paragraphs[0] && data.syllabus_version) {
        paragraphs[0].textContent = 'Syllabus version: ' + data.syllabus_version;
      }
      if (paragraphs[1] && Array.isArray(data.data_years)) {
        paragraphs[1].textContent = 'Data years considered: ' + data.data_years.join(', ');
      }
    }

    if (!data.results) {
      return;
    }

    renderPrioritySection('high-priority-results', data.results.green);
    renderPrioritySection('medium-priority-results', data.results.yellow);
    renderPrioritySection('low-priority-results', data.results.red);
  }

  function renderPrioritySection(containerId, items) {
    const container = document.getElementById(containerId);
    if (!container || !Array.isArray(items)) {
      return;
    }

    if (items.length === 0) {
      return;
    }

    items.forEach(function(item) {
      const card = document.createElement('div');
      card.className = 'card';

      const question = document.createElement('h3');
      question.textContent = item.question;
      card.appendChild(question);

      const concept = document.createElement('p');
      const conceptLabel = document.createElement('strong');
      conceptLabel.textContent = 'Concept: ';
      concept.appendChild(conceptLabel);
      concept.appendChild(document.createTextNode(item.concept));
      card.appendChild(concept);

      const years = document.createElement('p');
      const yearsLabel = document.createElement('strong');
      yearsLabel.textContent = 'Years appeared: ';
      years.appendChild(yearsLabel);
      years.appendChild(document.createTextNode(item.years.join(', ')));
      card.appendChild(years);

      const explanation = document.createElement('p');
      explanation.className = 'text-muted';
      explanation.textContent = item.explanation;
      card.appendChild(explanation);

      container.appendChild(card);
    });
  }
})();
