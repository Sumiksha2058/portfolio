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
