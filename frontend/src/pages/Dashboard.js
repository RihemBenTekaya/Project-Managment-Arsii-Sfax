import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FolderOpen, Activity, TrendingUp, CheckCircle,
  Users, Clock, AlertCircle, Calendar
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { PERMISSIONS } from '../utils/constants';
import './Dashboard.css';

// Mock data function
const fetchDashboardData = async () => {
  return {
    stats: {
      projects: 5,
      tasks: 20,
      completed: 12,
      teams: 2,
      overdue: 1,
      activeProjects: 3,
      completedProjects: 2,
      pendingTasks: 4,
      activeTasks: 8
    },
    charts: {
      projectStatus: [
        { label: 'Active', value: 3, color: '#4e73df' },
        { label: 'Completed', value: 2, color: '#1cc88a' },
        { label: 'Planning', value: 1, color: '#f6c23e' }
      ],
      taskPriority: [
        { label: 'High', value: 5, color: '#e74a3b' },
        { label: 'Medium', value: 8, color: '#f6c23e' },
        { label: 'Low', value: 7, color: '#1cc88a' }
      ],
      teamProductivity: [
        { label: 'Team A', value: 75, color: '#4e73df' },
        { label: 'Team B', value: 60, color: '#36b9cc' }
      ],
      monthlyProgress: [
        { month: 'Jan', value: 65 },
        { month: 'Feb', value: 78 },
        { month: 'Mar', value: 90 },
        { month: 'Apr', value: 81 },
        { month: 'May', value: 56 },
        { month: 'Jun', value: 55 }
      ]
    },
    notifications: [
      {
        id: 1,
        message: 'Project "ARSII Security" has been completed',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        read: false
      },
      {
        id: 2,
        message: 'New task assigned to you in "Mobile App Development"',
        timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
        read: false
      }
    ],
    upcomingDeadlines: [
      {
        id: 1,
        title: 'Finalize Q2 Reports',
        dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
        project: 'Financial Analysis'
      }
    ]
  };
};

// Safe Chart Components
const SafeLineChart = ({ data = [], height = 300 }) => {
  if (!data || data.length === 0) {
    return (
      <div className="no-data" style={{ height }}>
        <p>Aucune donnée disponible</p>
      </div>
    );
  }

  const values = data.map(item => item.value);
  const maxValue = Math.max(...values);
  const minValue = Math.min(...values);
  const range = maxValue - minValue || 1;

  return (
    <div className="safe-line-chart" style={{ height }}>
      <svg width="100%" height="100%">
        {data.map((item, index) => {
          if (index === 0) return null;
          
          const x1 = `${((index - 1) * 100) / (data.length - 1)}%`;
          const y1 = `${100 - ((data[index-1].value - minValue) / range * 100)}%`;
          const x2 = `${(index * 100) / (data.length - 1)}%`;
          const y2 = `${100 - ((item.value - minValue) / range * 100)}%`;

          return (
            <line
              key={`line-${index}`}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="#4e73df"
              strokeWidth="2"
            />
          );
        })}
        
        {/* Add points */}
        {data.map((item, index) => (
          <circle
            key={`point-${index}`}
            cx={`${(index * 100) / (data.length - 1)}%`}
            cy={`${100 - ((item.value - minValue) / range * 100)}%`}
            r="4"
            fill="#4e73df"
          />
        ))}
      </svg>
    </div>
  );
};

const SafeDonutChart = ({ data = [] }) => {
  if (!data || data.length === 0) {
    return (
      <div className="no-data">
        <p>Aucune donnée disponible</p>
      </div>
    );
  }

  const total = data.reduce((sum, item) => sum + (item.value || 0), 0);
  if (total === 0) {
    return (
      <div className="no-data">
        <p>Aucune donnée disponible</p>
      </div>
    );
  }

  let accumulatedAngle = 0;

  return (
    <div className="safe-donut-chart">
      <svg viewBox="0 0 100 100" width="120" height="120">
        {data.map((item, index) => {
          const angle = ((item.value || 0) / total) * 360;
          const largeArcFlag = angle > 180 ? 1 : 0;
          
          const x1 = 50 + 35 * Math.cos((accumulatedAngle * Math.PI) / 180);
          const y1 = 50 + 35 * Math.sin((accumulatedAngle * Math.PI) / 180);
          const x2 = 50 + 35 * Math.cos(((accumulatedAngle + angle) * Math.PI) / 180);
          const y2 = 50 + 35 * Math.sin(((accumulatedAngle + angle) * Math.PI) / 180);
          
          accumulatedAngle += angle;

          return (
            <path
              key={`slice-${index}`}
              d={`M 50 50 L ${x1} ${y1} A 35 35 0 ${largeArcFlag} 1 ${x2} ${y2} Z`}
              fill={item.color || '#4e73df'}
            />
          );
        })}
        <circle cx="50" cy="50" r="20" fill="#fff" />
        <text x="50" y="50" textAnchor="middle" dy=".3em" fontSize="12">
          {total}
        </text>
      </svg>
      
      {/* Legend */}
      <div className="chart-legend">
        {data.map((item, index) => (
          <div key={index} className="legend-item">
            <div 
              className="legend-color" 
              style={{ backgroundColor: item.color || '#4e73df' }}
            />
            <span>{item.label}: {item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState({
    stats: {
      projects: 0,
      tasks: 0,
      completed: 0,
      teams: 0,
      overdue: 0,
      activeProjects: 0,
      completedProjects: 0,
      pendingTasks: 0,
      activeTasks: 0
    },
    charts: {
      projectStatus: [],
      taskPriority: [],
      teamProductivity: [],
      monthlyProgress: []
    },
    notifications: [],
    upcomingDeadlines: []
  });
  const [loading, setLoading] = useState(true);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }
    
    loadData();
    const updateInterval = setInterval(loadData, 300000);
    return () => clearInterval(updateInterval);
  }, [navigate]);

  const loadData = async () => {
    try {
      setLoading(true);
      const data = await fetchDashboardData();
      
      setDashboardData(prev => ({
        ...prev,
        stats: {
          ...prev.stats,
          ...data.stats,
          projects: data.stats?.projects || 0,
          tasks: data.stats?.tasks || 0,
          completed: data.stats?.completed || 0,
          teams: data.stats?.teams || 0,
          overdue: data.stats?.overdue || 0,
          activeProjects: data.stats?.activeProjects || 0,
          completedProjects: data.stats?.completedProjects || 0,
          pendingTasks: data.stats?.pendingTasks || 0,
          activeTasks: data.stats?.activeTasks || 0
        },
        charts: {
          projectStatus: data.charts?.projectStatus || [],
          taskPriority: data.charts?.taskPriority || [],
          teamProductivity: data.charts?.teamProductivity || [],
          monthlyProgress: data.charts?.monthlyProgress || []
        },
        notifications: data.notifications || [],
        upcomingDeadlines: data.upcomingDeadlines || []
      }));
      
      setUnreadNotifications(data.notifications?.filter(n => !n.read).length || 0);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleNotificationClick = () => {
    setUnreadNotifications(0);
  };

  const formatTimeAgo = (timestamp) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInHours = Math.floor((now - time) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'À l\'instant';
    if (diffInHours < 24) return `Il y a ${diffInHours} heures`;
    if (diffInHours < 48) return 'Hier';
    return `Il y a ${Math.floor(diffInHours / 24)} jours`;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  // Safe user data
  const safeUser = user || {};
  const userPermissions = safeUser.permissions || {};
  const canViewAllData = userPermissions.canViewAllData || PERMISSIONS[safeUser.role]?.canViewAllData || false;

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p>Chargement des données...</p>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      {/* Welcome Section */}
      <div className="welcome-section">
        <h1>
          Bienvenue, <span>{safeUser.name || 'Utilisateur'}</span> !
        </h1>
        <div className="welcome-stats">
          <div className="stat-item">
            <CheckCircle className="stat-icon" />
            <span>Tâches complétées</span>
            <strong>{dashboardData.stats.completed}</strong>
          </div>
          <div className="stat-item">
            <TrendingUp className="stat-icon" />
            <span>Taux d'avancement</span>
            <strong>87%</strong>
          </div>
        </div>
      </div>

      {/* Statistics Grid */}
      <div className="stats-grid">
        {canViewAllData && (
          <div className="stat-card">
            <FolderOpen className="stat-icon" />
            <h3>Projets Totaux</h3>
            <p className="value">{dashboardData.stats.projects}</p>
            <p className="description">
              {dashboardData.stats.activeProjects} actifs, {dashboardData.stats.completedProjects} terminés
            </p>
          </div>
        )}

        <div className="stat-card">
          <Activity className="stat-icon" />
          <h3>Tâches Actives</h3>
          <p className="value">{dashboardData.stats.activeTasks}</p>
          <p className="description">
            {dashboardData.stats.pendingTasks} en attente
          </p>
        </div>

        <div className="stat-card">
          <Users className="stat-icon" />
          <h3>Équipes</h3>
          <p className="value">{dashboardData.stats.teams}</p>
          <p className="description">Équipes actives</p>
        </div>

        <div className="stat-card">
          <AlertCircle className="stat-icon" />
          <h3>En Retard</h3>
          <p className="value">{dashboardData.stats.overdue}</p>
          <p className="description">Tâches en retard</p>
        </div>
      </div>

      {/* Charts Section */}
      <div className="charts-section">
        <div className="main-chart">
          <h3>Progression Mensuelle</h3>
          <SafeLineChart 
            data={dashboardData.charts.monthlyProgress}
            height={300}
          />
        </div>

        <div className="secondary-charts">
          <div className="chart-card">
            <h3>Statut des Projets</h3>
            <SafeDonutChart 
              data={dashboardData.charts.projectStatus}
            />
          </div>
          
          <div className="chart-card">
            <h3>Priorité des Tâches</h3>
            <SafeDonutChart 
              data={dashboardData.charts.taskPriority}
            />
          </div>
        </div>
      </div>

      {/* Recent Activity and Deadlines */}
      <div className="bottom-section">
        <div className="activity-section">
          <div className="section-header">
            <h3>Activité Récente</h3>
            <div className="notifications-bell" onClick={handleNotificationClick}>
              {unreadNotifications > 0 && (
                <span className="notification-count">{unreadNotifications}</span>
              )}
            </div>
          </div>
          
          <div className="activity-list">
            {dashboardData.notifications.slice(0, 5).map((activity, index) => (
              <div key={activity.id || index} className="activity-item">
                <div className="activity-content">
                  <p>{activity.message}</p>
                  <small>{formatTimeAgo(activity.timestamp)}</small>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="deadlines-section">
          <h3>Échéances à Venir</h3>
          <div className="deadlines-list">
            {dashboardData.upcomingDeadlines.slice(0, 3).map((deadline, index) => (
              <div key={deadline.id || index} className="deadline-item">
                <Calendar className="deadline-icon" />
                <div className="deadline-content">
                  <p className="deadline-title">{deadline.title}</p>
                  <p className="deadline-project">{deadline.project}</p>
                  <p className="deadline-date">{formatDate(deadline.dueDate)}</p>
                </div>
                <Clock className="clock-icon" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}