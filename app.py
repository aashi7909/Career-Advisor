import sqlite3
from flask import Flask, render_template, request, redirect, url_for, flash, session

# ...existing code...

import requests

app = Flask(__name__)
app.secret_key = 'careeradvisor'  # Needed for flash messages



@app.route('/advisor', methods=['GET', 'POST'])
def advisor():
    ai_answer = None
    if request.method == 'POST':
        question = request.form.get('question')
        # Gemini API integration (gemini-2.5-flash)
        api_url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=AIzaSyDmORnDv_dtbXz9SpCyCq-mECOUHV2oNoY'
        headers = {
            'Content-Type': 'application/json'
        }
        payload = {
            'contents': [
                {
                    'role': 'model',
                    'parts': [
                        {'text': 'You are the official career advisor of EduPath. You can only advise students about their career, education, colleges, and professional growth. Do not answer questions unrelated to career guidance.'}
                    ]
                },
                {
                    'role': 'user',
                    'parts': [
                        {'text': question}
                    ]
                }
            ]
        }
        try:
            response = requests.post(api_url, headers=headers, json=payload, timeout=20)
            if response.status_code == 200:
                data = response.json()
                ai_answer = data['candidates'][0]['content']['parts'][0]['text'].strip()
            else:
                ai_answer = f"AI error: {response.status_code} {response.text}"
        except Exception as e:
            ai_answer = f"AI request failed: {e}"
        # Store Q&A in database
        try:
            conn = get_db_connection()
            conn.execute('''CREATE TABLE IF NOT EXISTS advisor_qa (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT,
                question TEXT,
                answer TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )''')
            conn.execute('INSERT INTO advisor_qa (username, question, answer) VALUES (?, ?, ?)',
                         (session.get('user', 'guest'), question, ai_answer))
            conn.commit()
            conn.close()
        except Exception as e:
            print('Error saving advisor Q&A:', e)
    return render_template('advisor.html', ai_answer=ai_answer)







# Profile page route
@app.route('/profile')
def profile():
    if 'user' not in session:
        return redirect(url_for('login'))
    return render_template('profile.html')

# Logout route
@app.route('/logout')
def logout():
    session.pop('user', None)
    flash('You have been logged out.')
    return redirect(url_for('login'))

def get_db_connection():
    conn = sqlite3.connect('users.db')
    conn.row_factory = sqlite3.Row
    return conn

# Registration page (GET and POST)
@app.route('/register', methods=['GET', 'POST'])
def register():
    if request.method == 'POST':
        username = request.form.get('username')
        mobile = request.form.get('mobile')
        password = request.form.get('password')
        if not username or not mobile or not password:
            flash('Please fill all fields!')
            return render_template('register.html')
        try:
            conn = get_db_connection()
            conn.execute('INSERT INTO users (username, mobile, password) VALUES (?, ?, ?)',
                         (username, mobile, password))
            conn.commit()
            conn.close()
            flash('Registration successful! Please login.')
            return redirect(url_for('login'))
        except sqlite3.IntegrityError:
            flash('Username already exists!')
            return render_template('register.html')
    return render_template('register.html')



# Home page (handles GET and POST for registration form)
@app.route('/', methods=['GET', 'POST'])
def home():
    if request.method == 'POST':
        first_name = request.form.get('firstName')
        last_name = request.form.get('lastName')
        email = request.form.get('email')
        phone = request.form.get('phone')
        age = request.form.get('age')
        education = request.form.get('education')
        stream = request.form.get('stream')
        marks = request.form.get('marks')
        career_goal = request.form.get('careerGoal')
        college_type = request.form.get('collegeType')
        location = request.form.get('location')
        budget = request.form.get('budget')
        additional_info = request.form.get('additionalInfo')
        try:
            conn = get_db_connection()
            conn.execute('''CREATE TABLE IF NOT EXISTS guidance_requests (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                first_name TEXT,
                last_name TEXT,
                email TEXT,
                phone TEXT,
                age INTEGER,
                education TEXT,
                stream TEXT,
                marks INTEGER,
                career_goal TEXT,
                college_type TEXT,
                location TEXT,
                budget TEXT,
                additional_info TEXT
            )''')
            conn.execute('''INSERT INTO guidance_requests 
                (first_name, last_name, email, phone, age, education, stream, marks, career_goal, college_type, location, budget, additional_info)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)''',
                (first_name, last_name, email, phone, age, education, stream, marks, career_goal, college_type, location, budget, additional_info))
            conn.commit()
            conn.close()
            print('Data stored successfully')
            flash('Form submitted successfully!')
        except Exception as e:
            print('Error saving data:', e)
            flash('Error saving your data. Please try again.')
        return redirect(url_for('home'))
    return render_template('index.html')



# Login page (handles GET and POST for login form)
@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        username = request.form.get('username')
        password = request.form.get('password')
        # Check if user exists in users table
        conn = get_db_connection()
        user = conn.execute('SELECT * FROM users WHERE username = ? AND password = ?', (username, password)).fetchone()
        conn.close()
        if user:
            session['user'] = username
            flash('Login successful!')
            print(f'Successful logged in: {username}')
            return redirect(url_for('student_profile'))
        else:
            flash('Account does not exist. Please register or get guidance!')
            return redirect(url_for('home'))
    return render_template('index-login.html')


# Student profile page
@app.route('/student_profile')
def student_profile():
    # You can pass dynamic data to the template here
    return render_template('student_profile.html')


# Colleges page
@app.route('/colleges')
def colleges():
    # You can pass dynamic data to the template here
    return render_template('colleges.html')


# Desktop page
@app.route('/desktop')
def desktop():
    # You can pass dynamic data to the template here
    return render_template('desktop.html')


# About page
@app.route('/about')
def about():
    return render_template('about_us.html')

if __name__ == '__main__':
    app.run(debug=True)
