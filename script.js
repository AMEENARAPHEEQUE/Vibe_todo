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

// Define the missing removeSelectedEvent function
function removeSelectedEvent() {
    alert('Remove event functionality is not implemented yet.');
}
const simulateBtn = document.getElementById('simulate-btn');
const addEventModal = document.getElementById('add-event-modal');
const closeModal = document.querySelector('.close-modal');
const addEventForm = document.getElementById('add-event-form');

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    // Set up event listeners
    prevWeekBtn.addEventListener('click', navigateToPreviousWeek);
    nextWeekBtn.addEventListener('click', navigateToNextWeek);
    syncBtn.addEventListener('click', syncCalendarAndTasks);
    addEventBtn.addEventListener('click', openAddEventModal);
    removeEventBtn.addEventListener('click', removeSelectedEvent);
    simulateBtn.addEventListener('click', runFutureSelfSimulation);
    closeModal.addEventListener('click', closeAddEventModal);
addEventForm.addEventListener('submit', handleAddEventSubmit);

async function handleAddEventSubmit(event) {
    event.preventDefault();

    const title = document.getElementById('event-title').value.trim();
    const date = document.getElementById('event-date').value;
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
        const response = await fetch('http://localhost:4000/api/events', {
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

    // Initialize the calendar with sample data
    initializeSampleData();
    updateCurrentWeekDisplay();
    renderCalendar(userData.events);
    renderWeeklyTodoList(currentWeekStart, userData.events); // Show weekly to-do list by default
    updateAIInsights();
});

// Fetch AI insights from backend
async function fetchAIInsights() {
    try {
        const response = await fetch('http://localhost:4000/api/ai/time-model');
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
        const response = await fetch('http://localhost:4000/api/ai/overcommitment');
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
        const response = await fetch('http://localhost:4000/api/ai/suggestions');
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
        const response = await fetch('http://localhost:4000/api/ai/simulation');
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
hiddenDateInput.style.position = 'fixed';
hiddenDateInput.style.top = '-1000px'; // Hide offscreen
document.body.appendChild(hiddenDateInput);

const flatpickrInstance = flatpickr(hiddenDateInput, {
    onChange: function(selectedDates) {
        if (selectedDates.length > 0) {
            const selectedDate = selectedDates[0];
            currentWeekStart = new Date(selectedDate);
            currentWeekStart.setDate(currentWeekStart.getDate() - currentWeekStart.getDay() + 1);
            updateCurrentWeekDisplay();
            renderCalendar(userData.events);
            renderWeeklyTodoList(currentWeekStart, userData.events);
        }
    },
    defaultDate: new Date(),
    altInput: true,
    altFormat: "F j, Y",
    dateFormat: "Y-m-d",
    allowInput: true,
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
        
        const dayTitle = document.createElement('h4');
        dayTitle.innerText = `${days[i]} ${weekDates[i].getDate()}/${weekDates[i].getMonth() + 1}`;
        dayDiv.appendChild(dayTitle);
        
        // Find events for this day
        const dayKey = formatDateKey(weekDates[i]);
        const events = data[dayKey] || [];
        
        events.forEach(event => {
            const eventDiv = document.createElement('div');
            eventDiv.className = 'event';
            
            // Add event type class
            if (event.type) {
                eventDiv.classList.add(event.type);
            }
            
            // Add the special class if this is a task
            if (event.isTask) {
                eventDiv.classList.add('task');
            }
            
            eventDiv.innerText = `${event.title} (${event.time})`;
            eventDiv.dataset.eventId = event.id;
            eventDiv.addEventListener('click', () => selectEvent(event.id));
            dayDiv.appendChild(eventDiv);
        });
        
        calendarGrid.appendChild(dayDiv);
    }
}