<?php
/**
 * Task Management System - PHP Backend API
 * Provides RESTful API endpoints for task management
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

class TaskManager {
    private $dataFile;
    
    public function __construct() {
        $this->dataFile = __DIR__ . '/../database/tasks.json';
        $this->ensureDataFile();
    }
    
    private function ensureDataFile() {
        $dir = dirname($this->dataFile);
        if (!is_dir($dir)) {
            mkdir($dir, 0755, true);
        }
        
        if (!file_exists($this->dataFile)) {
            file_put_contents($this->dataFile, json_encode([]));
        }
    }
    
    private function loadTasks() {
        $data = file_get_contents($this->dataFile);
        return json_decode($data, true) ?: [];
    }
    
    private function saveTasks($tasks) {
        return file_put_contents($this->dataFile, json_encode($tasks, JSON_PRETTY_PRINT));
    }
    
    private function generateId() {
        return uniqid('task_', true);
    }
    
    private function validateTask($data) {
        $errors = [];
        
        if (empty($data['title'])) {
            $errors[] = 'Title is required';
        }
        
        if (isset($data['priority']) && !in_array($data['priority'], ['low', 'medium', 'high'])) {
            $errors[] = 'Priority must be low, medium, or high';
        }
        
        if (isset($data['category']) && !in_array($data['category'], ['work', 'personal', 'shopping', 'health', 'other'])) {
            $errors[] = 'Invalid category';
        }
        
        if (isset($data['dueDate']) && !empty($data['dueDate'])) {
            if (!strtotime($data['dueDate'])) {
                $errors[] = 'Invalid due date format';
            }
        }
        
        return $errors;
    }
    
    public function getAllTasks() {
        $tasks = $this->loadTasks();
        
        // Sort by creation date (newest first)
        usort($tasks, function($a, $b) {
            return strtotime($b['createdAt']) - strtotime($a['createdAt']);
        });
        
        return [
            'success' => true,
            'data' => $tasks,
            'count' => count($tasks)
        ];
    }
    
    public function getTask($id) {
        $tasks = $this->loadTasks();
        
        foreach ($tasks as $task) {
            if ($task['id'] === $id) {
                return [
                    'success' => true,
                    'data' => $task
                ];
            }
        }
        
        return [
            'success' => false,
            'message' => 'Task not found'
        ];
    }
    
    public function createTask($data) {
        $errors = $this->validateTask($data);
        if (!empty($errors)) {
            return [
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $errors
            ];
        }
        
        $tasks = $this->loadTasks();
        
        $task = [
            'id' => $this->generateId(),
            'title' => trim($data['title']),
            'description' => isset($data['description']) ? trim($data['description']) : '',
            'priority' => $data['priority'] ?? 'medium',
            'category' => $data['category'] ?? 'other',
            'dueDate' => $data['dueDate'] ?? null,
            'completed' => false,
            'createdAt' => date('c'),
            'updatedAt' => date('c')
        ];
        
        array_unshift($tasks, $task);
        
        if ($this->saveTasks($tasks)) {
            return [
                'success' => true,
                'message' => 'Task created successfully',
                'data' => $task
            ];
        }
        
        return [
            'success' => false,
            'message' => 'Failed to save task'
        ];
    }
    
    public function updateTask($id, $data) {
        $errors = $this->validateTask($data);
        if (!empty($errors)) {
            return [
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $errors
            ];
        }
        
        $tasks = $this->loadTasks();
        
        for ($i = 0; $i < count($tasks); $i++) {
            if ($tasks[$i]['id'] === $id) {
                $tasks[$i]['title'] = trim($data['title']);
                $tasks[$i]['description'] = isset($data['description']) ? trim($data['description']) : '';
                $tasks[$i]['priority'] = $data['priority'] ?? 'medium';
                $tasks[$i]['category'] = $data['category'] ?? 'other';
                $tasks[$i]['dueDate'] = $data['dueDate'] ?? null;
                $tasks[$i]['updatedAt'] = date('c');
                
                if (isset($data['completed'])) {
                    $tasks[$i]['completed'] = (bool)$data['completed'];
                }
                
                if ($this->saveTasks($tasks)) {
                    return [
                        'success' => true,
                        'message' => 'Task updated successfully',
                        'data' => $tasks[$i]
                    ];
                }
                
                return [
                    'success' => false,
                    'message' => 'Failed to save task'
                ];
            }
        }
        
        return [
            'success' => false,
            'message' => 'Task not found'
        ];
    }
    
    public function deleteTask($id) {
        $tasks = $this->loadTasks();
        $originalCount = count($tasks);
        
        $tasks = array_filter($tasks, function($task) use ($id) {
            return $task['id'] !== $id;
        });
        
        if (count($tasks) < $originalCount) {
            if ($this->saveTasks(array_values($tasks))) {
                return [
                    'success' => true,
                    'message' => 'Task deleted successfully'
                ];
            }
            
            return [
                'success' => false,
                'message' => 'Failed to delete task'
            ];
        }
        
        return [
            'success' => false,
            'message' => 'Task not found'
        ];
    }
    
    public function toggleTask($id) {
        $tasks = $this->loadTasks();
        
        for ($i = 0; $i < count($tasks); $i++) {
            if ($tasks[$i]['id'] === $id) {
                $tasks[$i]['completed'] = !$tasks[$i]['completed'];
                $tasks[$i]['updatedAt'] = date('c');
                
                if ($this->saveTasks($tasks)) {
                    return [
                        'success' => true,
                        'message' => 'Task status updated successfully',
                        'data' => $tasks[$i]
                    ];
                }
                
                return [
                    'success' => false,
                    'message' => 'Failed to update task'
                ];
            }
        }
        
        return [
            'success' => false,
            'message' => 'Task not found'
        ];
    }
    
    public function getStats() {
        $tasks = $this->loadTasks();
        $total = count($tasks);
        $completed = count(array_filter($tasks, function($task) {
            return $task['completed'];
        }));
        $pending = $total - $completed;
        
        $overdue = count(array_filter($tasks, function($task) {
            return !$task['completed'] && 
                   !empty($task['dueDate']) && 
                   strtotime($task['dueDate']) < time();
        }));
        
        $byCategory = [];
        $byPriority = [];
        
        foreach ($tasks as $task) {
            $category = $task['category'];
            $priority = $task['priority'];
            
            $byCategory[$category] = ($byCategory[$category] ?? 0) + 1;
            $byPriority[$priority] = ($byPriority[$priority] ?? 0) + 1;
        }
        
        return [
            'success' => true,
            'data' => [
                'total' => $total,
                'completed' => $completed,
                'pending' => $pending,
                'overdue' => $overdue,
                'completionRate' => $total > 0 ? round(($completed / $total) * 100, 2) : 0,
                'byCategory' => $byCategory,
                'byPriority' => $byPriority
            ]
        ];
    }
}

// Initialize task manager
$taskManager = new TaskManager();

// Get request method and path
$method = $_SERVER['REQUEST_METHOD'];
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$pathParts = explode('/', trim($path, '/'));

// Get the last part of the path (after api.php)
$endpoint = end($pathParts);

// Get request data
$input = json_decode(file_get_contents('php://input'), true);
$taskId = $_GET['id'] ?? null;

try {
    switch ($method) {
        case 'GET':
            if ($endpoint === 'stats') {
                $response = $taskManager->getStats();
            } elseif ($taskId) {
                $response = $taskManager->getTask($taskId);
            } else {
                $response = $taskManager->getAllTasks();
            }
            break;
            
        case 'POST':
            if ($endpoint === 'toggle' && $taskId) {
                $response = $taskManager->toggleTask($taskId);
            } else {
                $response = $taskManager->createTask($input);
            }
            break;
            
        case 'PUT':
            if ($taskId) {
                $response = $taskManager->updateTask($taskId, $input);
            } else {
                $response = [
                    'success' => false,
                    'message' => 'Task ID is required for updates'
                ];
            }
            break;
            
        case 'DELETE':
            if ($taskId) {
                $response = $taskManager->deleteTask($taskId);
            } else {
                $response = [
                    'success' => false,
                    'message' => 'Task ID is required for deletion'
                ];
            }
            break;
            
        default:
            $response = [
                'success' => false,
                'message' => 'Method not allowed'
            ];
            http_response_code(405);
            break;
    }
} catch (Exception $e) {
    $response = [
        'success' => false,
        'message' => 'Server error: ' . $e->getMessage()
    ];
    http_response_code(500);
}

// Send response
echo json_encode($response, JSON_PRETTY_PRINT);
?>

