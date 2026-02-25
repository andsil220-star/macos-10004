/**
 * Mac OS X 10.0.4 Calculator
 * Basic calculator with period-accurate Aqua styling
 */

class Calculator {
    constructor() {
        this.windowCounter = 0;
        this.calculators = new Map(); // Store calculator state per window
    }

    /**
     * Open a new Calculator window
     */
    openNewWindow() {
        const windowId = `calculator-${++this.windowCounter}`;
        
        // Initialize calculator state
        this.calculators.set(windowId, {
            currentValue: '0',
            previousValue: null,
            operation: null,
            shouldResetDisplay: false
        });
        
        // Create window content
        const content = this.createCalculatorContent(windowId);
        
        // Create the window without fixed height - let content determine size
        const windowInfo = window.windowManager.createWindow({
            id: windowId,
            title: 'Calculator',
            width: 200,
            height: 'auto',
            x: 250 + (this.windowCounter * 30),
            y: 120 + (this.windowCounter * 30),
            content: content,
            app: 'Calculator',
            resizable: false,
            onClose: () => {
                this.cleanup(windowId);
                // Clear from running apps so a new one can be opened
                if (window.apps && window.apps.runningApps) {
                    window.apps.runningApps.delete('Calculator');
                }
                // Update dock running indicator
                if (window.dock) {
                    window.dock.setAppRunning('calculator', false);
                }
            }
        });

        // Initialize calculator
        this.initCalculator(windowId);

        // Recalculate window height on mount to fit content
        this.adjustWindowHeightToContent(windowInfo);

        return windowInfo;
    }

    /**
     * Adjust window height to fit calculator content
     */
    adjustWindowHeightToContent(windowInfo) {
        const windowEl = windowInfo.element;
        const titlebar = windowEl.querySelector('.window-titlebar');
        const calcContent = windowEl.querySelector('.calculator-content');
        
        if (!titlebar || !calcContent) return;
        
        // Calculate required height: titlebar + calculator content
        const titlebarHeight = titlebar.offsetHeight;
        const contentHeight = calcContent.scrollHeight;
        const requiredHeight = titlebarHeight + contentHeight;
        
        // Set the window height to fit content
        windowEl.style.height = `${requiredHeight}px`;
        windowEl.style.minHeight = `${requiredHeight}px`;
    }

    /**
     * Create Calculator window content
     */
    createCalculatorContent(windowId) {
        const container = document.createElement('div');
        container.className = 'calculator-container';
        container.dataset.windowId = windowId;
        
        container.innerHTML = `
            <div class="calculator-content">
                <!-- Display Area -->
                <div class="calculator-display" id="display-${windowId}">0</div>
                
                <!-- Button Grid -->
                <div class="calculator-buttons">
                    <!-- Row 1: Clear, +/-, %, ÷ -->
                    <button class="calculator-btn clear" data-action="clear" id="btn-clear-${windowId}">C</button>
                    <button class="calculator-btn operator" data-action="negate" id="btn-negate-${windowId}">±</button>
                    <button class="calculator-btn operator" data-action="percent" id="btn-percent-${windowId}">%</button>
                    <button class="calculator-btn operator" data-action="divide" id="btn-divide-${windowId}">÷</button>
                    
                    <!-- Row 2: 7, 8, 9, × -->
                    <button class="calculator-btn number" data-number="7" id="btn-7-${windowId}">7</button>
                    <button class="calculator-btn number" data-number="8" id="btn-8-${windowId}">8</button>
                    <button class="calculator-btn number" data-number="9" id="btn-9-${windowId}">9</button>
                    <button class="calculator-btn operator" data-action="multiply" id="btn-multiply-${windowId}">×</button>
                    
                    <!-- Row 3: 4, 5, 6, - -->
                    <button class="calculator-btn number" data-number="4" id="btn-4-${windowId}">4</button>
                    <button class="calculator-btn number" data-number="5" id="btn-5-${windowId}">5</button>
                    <button class="calculator-btn number" data-number="6" id="btn-6-${windowId}">6</button>
                    <button class="calculator-btn operator" data-action="subtract" id="btn-subtract-${windowId}">−</button>
                    
                    <!-- Row 4: 1, 2, 3, + -->
                    <button class="calculator-btn number" data-number="1" id="btn-1-${windowId}">1</button>
                    <button class="calculator-btn number" data-number="2" id="btn-2-${windowId}">2</button>
                    <button class="calculator-btn number" data-number="3" id="btn-3-${windowId}">3</button>
                    <button class="calculator-btn operator" data-action="add" id="btn-add-${windowId}">+</button>
                    
                    <!-- Row 5: 0 (span 2), ., = -->
                    <button class="calculator-btn number zero" data-number="0" id="btn-0-${windowId}">0</button>
                    <button class="calculator-btn number" data-action="decimal" id="btn-decimal-${windowId}">.</button>
                    <button class="calculator-btn equals" data-action="equals" id="btn-equals-${windowId}">=</button>
                </div>
            </div>
        `;

        return container;
    }

    /**
     * Initialize calculator event listeners
     */
    initCalculator(windowId) {
        const state = this.calculators.get(windowId);
        if (!state) return;

        const display = document.getElementById(`display-${windowId}`);
        if (!display) return;

        // Get all buttons for this window
        const windowButtons = document.querySelectorAll(`[id$="-${windowId}"]`);
        
        windowButtons.forEach(button => {
            button.addEventListener('click', () => {
                const action = button.dataset.action;
                const number = button.dataset.number;
                
                if (number !== undefined) {
                    this.handleNumber(windowId, number);
                } else if (action === 'decimal') {
                    this.handleDecimal(windowId);
                } else if (action === 'clear') {
                    this.handleClear(windowId);
                } else if (action === 'equals') {
                    this.handleEquals(windowId);
                } else if (action === 'add' || action === 'subtract' || action === 'multiply' || action === 'divide') {
                    this.handleOperation(windowId, action);
                } else if (action === 'negate') {
                    this.handleNegate(windowId);
                } else if (action === 'percent') {
                    this.handlePercent(windowId);
                }
            });
        });
    }

    /**
     * Handle number input
     */
    handleNumber(windowId, number) {
        const state = this.calculators.get(windowId);
        if (!state) return;

        const display = document.getElementById(`display-${windowId}`);
        if (!display) return;

        // If display shows error, clear it first
        if (state.currentValue === 'Error') {
            this.handleClear(windowId);
            state = this.calculators.get(windowId);
        }

        if (state.shouldResetDisplay) {
            state.currentValue = '0';
            state.shouldResetDisplay = false;
        }

        if (state.currentValue === '0') {
            state.currentValue = number;
        } else {
            state.currentValue += number;
        }

        display.textContent = state.currentValue;
    }

    /**
     * Handle decimal point
     */
    handleDecimal(windowId) {
        const state = this.calculators.get(windowId);
        if (!state) return;

        const display = document.getElementById(`display-${windowId}`);
        if (!display) return;

        // If display shows error, clear it first
        if (state.currentValue === 'Error') {
            this.handleClear(windowId);
            state = this.calculators.get(windowId);
        }

        if (state.shouldResetDisplay) {
            state.currentValue = '0';
            state.shouldResetDisplay = false;
        }

        if (!state.currentValue.includes('.')) {
            state.currentValue += '.';
            display.textContent = state.currentValue;
        }
    }

    /**
     * Handle clear
     */
    handleClear(windowId) {
        const state = this.calculators.get(windowId);
        if (!state) return;

        const display = document.getElementById(`display-${windowId}`);
        if (!display) return;

        state.currentValue = '0';
        state.previousValue = null;
        state.operation = null;
        state.shouldResetDisplay = false;

        display.textContent = '0';
    }

    /**
     * Handle operation (+, -, ×, ÷)
     */
    handleOperation(windowId, operation) {
        const state = this.calculators.get(windowId);
        if (!state) return;

        const display = document.getElementById(`display-${windowId}`);
        if (!display) return;

        const currentNum = parseFloat(state.currentValue);

        if (state.previousValue === null) {
            state.previousValue = currentNum;
        } else if (state.operation) {
            // Calculate previous operation if one exists
            const result = this.calculate(state.previousValue, currentNum, state.operation);
            if (isNaN(result) || !isFinite(result)) {
                state.previousValue = null;
                state.currentValue = 'Error';
                state.operation = null;
                display.textContent = 'Error';
                return;
            }
            const formatted = this.formatNumber(result);
            state.previousValue = result;
            state.currentValue = formatted;
            display.textContent = state.currentValue;
        }

        state.operation = operation;
        state.shouldResetDisplay = true;
    }

    /**
     * Handle equals
     */
    handleEquals(windowId) {
        const state = this.calculators.get(windowId);
        if (!state) return;

        const display = document.getElementById(`display-${windowId}`);
        if (!display) return;

        if (state.operation && state.previousValue !== null) {
            const currentNum = parseFloat(state.currentValue);
            const result = this.calculate(state.previousValue, currentNum, state.operation);
            
            if (isNaN(result) || !isFinite(result)) {
                state.currentValue = 'Error';
            } else {
                // Format result to avoid too many decimal places
                const formatted = this.formatNumber(result);
                state.currentValue = formatted;
            }
            state.previousValue = null;
            state.operation = null;
            state.shouldResetDisplay = true;

            display.textContent = state.currentValue;
        }
    }

    /**
     * Handle negate (+/-)
     */
    handleNegate(windowId) {
        const state = this.calculators.get(windowId);
        if (!state) return;

        const display = document.getElementById(`display-${windowId}`);
        if (!display) return;

        const currentNum = parseFloat(state.currentValue);
        state.currentValue = (-currentNum).toString();
        display.textContent = state.currentValue;
    }

    /**
     * Handle percent (%)
     */
    handlePercent(windowId) {
        const state = this.calculators.get(windowId);
        if (!state) return;

        const display = document.getElementById(`display-${windowId}`);
        if (!display) return;

        const currentNum = parseFloat(state.currentValue);
        state.currentValue = (currentNum / 100).toString();
        display.textContent = state.currentValue;
    }

    /**
     * Perform calculation
     */
    calculate(a, b, operation) {
        switch (operation) {
            case 'add':
                return a + b;
            case 'subtract':
                return a - b;
            case 'multiply':
                return a * b;
            case 'divide':
                if (b === 0) {
                    return NaN; // Division by zero
                }
                return a / b;
            default:
                return b;
        }
    }

    /**
     * Format number for display
     */
    formatNumber(num) {
        // Handle very large or very small numbers
        if (Math.abs(num) > 1e10 || (Math.abs(num) < 1e-10 && num !== 0)) {
            return num.toExponential(6);
        }
        
        // Round to avoid floating point precision issues
        const rounded = Math.round(num * 1e10) / 1e10;
        
        // Convert to string and remove trailing zeros
        let str = rounded.toString();
        
        // If it's a decimal, remove trailing zeros
        if (str.includes('.')) {
            str = str.replace(/\.?0+$/, '');
        }
        
        return str;
    }

    /**
     * Cleanup calculator state
     */
    cleanup(windowId) {
        this.calculators.delete(windowId);
    }
}

// Create global instance
window.calculator = new Calculator();
