document.addEventListener('DOMContentLoaded', () => {
    const display = document.getElementById('display');
    const buttons = document.querySelectorAll('.calculator-button');
    const themeToggle = document.getElementById('theme-toggle');
    const htmlElement = document.documentElement;

    let currentInput = '0';
    let operator = null;
    let previousInput = '';
    let shouldResetDisplay = false;
    let history = []; 

    const DEG_TO_RAD = Math.PI / 180;
    const RAD_TO_DEG = 180 / Math.PI;

    // --- Core Calculator Logic ---

    function updateDisplay() {
        display.value = currentInput;
    }

    function clearAll() {
        currentInput = '0';
        operator = null;
        previousInput = '';
        shouldResetDisplay = false;
        history = []; 
        updateDisplay();
    }

    function deleteLastChar() {
        if (currentInput === 'Error' || currentInput.startsWith('Error:')) {
            clearAll();
            return;
        }
        if (currentInput.length > 1) {
            currentInput = currentInput.slice(0, -1);
        } else {
            currentInput = '0';
        }
        updateDisplay();
    }

    function appendNumber(number) {
        if (currentInput === 'Error' || currentInput.startsWith('Error:')) {
            clearAll();
        }
        if (shouldResetDisplay) {
            currentInput = number;
            shouldResetDisplay = false;
        } else {
            if (currentInput === '0' && number !== '.') {
                currentInput = number;
            } else {
                currentInput += number;
            }
        }
        updateDisplay();
    }

    function appendDecimal(decimal) {
        if (currentInput === 'Error' || currentInput.startsWith('Error:')) {
            clearAll();
        }
        if (shouldResetDisplay) {
            currentInput = '0.';
            shouldResetDisplay = false;
        } else if (!currentInput.includes('.')) {
            currentInput += decimal;
        }
        updateDisplay();
    }

    function setOperator(newOperator) {
        if (currentInput === 'Error' || currentInput.startsWith('Error:')) {
            previousInput = '0';
            currentInput = '0';
            operator = newOperator;
            shouldResetDisplay = true;
            return;
        }

        if (newOperator === '%') {
            try {
                const num = parseFloat(currentInput);
                if (isNaN(num)) {
                    currentInput = 'Error: Invalid input';
                } else if (operator && previousInput !== '') {
                    const prevNum = parseFloat(previousInput);
                    const percentVal = (prevNum * num) / 100;
                    currentInput = percentVal.toString();
                    calculate();
                    return;
                } else {
                    currentInput = (num / 100).toString();
                }
            } catch (e) {
                currentInput = 'Error';
            }
            updateDisplay();
            shouldResetDisplay = true;
            return;
        }

        if (operator !== null) {
            calculate();
            if (currentInput === 'Error' || currentInput.startsWith('Error:')) {
                return;
            }
        }
        previousInput = currentInput;
        operator = newOperator;
        shouldResetDisplay = true;
    }

    function applyFunction(funcName) {
        if (currentInput === 'Error' || currentInput.startsWith('Error:')) {
            clearAll();
            return;
        }

        let num = parseFloat(currentInput);
        if (isNaN(num)) {
            currentInput = 'Error: Invalid input for function';
            updateDisplay();
            return;
        }

        try {
            switch (funcName) {
                case 'sin':
                    currentInput = (Math.sin(num * DEG_TO_RAD)).toString();
                    break;
                case 'cos':
                    currentInput = (Math.cos(num * DEG_TO_RAD)).toString();
                    break;
                case 'tan':
                    if (Math.abs(num % 180) === 90) { 
                        currentInput = 'Error: Undefined';
                    } else {
                        currentInput = (Math.tan(num * DEG_TO_RAD)).toString();
                    }
                    break;
                case 'log':
                    if (num <= 0) { currentInput = 'Error: Log of non-positive'; break; }
                    currentInput = (Math.log10(num)).toString();
                    break;
                case 'ln': 
                    if (num <= 0) { currentInput = 'Error: Ln of non-positive'; break; }
                    currentInput = (Math.log(num)).toString();
                    break;
                case 'sqrt':
                    if (num < 0) { currentInput = 'Error: SqRt of negative'; break; }
                    currentInput = (Math.sqrt(num)).toString();
                    break;
                default:
                    currentInput = 'Error: Unknown function';
            }
        } catch (e) {
            currentInput = 'Error';
            console.error(e);
        }
        updateDisplay();
        shouldResetDisplay = true;
    }

    function insertConstant(constName) {
        if (currentInput === 'Error' || currentInput.startsWith('Error:')) {
            clearAll();
        }
        if (shouldResetDisplay || currentInput === '0') {
            switch (constName) {
                case 'PI':
                    currentInput = Math.PI.toString();
                    break;
                case 'E':
                    currentInput = Math.E.toString();
                    break;
            }
        } else {
            switch (constName) {
                case 'PI':
                    currentInput += Math.PI.toString();
                    break;
                case 'E':
                    currentInput += Math.E.toString();
                    break;
            }
        }
        updateDisplay();
        shouldResetDisplay = true;
    }


    function calculate() {
        if (operator === null || previousInput === '') {
            return;
        }

        let result;
        const prev = parseFloat(previousInput);
        const current = parseFloat(currentInput);

        if (isNaN(prev) || isNaN(current)) {
            currentInput = 'Error: Invalid calculation input';
            updateDisplay();
            return;
        }

        try {
            if (operator === '^') {
                result = Math.pow(prev, current);
            } else {
                const expression = `${previousInput}${operator}${currentInput}`;
                result = eval(expression);
            }

            if (operator === '/' && current === 0) {
                currentInput = 'Error: Division by zero';
                updateDisplay();
                return;
            }

            currentInput = (Math.round(result * 10000000000) / 10000000000).toString();
        } catch (e) {
            currentInput = 'Error';
            console.error('Calculation error:', e);
        }

        operator = null;
        previousInput = '';
        shouldResetDisplay = true;
        updateDisplay();
    }

    // --- Event Listeners ---

    buttons.forEach(button => {
        button.addEventListener('click', () => {
            const action = button.dataset.action;
            const value = button.dataset.value;

            button.classList.add('pop');
            setTimeout(() => {
                button.classList.remove('pop');
            }, 100);

            switch (action) {
                case 'number':
                    appendNumber(value);
                    break;
                case 'operator':
                    setOperator(value);
                    break;
                case 'decimal':
                    appendDecimal(value);
                    break;
                case 'equals':
                    calculate();
                    break;
                case 'clear':
                    clearAll();
                    break;
                case 'delete':
                    deleteLastChar();
                    break;
                case 'function':
                    applyFunction(value);
                    break;
                case 'constant':
                    insertConstant(value);
                    break;
            }
        });
    });

    document.addEventListener('keydown', (event) => {
        const key = event.key;

        if (!isNaN(key) && key !== ' ') {
            document.querySelector(`.calculator-button[data-action="number"][data-value="${key}"]`)?.click();
        } else if (key === '.') {
            document.querySelector(`.calculator-button[data-action="decimal"][data-value="${key}"]`)?.click();
        }
        else if (key === '+' || key === '-' || key === '*' || key === '/') {
            document.querySelector(`.calculator-button[data-action="operator"][data-value="${key}"]`)?.click();
        } else if (key === '^' || key === '%') {
             document.querySelector(`.calculator-button[data-action="operator"][data-value="${key}"]`)?.click();
        }
        else if (key === 'Enter' || key === '=') {
            event.preventDefault();
            document.querySelector(`.calculator-button[data-action="equals"]`)?.click();
        }
        else if (key === 'Backspace') {
            document.querySelector(`.calculator-button[data-action="delete"]`)?.click();
        }
        else if (key === 'Escape') {
            document.querySelector(`.calculator-button[data-action="clear"]`)?.click();
        }
        else if (key.toLowerCase() === 's') {
            document.querySelector(`.calculator-button[data-action="function"][data-value="sin"]`)?.click();
        } else if (key.toLowerCase() === 'c') {
            document.querySelector(`.calculator-button[data-action="function"][data-value="cos"]`)?.click();
        } else if (key.toLowerCase() === 't') {
            document.querySelector(`.calculator-button[data-action="function"][data-value="tan"]`)?.click();
        } else if (key.toLowerCase() === 'l') {
            document.querySelector(`.calculator-button[data-action="function"][data-value="log"]`)?.click();
        } else if (key.toLowerCase() === 'n') {
            document.querySelector(`.calculator-button[data-action="function"][data-value="ln"]`)?.click();
        } else if (key.toLowerCase() === 'r') {
            document.querySelector(`.calculator-button[data-action="function"][data-value="sqrt"]`)?.click();
        } else if (key.toLowerCase() === 'p') {
            document.querySelector(`.calculator-button[data-action="constant"][data-value="PI"]`)?.click();
        } else if (key.toLowerCase() === 'e' && event.shiftKey) {
            document.querySelector(`.calculator-button[data-action="constant"][data-value="E"]`)?.click();
        }
    });

    // --- Theme Toggling Logic ---

    function setTheme(theme) {
        if (theme === 'dark') {
            htmlElement.classList.add('dark');
            themeToggle.querySelector('i').className = 'fas fa-sun text-lg';
        } else {
            htmlElement.classList.remove('dark');
            themeToggle.querySelector('i').className = 'fas fa-moon text-lg';
        }
        localStorage.setItem('theme', theme);
    }

    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
        setTheme(savedTheme);
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        setTheme('dark');
    } else {
        setTheme('light');
    }

    themeToggle.addEventListener('click', () => {
        if (htmlElement.classList.contains('dark')) {
            setTheme('light');
        } else {
            setTheme('dark');
        }
    });

    updateDisplay();
});