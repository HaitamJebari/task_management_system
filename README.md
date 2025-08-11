# Task Management System

A full-stack web application for managing tasks and improving productivity. Built with HTML, CSS, JavaScript, Bootstrap, PHP, and Python.

## Features

### Frontend Features
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Dashboard**: Overview of task statistics and recent activity
- **Task Management**: Create, edit, delete, and mark tasks as complete
- **Filtering**: View tasks by status (all, completed, pending)
- **Search**: Find tasks by title, description, or category
- **Categories**: Organize tasks by work, personal, shopping, health, or other
- **Priority Levels**: Set tasks as low, medium, or high priority
- **Due Dates**: Set and track task deadlines
- **Local Storage**: Data persists in browser storage

### Backend Features
- **RESTful API**: PHP-based API for task operations
- **JSON Storage**: Simple file-based data storage
- **CRUD Operations**: Complete Create, Read, Update, Delete functionality
- **Data Validation**: Server-side validation for task data
- **Analytics**: Python-based data analysis and reporting
- **Export**: CSV export functionality
- **Visualizations**: Charts and graphs for task insights

## Technology Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6+), Bootstrap 5
- **Backend**: PHP 7.4+
- **Analytics**: Python 3.8+
- **Storage**: JSON files
- **Icons**: Font Awesome
- **Charts**: Matplotlib (Python), Chart.js (optional)

## Project Structure

```
task-management-system/
├── frontend/
│   ├── index.html          # Main application interface
│   ├── style.css           # Custom styles
│   └── script.js           # Frontend JavaScript logic
├── backend/
│   ├── api.php             # PHP REST API
│   └── task_analytics.py   # Python analytics module
├── database/
│   └── tasks.json          # JSON data storage (auto-created)
├── reports/                # Generated reports (auto-created)
└── README.md               # This file
```

## Installation & Setup

### Prerequisites
- Web server with PHP support (Apache, Nginx, or built-in PHP server)
- PHP 7.4 or higher
- Python 3.8+ (for analytics features)
- Modern web browser

### Quick Start

1. **Clone or download the project**
   ```bash
   git clone <repository-url>
   cd task-management-system
   ```

2. **Start the PHP development server**
   ```bash
   cd backend
   php -S localhost:8000
   ```

3. **Open the application**
   - Open `frontend/index.html` in your web browser
   - Or serve the frontend through a web server

4. **For analytics features (optional)**
   ```bash
   pip install matplotlib pandas
   python backend/task_analytics.py
   ```

### Production Setup

1. **Web Server Configuration**
   - Upload files to your web server
   - Ensure PHP is enabled
   - Set proper permissions for the `database/` directory

2. **API Configuration**
   - Update API endpoints in `script.js` if needed
   - Configure CORS settings in `api.php` for your domain

## Usage

### Basic Task Management

1. **Adding Tasks**
   - Click "Add New Task" button
   - Fill in task details (title, description, priority, due date, category)
   - Click "Save Task"

2. **Managing Tasks**
   - Mark tasks as complete using the checkmark button
   - Edit tasks using the edit button
   - Delete tasks using the trash button

3. **Navigation**
   - Dashboard: Overview and statistics
   - All Tasks: Complete task list with search
   - Completed: View finished tasks
   - Pending: View incomplete tasks

### API Usage

The PHP backend provides a RESTful API:

```bash
# Get all tasks
GET /api.php

# Get specific task
GET /api.php?id=task_id

# Create new task
POST /api.php
Content-Type: application/json
{
  "title": "Task title",
  "description": "Task description",
  "priority": "high",
  "category": "work",
  "dueDate": "2025-12-31"
}

# Update task
PUT /api.php?id=task_id
Content-Type: application/json
{
  "title": "Updated title",
  "completed": true
}

# Delete task
DELETE /api.php?id=task_id

# Toggle task completion
POST /api.php/toggle?id=task_id

# Get statistics
GET /api.php/stats
```

### Analytics Features

The Python analytics module provides advanced insights:

```bash
# Generate report
python task_analytics.py report [output_file.md]

# Create visualizations
python task_analytics.py visualize [output_directory]

# Export to CSV
python task_analytics.py export [output_file.csv]

# Show basic statistics
python task_analytics.py stats
```

## Customization

### Styling
- Modify `frontend/style.css` to change colors, fonts, and layout
- Bootstrap classes can be customized or replaced
- CSS custom properties are used for easy theme changes

### Functionality
- Add new task categories in both frontend and backend
- Extend the API with additional endpoints
- Add new analytics features in the Python module

### Data Storage
- Currently uses JSON files for simplicity
- Can be easily modified to use databases (MySQL, PostgreSQL, etc.)
- Update the `TaskManager` class in `api.php` for different storage backends

## Browser Compatibility

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+
- Mobile browsers (iOS Safari, Chrome Mobile)

## Security Considerations

- Input validation on both client and server side
- XSS protection through proper data sanitization
- CSRF protection can be added for production use
- File permissions should be properly configured
- Consider using HTTPS in production

## Performance

- Lightweight frontend with minimal dependencies
- Efficient JSON-based storage for small to medium datasets
- Client-side caching using localStorage
- Optimized for fast loading and smooth interactions

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is open source and available under the MIT License.

## Support

For questions or issues:
- Check the documentation
- Review the code comments
- Create an issue in the repository

## Future Enhancements

- User authentication and multi-user support
- Real-time synchronization
- Mobile app version
- Advanced reporting features
- Integration with calendar applications
- Team collaboration features
- Automated task scheduling
- Email notifications

