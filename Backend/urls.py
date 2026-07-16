from django.urls import path
import views

urlpatterns = [
    # Module 1: Student Management
    path('students/add/', views.student_add, name='student_add'),
    path('students/', views.student_list, name='student_list'),
    path('students/update/<int:student_id>/', views.student_update, name='student_update'),
    path('students/delete/<int:student_id>/', views.student_delete, name='student_delete'),
    path('students/login/', views.student_login, name='student_login'), # Supplementary login API

    # Module 2: Examination Management
    path('exams/add/', views.exam_add, name='exam_add'),
    path('exams/', views.exam_list, name='exam_list'),
    path('exams/update/<int:exam_id>/', views.exam_update, name='exam_update'),
    path('exams/delete/<int:exam_id>/', views.exam_delete, name='exam_delete'),

    # Module 3: Question Management
    path('questions/add/', views.question_add, name='question_add'),
    path('questions/', views.question_list, name='question_list'),
    path('questions/update/<int:question_id>/', views.question_update, name='question_update'),
    path('questions/delete/<int:question_id>/', views.question_delete, name='question_delete'),

    # Module 4: Exam Submission Management
    path('submissions/add/', views.submission_add, name='submission_add'),
    path('submissions/', views.submission_list, name='submission_list'),
    path('submissions/update/<int:submission_id>/', views.submission_update, name='submission_update'),
    path('submissions/delete/<int:submission_id>/', views.submission_delete, name='submission_delete'),

    # Module 5: Result Management
    path('results/add/', views.result_add, name='result_add'),
    path('results/', views.result_list, name='result_list'),
    path('results/update/<int:result_id>/', views.result_update, name='result_update'),
    path('results/delete/<int:result_id>/', views.result_delete, name='result_delete'),
]
