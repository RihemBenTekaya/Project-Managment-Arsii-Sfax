import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { TaskList, AddTask } from './tasks';
import TaskDetailModal from './tasks/TaskDetailModal';
import { USER_ROLES, PERMISSIONS } from '../utils/constants';

const TasksLayout = () => {
  const { user } = useAuth();
  const [selectedTask, setSelectedTask] = useState(null);
  const [tasks, setTasks] = useState([]);

  const perms = PERMISSIONS[user.role];
  const canAddTask = perms?.canAssignTasks || perms?.canCreateTasks;

  const handleTaskClick = (task) => setSelectedTask(task);

  const handleAddComment = (taskId, comment) => {
    setTasks(tasks =>
      tasks.map(task =>
        task.id === taskId
          ? {
              ...task,
              comments: [
                ...(task.comments || []),
                {
                  id: Date.now(),
                  author: user.name,
                  avatar: user.avatar,
                  message: comment,
                  timestamp: new Date().toISOString()
                }
              ]
            }
          : task
      )
    );
  };

  const handleAddTask = (projectId, newTask) => {
    setTasks(tasks => [...tasks, newTask]);
  };

  const handleDeleteTask = (taskId) => {
    setTasks(tasks => tasks.filter(task => task.id !== taskId));
    setSelectedTask(null);
  };

  const handleEditTask = (updatedTask) => {
    setTasks(tasks =>
      tasks.map(task => (task.id === updatedTask.id ? updatedTask : task))
    );
    setSelectedTask(updatedTask);
  };

  return (
    <div className="flex flex-col items-center justify-start min-h-[80vh] p-6 bg-gray-50">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center w-full max-w-4xl mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4 md:mb-0 text-center md:text-left">
          {user.role === USER_ROLES.ADMIN
            ? 'All Tasks'
            : user.role === USER_ROLES.MANAGER
            ? 'Team Tasks'
            : user.role === USER_ROLES.TEAM_LEAD
            ? 'Project Tasks'
            : 'My Tasks'}
        </h1>

        {canAddTask && (
          <AddTask
            onAddTask={handleAddTask}
            buttonText="Add Task"
            className="bg-green-100 text-green-700 hover:bg-green-200 px-6 py-2 rounded-lg font-medium transition-colors shadow"
          />
        )}
      </div>

      {/* Task List */}
      <div className="w-full max-w-4xl">
        <TaskList
          tasks={tasks}
          onTaskClick={handleTaskClick}
          showProject={user.role !== USER_ROLES.MEMBER}
          emptyMessage={
            user.role === USER_ROLES.MEMBER
              ? "No tasks assigned to you yet"
              : "No tasks created yet"
          }
          className="bg-white rounded-lg shadow p-4"
        />
      </div>

      {/* Modal */}
      {selectedTask && (
        <TaskDetailModal
          task={selectedTask}
          onClose={() => setSelectedTask(null)}
          onAddComment={handleAddComment}
          onDeleteTask={handleDeleteTask}
          onEditTask={handleEditTask}
          currentUser={user}
        />
      )}
    </div>
  );
};

export default TasksLayout;
