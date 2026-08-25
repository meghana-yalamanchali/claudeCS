from flask import Flask, render_template, redirect, url_for, request, session, flash
from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash


app = Flask(__name__)
app.secret_key = "secretkey" 

users = []


items = []
week_days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August',
          'September', 'October', 'November', 'December']

year = int(datetime.now().year)
month = int(datetime.now().month)
day = int(datetime.now().day)
weekday = datetime.now().weekday()
week_day = week_days[weekday]
month_name = months[month-1]
curr_day = f'{day} {month_name} {year}, {week_day}'

@app.route("/signup", methods=["GET", "POST"])
def signup():
    if request.method == "POST":
        username = request.form["username"]
        password = request.form["password"]

        users.append({
            "username": username,
            "password": generate_password_hash(password)
        })

        return redirect("/login")

    return render_template("signup.html")

@app.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "POST":
        username = request.form["username"]
        password = request.form["password"]

        for user in users:
            if user["username"] == username and check_password_hash(user["password"], password):
                session["user"] = username
                return redirect("/")

        return "Login failed"

    return render_template("login.html")

@app.route("/logout")
def logout():
    session.clear()
    return redirect("/login")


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

        # SERVER-SIDE VALIDATION (FINDING-003, FINDING-008 resolution)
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


@app.route('/delete-item', methods=['POST'])
def delete_item():
    if request.method == 'POST':
        form = request.form
        id = int(form['checkbox'])
        for item in items:
            if item['id'] == id:
                del items[items.index(item)]
                break
        return redirect('/')


if __name__ == '__main__':
    app.run(debug=True)
