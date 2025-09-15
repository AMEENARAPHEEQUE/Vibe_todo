// Global variables
let userData = {
    events: {},
    tasks: [],
    timeModel: {
        freeHours: 12,
        stressLevel: 'normal',
        sleepHours: 7.5,
        studyHours: 4,
        stressPercentage: 45
    },
    connectedServices: ['Google Calendar', 'Todoist', 'Trello']
};

let currentWeekStart = new Date();
currentWeekStart.setDate(currentWeekStart.getDate() - currentWeekStart.getDay() + 1); // Set to Monday

// DOM Elements
const calendarGrid = document.getElementById('calendar-grid');
const currentWeekDisplay = document.getElementById('current-week-display');
const prevWeekBtn = document.getElementById('prev-week');
const nextWeekBtn = document.getElementById('next-week');
const syncBtn = document.getElementById('sync-btn');
const addEventBtn = document.getElementById('add-event-btn');
const removeEventBtn = document.getElementById('remove-event-btn');
const simulateBtn = document.getElementById('simulate-btn');
const addEventModal = document.getElementById('add-event-modal');
const closeModal = document.querySelector('.close-modal');
const addEventForm = document.getElementById('add-event-form');

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    // Set up event listeners
    prevWeekBtn.addEventListener('click', navigateToPreviousWeek);
    nextWeekBtn.addEventListener('click', navigateToNextWeek);
    syncBtn.addEventListener('click', syncCalendarAndTasksHandler);
    addEventBtn.addEventListener('click', openAddEventModal);
    removeEventBtn.addEventListener('click', removeSelectedEvent);
    simulateBtn.addEventListener('click', runFutureSelfSimulation);
    closeModal.addEventListener('click', closeAddEventModal);
    addEventForm.addEventListener('submit', handleAddEventSubmit);

    async function handleAddEventSubmit(event) {
        event.preventDefault();

        const title = document.getElementById('event-title').value.trim();
        // Use selectedDay as default date if date input is empty
        let date = document.getElementById('event-date').value;
        if (!date) {
            date = formatDateKey(selectedDay);
        }
        const startTime = document.getElementById('event-start-time').value;
        const endTime = document.getElementById('event-end-time').value;
        const duration = parseInt(document.getElementById('event-duration').value, 10);
        const priority = parseInt(document.getElementById('event-priority').value, 10);
        const type = document.getElementById('event-type').value;
        const flexibility = document.getElementById('event-flexibility').value;
        const completed = document.getElementById('event-completed').checked;

        if (!title || !date || !startTime || !endTime || isNaN(duration) || isNaN(priority)) {
            alert('Please fill in all required fields correctly.');
            return;
        }

        const newEvent = {
            title,
            date,
            startTime,
            endTime,
            duration,
            priority,
            type,
            flexibility,
            completed,
        };

        try {
            const response = await fetch('/api/events', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newEvent),
            });
            if (!response.ok) throw new Error('Failed to add event');
            const savedEvent = await response.json();

            // Update local userData and UI
            if (!userData.events) userData.events = {};
            if (!userData.events[date]) userData.events[date] = [];
            userData.events[date].push(savedEvent);

            renderCalendar(userData.events);
            renderWeeklyTodoList(currentWeekStart, userData.events);

            // If the event is for the selected day, update the detail section
            if (date === formatDateKey(selectedDay)) {
                renderSelectedDayDetails(selectedDay, userData.events);
            }

            // Close modal and reset form
            addEventForm.reset();
            closeAddEventModal();
        } catch (error) {
            console.error(error);
            alert('Error adding event. Please try again.');
        }
    }

    // New calendar icon button event listener
const calendarIconBtn = document.getElementById('calendar-icon-btn');
calendarIconBtn.addEventListener('click', () => {
    flatpickrInstance.open();
});

// When opening the Add Event modal, pre-fill the date input with the currently selected date
function openAddEventModal() {
    const addEventModal = document.getElementById('add-event-modal');
    const eventDateInput = document.getElementById('event-date');
    eventDateInput.value = formatDateKey(selectedDay);
    addEventModal.style.display = 'block';
}

// Close Add Event modal
function closeAddEventModal() {
    const addEventModal = document.getElementById('add-event-modal');
    addEventModal.style.display = 'none';
}

    // Initialize the calendar with sample data
    initializeSampleData();
    updateCurrentWeekDisplay();
    renderCalendar(userData.events);
    renderWeeklyTodoList(currentWeekStart, userData.events); // Show weekly to-do list by default
    updateAIInsights();
});

// Handler for sync button click
async function syncCalendarAndTasksHandler() {
    try {
        // Fetch user data from backend
        const response = await fetch('/api/user-data');
        if (!response.ok) throw new Error('Failed to fetch user data');
        const data = await response.json();

        // Update local userData
        userData.events = {};
        data.events.forEach(event => {
            if (!userData.events[event.date]) {
                userData.events[event.date] = [];
            }
            userData.events[event.date].push(event);
        });

        userData.tasks = data.tasks;

        // Re-render calendar and to-do list
        renderCalendar(userData.events);
        renderWeeklyTodoList(currentWeekStart, userData.events);

        // Update AI insights
        updateAIInsights();
    } catch (error) {
        console.error(error);
        alert('Error syncing calendar and tasks. Please try again.');
    }
}

// Fetch AI insights from backend
async function fetchAIInsights() {
    try {
        const response = await fetch('/api/ai/time-model');
        if (!response.ok) throw new Error('Failed to fetch AI insights');
        return await response.json();
    } catch (error) {
        console.error(error);
        return null;
    }
}

// Fetch overcommitment warning from backend
async function fetchOvercommitmentWarning() {
    try {
        const response = await fetch('/api/ai/overcommitment');
        if (!response.ok) throw new Error('Failed to fetch overcommitment warning');
        return await response.json();
    } catch (error) {
        console.error(error);
        return null;
    }
}

// Fetch smart suggestions from backend
async function fetchSmartSuggestions() {
    try {
        const response = await fetch('/api/ai/suggestions');
        if (!response.ok) throw new Error('Failed to fetch smart suggestions');
        return await response.json();
    } catch (error) {
        console.error(error);
        return null;
    }
}

// Fetch future self simulation data from backend
async function fetchFutureSelfSimulation() {
    try {
        const response = await fetch('/api/ai/simulation');
        if (!response.ok) throw new Error('Failed to fetch future self simulation');
        return await response.json();
    } catch (error) {
        console.error(error);
        return null;
    }
}

// Update AI insights UI
async function updateAIInsights() {
    const insights = await fetchAIInsights();
    const warning = await fetchOvercommitmentWarning();
    const suggestions = await fetchSmartSuggestions();
    const simulation = await fetchFutureSelfSimulation();

    // Update AI Insights section
    if (insights) {
        const freeTimeElem = document.getElementById('free-time');
        const stressLevelElem = document.getElementById('stress-level');
        freeTimeElem.textContent = `${insights.freeHours} hours`;
        stressLevelElem.textContent = insights.stressLevel.charAt(0).toUpperCase() + insights.stressLevel.slice(1);
        stressLevelElem.className = insights.stressLevel;
    }

    // Show overcommitment warning if any
    const warningBox = document.getElementById('warning-box');
    const warningMessage = document.getElementById('warning-message');
    if (warning && warning.warning) {
        warningBox.style.display = 'block';
        warningMessage.textContent = warning.message;
    } else {
        warningBox.style.display = 'none';
        warningMessage.textContent = '';
    }

    // Display smart suggestions (for demo, log to console or extend UI as needed)
    if (suggestions && suggestions.suggestions) {
        console.log('Smart Suggestions:', suggestions.suggestions);
        // TODO: Add UI display for suggestions if desired
    }

    // Update future self simulation section
    if (simulation) {
        const sleepHoursElem = document.getElementById('sleep-hours');
        const studyHoursElem = document.getElementById('study-hours');
        const stressPercentageElem = document.getElementById('stress-percentage');
        sleepHoursElem.textContent = simulation.sleepHours;
        studyHoursElem.textContent = simulation.studyHours;
        stressPercentageElem.textContent = simulation.stressPercentage;
    }
}

// Function to open a date picker and handle date selection
// Removed as replaced by flatpickr integration

// Initialize flatpickr on a hidden input
const hiddenDateInput = document.createElement('input');
hiddenDateInput.type = 'text';
hiddenDateInput.style.position = 'absolute';
hiddenDateInput.style.zIndex = '1000';
hiddenDateInput.style.width = '250px';
hiddenDateInput.style.top = '10px'; // Position near the top right corner
hiddenDateInput.style.right = '10px'; // Align to the right side near the edge
hiddenDateInput.style.backgroundColor = '#000000'; // Black background
hiddenDateInput.style.color = '#22c55e'; // Green text color
hiddenDateInput.style.border = '1px solid #22c55e'; // Add green border for visibility
hiddenDateInput.style.borderRadius = '4px'; // Rounded corners
hiddenDateInput.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.5)'; // Shadow for dropdown effect
document.body.appendChild(hiddenDateInput);

const flatpickrInstance = flatpickr(hiddenDateInput, {
    onChange: function(selectedDates) {
        if (selectedDates.length > 0) {
            const selectedDate = selectedDates[0];
            currentWeekStart = new Date(selectedDate);
            // Set currentWeekStart to Monday of the selected week
            currentWeekStart.setDate(currentWeekStart.getDate() - currentWeekStart.getDay() + 1);
            updateCurrentWeekDisplay();
            renderCalendar(userData.events);
            renderWeeklyTodoList(currentWeekStart, userData.events);

            // Highlight the selected day in the calendar grid
            highlightSelectedDay(selectedDate);
        }
    },
    defaultDate: new Date(),
    altInput: true,
    altFormat: "F j, Y",
    dateFormat: "Y-m-d",
    allowInput: true,
    // Add this to make the calendar dropdown close when clicking outside
    clickOpens: false,
});

// Function to highlight the selected day in the calendar grid
function highlightSelectedDay(selectedDate) {
    const days = document.querySelectorAll('.calendar-grid .day');
    days.forEach(dayDiv => {
        dayDiv.classList.remove('selected-day');
        const dayTitle = dayDiv.querySelector('h4');
        if (!dayTitle) return;
        // Extract date from dayTitle text like "Mon 12/9"
        const match = dayTitle.innerText.match(/\d+\/\d+/);
        if (!match) return;
        const [month, date] = match[0].split('/').map(Number);
        const year = currentWeekStart.getFullYear();
        const dayDate = new Date(year, month - 1, date);
        if (dayDate.toDateString() === selectedDate.toDateString()) {
            dayDiv.classList.add('selected-day');
        }
    });
}

// Open flatpickr on calendar icon click and position it properly
const calendarIconBtn = document.getElementById('calendar-icon-btn');
calendarIconBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    flatpickrInstance.open();
});

// Close flatpickr when clicking outside
document.addEventListener('click', () => {
    flatpickrInstance.close();
});

// Function to render the weekly to-do list card
function renderWeeklyTodoList(weekStartDate, eventsData) {
    const weeklyTodoListContainer = document.getElementById('weekly-todo-list');
    weeklyTodoListContainer.innerHTML = '';

    // Calculate the dates for the week
    const weekDates = [];
    for (let i = 0; i < 7; i++) {
        const date = new Date(weekStartDate);
        date.setDate(weekStartDate.getDate() + i);
        weekDates.push(date);
    }

    // Aggregate all events/tasks for the week
    const weeklyEvents = [];
    weekDates.forEach(date => {
        const dayKey = formatDateKey(date);
        const dayEvents = eventsData[dayKey] || [];
        weeklyEvents.push(...dayEvents);
    });

    if (weeklyEvents.length === 0) {
        const noEventsDiv = document.createElement('div');
        noEventsDiv.className = 'weekly-todo-item';
        noEventsDiv.innerText = 'No tasks or events for this week.';
        weeklyTodoListContainer.appendChild(noEventsDiv);
        return;
    }

    // Render each event/task as a single card item
    weeklyEvents.forEach(event => {
        const eventDiv = document.createElement('div');
        eventDiv.className = 'weekly-todo-item';

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = event.completed || false;
        checkbox.addEventListener('change', () => {
            event.completed = checkbox.checked;
            // Optionally, send update to backend
            console.log(`Event ${event.id} completed: ${event.completed}`);
        });

        const label = document.createElement('label');
        label.innerText = `${event.title} (${event.startTime}-${event.endTime}) - Priority: ${event.priority} - ${event.type || 'General'}`;

        eventDiv.appendChild(checkbox);
        eventDiv.appendChild(label);
        weeklyTodoListContainer.appendChild(eventDiv);
    });
}

// Helper function to format date as YYYY-MM-DD for keys
function formatDateKey(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

// Update the current week display
function updateCurrentWeekDisplay() {
    const endDate = new Date(currentWeekStart);
    endDate.setDate(endDate.getDate() + 6);

    const startMonth = currentWeekStart.toLocaleString('default', { month: 'short' });
    const endMonth = endDate.toLocaleString('default', { month: 'short' });

    currentWeekDisplay.textContent = `${startMonth} ${currentWeekStart.getDate()} - ${endMonth} ${endDate.getDate()}, ${currentWeekStart.getFullYear()}`;
}

// Navigate to previous week
function navigateToPreviousWeek() {
    currentWeekStart.setDate(currentWeekStart.getDate() - 7);
    updateCurrentWeekDisplay();
    renderCalendar(userData.events);
}

// Navigate to next week
function navigateToNextWeek() {
    currentWeekStart.setDate(currentWeekStart.getDate() + 7);
    updateCurrentWeekDisplay();
    renderCalendar(userData.events);
}

// Function to render the calendar grid with events
function renderCalendar(data) {
    calendarGrid.innerHTML = ''; // Clear previous content
    const days = ['Mon', 'Tues', 'Wed', 'Thurs', 'Fri', 'Sat', 'Sun'];

    // Calculate the dates for the current week
    const weekDates = [];
    for (let i = 0; i < 7; i++) {
        const date = new Date(currentWeekStart);
        date.setDate(currentWeekStart.getDate() + i);
        weekDates.push(date);
    }

    // Get the current day of the week to apply the special style
    const today = new Date();
    const todayIndex = today.getDay() === 0 ? 6 : today.getDay() - 1; // getDay() returns 0 for Sunday

    for (let i = 0; i < 7; i++) {
        const dayDiv = document.createElement('div');
        dayDiv.className = 'day';

        // Check if this day is today
        if (weekDates[i].toDateString() === today.toDateString()) {
            dayDiv.classList.add('today');
        }

        // Highlight selected day with focused style
        if (weekDates[i].toDateString() === selectedDay.toDateString()) {
            dayDiv.classList.add('focused-day');
        } else {
            dayDiv.classList.remove('focused-day');
        }

        const dayTitle = document.createElement('h4');
        dayTitle.innerText = `${days[i]} ${weekDates[i].getDate()}/${weekDates[i].getMonth() + 1}`;
        dayDiv.appendChild(dayTitle);

        // Find events for this day
        const dayKey = formatDateKey(weekDates[i]);
        const events = data[dayKey] || [];

        // Add event labels under the day tab
        events.forEach(event => {
            const eventLabel = document.createElement('div');
            eventLabel.className = 'event-label';
            eventLabel.textContent = event.title;
            dayDiv.appendChild(eventLabel);
        });

        // Add click listener to select day and show details
        dayDiv.addEventListener('click', () => {
            selectedDay = weekDates[i];
            updateCurrentWeekDisplay();
            renderCalendar(data);
            renderSelectedDayDetails(selectedDay, data);
        });

        calendarGrid.appendChild(dayDiv);
    }
}

// Initialize selectedDay to today by default
let selectedDay = new Date();
selectedDay.setHours(0,0,0,0);

// Function to render details for selected day
function renderSelectedDayDetails(date, data) {
    const selectedDayDateElem = document.getElementById('selected-day-date');
    const tasksListElem = document.getElementById('selected-day-tasks-list');
    const eventsListElem = document.getElementById('selected-day-events-list');
    const notesContentElem = document.getElementById('selected-day-notes-content');

    selectedDayDateElem.textContent = date.toDateString();

    // Clear previous lists
    tasksListElem.innerHTML = '';
    eventsListElem.innerHTML = '';
    notesContentElem.textContent = 'No notes available.';

    const dayKey = formatDateKey(date);
    const dayEvents = data[dayKey] || [];

    // Separate tasks and events
    const tasks = dayEvents.filter(e => e.isTask);
    const events = dayEvents.filter(e => !e.isTask);

    // Render tasks
    if (tasks.length === 0) {
        const li = document.createElement('li');
        li.textContent = 'No tasks for this day.';
        tasksListElem.appendChild(li);
    } else {
        tasks.forEach(task => {
            const li = document.createElement('li');
            li.textContent = `${task.title} (${task.startTime || ''} - ${task.endTime || ''})`;
            tasksListElem.appendChild(li);
        });
    }

    // Render events
    if (events.length === 0) {
        const li = document.createElement('li');
        li.textContent = 'No events for this day.';
        eventsListElem.appendChild(li);
    } else {
        events.forEach(event => {
            const li = document.createElement('li');
            li.textContent = `${event.title} (${event.startTime || ''} - ${event.endTime || ''})`;
            eventsListElem.appendChild(li);
        });
    }

    // TODO: Add notes rendering if notes data available
}
