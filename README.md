# Team Availability Tracker

## Project description
A responsive full-stack web application for viewing fictional team members and updating their availability. The frontend communicates with a Flask REST API, and availability changes are stored in SQLite.

## Features
- Displays eight sample team members.
- Shows each member's name, role and availability.
- Interactive availability switch.
- Available-member count updates only after the server confirms a save.
- SQLite persistence.
- Input validation and useful error messages.
- Failed-save handling that restores the previous switch state.
- Responsive desktop and mobile layout.

## Technology stack
- Python 3
- Flask
- SQLite
- HTML5
- CSS3
- JavaScript Fetch API

## Project structure
```text
virtualworks-full-stack-development-task-5/
├── README.txt
├── README.md
├── README_template.md
├── api_contract.md
├── check_members.py
├── failure_testing.md
├── mobile_checklist.md
└── starter/
    ├── app.py
    ├── members.json
    ├── requirements.txt
    └── static/
        ├── index.html
        ├── app.js
        └── style.css
```

## Setup and run (Windows)
1. Install Python 3.10 or newer.
2. Open a terminal in the `starter` folder.
3. Create a virtual environment:
   `python -m venv .venv`
4. Install dependencies:
   `.venv\\Scripts\\python -m pip install -r requirements.txt`
5. Start Flask:
   `.venv\\Scripts\\python app.py`
6. Open `http://127.0.0.1:5000` in a browser.

## API
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/members` | Returns all team members |
| PATCH | `/members/<id>` | Updates a member's availability |

PATCH request body:
```json
{"available": true}
```
The `available` property must be a JSON boolean (`true` or `false`).

## Testing
Keep the Flask server running and open a second terminal in the project root:
`python check_members.py`

The checker verifies the member list, boolean values, update persistence, invalid request bodies and unknown member IDs.

For failed-save testing, follow `failure_testing.md`. For responsive checks, follow `mobile_checklist.md`.
## 🚀 Live Demo

Try the application here:

[**Open Team Availability Tracker**](https://team-availability-management-system.onrender.com)

## 📸 Project Screenshot

![Team Availability Tracker](confirmed_update.png)

## Learning outcomes
- Creating REST endpoints with Flask.
- Reading and updating SQLite records.
- Connecting JavaScript to a backend with Fetch API.
- Validating JSON request data.
- Handling successful and failed asynchronous requests.
- Building responsive layouts.
- Testing API behavior.
