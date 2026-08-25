/**
 * Client-Side Form Validation for Add Task Form
 * Ticket: EPMCDMETST-60216
 * WCAG 2.1 Level AA Compliant
 */

(function() {
    'use strict';

    // Error message constants (FINDING-015 resolution)
    const ERROR_MESSAGES = {
        TASK_NAME_REQUIRED: 'Task name is required',
        DUE_DATE_REQUIRED: 'Due date is required',
        DUE_DATE_INVALID_FORMAT: 'Please enter a valid date in YYYY-MM-DD format',
        DUE_DATE_INVALID: 'Please enter a valid calendar date'
    };

    // Cache DOM elements after initialization
    let validationElements = null;

    // Wait for DOM to load
    document.addEventListener('DOMContentLoaded', initValidation);

    /**
     * Initialize form validation
     */
    function initValidation() {
        const form = document.getElementById('add-task-form');
        if (!form) {
            console.warn('Validation: Add task form not found');
            return;
        }

        // Cache DOM elements
        validationElements = {
            form: form,
            taskNameField: document.getElementById('task-name'),
            dueDateField: document.getElementById('due-date'),
            taskNameError: document.getElementById('task-name-error'),
            dueDateError: document.getElementById('due-date-error')
        };

        // Validate all required elements exist
        if (!validationElements.taskNameField || !validationElements.dueDateField ||
            !validationElements.taskNameError || !validationElements.dueDateError) {
            console.warn('Validation: Required form elements not found');
            return;
        }

        // Attach submit event listener
        form.addEventListener('submit', validateForm);

        // Add error clearing on user input (FINDING-006 resolution)
        validationElements.taskNameField.addEventListener('input', function() {
            if (validationElements.taskNameError.style.display !== 'none') {
                clearError(validationElements.taskNameField, validationElements.taskNameError);
            }
        });

        validationElements.dueDateField.addEventListener('change', function() {
            if (validationElements.dueDateError.style.display !== 'none') {
                clearError(validationElements.dueDateField, validationElements.dueDateError);
            }
        });
    }

    /**
     * Validate the form on submit
     * @param {Event} event - Form submit event
     * @returns {boolean} - True if valid, false if invalid
     */
    function validateForm(event) {
        try {
            const { taskNameField, dueDateField, taskNameError, dueDateError } = validationElements;

            // Trim values before validation (FINDING-005 resolution)
            taskNameField.value = taskNameField.value.trim();
            dueDateField.value = dueDateField.value.trim();

            let isValid = true;
            let firstInvalidField = null;

            // Clear previous errors
            clearError(taskNameField, taskNameError);
            clearError(dueDateField, dueDateError);

            // Validate task name
            const taskNameValidation = validateTaskName(taskNameField.value);
            if (!taskNameValidation.valid) {
                showError(taskNameField, taskNameError, taskNameValidation.message);
                isValid = false;
                if (!firstInvalidField) firstInvalidField = taskNameField;
            }

            // Validate due date
            const dueDateValidation = validateDueDate(dueDateField.value);
            if (!dueDateValidation.valid) {
                showError(dueDateField, dueDateError, dueDateValidation.message);
                isValid = false;
                if (!firstInvalidField) firstInvalidField = dueDateField;
            }

            // If validation failed
            if (!isValid) {
                event.preventDefault(); // Prevent form submission
                if (firstInvalidField) {
                    firstInvalidField.focus(); // Set focus to first invalid field
                }
                return false;
            }

            // Validation passed, allow form submission
            return true;

        } catch (error) {
            console.error('Validation error:', error);
            // Allow submission on unexpected error (fail open to server validation)
            return true;
        }
    }

    /**
     * Validate task name field
     * @param {string} value - Task name value
     * @returns {object} - {valid: boolean, message: string}
     */
    function validateTaskName(value) {
        // Value already trimmed by validateForm

        // Check if empty or whitespace-only
        if (!value) {
            return {
                valid: false,
                message: ERROR_MESSAGES.TASK_NAME_REQUIRED
            };
        }

        // Valid
        return { valid: true, message: '' };
    }

    /**
     * Validate due date field (FINDING-004 resolution)
     * @param {string} value - Due date value
     * @returns {object} - {valid: boolean, message: string}
     */
    function validateDueDate(value) {
        // Value already trimmed by validateForm

        // Check if empty
        if (!value) {
            return {
                valid: false,
                message: ERROR_MESSAGES.DUE_DATE_REQUIRED
            };
        }

        // For <input type="date">, invalid dates result in empty string
        // For <input type="text"> fallback, validate format
        const datePattern = /^\d{4}-\d{2}-\d{2}$/;
        if (!datePattern.test(value)) {
            return {
                valid: false,
                message: ERROR_MESSAGES.DUE_DATE_INVALID_FORMAT
            };
        }

        // Verify it's a real calendar date
        const dateObj = new Date(value + 'T00:00:00');
        if (isNaN(dateObj.getTime())) {
            return {
                valid: false,
                message: ERROR_MESSAGES.DUE_DATE_INVALID
            };
        }

        // Verify the date wasn't adjusted (e.g., Feb 31 -> Mar 3)
        const [year, month, day] = value.split('-').map(Number);
        if (dateObj.getFullYear() !== year ||
            dateObj.getMonth() !== month - 1 ||
            dateObj.getDate() !== day) {
            return {
                valid: false,
                message: ERROR_MESSAGES.DUE_DATE_INVALID
            };
        }

        // Valid
        return { valid: true, message: '' };
    }

    /**
     * Show error message for a field
     * @param {HTMLInputElement} field - Input field with error
     * @param {HTMLElement} errorContainer - Error message container
     * @param {string} message - Error message text
     */
    function showError(field, errorContainer, message) {
        // Set ARIA invalid attribute
        field.setAttribute('aria-invalid', 'true');

        // Set ARIA described-by association
        field.setAttribute('aria-describedby', errorContainer.id);

        // Display error message (using textContent prevents XSS)
        errorContainer.textContent = message;
        errorContainer.style.display = 'block';
        errorContainer.setAttribute('role', 'alert'); // Screen reader announcement

        // Add error CSS class to field
        field.classList.add('field-error');
    }

    /**
     * Clear error state for a field
     * @param {HTMLInputElement} field - Input field to clear
     * @param {HTMLElement} errorContainer - Error container to hide
     */
    function clearError(field, errorContainer) {
        // Remove ARIA invalid attribute
        field.setAttribute('aria-invalid', 'false');

        // Remove ARIA described-by association
        field.removeAttribute('aria-describedby');

        // Hide error message
        errorContainer.textContent = '';
        errorContainer.style.display = 'none';
        errorContainer.removeAttribute('role');

        // Remove error CSS class from field
        field.classList.remove('field-error');
    }

})();
