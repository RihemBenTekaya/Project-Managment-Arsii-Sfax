import React from 'react';
import TaskItem from './TaskItem';

const TaskList = ({ tasks, onTaskClick, showProject = false, emptyMessage = "No tasks found" }) => {
  if (tasks.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <p>{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          onClick={() => onTaskClick(task)}
          showProject={showProject}
        />
      ))}
    </div>
  );
};

export default TaskList;