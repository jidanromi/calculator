// Calculator State
let currentValue = '0';
let previousValue = '';
let operation = null;
let shouldResetDisplay = false;
let memory = 0;
let history = [];

// DOM Elements
const mainDisplay = document.getElementById('mainDisplay');
const historyDisplay = document.getElementById('historyDisplay');
const memoryIndicator = document.getElementById('memoryIndicator');
const memoryValue = document.getElementById('memoryValue');
const themeToggle = document.getElementById('themeToggle');
const historyPanel = document.getElementById('historyPanel');
const toggleHistoryBtn = document.getElementById('toggleHistory');
const historyList = document.getElementById('historyList');
const clearHistoryBtn = document.getElementById('clearHistory');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    initializeTheme();
    loadHistory();
    attachEventListeners();
});

// Theme Management
function initializeTheme() {
    const savedTheme = localStorage.getItem('calculatorTheme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
}

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('calculatorTheme', newTheme);
}

// Event Listeners
function attachEventListeners() {
    // Number buttons
    document.querySelectorAll('[data-number]').forEach(button => {
        button.addEventListener('click', () => handleNumber(button.dataset.number));
    });

    // Operator buttons
    document.querySelectorAll('[data-operator]').forEach(button => {
        button.addEventListener('click', () => handleOperator(button.dataset.operator));
    });

    // Action buttons
    document.querySelectorAll('[data-action]').forEach(button => {
        button.addEventListener('click', () => handleAction(button.dataset.action));
    });

    // Theme toggle
    themeToggle.addEventListener('click', toggleTheme);

    // History toggle
    toggleHistoryBtn.addEventListener('click', toggleHistory);

    // Clear history
    clearHistoryBtn.addEventListener('click', clearHistory);

    // Keyboard support
    document.addEventListener('keydown', handleKeyboard);
}

// Number Input
function handleNumber(num) {
    if (shouldResetDisplay) {
        currentValue = num;
        shouldResetDisplay = false;
    } else {
        if (num === '.' && currentValue.includes('.')) return;
        currentValue = currentValue === '0' ? num : currentValue + num;
    }
    updateDisplay();
}

// Operator Input
function handleOperator(op) {
    if (operation !== null && !shouldResetDisplay) {
        calculate();
    }
    
    previousValue = currentValue;
    operation = op;
    shouldResetDisplay = true;
    updateHistoryDisplay();
}

// Action Handlers
function handleAction(action) {
    switch (action) {
        case 'clear':
            clear();
            break;
        case 'backspace':
            backspace();
            break;
        case 'equals':
            calculate();
            break;
        case 'percent':
            percentage();
            break;
        case 'negate':
            negate();
            break;
        case 'mc':
            memoryClear();
            break;
        case 'mr':
            memoryRecall();
            break;
        case 'm+':
            memoryAdd();
            break;
        case 'm-':
            memorySubtract();
            break;
    }
}

// Calculator Operations
function calculate() {
    if (operation === null || shouldResetDisplay) return;

    const prev = parseFloat(previousValue);
    const current = parseFloat(currentValue);
    let result;

    switch (operation) {
        case '+':
            result = prev + current;
            break;
        case '-':
            result = prev - current;
            break;
        case '*':
            result = prev * current;
            break;
        case '/':
            if (current === 0) {
                alert('Tidak dapat membagi dengan nol!');
                clear();
                return;
            }
            result = prev / current;
            break;
        default:
            return;
    }

    // Add to history
    const expression = `${previousValue} ${getOperatorSymbol(operation)} ${currentValue}`;
    addToHistory(expression, result);

    currentValue = formatResult(result);
    operation = null;
    previousValue = '';
    shouldResetDisplay = true;
    updateDisplay();
    updateHistoryDisplay();
}

function clear() {
    currentValue = '0';
    previousValue = '';
    operation = null;
    shouldResetDisplay = false;
    updateDisplay();
    updateHistoryDisplay();
}

function backspace() {
    if (shouldResetDisplay) return;
    currentValue = currentValue.length > 1 ? currentValue.slice(0, -1) : '0';
    updateDisplay();
}

function percentage() {
    const value = parseFloat(currentValue);
    currentValue = formatResult(value / 100);
    updateDisplay();
}

function negate() {
    const value = parseFloat(currentValue);
    currentValue = formatResult(value * -1);
    updateDisplay();
}

// Memory Functions
function memoryClear() {
    memory = 0;
    updateMemoryDisplay();
}

function memoryRecall() {
    currentValue = formatResult(memory);
    shouldResetDisplay = true;
    updateDisplay();
}

function memoryAdd() {
    memory += parseFloat(currentValue);
    updateMemoryDisplay();
    shouldResetDisplay = true;
}

function memorySubtract() {
    memory -= parseFloat(currentValue);
    updateMemoryDisplay();
    shouldResetDisplay = true;
}

function updateMemoryDisplay() {
    memoryValue.textContent = formatResult(memory);
    if (memory !== 0) {
        memoryIndicator.classList.add('active');
    } else {
        memoryIndicator.classList.remove('active');
    }
}

// Display Updates
function updateDisplay() {
    mainDisplay.textContent = currentValue;
}

function updateHistoryDisplay() {
    if (operation && previousValue) {
        historyDisplay.textContent = `${previousValue} ${getOperatorSymbol(operation)}`;
    } else {
        historyDisplay.textContent = '0';
    }
}

// History Management
function addToHistory(expression, result) {
    const historyItem = {
        expression,
        result: formatResult(result),
        timestamp: new Date().toISOString()
    };
    
    history.unshift(historyItem);
    if (history.length > 20) history.pop(); // Keep only last 20 items
    
    saveHistory();
    renderHistory();
}

function renderHistory() {
    if (history.length === 0) {
        historyList.innerHTML = '<p class="history-empty">Belum ada riwayat perhitungan</p>';
        return;
    }

    historyList.innerHTML = history.map((item, index) => `
        <div class="history-item" data-index="${index}">
            <div class="history-expression">${item.expression}</div>
            <div class="history-result">= ${item.result}</div>
        </div>
    `).join('');

    // Add click handlers to history items
    document.querySelectorAll('.history-item').forEach(item => {
        item.addEventListener('click', () => {
            const index = parseInt(item.dataset.index);
            currentValue = history[index].result;
            shouldResetDisplay = true;
            updateDisplay();
        });
    });
}

function saveHistory() {
    localStorage.setItem('calculatorHistory', JSON.stringify(history));
}

function loadHistory() {
    const saved = localStorage.getItem('calculatorHistory');
    if (saved) {
        history = JSON.parse(saved);
        renderHistory();
    }
}

function clearHistory() {
    if (history.length === 0) return;
    
    if (confirm('Hapus semua riwayat perhitungan?')) {
        history = [];
        saveHistory();
        renderHistory();
    }
}

function toggleHistory() {
    historyPanel.classList.toggle('active');
}

// Keyboard Support
function handleKeyboard(e) {
    e.preventDefault();
    
    // Numbers
    if (e.key >= '0' && e.key <= '9') {
        handleNumber(e.key);
    }
    
    // Decimal point
    if (e.key === '.' || e.key === ',') {
        handleNumber('.');
    }
    
    // Operators
    if (e.key === '+') handleOperator('+');
    if (e.key === '-') handleOperator('-');
    if (e.key === '*' || e.key === 'x') handleOperator('*');
    if (e.key === '/') handleOperator('/');
    
    // Actions
    if (e.key === 'Enter' || e.key === '=') calculate();
    if (e.key === 'Escape' || e.key === 'c') clear();
    if (e.key === 'Backspace') backspace();
    if (e.key === '%') percentage();
}

// Utility Functions
function formatResult(value) {
    if (isNaN(value) || !isFinite(value)) return '0';
    
    // Round to avoid floating point errors
    const rounded = Math.round(value * 100000000) / 100000000;
    
    // Convert to string and limit decimal places
    let str = rounded.toString();
    
    // If number is too long, use scientific notation
    if (str.length > 12) {
        return value.toExponential(6);
    }
    
    return str;
}

function getOperatorSymbol(op) {
    const symbols = {
        '+': '+',
        '-': '−',
        '*': '×',
        '/': '÷'
    };
    return symbols[op] || op;
}

// Add visual feedback for button presses
document.querySelectorAll('.btn').forEach(button => {
    button.addEventListener('click', function() {
        this.style.transform = 'scale(0.95)';
        setTimeout(() => {
            this.style.transform = '';
        }, 100);
    });
});

// Add ripple effect
document.querySelectorAll('.btn').forEach(button => {
    button.addEventListener('click', function(e) {
        const ripple = document.createElement('span');
        const rect = this.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = e.clientX - rect.left - size / 2;
        const y = e.clientY - rect.top - size / 2;
        
        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = x + 'px';
        ripple.style.top = y + 'px';
        ripple.classList.add('ripple');
        
        this.appendChild(ripple);
        
        setTimeout(() => {
            ripple.remove();
        }, 600);
    });
});
