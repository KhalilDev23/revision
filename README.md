# EduManager — Student Management System

A fully client-side school student management web app built with plain HTML, CSS, and JavaScript — no frameworks, no build tools, no dependencies.

## Getting Started

No installation required. Just open `index.html` in any modern browser.

```
AI/
├── index.html   — structure and markup
├── styles.css   — all styling and layout
├── app.js       — all logic and data management
└── README.md
```

## Features

### Dashboard
- At-a-glance stats: total students, students present today, class average, and count of below-average students
- Recent students table
- Grade distribution bar chart (A through F)

### Students
- Add, edit, view, and delete students
- Fields: first/last name, email, class, date of birth, phone, status (active/inactive)
- Search by name, ID, or email
- Filter by class and status
- Pagination (8 students per page)
- Student detail modal showing personal info, academic summary, and full grade breakdown

### Grades
- Record grades per student per subject (10 subjects available)
- Edit and delete individual grade records
- Auto-calculated letter grades: A (90–100), B (80–89), C (70–79), D (60–69), F (<60)
- Search by student name or subject; filter by class

### Attendance
- Mark each active student present or absent for any selected date
- Toggle switches with live label updates
- Saves per-day records; displays cumulative attendance rate with a visual progress bar

## Data Persistence

All data is stored in the browser's `localStorage` — no server or database needed. Data persists across page reloads and browser sessions on the same device.

On first load, the app seeds 30 sample students with randomized grades and today's attendance so you can explore all features immediately.

## Browser Support

Works in all modern browsers (Chrome, Firefox, Safari, Edge). No Internet connection required after the file is opened.
