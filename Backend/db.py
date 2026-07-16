import os
import sqlite3
from datetime import datetime

DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'db.sqlite3')

def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()

    # Module 1: Students Table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS students (
            student_id INTEGER PRIMARY KEY,
            full_name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            phone TEXT,
            college TEXT,
            password TEXT NOT NULL
        )
    ''')

    # Module 2: Examinations Table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS exams (
            exam_id INTEGER PRIMARY KEY,
            exam_title TEXT UNIQUE NOT NULL,
            subject TEXT NOT NULL,
            duration INTEGER NOT NULL, -- in minutes
            total_marks INTEGER NOT NULL,
            exam_date TEXT NOT NULL -- YYYY-MM-DD
        )
    ''')

    # Module 3: Questions Table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS questions (
            question_id INTEGER PRIMARY KEY,
            exam_title TEXT NOT NULL,
            question TEXT NOT NULL,
            option_a TEXT NOT NULL,
            option_b TEXT NOT NULL,
            option_c TEXT NOT NULL,
            option_d TEXT NOT NULL,
            correct_answer TEXT NOT NULL,
            marks INTEGER NOT NULL,
            FOREIGN KEY (exam_title) REFERENCES exams(exam_title) ON DELETE CASCADE
        )
    ''')

    # Module 4: Submissions Table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS submissions (
            submission_id INTEGER PRIMARY KEY AUTOINCREMENT,
            student_name TEXT NOT NULL,
            exam_title TEXT NOT NULL,
            submitted_answers TEXT NOT NULL, -- comma-separated e.g., "Q1:a,Q2:b"
            score INTEGER NOT NULL,
            submitted_at TEXT NOT NULL
        )
    ''')

    # Module 5: Results Table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS results (
            result_id INTEGER PRIMARY KEY AUTOINCREMENT,
            student_name TEXT NOT NULL,
            exam_title TEXT NOT NULL,
            total_marks INTEGER NOT NULL,
            obtained_marks INTEGER NOT NULL,
            percentage REAL NOT NULL,
            result_status TEXT NOT NULL -- "Pass" or "Fail"
        )
    ''')

    conn.commit()
    seed_data(cursor, conn)
    conn.close()

def seed_data(cursor, conn):
    # Check if student already exists, if not seed
    cursor.execute("SELECT COUNT(*) FROM students")
    if cursor.fetchone()[0] == 0:
        # Student Sample Data
        cursor.execute('''
            INSERT INTO students (student_id, full_name, email, phone, college, password)
            VALUES (101, 'Rahul Sharma', 'rahul@gmail.com', '9876543210', 'ABC Engineering College', 'rahul123')
        ''')
        cursor.execute('''
            INSERT INTO students (student_id, full_name, email, phone, college, password)
            VALUES (102, 'Priya Patel', 'priya@gmail.com', '9998887776', 'XYZ Institute of Tech', 'priya123')
        ''')

    # Check if exam already exists
    cursor.execute("SELECT COUNT(*) FROM exams")
    if cursor.fetchone()[0] == 0:
        # Exams Sample Data
        cursor.execute('''
            INSERT INTO exams (exam_id, exam_title, subject, duration, total_marks, exam_date)
            VALUES (201, 'Python Programming Test', 'Python', 60, 100, '2026-08-15')
        ''')
        cursor.execute('''
            INSERT INTO exams (exam_id, exam_title, subject, duration, total_marks, exam_date)
            VALUES (202, 'Web Development Basics', 'Web Dev', 30, 50, '2026-07-20')
        ''')

    # Check if questions already exists
    cursor.execute("SELECT COUNT(*) FROM questions")
    if cursor.fetchone()[0] == 0:
        # Questions Sample Data for Python Test
        cursor.execute('''
            INSERT INTO questions (question_id, exam_title, question, option_a, option_b, option_c, option_d, correct_answer, marks)
            VALUES (301, 'Python Programming Test', 'Which keyword is used to define a function in Python?', 'function', 'def', 'func', 'define', 'def', 20)
        ''')
        cursor.execute('''
            INSERT INTO questions (question_id, exam_title, question, option_a, option_b, option_c, option_d, correct_answer, marks)
            VALUES (302, 'Python Programming Test', 'Which of the following is an immutable data type in Python?', 'list', 'dictionary', 'set', 'tuple', 'tuple', 20)
        ''')
        cursor.execute('''
            INSERT INTO questions (question_id, exam_title, question, option_a, option_b, option_c, option_d, correct_answer, marks)
            VALUES (303, 'Python Programming Test', 'What is the output of len([1, 2, 3])?', '2', '3', '4', 'None', '3', 20)
        ''')
        cursor.execute('''
            INSERT INTO questions (question_id, exam_title, question, option_a, option_b, option_c, option_d, correct_answer, marks)
            VALUES (304, 'Python Programming Test', 'Which method is used to add an item to the end of a list?', 'add', 'insert', 'append', 'push', 'append', 20)
        ''')
        cursor.execute('''
            INSERT INTO questions (question_id, exam_title, question, option_a, option_b, option_c, option_d, correct_answer, marks)
            VALUES (305, 'Python Programming Test', 'Which operator is used for exponentiation in Python?', '^', '**', '*', '%%', '**', 20)
        ''')

        # Web Dev Questions
        cursor.execute('''
            INSERT INTO questions (question_id, exam_title, question, option_a, option_b, option_c, option_d, correct_answer, marks)
            VALUES (306, 'Web Development Basics', 'What does HTML stand for?', 'Hyper Text Preprocessor', 'Hyper Text Markup Language', 'Hyper Text Multiple Language', 'Hyper Tool Multi Language', 'Hyper Text Markup Language', 25)
        ''')
        cursor.execute('''
            INSERT INTO questions (question_id, exam_title, question, option_a, option_b, option_c, option_d, correct_answer, marks)
            VALUES (307, 'Web Development Basics', 'Which CSS property is used to change the text color?', 'font-color', 'color', 'text-color', 'background-color', 'color', 25)
        ''')

    # Check if submissions already exists
    cursor.execute("SELECT COUNT(*) FROM submissions")
    if cursor.fetchone()[0] == 0:
        cursor.execute('''
            INSERT INTO submissions (submission_id, student_name, exam_title, submitted_answers, score, submitted_at)
            VALUES (401, 'Rahul Sharma', 'Python Programming Test', 'Q301:def,Q302:tuple,Q303:3,Q304:append,Q305:**', 100, '2026-08-15 11:30:00')
        ''')

    # Check if results already exists
    cursor.execute("SELECT COUNT(*) FROM results")
    if cursor.fetchone()[0] == 0:
        cursor.execute('''
            INSERT INTO results (result_id, student_name, exam_title, total_marks, obtained_marks, percentage, result_status)
            VALUES (501, 'Rahul Sharma', 'Python Programming Test', 100, 100, 100.0, 'Pass')
        ''')

    conn.commit()

# Helper dict conversion
def row_to_dict(row):
    return dict(row) if row else None

# CRUD - Students
def db_get_students():
    conn = get_db_connection()
    rows = conn.execute("SELECT * FROM students").fetchall()
    conn.close()
    return [row_to_dict(r) for r in rows]

def db_get_student(student_id):
    conn = get_db_connection()
    row = conn.execute("SELECT * FROM students WHERE student_id = ?", (student_id,)).fetchone()
    conn.close()
    return row_to_dict(row)

def db_get_student_by_email(email):
    conn = get_db_connection()
    row = conn.execute("SELECT * FROM students WHERE email = ?", (email,)).fetchone()
    conn.close()
    return row_to_dict(row)

def db_add_student(student_id, full_name, email, phone, college, password):
    conn = get_db_connection()
    try:
        if student_id:
            conn.execute('''
                INSERT INTO students (student_id, full_name, email, phone, college, password)
                VALUES (?, ?, ?, ?, ?, ?)
            ''', (student_id, full_name, email, phone, college, password))
        else:
            # Auto generate or find next ID
            cursor = conn.cursor()
            cursor.execute("SELECT MAX(student_id) FROM students")
            max_id = cursor.fetchone()[0]
            new_id = (max_id + 1) if max_id else 101
            cursor.execute('''
                INSERT INTO students (student_id, full_name, email, phone, college, password)
                VALUES (?, ?, ?, ?, ?, ?)
            ''', (new_id, full_name, email, phone, college, password))
            student_id = new_id
        conn.commit()
        return student_id
    except sqlite3.IntegrityError:
        return None
    finally:
        conn.close()

def db_update_student(student_id, full_name, email, phone, college, password):
    conn = get_db_connection()
    try:
        conn.execute('''
            UPDATE students
            SET full_name = ?, email = ?, phone = ?, college = ?, password = ?
            WHERE student_id = ?
        ''', (full_name, email, phone, college, password, student_id))
        conn.commit()
        return True
    except sqlite3.IntegrityError:
        return False
    finally:
        conn.close()

def db_delete_student(student_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM students WHERE student_id = ?", (student_id,))
    conn.commit()
    changes = cursor.rowcount
    conn.close()
    return changes > 0


# CRUD - Exams
def db_get_exams():
    conn = get_db_connection()
    rows = conn.execute("SELECT * FROM exams").fetchall()
    conn.close()
    return [row_to_dict(r) for r in rows]

def db_get_exam(exam_id):
    conn = get_db_connection()
    row = conn.execute("SELECT * FROM exams WHERE exam_id = ?", (exam_id,)).fetchone()
    conn.close()
    return row_to_dict(row)

def db_add_exam(exam_id, exam_title, subject, duration, total_marks, exam_date):
    conn = get_db_connection()
    try:
        if exam_id:
            conn.execute('''
                INSERT INTO exams (exam_id, exam_title, subject, duration, total_marks, exam_date)
                VALUES (?, ?, ?, ?, ?, ?)
            ''', (exam_id, exam_title, subject, duration, total_marks, exam_date))
        else:
            cursor = conn.cursor()
            cursor.execute("SELECT MAX(exam_id) FROM exams")
            max_id = cursor.fetchone()[0]
            new_id = (max_id + 1) if max_id else 201
            cursor.execute('''
                INSERT INTO exams (exam_id, exam_title, subject, duration, total_marks, exam_date)
                VALUES (?, ?, ?, ?, ?, ?)
            ''', (new_id, exam_title, subject, duration, total_marks, exam_date))
            exam_id = new_id
        conn.commit()
        return exam_id
    except sqlite3.IntegrityError:
        return None
    finally:
        conn.close()

def db_update_exam(exam_id, exam_title, subject, duration, total_marks, exam_date):
    conn = get_db_connection()
    try:
        cursor = conn.cursor()
        cursor.execute("SELECT exam_title FROM exams WHERE exam_id = ?", (exam_id,))
        old_title_row = cursor.fetchone()
        if old_title_row:
            old_title = old_title_row[0]
            if old_title != exam_title:
                cursor.execute("UPDATE questions SET exam_title = ? WHERE exam_title = ?", (exam_title, old_title))
                cursor.execute("UPDATE submissions SET exam_title = ? WHERE exam_title = ?", (exam_title, old_title))
                cursor.execute("UPDATE results SET exam_title = ? WHERE exam_title = ?", (exam_title, old_title))

        cursor.execute('''
            UPDATE exams
            SET exam_title = ?, subject = ?, duration = ?, total_marks = ?, exam_date = ?
            WHERE exam_id = ?
        ''', (exam_title, subject, duration, total_marks, exam_date, exam_id))
        conn.commit()
        return True
    except sqlite3.IntegrityError:
        return False
    finally:
        conn.close()

def db_delete_exam(exam_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT exam_title FROM exams WHERE exam_id = ?", (exam_id,))
    row = cursor.fetchone()
    if row:
        exam_title = row[0]
        cursor.execute("DELETE FROM questions WHERE exam_title = ?", (exam_title,))
        cursor.execute("DELETE FROM submissions WHERE exam_title = ?", (exam_title,))
        cursor.execute("DELETE FROM results WHERE exam_title = ?", (exam_title,))
    
    cursor.execute("DELETE FROM exams WHERE exam_id = ?", (exam_id,))
    conn.commit()
    changes = cursor.rowcount
    conn.close()
    return changes > 0


# CRUD - Questions
def db_get_questions():
    conn = get_db_connection()
    rows = conn.execute("SELECT * FROM questions").fetchall()
    conn.close()
    return [row_to_dict(r) for r in rows]

def db_get_questions_for_exam(exam_title):
    conn = get_db_connection()
    rows = conn.execute("SELECT * FROM questions WHERE exam_title = ?", (exam_title,)).fetchall()
    conn.close()
    return [row_to_dict(r) for r in rows]

def db_get_question(question_id):
    conn = get_db_connection()
    row = conn.execute("SELECT * FROM questions WHERE question_id = ?", (question_id,)).fetchone()
    conn.close()
    return row_to_dict(row)

def db_add_question(question_id, exam_title, question, option_a, option_b, option_c, option_d, correct_answer, marks):
    conn = get_db_connection()
    try:
        if question_id:
            conn.execute('''
                INSERT INTO questions (question_id, exam_title, question, option_a, option_b, option_c, option_d, correct_answer, marks)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            ''', (question_id, exam_title, question, option_a, option_b, option_c, option_d, correct_answer, marks))
        else:
            cursor = conn.cursor()
            cursor.execute("SELECT MAX(question_id) FROM questions")
            max_id = cursor.fetchone()[0]
            new_id = (max_id + 1) if max_id else 301
            cursor.execute('''
                INSERT INTO questions (question_id, exam_title, question, option_a, option_b, option_c, option_d, correct_answer, marks)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            ''', (new_id, exam_title, question, option_a, option_b, option_c, option_d, correct_answer, marks))
            question_id = new_id
        conn.commit()
        return question_id
    except sqlite3.IntegrityError:
        return None
    finally:
        conn.close()

def db_update_question(question_id, exam_title, question, option_a, option_b, option_c, option_d, correct_answer, marks):
    conn = get_db_connection()
    try:
        conn.execute('''
            UPDATE questions
            SET exam_title = ?, question = ?, option_a = ?, option_b = ?, option_c = ?, option_d = ?, correct_answer = ?, marks = ?
            WHERE question_id = ?
        ''', (exam_title, question, option_a, option_b, option_c, option_d, correct_answer, marks, question_id))
        conn.commit()
        return True
    except sqlite3.IntegrityError:
        return False
    finally:
        conn.close()

def db_delete_question(question_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM questions WHERE question_id = ?", (question_id,))
    conn.commit()
    changes = cursor.rowcount
    conn.close()
    return changes > 0


# CRUD - Submissions
def db_get_submissions():
    conn = get_db_connection()
    rows = conn.execute("SELECT * FROM submissions").fetchall()
    conn.close()
    return [row_to_dict(r) for r in rows]

def db_get_submissions_for_student(student_name):
    conn = get_db_connection()
    rows = conn.execute("SELECT * FROM submissions WHERE student_name = ?", (student_name,)).fetchall()
    conn.close()
    return [row_to_dict(r) for r in rows]

def db_get_submission(submission_id):
    conn = get_db_connection()
    row = conn.execute("SELECT * FROM submissions WHERE submission_id = ?", (submission_id,)).fetchone()
    conn.close()
    return row_to_dict(row)

def db_add_submission(submission_id, student_name, exam_title, submitted_answers, score, submitted_at=None):
    if not submitted_at:
        submitted_at = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
    conn = get_db_connection()
    try:
        if submission_id:
            conn.execute('''
                INSERT INTO submissions (submission_id, student_name, exam_title, submitted_answers, score, submitted_at)
                VALUES (?, ?, ?, ?, ?, ?)
            ''', (submission_id, student_name, exam_title, submitted_answers, score, submitted_at))
        else:
            cursor = conn.cursor()
            cursor.execute("SELECT MAX(submission_id) FROM submissions")
            max_id = cursor.fetchone()[0]
            new_id = (max_id + 1) if max_id else 401
            cursor.execute('''
                INSERT INTO submissions (submission_id, student_name, exam_title, submitted_answers, score, submitted_at)
                VALUES (?, ?, ?, ?, ?, ?)
            ''', (new_id, student_name, exam_title, submitted_answers, score, submitted_at))
            submission_id = new_id
        conn.commit()
        return submission_id
    except sqlite3.IntegrityError:
        return None
    finally:
        conn.close()

def db_update_submission(submission_id, student_name, exam_title, submitted_answers, score, submitted_at):
    conn = get_db_connection()
    try:
        conn.execute('''
            UPDATE submissions
            SET student_name = ?, exam_title = ?, submitted_answers = ?, score = ?, submitted_at = ?
            WHERE submission_id = ?
        ''', (student_name, exam_title, submitted_answers, score, submitted_at, submission_id))
        conn.commit()
        return True
    except sqlite3.IntegrityError:
        return False
    finally:
        conn.close()

def db_delete_submission(submission_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM submissions WHERE submission_id = ?", (submission_id,))
    conn.commit()
    changes = cursor.rowcount
    conn.close()
    return changes > 0


# CRUD - Results
def db_get_results():
    conn = get_db_connection()
    rows = conn.execute("SELECT * FROM results").fetchall()
    conn.close()
    return [row_to_dict(r) for r in rows]

def db_get_results_for_student(student_name):
    conn = get_db_connection()
    rows = conn.execute("SELECT * FROM results WHERE student_name = ?", (student_name,)).fetchall()
    conn.close()
    return [row_to_dict(r) for r in rows]

def db_get_result(result_id):
    conn = get_db_connection()
    row = conn.execute("SELECT * FROM results WHERE result_id = ?", (result_id,)).fetchone()
    conn.close()
    return row_to_dict(row)

def db_add_result(result_id, student_name, exam_title, total_marks, obtained_marks, percentage, result_status):
    conn = get_db_connection()
    try:
        if result_id:
            conn.execute('''
                INSERT INTO results (result_id, student_name, exam_title, total_marks, obtained_marks, percentage, result_status)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            ''', (result_id, student_name, exam_title, total_marks, obtained_marks, percentage, result_status))
        else:
            cursor = conn.cursor()
            cursor.execute("SELECT MAX(result_id) FROM results")
            max_id = cursor.fetchone()[0]
            new_id = (max_id + 1) if max_id else 501
            cursor.execute('''
                INSERT INTO results (result_id, student_name, exam_title, total_marks, obtained_marks, percentage, result_status)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            ''', (new_id, student_name, exam_title, total_marks, obtained_marks, percentage, result_status))
            result_id = new_id
        conn.commit()
        return result_id
    except sqlite3.IntegrityError:
        return None
    finally:
        conn.close()

def db_update_result(result_id, student_name, exam_title, total_marks, obtained_marks, percentage, result_status):
    conn = get_db_connection()
    try:
        conn.execute('''
            UPDATE results
            SET student_name = ?, exam_title = ?, total_marks = ?, obtained_marks = ?, percentage = ?, result_status = ?
            WHERE result_id = ?
        ''', (student_name, exam_title, total_marks, obtained_marks, percentage, result_status, result_id))
        conn.commit()
        return True
    except sqlite3.IntegrityError:
        return False
    finally:
        conn.close()

def db_delete_result(result_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM results WHERE result_id = ?", (result_id,))
    conn.commit()
    changes = cursor.rowcount
    conn.close()
    return changes > 0

# Run init on start
init_db()
