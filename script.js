document.addEventListener('DOMContentLoaded', () => {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    // Toggle mobile menu
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });

    // Close menu when a link is clicked
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
        if (!hamburger.contains(e.target) && !navMenu.contains(e.target)) {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        }
    });
});


// Fetch and display GitHub projects
async function loadGitHubProjects() {
    const projectsGrid = document.getElementById('projects-grid');
    
    try {
        const response = await fetch('https://api.github.com/users/Sumiksha2058/repos?sort=updated&per_page=100');
        if (!response.ok) throw new Error('Failed to fetch repositories');
        
        const repos = await response.json();
        
        // Filter out forks and the portfolio repo itself, then get top 12
        const filteredRepos = repos
            .filter(repo => !repo.fork && repo.name.toLowerCase() !== 'portfolio')
            .slice(0, 12);
        
        if (filteredRepos.length === 0) {
            projectsGrid.innerHTML = '<div class="no-projects">No projects found. Check back soon!</div>';
            return;
        }
        
        projectsGrid.innerHTML = filteredRepos.map(repo => {
            const language = repo.language || 'Unknown';
            const description = repo.description || 'No description available';
            const stars = repo.stargazers_count;
            
            // Get appropriate icon based on language
            const languageIcon = getLanguageIcon(language);
            
            return `
                <div class="project-card">
                    <div class="project-header">
                        <div class="project-icon">${languageIcon}</div>
                        ${stars > 0 ? `<div class="project-stars"><i class="fas fa-star"></i> ${stars}</div>` : ''}
                    </div>
                    <h3 class="project-name">${repo.name}</h3>
                    <p class="project-description">${description}</p>
                    <div class="project-footer">
                        <span class="project-language">${language}</span>
                        <a href="${repo.html_url}" target="_blank" class="project-link">
                            View <i class="fas fa-external-link-alt"></i>
                        </a>
                    </div>
                </div>
            `;
        }).join('');
    } catch (error) {
        console.error('Error loading projects:', error);
        projectsGrid.innerHTML = '<div class="no-projects">Unable to load projects. Please try again later.</div>';
    }
}

// Get icon based on programming language
function getLanguageIcon(language) {
    const icons = {
        'JavaScript': '<i class="fab fa-js-square"></i>',
        'Python': '<i class="fab fa-python"></i>',
        'HTML': '<i class="fab fa-html5"></i>',
        'CSS': '<i class="fab fa-css3-alt"></i>',
        'PHP': '<i class="fab fa-php"></i>',
        'TypeScript': '<i class="fab fa-js-square"></i>',
        'Java': '<i class="fab fa-java"></i>',
        'C++': '<i class="fas fa-code"></i>',
        'C#': '<i class="fas fa-code"></i>',
        'Ruby': '<i class="fas fa-gem"></i>',
        'Go': '<i class="fas fa-code"></i>',
        'Rust': '<i class="fas fa-code"></i>',
        'Unknown': '<i class="fas fa-folder"></i>'
    };
    
    return icons[language] || icons['Unknown'];
}

// Load projects when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    loadGitHubProjects();
});

// AD ↔ BS date converter
(() => {
    const form = document.querySelector('#converter-form');
    if (!form) return;
    const input = document.querySelector('#date-input');
    const label = document.querySelector('#date-label');
    const help = document.querySelector('#date-help');
    const message = document.querySelector('#converter-message');
    const placeholder = document.querySelector('#result-placeholder');
    const resultContent = document.querySelector('#result-content');
    const resultDate = document.querySelector('#result-date');
    const resultWeekday = document.querySelector('#result-weekday');
    const directions = document.querySelectorAll('.direction-button');
    const examples = document.querySelectorAll('.example-button');
    const state = { direction: 'ad-to-bs' };

    const pad = (value) => String(value).padStart(2, '0');
    const format = ({ year, month, date }) => `${year}-${pad(month)}-${pad(date)}`;

    function clearMessage() {
        message.textContent = '';
        input.removeAttribute('aria-invalid');
    }

    function setDirection(direction, value = '') {
        state.direction = direction;
        const isAd = direction === 'ad-to-bs';
        directions.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.direction === direction)));
        label.textContent = isAd ? 'Gregorian date (AD)' : 'Bikram Sambat date (BS)';
        help.textContent = isAd ? 'Select an AD date to find its matching BS date.' : 'Enter a BS date in YYYY-MM-DD format, such as 2080-01-15.';
        input.type = isAd ? 'date' : 'text';
        input.placeholder = isAd ? '' : 'YYYY-MM-DD';
        input.min = isAd ? '1918-04-13' : '';
        input.max = isAd ? '2043-04-13' : '';
        input.value = value;
        clearMessage();
    }

    function showError(text) {
        message.textContent = text;
        input.setAttribute('aria-invalid', 'true');
        resultContent.hidden = true;
        placeholder.hidden = false;
    }

    function convert(event) {
        event.preventDefault();
        const value = input.value.trim();
        if (!value) return showError('Please enter a date before converting.');
        try {
            const converter = new DateConverter(value);
            const converted = state.direction === 'ad-to-bs' ? converter.toBs() : converter.toAd();
            resultDate.textContent = format(converted);
            resultWeekday.textContent = `${converted.day} · ${state.direction === 'ad-to-bs' ? 'AD converted to BS' : 'BS converted to AD'}`;
            resultContent.hidden = false;
            placeholder.hidden = true;
            clearMessage();
        } catch {
            showError(state.direction === 'ad-to-bs'
                ? 'That AD date is outside the supported range or is not valid.'
                : 'That BS date does not exist or is outside the supported range.');
        }
    }

    directions.forEach((button) => button.addEventListener('click', () => setDirection(button.dataset.direction)));
    examples.forEach((button) => button.addEventListener('click', () => {
        setDirection(button.dataset.direction, button.dataset.value);
        form.requestSubmit();
    }));
    form.addEventListener('submit', convert);
    document.querySelector('#reset-converter').addEventListener('click', () => {
        setDirection('ad-to-bs');
        resultContent.hidden = true;
        placeholder.hidden = false;
        input.focus();
    });
    setDirection('ad-to-bs');
})();

// Tools submenu behavior
 document.addEventListener('DOMContentLoaded', () => {
    const toolsDropdown = document.querySelector('.nav-dropdown');
    const toolsToggle = document.querySelector('#tools-toggle');
    const toolsMenu = document.querySelector('#tools-menu');
    if (!toolsDropdown || !toolsToggle || !toolsMenu) return;

    toolsToggle.addEventListener('click', (event) => {
        event.stopPropagation();
        const open = toolsDropdown.classList.toggle('open');
        toolsToggle.setAttribute('aria-expanded', String(open));
    });

    toolsMenu.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
        toolsDropdown.classList.remove('open');
        toolsToggle.setAttribute('aria-expanded', 'false');
    }));

    document.addEventListener('click', (event) => {
        if (!toolsDropdown.contains(event.target)) {
            toolsDropdown.classList.remove('open');
            toolsToggle.setAttribute('aria-expanded', 'false');
        }
    });
});
