import json
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
import db

def parse_json_body(request):
    try:
        if request.body:
            return json.loads(request.body.decode('utf-8'))
        return {}
    except Exception:
        return None

# ==========================================
# Module 1: Student Management Views
# ==========================================

@csrf_exempt
def student_add(request):
    if request.method != 'POST':
        return JsonResponse({'error': 'Method NOT allowed. Use POST.'}, status=405)
    
    data = parse_json_body(request)
    if data is None:
        return JsonResponse({'error': 'Invalid JSON format.'}, status=400)
    
    student_id = data.get('student_id')
    full_name = data.get('full_name')
    email = data.get('email')
    phone = data.get('phone')
    college = data.get('college')
    password = data.get('password')

    if not full_name or not email or not password:
        return JsonResponse({'error': 'full_name, email, and password are required.'}, status=400)

    new_id = db.db_add_student(student_id, full_name, email, phone, college, password)
    if new_id is None:
        return JsonResponse({'error': 'Failed to add student. Email might already exist.'}, status=400)

    student = db.db_get_student(new_id)
    return JsonResponse(student, status=201)

@csrf_exempt
def student_list(request):
    if request.method != 'GET':
        return JsonResponse({'error': 'Method NOT allowed. Use GET.'}, status=405)
    
    students = db.db_get_students()
    return JsonResponse(students, safe=False, status=200)

@csrf_exempt
def student_update(request, student_id):
    if request.method != 'PUT':
        return JsonResponse({'error': 'Method NOT allowed. Use PUT.'}, status=405)
    
    student = db.db_get_student(student_id)
    if not student:
        return JsonResponse({'error': f'Student with ID {student_id} not found.'}, status=404)

    data = parse_json_body(request)
    if data is None:
        return JsonResponse({'error': 'Invalid JSON format.'}, status=400)

    full_name = data.get('full_name', student['full_name'])
    email = data.get('email', student['email'])
    phone = data.get('phone', student['phone'])
    college = data.get('college', student['college'])
    password = data.get('password', student['password'])

    success = db.db_update_student(student_id, full_name, email, phone, college, password)
    if not success:
        return JsonResponse({'error': 'Failed to update student details.'}, status=400)

    updated_student = db.db_get_student(student_id)
    return JsonResponse(updated_student, status=200)

@csrf_exempt
def student_delete(request, student_id):
    if request.method != 'DELETE':
        return JsonResponse({'error': 'Method NOT allowed. Use DELETE.'}, status=405)
    
    success = db.db_delete_student(student_id)
    if not success:
        return JsonResponse({'error': f'Student with ID {student_id} not found.'}, status=404)
    
    return JsonResponse({'message': f'Student with ID {student_id} deleted successfully.'}, status=200)

@csrf_exempt
def student_login(request):
    if request.method != 'POST':
        return JsonResponse({'error': 'Method NOT allowed. Use POST.'}, status=405)
    
    data = parse_json_body(request)
    if data is None:
        return JsonResponse({'error': 'Invalid JSON format.'}, status=400)

    email = data.get('email')
    password = data.get('password')

    if not email or not password:
        return JsonResponse({'error': 'email and password are required.'}, status=400)

    # Admin hardcoded check
    if email == 'admin@exam.com' and password == 'admin123':
        return JsonResponse({
            'user_type': 'admin',
            'email': email,
            'full_name': 'Administrator'
        }, status=200)

    # Student database check
    student = db.db_get_student_by_email(email)
    if not student or student['password'] != password:
        return JsonResponse({'error': 'Invalid email or password.'}, status=401)

    student['user_type'] = 'student'
    return JsonResponse(student, status=200)


# ==========================================
# Module 2: Examination Management Views
# ==========================================

@csrf_exempt
def exam_add(request):
    if request.method != 'POST':
        return JsonResponse({'error': 'Method NOT allowed. Use POST.'}, status=405)
    
    data = parse_json_body(request)
    if data is None:
        return JsonResponse({'error': 'Invalid JSON format.'}, status=400)
    
    exam_id = data.get('exam_id')
    exam_title = data.get('exam_title')
    subject = data.get('subject')
    duration = data.get('duration')
    total_marks = data.get('total_marks')
    exam_date = data.get('exam_date')

    if not exam_title or not subject or duration is None or total_marks is None or not exam_date:
        return JsonResponse({'error': 'exam_title, subject, duration, total_marks, and exam_date are required.'}, status=400)

    new_id = db.db_add_exam(exam_id, exam_title, subject, int(duration), int(total_marks), exam_date)
    if new_id is None:
        return JsonResponse({'error': 'Failed to add exam. Title might already exist.'}, status=400)

    exam = db.db_get_exam(new_id)
    return JsonResponse(exam, status=201)

@csrf_exempt
def exam_list(request):
    if request.method != 'GET':
        return JsonResponse({'error': 'Method NOT allowed. Use GET.'}, status=405)
    
    exams = db.db_get_exams()
    return JsonResponse(exams, safe=False, status=200)

@csrf_exempt
def exam_update(request, exam_id):
    if request.method != 'PUT':
        return JsonResponse({'error': 'Method NOT allowed. Use PUT.'}, status=405)
    
    exam = db.db_get_exam(exam_id)
    if not exam:
        return JsonResponse({'error': f'Exam with ID {exam_id} not found.'}, status=404)

    data = parse_json_body(request)
    if data is None:
        return JsonResponse({'error': 'Invalid JSON format.'}, status=400)

    exam_title = data.get('exam_title', exam['exam_title'])
    subject = data.get('subject', exam['subject'])
    duration = data.get('duration', exam['duration'])
    total_marks = data.get('total_marks', exam['total_marks'])
    exam_date = data.get('exam_date', exam['exam_date'])

    success = db.db_update_exam(exam_id, exam_title, subject, int(duration), int(total_marks), exam_date)
    if not success:
        return JsonResponse({'error': 'Failed to update exam details.'}, status=400)

    updated_exam = db.db_get_exam(exam_id)
    return JsonResponse(updated_exam, status=200)

@csrf_exempt
def exam_delete(request, exam_id):
    if request.method != 'DELETE':
        return JsonResponse({'error': 'Method NOT allowed. Use DELETE.'}, status=405)
    
    success = db.db_delete_exam(exam_id)
    if not success:
        return JsonResponse({'error': f'Exam with ID {exam_id} not found.'}, status=404)
    
    return JsonResponse({'message': f'Exam with ID {exam_id} deleted successfully.'}, status=200)


# ==========================================
# Module 3: Question Management Views
# ==========================================

@csrf_exempt
def question_add(request):
    if request.method != 'POST':
        return JsonResponse({'error': 'Method NOT allowed. Use POST.'}, status=405)
    
    data = parse_json_body(request)
    if data is None:
        return JsonResponse({'error': 'Invalid JSON format.'}, status=400)
    
    question_id = data.get('question_id')
    exam_title = data.get('exam_title')
    question = data.get('question')
    option_a = data.get('option_a')
    option_b = data.get('option_b')
    option_c = data.get('option_c')
    option_d = data.get('option_d')
    correct_answer = data.get('correct_answer')
    marks = data.get('marks')

    if not exam_title or not question or not option_a or not option_b or not option_c or not option_d or not correct_answer or marks is None:
        return JsonResponse({'error': 'All fields are required.'}, status=400)

    new_id = db.db_add_question(question_id, exam_title, question, option_a, option_b, option_c, option_d, correct_answer, int(marks))
    if new_id is None:
        return JsonResponse({'error': 'Failed to add question.'}, status=400)

    q = db.db_get_question(new_id)
    return JsonResponse(q, status=201)

@csrf_exempt
def question_list(request):
    if request.method != 'GET':
        return JsonResponse({'error': 'Method NOT allowed. Use GET.'}, status=405)
    
    exam_title = request.GET.get('exam_title')
    if exam_title:
        questions = db.db_get_questions_for_exam(exam_title)
    else:
        questions = db.db_get_questions()
    return JsonResponse(questions, safe=False, status=200)

@csrf_exempt
def question_update(request, question_id):
    if request.method != 'PUT':
        return JsonResponse({'error': 'Method NOT allowed. Use PUT.'}, status=405)
    
    q = db.db_get_question(question_id)
    if not q:
        return JsonResponse({'error': f'Question with ID {question_id} not found.'}, status=404)

    data = parse_json_body(request)
    if data is None:
        return JsonResponse({'error': 'Invalid JSON format.'}, status=400)

    exam_title = data.get('exam_title', q['exam_title'])
    question = data.get('question', q['question'])
    option_a = data.get('option_a', q['option_a'])
    option_b = data.get('option_b', q['option_b'])
    option_c = data.get('option_c', q['option_c'])
    option_d = data.get('option_d', q['option_d'])
    correct_answer = data.get('correct_answer', q['correct_answer'])
    marks = data.get('marks', q['marks'])

    success = db.db_update_question(question_id, exam_title, question, option_a, option_b, option_c, option_d, correct_answer, int(marks))
    if not success:
        return JsonResponse({'error': 'Failed to update question.'}, status=400)

    updated_q = db.db_get_question(question_id)
    return JsonResponse(updated_q, status=200)

@csrf_exempt
def question_delete(request, question_id):
    if request.method != 'DELETE':
        return JsonResponse({'error': 'Method NOT allowed. Use DELETE.'}, status=405)
    
    success = db.db_delete_question(question_id)
    if not success:
        return JsonResponse({'error': f'Question with ID {question_id} not found.'}, status=404)
    
    return JsonResponse({'message': f'Question with ID {question_id} deleted successfully.'}, status=200)


# ==========================================
# Module 4: Exam Submission Management Views
# ==========================================

@csrf_exempt
def submission_add(request):
    if request.method != 'POST':
        return JsonResponse({'error': 'Method NOT allowed. Use POST.'}, status=405)
    
    data = parse_json_body(request)
    if data is None:
        return JsonResponse({'error': 'Invalid JSON format.'}, status=400)
    
    submission_id = data.get('submission_id')
    student_name = data.get('student_name')
    exam_title = data.get('exam_title')
    submitted_answers = data.get('submitted_answers')
    score = data.get('score')
    submitted_at = data.get('submitted_at')

    if not student_name or not exam_title or submitted_answers is None or score is None:
        return JsonResponse({'error': 'student_name, exam_title, submitted_answers, and score are required.'}, status=400)

    new_id = db.db_add_submission(submission_id, student_name, exam_title, submitted_answers, int(score), submitted_at)
    if new_id is None:
        return JsonResponse({'error': 'Failed to add submission.'}, status=400)

    sub = db.db_get_submission(new_id)
    return JsonResponse(sub, status=201)

@csrf_exempt
def submission_list(request):
    if request.method != 'GET':
        return JsonResponse({'error': 'Method NOT allowed. Use GET.'}, status=405)
    
    student_name = request.GET.get('student_name')
    if student_name:
        subs = db.db_get_submissions_for_student(student_name)
    else:
        subs = db.db_get_submissions()
    return JsonResponse(subs, safe=False, status=200)

@csrf_exempt
def submission_update(request, submission_id):
    if request.method != 'PUT':
        return JsonResponse({'error': 'Method NOT allowed. Use PUT.'}, status=405)
    
    sub = db.db_get_submission(submission_id)
    if not sub:
        return JsonResponse({'error': f'Submission with ID {submission_id} not found.'}, status=404)

    data = parse_json_body(request)
    if data is None:
        return JsonResponse({'error': 'Invalid JSON format.'}, status=400)

    student_name = data.get('student_name', sub['student_name'])
    exam_title = data.get('exam_title', sub['exam_title'])
    submitted_answers = data.get('submitted_answers', sub['submitted_answers'])
    score = data.get('score', sub['score'])
    submitted_at = data.get('submitted_at', sub['submitted_at'])

    success = db.db_update_submission(submission_id, student_name, exam_title, submitted_answers, int(score), submitted_at)
    if not success:
        return JsonResponse({'error': 'Failed to update submission.'}, status=400)

    updated_sub = db.db_get_submission(submission_id)
    return JsonResponse(updated_sub, status=200)

@csrf_exempt
def submission_delete(request, submission_id):
    if request.method != 'DELETE':
        return JsonResponse({'error': 'Method NOT allowed. Use DELETE.'}, status=405)
    
    success = db.db_delete_submission(submission_id)
    if not success:
        return JsonResponse({'error': f'Submission with ID {submission_id} not found.'}, status=404)
    
    return JsonResponse({'message': f'Submission with ID {submission_id} deleted successfully.'}, status=200)


# ==========================================
# Module 5: Result Management Views
# ==========================================

@csrf_exempt
def result_add(request):
    if request.method != 'POST':
        return JsonResponse({'error': 'Method NOT allowed. Use POST.'}, status=405)
    
    data = parse_json_body(request)
    if data is None:
        return JsonResponse({'error': 'Invalid JSON format.'}, status=400)
    
    result_id = data.get('result_id')
    student_name = data.get('student_name')
    exam_title = data.get('exam_title')
    total_marks = data.get('total_marks')
    obtained_marks = data.get('obtained_marks')
    percentage = data.get('percentage')
    result_status = data.get('result_status')

    if not student_name or not exam_title or total_marks is None or obtained_marks is None or percentage is None or not result_status:
        return JsonResponse({'error': 'student_name, exam_title, total_marks, obtained_marks, percentage, and result_status are required.'}, status=400)

    new_id = db.db_add_result(result_id, student_name, exam_title, int(total_marks), int(obtained_marks), float(percentage), result_status)
    if new_id is None:
        return JsonResponse({'error': 'Failed to add result.'}, status=400)

    res = db.db_get_result(new_id)
    return JsonResponse(res, status=201)

@csrf_exempt
def result_list(request):
    if request.method != 'GET':
        return JsonResponse({'error': 'Method NOT allowed. Use GET.'}, status=405)
    
    student_name = request.GET.get('student_name')
    if student_name:
        results = db.db_get_results_for_student(student_name)
    else:
        results = db.db_get_results()
    return JsonResponse(results, safe=False, status=200)

@csrf_exempt
def result_update(request, result_id):
    if request.method != 'PUT':
        return JsonResponse({'error': 'Method NOT allowed. Use PUT.'}, status=405)
    
    res = db.db_get_result(result_id)
    if not res:
        return JsonResponse({'error': f'Result with ID {result_id} not found.'}, status=404)

    data = parse_json_body(request)
    if data is None:
        return JsonResponse({'error': 'Invalid JSON format.'}, status=400)

    student_name = data.get('student_name', res['student_name'])
    exam_title = data.get('exam_title', res['exam_title'])
    total_marks = data.get('total_marks', res['total_marks'])
    obtained_marks = data.get('obtained_marks', res['obtained_marks'])
    percentage = data.get('percentage', res['percentage'])
    result_status = data.get('result_status', res['result_status'])

    success = db.db_update_result(result_id, student_name, exam_title, int(total_marks), int(obtained_marks), float(percentage), result_status)
    if not success:
        return JsonResponse({'error': 'Failed to update result.'}, status=400)

    updated_res = db.db_get_result(result_id)
    return JsonResponse(updated_res, status=200)

@csrf_exempt
def result_delete(request, result_id):
    if request.method != 'DELETE':
        return JsonResponse({'error': 'Method NOT allowed. Use DELETE.'}, status=405)
    
    success = db.db_delete_result(result_id)
    if not success:
        return JsonResponse({'error': f'Result with ID {result_id} not found.'}, status=404)
    
    return JsonResponse({'message': f'Result with ID {result_id} deleted successfully.'}, status=200)
