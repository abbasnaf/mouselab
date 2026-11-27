# Project: MouseLab – Professional Gaming Mouse Testing Suite

## 1. Project Objective
Build a professional, browser-based gaming mouse testing website called **MouseLab**.

The application should allow users to thoroughly test their gaming mouse, measure its performance, identify hardware or input issues, and visualize mouse behavior in real time.

The website should feel like a professional hardware testing utility, similar in quality and functionality to enthusiast-grade gaming peripheral diagnostic tools.

This is not a simple mouse click counter. It should be a comprehensive testing suite covering:

- Mouse button functionality
- Click latency and consistency
- Double-click detection
- Mouse polling rate (Hz)
- Cursor movement tracking
- Mouse movement accuracy
- DPI estimation
- Scroll wheel testing
- Drag and hold testing
- Mouse button simultaneous-input testing
- Input event monitoring
- Raw input limitations and browser compatibility
The application must work entirely in the browser without requiring a backend, account, or installation.

## 2. Technology Stack
Use the following stack:

- React
- TypeScript
- Vite
- Tailwind CSS
- Lucide React for icons
- HTML5 Canvas for real-time movement visualization
- Browser Pointer Events API
- Performance API for high-resolution timestamps
Use local component state and reusable hooks.

Avoid unnecessary dependencies. The application should be lightweight and responsive.

All testing and calculations should happen locally in the browser.

## 3. Design and UI/UX
Create a premium, dark-themed gaming hardware diagnostic interface.

### Visual direction
Use a design inspired by:

- Professional gaming peripheral software
- Hardware benchmarking dashboards
- Modern developer tools
- High-end gaming analytics interfaces

### Design specifications

- Background: Very dark charcoal/black.
- Primary accent: Electric green or neon lime.
- Secondary accent: Cyan/blue.
- Text: White and muted gray.
- Borders: Subtle dark gray.
- Cards: Slightly lighter charcoal backgrounds.
- Rounded corners: 10–14px.
- Use subtle animations and transitions.
- Use clear visual hierarchy.
- Avoid excessive gradients, glassmorphism, and unnecessary decoration.

### Layout
Create a persistent sidebar on desktop with the following sections:

1. Overview
2. Polling Rate
3. Click Test
4. Double Click Test
5. Button Test
6. Mouse Movement
7. DPI Analyzer
8. Scroll Test
9. Drag Test
10. Input Monitor
The main content area should change based on the selected test.

On mobile, convert the sidebar into a collapsible navigation drawer.

### Global header
Include:

- MouseLab logo
- Current test name
- Browser compatibility indicator
- Mouse input status indicator
- Reset test button
Display a global status indicating whether mouse input is currently being detected.

## 4. Overview Dashboard
Create a dashboard that provides a summary of the mouse testing session.

Display metric cards for:

- Total clicks
- Left clicks
- Right clicks
- Middle clicks
- Average polling rate
- Maximum polling rate
- Minimum polling rate
- Total distance travelled
- Scroll events
- Double-clicks detected
Include a recent activity section showing the last 10 mouse input events.

Include quick-access cards for every available test.

Show a disclaimer that browser-based measurements are estimates and can be affected by browser scheduling, operating system behavior, and hardware limitations.

## 5. Polling Rate Test
This is one of the most important features.

### Objective
Estimate how frequently the mouse reports movement events to the browser.

Polling rate is expressed in Hz.

Typical gaming mouse polling rates:

- 125 Hz
- 250 Hz
- 500 Hz
- 1000 Hz
- 2000 Hz
- 4000 Hz
- 8000 Hz

### Implementation
Listen to mouse movement using:

- Pointer Events API
- pointermove
- MouseEvent timestamps
- performance.now()
Calculate the time difference between consecutive movement events.

Estimate polling rate using:

Polling Rate = 1000 / Average Inter-event Time (milliseconds)

However, do not simply calculate the average of all event intervals.

Implement a more robust approach:

1. Maintain a rolling buffer of movement timestamps.
2. Ignore idle gaps and unusually large intervals.
3. Exclude intervals greater than 20ms from the short-interval estimate.
4. Calculate median and mean intervals.
5. Calculate estimated polling rate from the median interval.
6. Display the number of samples collected.
7. Update the estimate continuously while the mouse moves.

### UI
Display:

- Current estimated polling rate
- Average estimated polling rate
- Maximum observed polling rate
- Minimum observed polling rate
- Number of samples
- Measurement confidence
Create a live chart showing polling rate over time.

Include a visual polling-rate indicator with reference markers:

125 / 250 / 500 / 1000 / 2000 / 4000 / 8000 Hz.

Add a Start Test and Stop Test button.

Include a 10-second test mode and a continuous mode.

IMPORTANT:
Browser mouse events do not necessarily correspond one-to-one with physical USB polling reports. Clearly label results as estimated browser-observed event frequency, not verified hardware polling rate.

## 6. Click Test

### Objective
Measure mouse clicking activity and click timing.

Support:

- Left click
- Right click
- Middle click
- Back button
- Forward button

### Features
Display:

- Total clicks
- Clicks per second
- Average interval between clicks
- Fastest click interval
- Slowest click interval
- Left/right/middle click counts
Create a live click counter.

Add a CPS test with selectable durations:

- 5 seconds
- 10 seconds
- 30 seconds
- 60 seconds
At the end of the test, calculate and display:

- Total clicks
- Average CPS
- Highest CPS in a one-second rolling window
- Click consistency
Include a restart button.

Do not count mouse movement or clicks outside the active test area as test inputs.

## 7. Double Click Test

### Objective
Identify unintended double-click behavior.

### Implementation
Monitor repeated clicks of the same mouse button.

Calculate the interval between consecutive clicks.

Use configurable detection thresholds:

- 50ms
- 80ms
- 100ms
- 150ms
- 200ms
- 250ms
- 300ms
Display:

- Total clicks
- Potential double-clicks
- Click intervals
- Double-click percentage
Provide a visual event timeline.

Highlight clicks occurring within the selected threshold.

Allow the user to select which button to test.

IMPORTANT:
A browser cannot reliably determine whether a rapid pair of clicks was caused by switch bounce or two intentional physical clicks. Label the result as potential double-click events, not a definitive hardware diagnosis.

## 8. Button Test

### Objective
Test every physical mouse button individually.

Create a visual mouse representation with:

- Left button
- Right button
- Scroll wheel / middle button
- Side button 1
- Side button 2
When a button is pressed:

- Highlight the corresponding button.
- Show its pressed state.
- Record the event timestamp.
- Update its total press count.
Support pointerdown and pointerup events.

Display a live event log containing:

- Button name
- Event type
- Timestamp
- Time held
- Press/release status
Include a button health checklist.

Clearly distinguish unsupported or unreported buttons from buttons that have actually failed.

## 9. Mouse Movement Test

### Objective
Visualize mouse movement and analyze cursor behavior.

### Implementation
Use HTML Canvas.

Features:

- Real-time cursor trail
- Adjustable trail persistence
- Adjustable drawing speed
- Movement heatmap
- Total distance travelled
- Horizontal distance
- Vertical distance
- Maximum movement speed
- Average movement speed
- Movement direction visualization
Allow users to:

- Clear the canvas
- Change trail thickness
- Enable/disable heatmap
- Pause/resume tracking
Calculate movement distance using:

Distance = sqrt(dx² + dy²)

Use accumulated movement deltas to estimate total movement.

Display movement speed in pixels per second.

Use requestAnimationFrame for rendering rather than directly redrawing on every pointer event.

## 10. DPI Analyzer

### Objective
Help users estimate their mouse DPI.

### Implementation
Create a calibration tool where the user can physically move their mouse over a measured distance.

Allow calibration distances:

- 5 cm
- 10 cm
- 15 cm
- Custom distance
Instructions:

1. Place the mouse at the starting point.
2. Press Start.
3. Move the mouse across the selected physical distance.
4. Press Finish.
5. Enter or confirm the measured physical distance.
Calculate estimated DPI:

DPI = (Measured CSS Pixel Movement / 2.54 / Physical Distance in Inches)

Since browsers report CSS pixels rather than physical mouse sensor counts, explicitly explain that this is an estimate and depends on display scaling, browser zoom, operating system pointer acceleration, and input handling.

Show:

- Estimated DPI
- Movement distance in pixels
- Physical distance in cm
- Calibration accuracy warning
Do not claim to read the actual sensor DPI directly.

## 11. Scroll Wheel Test

### Objective
Test scroll wheel behavior and input consistency.

Monitor:

- Scroll up
- Scroll down
- Horizontal scrolling
- Scroll delta
- Scroll event frequency
Display:

- Total scroll events
- Total upward movement
- Total downward movement
- Largest scroll delta
- Average scroll delta
Create a visual scrolling indicator.

Include a dedicated scroll test area so scrolling the website itself does not interfere with the test.

Use a non-passive wheel listener and prevent default scrolling only inside the test area.

## 12. Drag and Hold Test

### Objective
Test mouse button hold behavior and dragging.

Features:

- Click and hold a button.
- Display hold duration in milliseconds.
- Track pointer movement while held.
- Calculate drag distance.
- Detect accidental release events.
- Visualize the drag path.
Display:

- Current hold duration
- Longest hold duration
- Total drag distance
- Number of completed drags
Support left, right, and middle mouse buttons.

## 13. Input Monitor

### Objective
Provide a raw-looking event inspection interface for debugging mouse behavior.

Display a live stream of:

- pointermove
- pointerdown
- pointerup
- pointercancel
- click
- dblclick
- auxclick
- wheel
- contextmenu
For each event, show:

- Event type
- Timestamp
- Pointer type
- Button
- Buttons currently pressed
- X coordinate
- Y coordinate
- Movement X
- Movement Y
- Event interval
Add filters by event type.

Add:

- Pause/resume
- Clear logs
- Export logs as CSV
- Copy selected event details
Limit stored events to prevent excessive memory usage.

## 14. Global Input Architecture
Implement a reusable mouse input tracking system.

Create a custom hook:

useMouseInput()

It should expose:

- isTracking
- totalClicks
- buttonStates
- lastEvent
- movementX
- movementY
- pointerPosition
- eventHistory
- pollingRate
- scrollStats
Use a centralized event listener architecture instead of attaching duplicate global listeners in every component.

Important implementation details:

- Use pointer events wherever appropriate.
- Filter for mouse input when pointerType is available.
- Handle pointer cancellation and lost pointer capture.
- Avoid double-counting click and pointerdown events.
- Clean up all event listeners on component unmount.
- Use performance.now() for consistent local timing.
- Avoid unnecessary React renders during high-frequency pointer movement.
- Use refs and requestAnimationFrame where appropriate.
- Handle browser tab inactivity and window focus changes.
- Do not assume browser event timestamps represent USB polling intervals.

## 15. Session Management
Create a local session system.

Store session information in memory or localStorage.

Allow users to:

- Reset all statistics
- Reset individual tests
- Export session results
- View previous session summaries
Export test results in JSON and CSV formats.

Do not collect or transmit user input data to external servers.

## 16. Error Handling and Browser Compatibility
Handle:

- Unsupported pointer events
- Missing pointer movement events
- Browser tab inactivity
- Window losing focus
- Mouse leaving the test area
- Unsupported auxiliary buttons
- High-frequency event bursts
Display clear error and warning messages.

Do not show fake or fabricated hardware information.

Clearly communicate the limitations of browser-based testing, particularly around:

- Actual USB polling rate
- Hardware DPI
- Physical switch debounce
- Click latency
- Operating system pointer acceleration

## 17. Performance Requirements
The application should:

- Maintain a responsive UI during high-frequency mouse movement.
- Avoid unnecessary re-rendering.
- Use efficient data structures for event collection.
- Limit chart update frequency.
- Keep canvas rendering optimized.
- Avoid memory leaks.
- Work smoothly at 60Hz and high-refresh-rate displays.

## 18. Accessibility and Responsiveness

- Fully keyboard-accessible navigation.
- Visible focus indicators.
- Proper semantic HTML.
- Readable contrast.
- Responsive desktop, tablet, and mobile layouts.
- Clear test instructions.

## 19. Suggested Project Structure
Organize the project as follows:

src/
components/
layout/
Sidebar.tsx
Header.tsx
dashboard/
MetricCard.tsx
ActivityLog.tsx
charts/
PollingChart.tsx
MovementCanvas.tsx
tests/
PollingRateTest.tsx
ClickTest.tsx
DoubleClickTest.tsx
ButtonTest.tsx
MovementTest.tsx
DpiAnalyzer.tsx
ScrollTest.tsx
DragTest.tsx
InputMonitor.tsx
hooks/
useMouseInput.ts
usePollingRate.ts
useClickStats.ts
utils/
calculations.ts
export.ts
formatters.ts
types/
mouse.ts
App.tsx
main.tsx
index.css

Adjust the structure if necessary, but maintain separation between input tracking, calculations, UI, and individual tests.

## 20. Acceptance Criteria
The project is complete only when:

1. All navigation sections work.
2. Every test has a functional implementation.
3. Mouse events are recorded accurately within browser API limitations.
4. Polling rate updates continuously during movement.
5. Click counters and CPS calculations work correctly.
6. Double-click detection supports configurable thresholds.
7. Every supported mouse button can be tested.
8. Mouse movement is visualized smoothly.
9. DPI calibration produces a calculated estimate.
10. Scroll events are correctly recorded.
11. Drag and hold duration are measured.
12. Input Monitor displays detailed events.
13. Export functionality produces valid CSV and JSON files.
14. Reset controls work correctly.
15. The application does not leak event listeners.
16. The UI remains responsive during intensive testing.
17. No buttons, charts, or controls are merely decorative.
18. The application works without a backend.

## 21. Development Instructions
Before implementation:

1. Inspect the existing repository.
2. Understand its current framework and project structure.
3. Reuse existing dependencies and conventions where appropriate.
4. Do not unnecessarily replace working configurations.
Implement the project incrementally.

Prioritize in this order:

Phase 1: Application layout, navigation, and centralized mouse event tracking.

Phase 2: Button Test, Click Test, Double Click Test, and Input Monitor.

Phase 3: Polling Rate Test and Mouse Movement Test.

Phase 4: DPI Analyzer, Scroll Test, and Drag Test.

Phase 5: Dashboard, session statistics, export functionality, and polish.

After implementation:

- Run TypeScript checks.
- Run the production build.
- Fix all errors and warnings.
- Test every interaction.
- Verify that all test modules work independently.
- Remove unused code and dependencies.
Do not leave placeholder components or TODO implementations.

Deliver a complete, working, production-quality application.

The final result should look and feel like a premium gaming mouse diagnostics platform, not a generic admin dashboard.