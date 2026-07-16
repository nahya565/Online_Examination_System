
<<<<<<< HEAD
=======
ExamPro is a full-stack, secure, and responsive web platform designed to conduct examinations online, manage candidates/questions, compile scores, and distribute downloadable result reports.

## Technology Stack

- **Frontend:** HTML5, CSS3 (Glassmorphism Dark Theme, Fluid Transitions), JavaScript (ES6+), Fetch API.
- **Backend:** Django Framework, Function-Based Views, REST API structures.
- **Database:** SQLite.
- **Bonus Integrations:** Shuffled Questions, Countdown Timers, Auto-Submit on Timeout, Print-Ready Scorecards, Candidate Leaderboards.

---

## Folder Structure

```
OnlineExaminationSystem/
├── Backend/
│   ├── manage.py
│   ├── settings.py
│   ├── urls.py
│   ├── views.py
│   ├── db.py
│   └── db.sqlite3          # Generated on server startup
└── Frontend/
    ├── index.html
    ├── login.html
    ├── register.html
    ├── exams.html
    ├── exam.html
    ├── results.html
    ├── student_dashboard.html
    ├── admin_dashboard.html
    ├── style.css
    └── script.js
```

---

## Pre-seeded Credentials for Testing

On startup, the SQLite database is automatically created and pre-seeded with sample candidates, exams, questions, and submission logs so the system works immediately.

### Student Account
- **Email:** `rahul@gmail.com`
- **Password:** `rahul123`

### Administrator Account
- **Email:** `admin@exam.com`
- **Password:** `admin123`

---

## Installation & Running Locally

### 1. Prerequisites
Ensure you have **Python 3.10+** and **Django** installed:
```bash
pip install django
```

### 2. Launch the Backend Server
Navigate to the `Backend/` directory and run:
```bash
python Backend/manage.py runserver 8000
```
This initializes the SQLite database (`db.sqlite3`), creates the schemas for students, exams, questions, submissions, and results, and seeds them with baseline information. The server runs at: `http://127.0.0.1:8000`.

### 3. Open the Frontend Portal
No complex bundlers are required for the frontend. Simply double-click **`Frontend/index.html`** or open it via a browser of choice to start using the system.

---

## API Summary (20 CRUD Endpoints + 1 Login)

| Module | Method | Endpoint | Description |
|---|---|---|---|
| **Students** | `POST` | `/students/add/` | Register a new student |
| | `GET` | `/students/` | Retrieve student list |
| | `PUT` | `/students/update/<id>/` | Edit student details |
| | `DELETE` | `/students/delete/<id>/` | Deregister a student |
| | `POST` | `/students/login/` | Student / Admin authentication |
| **Exams** | `POST` | `/exams/add/` | Add a new exam |
| | `GET` | `/exams/` | List all exams |
| | `PUT` | `/exams/update/<id>/` | Edit exam details |
| | `DELETE` | `/exams/delete/<id>/` | Delete an exam |
| **Questions** | `POST` | `/questions/add/` | Add a question |
| | `GET` | `/questions/` | Retrieve questions (supports `?exam_title=`) |
| | `PUT` | `/questions/update/<id>/` | Edit a question |
| | `DELETE` | `/questions/delete/<id>/` | Delete a question |
| **Submissions** | `POST` | `/submissions/add/` | Log an exam attempt submission |
| | `GET` | `/submissions/` | Retrieve attempts (supports `?student_name=`) |
| | `PUT` | `/submissions/update/<id>/` | Update attempt details |
| | `DELETE` | `/submissions/delete/<id>/` | Remove submission record |
| **Results** | `POST` | `/results/add/` | Add a scorecard |
| | `GET` | `/results/` | Retrieve results list (supports `?student_name=`) |
| | `PUT` | `/results/update/<id>/` | Update results detail |
| | `DELETE` | `/results/delete/<id>/` | Delete result card |

---

## Testing APIs via Curl

Ensure the Django server is running, and execute these tests to verify:

### 1. View Available Examinations
```bash
curl http://127.0.0.1:8000/exams/
```

### 2. Fetch Questions for "Python Programming Test"
```bash
curl "http://127.0.0.1:8000/questions/?exam_title=Python+Programming+Test"
```

### 3. Register a New Student
```bash
curl -X POST -H "Content-Type: application/json" -d "{\"student_id\": 105, \"full_name\": \"Amit Sen\", \"email\": \"amit@example.com\", \"phone\": \"9876123450\", \"college\": \"Delhi Tech University\", \"password\": \"amit123\"}" http://127.0.0.1:8000/students/add/
```

---

## Application Screenshots

### 1. Login Screen (`login.html`)
Beautiful login portal interface with togglable student and administrator authentication options.
![Login Portal](Screenshots/login_page.png)

### 2. Student Dashboard (`student_dashboard.html`)
The candidate cock-pit showing total, completed, and pending exams, alongside performance statistics.
![Student Dashboard](Screenshots/student_dashboard.png)

### 3. Active Examination Room (`exam.html`)
Glassmorphic workspace with questions, randomized options, progress visualization tracker, and visual countdown timer.
![Active Exam Room](Screenshots/active_exam.png)

### 4. Scorecard Certificate (`results.html`)
Downloadable score scorecard demonstrating detailed scoring calculations and passing status.
![Scorecard Certificate](Screenshots/scorecard.png)

>>>>>>> 7749951 (update)
