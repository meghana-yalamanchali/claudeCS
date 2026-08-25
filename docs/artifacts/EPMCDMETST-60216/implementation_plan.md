# Implementation Plan

## Meta

**Ticket:** EPMCDMETST-60216

**Feature Name:** Registered user: Validate todo task form with inline, accessible error messages

**Date:** 2026-08-23

**Repository:** Flask-Todo-List

**Branch:** EPMCDMETST-60216-form-validation

**Planning Status:** Approved

**Source Artifacts:**
- docs/artifacts/EPMCDMETST-60216/artifact-digest.md
- docs/artifacts/EPMCDMETST-60216/design_spec.md
- docs/artifacts/EPMCDMETST-60216/design_review.md
- docs/artifacts/EPMCDMETST-60216/problem_spec.md

---

## Summary

This implementation adds client-side form validation with accessible inline error messages to the Add Task form in the Flask Todo List application. The solution addresses **3 critical design review findings** that must be resolved during implementation:

1. **CRITICAL (FINDING-003, FINDING-008):** Server-side validation is completely missing from the Flask backend and must be added as a mandatory prerequisite
2. **HIGH (FINDING-004):** Date validation logic requires correction for HTML5 `input type="date"` handling
3. **HIGH (FINDING-005):** Whitespace handling inconsistency must be fixed to prevent invalid data submission

The implementation is structured in **4 dependency waves** with Wave 0 being a mandatory prerequisite (server-side validation) that blocks all subsequent work. The solution implements vanilla JavaScript validation with ARIA attributes for WCAG 2.1 Level AA accessibility compliance.

**Implementation Approach:**
- Progressive enhancement: HTML5 attributes provide baseline, JavaScript enhances
- Server-side validation as authoritative source of truth
- Event-driven validation on form submission (not real-time)
- Inline error messages with ARIA associations
- Focus management for keyboard accessibility
- Mobile-responsive design

**Total Effort Estimate:** 8-11 hours across all waves

---

## Files

| # | File Path | New/Modify | Component ID | Wave | Dependencies | Verify Command |
|---|---|---|---:|---|---|
| 1 | `main.py` | Modify | BACKEND-001 | 0 | None | `curl -X POST http://localhost:5000/ -d "newItem=&duedate="` |
| 2 | `static/js/validation.js` | New | CLIENT-001 | 1 | None | Browser console: test validation functions |
| 3 | `templates/index.html` | Modify | CLIENT-002 | 2 | CLIENT-001 | Visual inspection: form structure with IDs |
| 4 | `static/style.css` | Modify | CLIENT-003 | 2 | None | Visual inspection: error message styling |
| 5 | `templates/index.html` | Modify | CLIENT-004 | 3 | CLIENT-001, CLIENT-002, CLIENT-003 | E2E test: submit empty form, verify errors |

---

## Dependency Waves

### Wave 0: Server-Side Validation (MANDATORY PREREQUISITE - BLOCKING)

**Status:** BLOCKING - Must complete before any client-side work

**Components:**
- BACKEND-001: Add server-side validation to Flask route handler

**Rationale:**
Server-side validation is completely absent from the current implementation (main.py lines 68-91). This violates security principle CON-002 and creates a critical vulnerability identified in design review FINDING-003 and FINDING-008. The design specification assumes server-side validation exists (ASM-006), but codebase validation confirmed it does not. **This must be completed before any client-side validation work begins** to ensure:
- Security: Client-side validation can be bypassed
- Data integrity: Invalid data would crash the application
- Consistency: Client and server validation must align

**Files:**
- `main.py` (lines 68-91)

**Dependencies:** None

**Effort:** 2-3 hours

**Completion Criteria:**
- Task name validation (required, non-whitespace)
- Due date validation (required, valid format, valid calendar date)
- Error handling for ValueError on date parsing
- Error messages returned to user (flash or JSON)
- Manual or automated tests passing

---

### Wave 1: JavaScript Validation Module (Independent)

**Status:** Can start after Wave 0 completion

**Components:**
- CLIENT-001: Create validation.js module

**Rationale:**
This is the core client-side validation logic and has no dependencies on other client-side components. It can be developed and unit tested independently once the JavaScript structure is designed. This wave implements the corrected validation logic addressing FINDING-004 (date validation) and FINDING-005 (whitespace handling).

**Files:**
- `static/js/validation.js` (new file, ~350 lines)

**Dependencies:** None (client-side)

**Effort:** 3-4 hours

**Completion Criteria:**
- IIFE module pattern implemented
- `validateTaskName()` with whitespace trimming
- `validateDueDate()` with corrected date logic
- `showError()` and `clearError()` with ARIA attributes
- `validateForm()` with focus management
- Error clearing on input (FINDING-006 resolution)
- Centralized error messages (FINDING-015 resolution)
- Browser console unit tests passing

---

### Wave 2: HTML Template and CSS Styling (Parallel, depends on Wave 1)

**Status:** Can start after Wave 1 module structure is defined

**Components:**
- CLIENT-002: Update HTML template with IDs, error containers, ARIA attributes, labels
- CLIENT-003: Add CSS error styling with WCAG AA compliance

**Rationale:**
These components can be developed in parallel once the JavaScript module structure is known. They have no interdependency but both reference the validation module's contract (element IDs, CSS classes, ARIA attributes). This wave adds the visual and semantic structure required for accessible validation.

**Files:**
- `templates/index.html` (lines 39-43: form structure)
- `static/style.css` (append: error styles)

**Dependencies:** 
- CLIENT-001 (validation.js structure must be defined)

**Effort:** 2-3 hours combined

**Completion Criteria:**
- HTML: Form and input IDs added
- HTML: Error message containers added
- HTML: ARIA attributes initialized
- HTML: Labels added for accessibility
- HTML: Form field groups structured
- CSS: Error message styles with WCAG AA contrast
- CSS: Input error state styles
- CSS: Mobile responsive styles
- Visual inspection passing

---

### Wave 3: Integration and Script Loading (Depends on all previous waves)

**Status:** Can only start after Waves 0, 1, and 2 are complete

**Components:**
- CLIENT-004: Add script tag to load validation.js and complete integration

**Rationale:**
The script tag is added last to ensure all HTML structure, CSS styling, and JavaScript module are complete and tested. This is the final integration step that brings all components together and enables end-to-end validation testing.

**Files:**
- `templates/index.html` (before `</body>`: script tag)

**Dependencies:**
- Wave 0: BACKEND-001 (server-side validation)
- Wave 1: CLIENT-001 (validation.js complete)
- Wave 2: CLIENT-002, CLIENT-003 (HTML and CSS complete)

**Effort:** 1 hour (integration and testing)

**Completion Criteria:**
- Script tag loads validation.js correctly
- DOMContentLoaded event fires and initializes validation
- Full validation flow works end-to-end
- Graceful degradation tested (JS disabled)
- Accessibility testing passing
- Browser compatibility testing passing
- All acceptance criteria verified

---

## Acceptance Criteria Mapping

| Acceptance Criteria | Implementation Files | Wave | Verification Method |
|---|---|---:|---|
| AC-001: Required field validation before submit | validation.js, index.html | 1, 2, 3 | Submit empty form, verify inline errors appear, verify focus moves to first invalid field, verify form does not submit |
| AC-002: Due date format and validity validation | validation.js | 1, 3 | Submit invalid date (e.g., February 30), verify error message explains issue and correction |
| AC-003: Accessibility of validation messages | validation.js, index.html | 1, 2, 3 | Test with NVDA/VoiceOver, verify `aria-invalid="true"` set, verify `aria-describedby` associates error, verify error announced |
| AC-004: Server-side validation remains authoritative | main.py | 0 | Submit form via curl bypassing JavaScript, verify server validation executes and catches invalid data |
| AC-005: Mobile error visibility | style.css, index.html | 2, 3 | Test on mobile device (viewport width < 650px), verify errors visible without horizontal scrolling |

---

## Testing Plan

### Unit Testing (Wave 1 - Validation Logic)

**File:** `static/js/validation.js`

**Test Type:** Manual browser console testing (automated testing with Jest recommended per FINDING-013 but out of current scope)

**Test Cases for validateTaskName():**

| Test Case | Input | Expected Output |
|---|---|---|
| Valid task name | `"Buy groceries"` | `{valid: true, message: ''}` |
| Empty string | `""` | `{valid: false, message: 'Task name is required'}` |
| Whitespace only | `"   "` | `{valid: false, message: 'Task name is required'}` |
| Single character | `"A"` | `{valid: true, message: ''}` |
| Long task name | `"A".repeat(200)` | `{valid: true, message: ''}` |
| Special characters | `"!@#$%^&*()"` | `{valid: true, message: ''}` |

**Test Cases for validateDueDate():**

| Test Case | Input | Expected Output |
|---|---|---|
| Valid date | `"2026-08-23"` | `{valid: true, message: ''}` |
| Empty string | `""` | `{valid: false, message: 'Due date is required'}` |
| Invalid format | `"08/23/2026"` | `{valid: false, message: 'Please enter a valid date in YYYY-MM-DD format'}` |
| Invalid date | `"2026-02-30"` | `{valid: false, message: 'Please enter a valid calendar date'}` |
| Past date | `"2020-01-01"` | `{valid: true, message: ''}` (past dates allowed per EDGE-004) |
| Future date | `"2099-12-31"` | `{valid: true, message: ''}` |

**Verify Command:**
```javascript
// Open browser console on form page
validateTaskName("Buy groceries");  // Should return {valid: true}
validateTaskName("");               // Should return {valid: false, message: ...}
validateTaskName("   ");            // Should return {valid: false, message: ...}

validateDueDate("2026-08-23");     // Should return {valid: true}
validateDueDate("");               // Should return {valid: false, message: ...}
validateDueDate("2026-02-30");     // Should return {valid: false, message: ...}
```

---

### Integration Testing (Wave 3 - Full Flow)

**Test Scenarios:**

| Scenario | Steps | Expected Result | Priority |
|---|---|---|---:|
| Submit valid form | 1. Enter task name "Buy groceries"<br>2. Select due date "2026-08-25"<br>3. Click submit | Form submits, task added to list, page redirects, no errors shown | P0 |
| Submit empty task name | 1. Leave task name empty<br>2. Select due date "2026-08-25"<br>3. Click submit | Error "Task name is required" appears below task name field, focus moves to task name field, form does not submit | P0 |
| Submit empty due date | 1. Enter task name "Buy groceries"<br>2. Leave due date empty<br>3. Click submit | Error "Due date is required" appears below due date field, focus moves to due date field, form does not submit | P0 |
| Submit both fields empty | 1. Leave both fields empty<br>2. Click submit | Both errors appear (task name and due date), focus moves to task name (first field), form does not submit | P0 |
| Fix error and resubmit | 1. Submit empty form (errors appear)<br>2. Fill in task name "Buy groceries"<br>3. Fill in due date "2026-08-25"<br>4. Click submit | Errors clear, form submits, task added to list | P0 |
| Whitespace-only task name | 1. Enter "   " (spaces only) in task name<br>2. Select due date "2026-08-25"<br>3. Click submit | Error "Task name is required" appears, form does not submit | P1 |
| Invalid date format | 1. Enter task name "Buy groceries"<br>2. Manually enter invalid date (browser-dependent)<br>3. Click submit | Date error appears, form does not submit | P1 |
| Rapid submit clicks | 1. Submit empty form<br>2. Click submit button multiple times rapidly | Errors remain visible, focus stays on first invalid field, form never submits | P2 |
| JavaScript disabled | 1. Disable JavaScript in browser<br>2. Submit empty form | HTML5 validation prevents submission (browser native behavior) | P2 |
| Error clearing on input | 1. Submit empty task name (error appears)<br>2. Begin typing in task name field | Error clears as soon as user types | P1 |
| Mobile device testing | 1. Test on mobile browser (viewport < 650px)<br>2. Submit empty form | Errors visible without horizontal scrolling, keyboard accessible | P1 |

**Verify Command:**
Manual testing in browser at http://localhost:5000

---

### Server-Side Testing (Wave 0 - Backend Validation)

**File:** `main.py`

**Test Type:** Manual curl testing or automated unit tests

**Test Cases:**

| Test Case | Request | Expected Response |
|---|---|---|
| Empty task name | `curl -X POST http://localhost:5000/ -d "newItem=&duedate=2026-08-25"` | Error message "Task name is required", redirect or error response |
| Whitespace-only task name | `curl -X POST http://localhost:5000/ -d "newItem=+++&duedate=2026-08-25"` | Error message "Task name is required", redirect or error response |
| Empty due date | `curl -X POST http://localhost:5000/ -d "newItem=Buy+groceries&duedate="` | Error message "Due date is required", redirect or error response |
| Invalid date format | `curl -X POST http://localhost:5000/ -d "newItem=Buy+groceries&duedate=08/23/2026"` | Error message "Invalid due date", redirect or error response |
| Invalid calendar date | `curl -X POST http://localhost:5000/ -d "newItem=Buy+groceries&duedate=2026-02-30"` | Error message "Invalid due date", redirect or error response |
| Valid submission | `curl -X POST http://localhost:5000/ -d "newItem=Buy+groceries&duedate=2026-08-25"` | Task created successfully, redirect to home page with new task visible |

**Verify Command:**
```bash
# Test with curl (requires active Flask session)
curl -X POST http://localhost:5000/ \
  -d "newItem=&duedate=" \
  -H "Cookie: session=<SESSION_COOKIE>" \
  -L

# Or run Python unit tests if created
python -m pytest tests/test_validation.py
```

---

### Accessibility Testing (Wave 3 - WCAG Compliance)

**Target Screen Readers:**
- **Windows:** NVDA 2020.4+ or JAWS 2020+
- **macOS:** VoiceOver (macOS 11+)
- **Mobile:** TalkBack (Android 10+), VoiceOver (iOS 14+)

**Test Scenarios:**

| Scenario | Steps | Expected Screen Reader Announcement |
|---|---|---|
| Tab to task name field (clean state) | Tab to task name field | "Task name, edit text" or "Add a New Task Here, edit text" |
| Submit form with empty task name | Submit empty form | "Task name is required, alert" then "Task name, edit text, invalid" when field focused |
| Tab to task name field (error state) | Tab to invalid field with error | "Task name, edit text, invalid, Task name is required" |
| Correct error and submit (valid) | Fill field, submit | Form submits, no error announcement, page redirects |
| Submit form with empty due date | Submit with empty date | "Due date is required, alert" then focus moves to date field |
| Navigate form with keyboard only | Tab through all fields | All fields reachable, focus visible, submit works with Enter |

**Keyboard Navigation Testing:**

| Key | Expected Action |
|---|---|
| Tab | Move to next field: task name → due date → submit button |
| Shift+Tab | Move to previous field (reverse order) |
| Enter | Submit form, trigger validation |
| Space | (On button) Submit form, trigger validation |

**Automated Testing Tools:**

1. **axe DevTools** (Chrome/Firefox extension)
   - Run on form page
   - Verify no ARIA violations
   - Verify color contrast meets WCAG AA (target: 6.28:1 for error text)

2. **WAVE** (Web Accessibility Evaluation Tool)
   - Scan page with form
   - Verify error message associations
   - Verify structural semantics

3. **Lighthouse** (Chrome DevTools)
   - Run accessibility audit
   - Target score: 100/100
   - Verify form labels present
   - Verify ARIA attributes valid

**Verify Command:**
Manual testing with assistive technologies and automated tools

---

### Browser Compatibility Testing (Wave 3 - Cross-Browser)

**Target Browsers:**

| Browser | Version | Test Priority | Features to Verify |
|---|---|---:|---|
| Chrome | 90+ | P0 | Full validation, ARIA, date input, error display |
| Firefox | 88+ | P0 | Full validation, ARIA, date input, error display |
| Safari | 14+ | P0 | Full validation, ARIA, date input, error display |
| Edge | 90+ | P0 | Full validation, ARIA, date input, error display |
| Chrome Mobile | 90+ | P1 | Touch interaction, mobile layout, keyboard |
| Safari iOS | 14+ | P1 | Touch interaction, mobile layout, keyboard |

**Testing Matrix:**

| Feature | Chrome | Firefox | Safari | Edge | Mobile |
|---|:---:|:---:|:---:|:---:|:---:|
| Form validation executes | ✓ | ✓ | ✓ | ✓ | ✓ |
| Error messages display | ✓ | ✓ | ✓ | ✓ | ✓ |
| ARIA attributes set correctly | ✓ | ✓ | ✓ | ✓ | ✓ |
| Focus management works | ✓ | ✓ | ✓ | ✓ | ✓ |
| Date input validation | ✓ | ✓ | ✓ | ✓ | ✓ |
| Mobile responsive errors | N/A | N/A | N/A | N/A | ✓ |
| Error clearing on input | ✓ | ✓ | ✓ | ✓ | ✓ |

**Verify Command:**
Manual testing on each browser/platform

---

## Risks and Mitigation

| Risk ID | Risk | Source | Impact | Mitigation | Wave |
|---|---|---|---|---|---:|
| RISK-001 | **Server-side validation missing (CRITICAL)** | FINDING-003 | **CRITICAL** - Security vulnerability, data integrity failure, application crash on invalid input | Add server-side validation as Wave 0 mandatory prerequisite before any client-side work | 0 |
| RISK-002 | **Client-side without server-side creates vulnerability (CRITICAL)** | FINDING-008 | **CRITICAL** - Attackers can bypass validation, inject malicious data, cause denial of service | Same mitigation as RISK-001: implement server-side validation first | 0 |
| RISK-003 | **Date validation logic incorrect (HIGH)** | FINDING-004 | **HIGH** - Invalid dates may pass validation, calendar dates like Feb 30 accepted | Implement corrected date validation with format regex, Date object validation, and calendar date verification | 1 |
| RISK-004 | **Whitespace not trimmed before submission (HIGH)** | FINDING-005 | **HIGH** - Whitespace-only task names submitted to server, violates REQ-001 | Trim field values in validateForm() before validation and submission | 1 |
| RISK-005 | **Error clearing UX issue (MEDIUM)** | FINDING-006 | **MEDIUM** - Poor user experience, errors persist while user actively editing | Add input event listeners to clear errors when user begins editing field | 1 |
| RISK-006 | **Missing form labels (MEDIUM)** | Accessibility audit | **MEDIUM** - WCAG 2.1 AA 3.3.2 violation, screen readers cannot identify fields | Add `<label>` elements with "for" attribute or use `aria-label` attributes | 2 |
| RISK-007 | **Error messages not centralized (LOW)** | FINDING-015 | **LOW** - Maintenance burden, localization difficulty, inconsistency risk | Create ERROR_MESSAGES constant object at top of validation.js | 1 |
| RISK-008 | **Module encapsulation weak (LOW)** | FINDING-001 | **LOW** - Testing difficulty, potential namespace pollution | Use revealing module pattern or document functions as private | 1 |
| RISK-009 | **No automated tests (MEDIUM)** | FINDING-013 | **MEDIUM** - Regression risk, manual testing burden, slow feedback loop | Document testing strategy, recommend Jest/Mocha setup as future enhancement | N/A |
| RISK-010 | **JavaScript load failure (LOW)** | EDGE-001 | **LOW** - Validation unavailable, user experience degraded | HTML5 required attributes provide fallback, server-side validation as final safeguard | 3 |
| RISK-011 | **Browser date input not supported (LOW)** | EDGE-015 | **LOW** - Older browsers degrade to text input, format validation may differ | Document graceful degradation, server-side validation catches format errors | 1, 3 |
| RISK-012 | **Performance target not met (LOW)** | FINDING-012 | **LOW** - Validation feels sluggish if > 100ms | Keep validation logic simple, cache DOM queries, measure with performance.now() | 1 |

---

## Constraints

### Technical Constraints

1. **CON-001: HTML5 Validation Foundation**
   - Implementation must use HTML5 validation attributes as primary mechanism
   - JavaScript enhances but does not replace HTML5 attributes
   - Ensures graceful degradation when JavaScript disabled

2. **CON-002: Server-Side Validation Authority**
   - Server-side validation must remain authoritative source of truth
   - Client-side validation is supplemental for UX only
   - Backend must validate all submissions regardless of client-side state

3. **CON-003: Existing Flask Backend Compatibility**
   - Solution must work with existing Flask backend without API changes
   - No modifications to validation logic contracts or endpoint URLs
   - Form submission payload structure unchanged

4. **CON-004: Accessibility Standards**
   - Must follow WCAG 2.1 Level AA guidelines
   - ARIA attributes required: `aria-invalid`, `aria-describedby`, `aria-live`
   - Keyboard navigation must be fully functional
   - Screen reader compatibility verified

5. **CON-005: Performance Requirements**
   - Validation feedback must appear within 100ms of form submission
   - Error display latency must feel immediate
   - No blocking operations during validation

6. **CON-006: Browser Compatibility**
   - Must work on Chrome 90+, Firefox 88+, Safari 14+, Edge 90+
   - Mobile browsers: iOS Safari 14+, Chrome Android 90+
   - HTML5 and ARIA support required

### Business Constraints

7. **English-Only Error Messages**
   - Error messages in English only (per NG-005)
   - Localization flagged for future consideration (FLAG-002)

8. **Add Task Form Only**
   - Scope limited to Add Task form (per NG-002)
   - Task update/edit forms not included

9. **No Backend Changes (except validation)**
   - Backend validation logic changes required for security (Wave 0)
   - But API contracts, response formats, and endpoints unchanged (per NG-004)

---

## Backward Compatibility

### Assessment

**Compatible with conditions**

### Current Behavior

The Add Task form currently operates without client-side validation:

1. User fills task name and due date fields
2. User clicks submit button
3. Browser submits form via POST to `/` route
4. Flask route handler extracts form data without validation
5. Task is added to items list (no validation prevents invalid data)
6. Page redirects to display updated list

**Key characteristics:**
- No client-side validation
- No server-side validation (security gap)
- No inline error messages
- No ARIA attributes
- No focus management
- Users experience server errors or crashes for invalid input

### New Behavior

The Add Task form will operate with layered validation:

1. User fills task name and due date fields
2. User clicks submit button
3. **Client-side validation executes immediately**
4. **If validation fails:**
   - Form submission prevented
   - Inline error messages appear
   - Focus moves to first invalid field
   - ARIA attributes set for accessibility
   - User corrects errors and resubmits (returns to step 3)
5. **If client-side validation passes:**
   - Form submits to Flask backend
   - **Server-side validation executes (new in Wave 0)**
   - If server validation passes: task created
   - If server validation fails: error message displayed

**Key characteristics:**
- Client-side validation provides immediate feedback
- Server-side validation added for security
- Inline error messages improve UX
- ARIA attributes enable accessibility
- Focus management aids correction
- Multiple validation layers ensure data integrity

### Compatibility Impact

**API Contract:** No changes
- Form endpoint: `POST /` (unchanged)
- Form field names: `newItem`, `duedate` (unchanged)
- Date format: ISO 8601 YYYY-MM-DD (unchanged)
- Response: redirect on success (unchanged)

**Data Format:** No changes
- Task name: string (unchanged)
- Due date: string in YYYY-MM-DD format (unchanged)
- Database schema: in-memory list, no schema (unchanged)

**Breaking Changes:** None
- Existing functionality preserved
- Enhancement is additive
- Graceful degradation for JavaScript disabled
- Server-side validation added (security fix, not breaking change)

### Existing Consumers

**Web UI Users (Registered Users):**
- **Impact:** Positive - improved UX with faster feedback
- **Migration:** None - automatic progressive enhancement
- **Breaking:** No

**Automated Test Suites:**
- **Impact:** Tests expecting server errors for invalid submissions may fail
- **Migration:** Update tests to either (a) disable JavaScript, (b) expect client-side errors, or (c) test both layers separately
- **Breaking:** Potentially yes for test code

**Backend API:**
- **Impact:** None - receives same requests, returns same responses
- **Migration:** None
- **Breaking:** No

**Direct API Consumers (if any):**
- **Impact:** None - API behavior unchanged for direct calls bypassing web UI
- **Migration:** None
- **Breaking:** No

### Migration Requirements

**For Users:** None (automatic enhancement)

**For Developers:**
- Review and update E2E/integration tests for client-side validation layer
- Ensure server-side validation tests verify Wave 0 implementation
- Test graceful degradation scenarios (JavaScript disabled)
- Verify ARIA attributes work with assistive technologies

**For Backend:** Server-side validation implementation (Wave 0)

**For Database:** None

**For Configuration:** None

### Rollback Plan

If issues discovered after deployment:

1. **Simple rollback:** Remove or disable validation.js script tag
   - Reverts to HTML5-only validation
   - Server-side validation remains active
   - No data loss or corruption

2. **Partial rollback:** Keep server-side validation, remove client-side
   - Addresses security concerns
   - Removes UX enhancement
   - Maintains data integrity

3. **Full rollback:** Revert all changes
   - Git revert or reset to previous commit
   - No data migration needed
   - Minimal risk

### Verdict

**Compatible with conditions**

**Conditions:**
1. Server-side validation must be added (Wave 0) for security
2. Existing form behavior is enhanced, not replaced
3. No API contract changes
4. JavaScript optional for basic functionality (HTML5 fallback)
5. Automated tests may require updates for client-side validation

---

## Review Conditions

### Critical Findings (MUST RESOLVE - BLOCKING)

#### FINDING-003 (Critical - Correctness)
**Title:** Server-side validation is completely missing, contradicting fundamental design assumption

**Severity:** Critical

**Status:** MUST FIX - BLOCKING IMPLEMENTATION

**Source:** design_review.md lines 158-256

**Description:** The Flask route handler in main.py (lines 68-91) has no validation logic whatsoever. The problem specification assumed server-side validation exists (ASM-006), but it does not. This creates a critical vulnerability where:
- Bypassing JavaScript allows invalid data submission
- Empty date causes application crash (ValueError on int(""))
- Data integrity cannot be guaranteed
- Security principle CON-002 is violated

**Resolution Plan:**
- **Wave 0:** Add server-side validation to main.py route handler
- Validate task name not empty/whitespace
- Validate due date not empty, valid format, valid calendar date
- Add error handling for ValueError
- Return error messages to user via flash() or JSON
- **Verification:** Curl testing with invalid data, automated tests

**Implementation Impact:** Blocks all subsequent waves until resolved

---

#### FINDING-008 (Critical - Security)
**Title:** Client-side validation without server-side validation creates security vulnerability

**Severity:** Critical

**Status:** MUST FIX - BLOCKING IMPLEMENTATION

**Source:** design_review.md lines 569-617

**Description:** Same root cause as FINDING-003 but from security perspective. The design correctly identifies the threat model and security principles, but the assumption that server-side validation exists is false. This creates:
- Injection attack surface (mitigated by Jinja2 auto-escaping)
- Application crash vulnerability (ValueError on invalid date)
- Data integrity bypass
- Denial of service potential

**Resolution Plan:**
- Same as FINDING-003: implement server-side validation in Wave 0
- Add Flask error handling
- Add validation failure logging
- Consider rate limiting (future enhancement)

**Implementation Impact:** Blocks all subsequent waves until resolved

---

### High Priority Findings (MUST RESOLVE)

#### FINDING-004 (High - Correctness)
**Title:** Date validation logic is incorrect for HTML5 input type="date"

**Severity:** High

**Status:** MUST FIX - Wave 1

**Source:** design_review.md lines 260-351

**Description:** The design implements date validation using `new Date()` which is redundant for `<input type="date">` and incorrect for fallback to text input. The validation logic needs:
- Format validation with regex (`/^\d{4}-\d{2}-\d{2}$/`)
- Calendar date verification (prevent Feb 30)
- Date object validation with adjustment check
- Proper handling of browser date input behavior

**Resolution Plan:**
- **Wave 1:** Implement corrected validateDueDate() function
- Add format pattern check
- Add Date object creation and validation
- Add date component verification
- Test with valid and invalid dates

**Implementation Impact:** Wave 1 (validation.js)

---

#### FINDING-005 (High - Correctness)
**Title:** Inconsistent whitespace handling between validation functions

**Severity:** High

**Status:** MUST FIX - Wave 1

**Source:** design_review.md lines 354-421

**Description:** Validation functions trim values internally, but the form submits the original untrimmed values. This means whitespace-only task names pass validation but submit "   " to the server, violating REQ-001 and EDGE-003.

**Resolution Plan:**
- **Wave 1:** Trim field values BEFORE validation in validateForm()
- Modify lines: `taskNameField.value = taskNameField.value.trim();`
- Ensures server receives clean data
- Aligns with EDGE-003 requirement

**Implementation Impact:** Wave 1 (validation.js)

---

### Medium Priority Findings (SHOULD RESOLVE)

#### FINDING-006 (Medium - Correctness)
**Title:** Error clearing logic missing for user editing scenario

**Severity:** Medium

**Status:** RECOMMENDED - Wave 1

**Source:** design_review.md lines 426-494

**Description:** Errors remain visible while user actively edits the field. Standard UX pattern is to clear errors when user begins editing. The design specifies errors clear only on next submit attempt.

**Resolution Plan:**
- **Wave 1:** Add input/change event listeners
- Clear errors when user begins editing field
- Improves UX without violating NG-001 (not real-time validation)

**Implementation Impact:** Wave 1 (validation.js)

---

#### FINDING-015 (Medium - Maintainability)
**Title:** Error messages hardcoded in validation logic creates duplication

**Severity:** Medium

**Status:** RECOMMENDED - Wave 1

**Source:** design_review.md lines 957-1027

**Description:** Error messages duplicated across functions, making updates difficult and localization harder (relates to FLAG-002).

**Resolution Plan:**
- **Wave 1:** Create ERROR_MESSAGES constant object
- Reference constants in validation functions
- Single source of truth for error text
- Facilitates future i18n support

**Implementation Impact:** Wave 1 (validation.js)

---

#### Accessibility Audit Finding: Missing Form Labels
**Title:** Form inputs lack accessible labels

**Severity:** Medium

**Status:** RECOMMENDED - Wave 2

**Source:** design_review.md lines 1253-1275

**Description:** Current form uses placeholder text instead of labels. WCAG 2.1 Level AA 3.3.2 requires labels or instructions for input fields. Placeholders are not sufficient for accessibility.

**Resolution Plan:**
- **Wave 2:** Add `<label>` elements with "for" attribute
- Use CSS to visually hide labels if needed (`.sr-only`)
- Maintain placeholder text for visual guidance
- Ensure labels announced by screen readers

**Implementation Impact:** Wave 2 (index.html)

---

### Informational Findings (NO ACTION REQUIRED)

The following findings are acknowledged but do not require immediate resolution:

- **FINDING-001:** Module encapsulation (Low - Architecture)
- **FINDING-002:** Tight coupling (Medium - Architecture)
- **FINDING-007:** Form reset handling (Medium - not applicable, no reset button)
- **FINDING-009:** Hardcoded secret key (High - pre-existing, separate ticket)
- **FINDING-010:** Error message enumeration (Low - not a concern for task form)
- **FINDING-011:** DOM query caching (Low - performance adequate)
- **FINDING-012:** Performance targets not validated (Informational)
- **FINDING-013:** No automated tests (Medium - recommended for future)
- **FINDING-014:** IIFE prevents testing (Low - testability)
- **FINDING-016:** Code documentation (Low - maintainability)
- **FINDING-017:** CSS magic numbers (Low - maintainability)

---

## Pre-Implementation Baseline

### Repository Information

**Repository:** Flask-Todo-List

**Branch:** develop

**Commit:** 149ec5d ("add")

**Git User:** meghana-yalamanchali

**Status:** Clean working directory (untracked: .claude/, .vscode/)

### Current Codebase State

**Directory Structure:**
```
Flask-Todo-List/
├── .git/
├── docs/
│   └── artifacts/
│       └── EPMCDMETST-60216/
│           ├── artifact-digest.md
│           ├── design_spec.md
│           ├── design_review.md
│           └── problem_spec.md
├── static/
│   └── style.css (160 lines, no error styles)
├── templates/
│   ├── index.html (47 lines, no validation markup)
│   ├── login.html
│   └── signup.html
├── main.py (119 lines, no server-side validation)
└── README.md
```

**File State:**

| File | Lines | State | Validation |
|---|---:|---|---|
| main.py | 119 | No server-side validation | ✗ |
| templates/index.html | 47 | No IDs, no error containers | ✗ |
| static/style.css | 160 | No error styles | ✗ |
| static/js/ | N/A | Directory does not exist | ✗ |
| static/js/validation.js | N/A | File does not exist | ✗ |

**Current Form (lines 39-43 of index.html):**
```html
<form class="item " action="/" method="POST">
    <input type="text" name="newItem" autocomplete="off" placeholder="Add a New Task Here" required>
    <input type="date" name="duedate" required>
    <button type="submit" name="submit">+</button>
</form>
```

**Current Route Handler (lines 68-91 of main.py):**
```python
if request.method == 'POST':
    form_data = request.form
    new_item_content = form_data['newItem']
    new_item_duedate = form_data['duedate']
    
    date_is = new_item_duedate.split("-")
    due_year = int(date_is[0])
    due_month = int(date_is[1])
    due_day = int(date_is[2])
    # ... no validation
```

### Build/Test Status

**Status:** Cannot verify (Python environment not available)

**Assumed State:** Application runs but crashes on invalid input

---

## Implementation Steps

### Step 0.1: Add Server-Side Validation (MANDATORY PREREQUISITE)

**File:** `main.py`

**Action:** Modify (lines 68-91)

**Component:** BACKEND-001

**Wave:** 0

**Dependencies:** None

**Implementation:**
```python
# Add import at top of file
from flask import Flask, render_template, redirect, url_for, request, session, flash

# Modify the home() route handler POST section
@app.route('/', methods=['GET', 'POST'])
def home():
    if "user" not in session:
        return redirect("/login")

    global year, month, day
    if request.method == 'POST':
        form_data = request.form
        
        # Trim whitespace from inputs
        new_item_content = form_data.get('newItem', '').strip()
        new_item_duedate = form_data.get('duedate', '').strip()
        
        # SERVER-SIDE VALIDATION
        errors = []
        
        # Validate task name
        if not new_item_content:
            errors.append('Task name is required')
        
        # Validate due date
        if not new_item_duedate:
            errors.append('Due date is required')
        else:
            try:
                date_is = new_item_duedate.split("-")
                if len(date_is) != 3:
                    raise ValueError("Invalid date format")
                
                due_year = int(date_is[0])
                due_month = int(date_is[1])
                due_day = int(date_is[2])
                
                # Validate it's a real calendar date
                from datetime import date
                date(due_year, due_month, due_day)  # Raises ValueError if invalid
                
            except (ValueError, IndexError) as e:
                errors.append('Invalid due date')
        
        # If validation failed, flash errors and redirect
        if errors:
            for error in errors:
                flash(error, 'error')
            return redirect(url_for('home'))
        
        # Validation passed - continue with task creation
        # Parse date components (already validated)
        date_is = new_item_duedate.split("-")
        due_year = int(date_is[0])
        due_month = int(date_is[1])
        due_day = int(date_is[2])
        
        print(date_is)
        new_item_id = len(items) + 1
        new_item = {
            'id': int(new_item_id),
            'content': new_item_content,
            'due_date': {
                'year': due_year,
                'month': due_month,
                'day': due_day
            }
        }

        items.append(new_item)

        for item in items:
            date = item['due_date']
            if date['year'] == year:
                if date['month'] == month:
                    if date['day'] < day:
                        item['overdue'] = True
                    else:
                        item['overdue'] = False

        return redirect(url_for('home'))
    
    return render_template('index.html', list_items=items, today=curr_day, leng=len(items))
```

**Verify Command:**
```bash
# Start Flask app
python main.py

# Test with curl (in separate terminal)
curl -X POST http://localhost:5000/ \
  -d "newItem=&duedate=" \
  -H "Cookie: session=<SESSION_COOKIE>" \
  -L

# Expected: Error message flashed, no crash
```

**Acceptance Criteria:** AC-004, REQ-009

**Estimated Time:** 2-3 hours

---

### Step 1.1: Create JavaScript Directory

**File:** `static/js/` (new directory)

**Action:** New

**Component:** CLIENT-001

**Wave:** 1

**Dependencies:** None

**Implementation:**
```bash
mkdir -p static/js
```

**Verify Command:**
```bash
ls -la static/js
```

**Estimated Time:** 1 minute

---

### Step 1.2: Create Validation JavaScript Module

**File:** `static/js/validation.js` (new file)

**Action:** New

**Component:** CLIENT-001

**Wave:** 1

**Dependencies:** None

**Implementation:**
```javascript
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
```

**Verify Command:**
```javascript
// Open browser console on form page after loading
// Test validation functions (if exposed or via debugger)
console.log("Validation script loaded");
```

**Acceptance Criteria:** AC-001, AC-002, REQ-001, REQ-002, REQ-003, REQ-008

**Estimated Time:** 3-4 hours

---

### Step 2.1: Update HTML Template Structure

**File:** `templates/index.html`

**Action:** Modify (lines 39-43)

**Component:** CLIENT-002

**Wave:** 2

**Dependencies:** CLIENT-001 (validation.js structure known)

**Implementation:**

Replace the form section (lines 39-43) with:

```html
<form class="item" id="add-task-form" action="/" method="POST">
    <div class="form-field-group">
        <label for="task-name" class="sr-only">Task Name</label>
        <input 
            type="text" 
            id="task-name"
            name="newItem" 
            autocomplete="off" 
            placeholder="Add a New Task Here" 
            required
            aria-invalid="false">
        <div id="task-name-error" class="error-message" aria-live="polite"></div>
    </div>
    
    <div class="form-field-group">
        <label for="due-date" class="sr-only">Due Date</label>
        <input 
            type="date" 
            id="due-date"
            name="duedate" 
            required
            aria-invalid="false">
        <div id="due-date-error" class="error-message" aria-live="polite"></div>
    </div>
    
    <button type="submit" name="submit">+</button>
</form>
```

**Key Changes:**
- Added `id="add-task-form"` to form
- Added `id="task-name"` and `id="due-date"` to inputs
- Wrapped inputs in `<div class="form-field-group">`
- Added `<label>` elements with `class="sr-only"` (accessibility)
- Added error message containers with `aria-live="polite"`
- Added `aria-invalid="false"` initial state

**Verify Command:** Visual inspection in browser

**Acceptance Criteria:** AC-003, REQ-005, REQ-006, REQ-007

**Estimated Time:** 1 hour

---

### Step 2.2: Add CSS Error Styling

**File:** `static/style.css`

**Action:** Modify (append to end)

**Component:** CLIENT-003

**Wave:** 2

**Dependencies:** None

**Implementation:**

Append to end of file (after line 161):

```css
/* ========================================
   Form Validation Styles
   EPMCDMETST-60216
   ======================================== */

/* Form field grouping for validation */
.form-field-group {
    display: flex;
    flex-direction: column;
    width: 100%;
}

/* Screen reader only label (accessibility) */
.sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border-width: 0;
}

/* Error message styling (WCAG AA compliant) */
.error-message {
    display: none;
    color: #d32f2f; /* Red - 6.28:1 contrast ratio */
    font-size: 0.875rem; /* 14px */
    font-family: 'Lucida Sans', 'Lucida Sans Regular', 'Lucida Grande', 
                 'Lucida Sans Unicode', Geneva, Verdana, sans-serif;
    margin-top: 4px;
    margin-left: 5px;
    padding: 4px 0;
    font-weight: normal;
}

/* Error state for input fields */
input.field-error {
    border-bottom: 4px solid #d32f2f !important;
}

input.field-error:focus {
    border: 2px solid #d32f2f !important;
    border-bottom: 4px solid #d32f2f !important;
    box-shadow: 5px 5px 5px rgba(211, 47, 47, 0.3);
}

/* Mobile responsive error messages */
@media (max-width: 650px) {
    .error-message {
        font-size: 0.75rem; /* 12px on mobile */
        word-wrap: break-word;
        max-width: 100%;
    }
}
```

**Key Features:**
- WCAG AA compliant color contrast (6.28:1)
- Mobile responsive design
- Screen reader only label support
- Error state visual indicators

**Verify Command:** Visual inspection in browser

**Acceptance Criteria:** REQ-010, REQ-012

**Estimated Time:** 1 hour

---

### Step 3.1: Add Script Tag to Load Validation

**File:** `templates/index.html`

**Action:** Modify (add before `</body>`)

**Component:** CLIENT-004

**Wave:** 3

**Dependencies:** CLIENT-001, CLIENT-002, CLIENT-003

**Implementation:**

Add before closing `</body>` tag (after line 45):

```html
<a class="logout" href="{{ url_for('logout') }}">ログアウト</a>

<!-- Validation Script -->
<script src="{{ url_for('static', filename='js/validation.js') }}"></script>
</body>
</html>
```

**Note:** Script loads at end of body to ensure DOM is ready

**Verify Command:**
1. Open browser to http://localhost:5000
2. Open DevTools Console
3. Check for "Validation script loaded" message (if added)
4. Check for JavaScript errors
5. Submit empty form, verify errors appear

**Acceptance Criteria:** All AC-001 through AC-005

**Estimated Time:** 1 hour (including integration testing)

---

## Pipeline Continuation Notes

### Next SDLC Stage

**Stage:** Implementation/Development

**Agent:** Implementation Agent or Developer

**Entry Criteria:**
- Implementation plan approved
- Design review conditional findings understood
- Wave 0 blocking status acknowledged

### Required Inputs

1. **Implementation Plan:** This document (implementation_plan.md)
2. **Design Specification:** design_spec.md
3. **Design Review:** design_review.md (findings to resolve)
4. **Problem Specification:** problem_spec.md (requirements traceability)

### Expected Outputs

1. **Implemented Code:**
   - `main.py` with server-side validation
   - `static/js/validation.js` with client-side validation
   - `templates/index.html` with updated form structure
   - `static/style.css` with error styling

2. **Test Results:**
   - Unit test results (JavaScript validation functions)
   - Integration test results (full validation flow)
   - Server-side validation test results
   - Accessibility test results (screen readers)
   - Browser compatibility test results

3. **Documentation:**
   - Updated artifact-digest.md with implementation status
   - Test execution summary
   - Known issues or limitations

### Handoff Checklist

**Before Starting Implementation:**
- [ ] Implementation plan approved by stakeholders
- [ ] Design review findings understood
- [ ] Wave 0 blocking status acknowledged
- [ ] Development environment set up (Flask, Python)
- [ ] Repository cloned, develop branch checked out
- [ ] Ability to run Flask application verified

**Wave 0 Completion (BLOCKING):**
- [ ] Server-side validation implemented in main.py
- [ ] Task name validation working (empty, whitespace)
- [ ] Due date validation working (empty, format, calendar)
- [ ] Error handling working (ValueError caught)
- [ ] Manual curl testing passed
- [ ] No application crashes on invalid input
- [ ] **GATE:** Cannot proceed to Wave 1 until Wave 0 verified

**Wave 1 Completion:**
- [ ] `static/js/` directory created
- [ ] `validation.js` created with all functions
- [ ] FINDING-004 (date logic) resolved
- [ ] FINDING-005 (whitespace) resolved
- [ ] FINDING-006 (error clearing) implemented
- [ ] FINDING-015 (centralized messages) implemented
- [ ] Browser console unit testing passed

**Wave 2 Completion:**
- [ ] HTML template updated with IDs and structure
- [ ] Error message containers added
- [ ] ARIA attributes added
- [ ] Labels added (accessibility)
- [ ] CSS error styles added
- [ ] Mobile responsive styles added
- [ ] Visual inspection passed

**Wave 3 Completion:**
- [ ] Script tag added to load validation.js
- [ ] End-to-end validation flow working
- [ ] All 5 acceptance criteria verified
- [ ] Accessibility testing passed (NVDA/VoiceOver)
- [ ] Browser compatibility testing passed
- [ ] No regressions in existing functionality

**Post-Implementation:**
- [ ] artifact-digest.md updated
- [ ] Test results documented
- [ ] Known issues documented
- [ ] Code committed to feature branch
- [ ] Ready for code review

### Blocking Dependencies

**Critical Blocker:**
- **Wave 0 must be completed first** - Server-side validation is a security requirement and blocks all client-side work

**Wave Dependencies:**
- Wave 1 has no dependencies (can start after Wave 0)
- Wave 2 depends on Wave 1 (needs validation.js structure)
- Wave 3 depends on Waves 0, 1, 2 (integration requires all components)

### Success Criteria

**Functional:**
- All 5 acceptance criteria pass verification
- All 12 requirements implemented
- Server-side and client-side validation both working
- Form submission prevented when invalid
- Error messages display with ARIA attributes
- Focus management working

**Non-Functional:**
- WCAG 2.1 Level AA accessibility validation passed
- Browser compatibility verified (Chrome, Firefox, Safari, Edge)
- Performance target met (< 100ms error display)
- Mobile responsive design working
- No application crashes on invalid input

**Quality:**
- All critical findings resolved (FINDING-003, FINDING-008)
- All high priority findings resolved (FINDING-004, FINDING-005)
- Recommended findings addressed (FINDING-006, FINDING-015, labels)
- No regressions in existing functionality
- Code follows existing style and patterns

### Known Limitations

1. **Manual Testing Only:** No automated JavaScript tests (FINDING-013)
2. **English-Only Errors:** No localization (NG-005, FLAG-002)
3. **Add Task Form Only:** Task editing not included (NG-002)
4. **No Analytics:** Validation errors not logged (ASM-013)
5. **Past Dates Allowed:** No business rule validation (NG-007)

---

## Validation Checklist

Before marking implementation complete, verify:

### Artifact Structure
- [ ] implementation_plan.md exists at correct path
- [ ] All required sections present
- [ ] File paths are absolute and valid
- [ ] Every implementation step has file path, action, component ID, wave, dependencies, verify command
- [ ] All files specify New/Modify
- [ ] All waves documented with rationale
- [ ] Dependency graph is acyclic
- [ ] All acceptance criteria mapped to files

### Requirements Coverage
- [ ] All 12 requirements (REQ-001 to REQ-012) mapped
- [ ] All 5 acceptance criteria (AC-001 to AC-005) mapped
- [ ] All acceptance criteria have verification methods
- [ ] Testing strategy covers all test types (unit, integration, accessibility, browser)
- [ ] All edge cases from problem_spec.md addressed

### Design Review Findings
- [ ] All critical findings have resolution plans (FINDING-003, FINDING-008)
- [ ] All high priority findings have resolution plans (FINDING-004, FINDING-005)
- [ ] Medium priority findings addressed or justified
- [ ] Each finding mapped to specific implementation step
- [ ] Wave 0 blocking status clearly documented

### Risk Management
- [ ] All risks from design review documented
- [ ] Each risk has mitigation strategy
- [ ] Risk severity levels assigned
- [ ] Risks mapped to implementation waves

### Testing Strategy
- [ ] Unit testing approach defined
- [ ] Integration testing scenarios listed
- [ ] Accessibility testing plan detailed
- [ ] Browser compatibility matrix provided
- [ ] Verify commands specified for each test type

### Backward Compatibility
- [ ] API contract compatibility assessed
- [ ] Data format compatibility assessed
- [ ] Breaking changes identified (or none)
- [ ] Migration requirements documented
- [ ] Rollback plan provided

### Pre-Implementation Baseline
- [ ] Current branch documented
- [ ] Current commit hash documented
- [ ] Current file state documented
- [ ] Existing form behavior documented
- [ ] Build/test status recorded

### Implementation Steps
- [ ] All 5 files have implementation steps
- [ ] Each step has detailed implementation guidance
- [ ] Code examples provided where helpful
- [ ] Verify commands specified
- [ ] Acceptance criteria mapped per step
- [ ] Estimated time provided per step

### Pipeline Continuation
- [ ] Next SDLC stage identified
- [ ] Required inputs listed
- [ ] Expected outputs listed
- [ ] Handoff checklist provided
- [ ] Blocking dependencies clearly stated
- [ ] Success criteria defined

---

**END OF IMPLEMENTATION PLAN**
