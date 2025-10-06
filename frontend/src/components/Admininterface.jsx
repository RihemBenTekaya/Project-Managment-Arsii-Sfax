// src/components/Admininterface.jsx
import React, { useState } from "react";
import {
  User,
  Users,
  Settings,
  Home,
  LogOut,
  Menu,
  X,
  UserCircle,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Edit2,
  Save,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

// Sidebar Component
function AdminSidebar({ activeTab, setActiveTab, handleLogout, sidebarOpen, toggleSidebar }) {
  return (
    <div
      className={`fixed md:static inset-y-0 left-0 z-30 w-64 bg-white shadow-lg transform ${
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      } md:translate-x-0 transition-transform duration-300 ease-in-out`}
    >
      <div className="flex items-center justify-between px-4 py-3 border-b">
        <h1 className="text-xl font-bold text-gray-700">Admin Panel</h1>
        <button
          className="md:hidden p-2 rounded hover:bg-gray-100"
          onClick={toggleSidebar}
        >
          <X className="w-5 h-5" />
        </button>
      </div>
      <nav className="p-4 space-y-3">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`flex items-center gap-3 px-3 py-2 rounded-lg w-full text-left ${activeTab === 'dashboard' ? 'bg-green-50 text-green-700' : 'text-gray-600 hover:bg-gray-100'}`}
        >
          <Home className="w-5 h-5" /> Dashboard
        </button>
        <button
          onClick={() => setActiveTab('profile')}
          className={`flex items-center gap-3 px-3 py-2 rounded-lg w-full text-left ${activeTab === 'profile' ? 'bg-green-50 text-green-700' : 'text-gray-600 hover:bg-gray-100'}`}
        >
          <User className="w-5 h-5" /> Profile
        </button>
        <button
          onClick={() => setActiveTab('users')}
          className={`flex items-center gap-3 px-3 py-2 rounded-lg w-full text-left ${activeTab === 'users' ? 'bg-green-50 text-green-700' : 'text-gray-600 hover:bg-gray-100'}`}
        >
          <Users className="w-5 h-5" /> Users
        </button>
        <button
          onClick={() => setActiveTab('settings')}
          className={`flex items-center gap-3 px-3 py-2 rounded-lg w-full text-left ${activeTab === 'settings' ? 'bg-green-50 text-green-700' : 'text-gray-600 hover:bg-gray-100'}`}
        >
          <Settings className="w-5 h-5" /> Settings
        </button>
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2 rounded-lg text-red-600 hover:bg-red-50 w-full"
        >
          <LogOut className="w-5 h-5" /> Logout
        </button>
      </nav>
    </div>
  );
}

// TopBar Component
function TopBar({ toggleSidebar, user }) {
  return (
    <header className="flex items-center justify-between bg-white px-4 py-3 border-b shadow-sm">
      <button
        className="md:hidden p-2 rounded hover:bg-gray-100"
        onClick={toggleSidebar}
      >
        <Menu className="w-6 h-6" />
      </button>
      <h2 className="text-lg font-semibold text-gray-700">
        Welcome, {user?.name?.split(" ")[0] || "Admin"}
      </h2>
      <UserCircle className="w-8 h-8 text-gray-600" />
    </header>
  );
}

// ProfileCard Component
function ProfileCard({ user, isEditing, handleEditToggle, handleInputChange }) {
  return (
    <div className="max-w-3xl mx-auto bg-white p-6 rounded-xl shadow">
      <h3 className="text-xl font-bold text-gray-700 mb-4">
        Profile Information
      </h3>

      <div className="space-y-4">
        {/* Name */}
        <div className="flex items-center gap-3">
          <User className="w-5 h-5 text-gray-500" />
          {isEditing ? (
            <input
              type="text"
              name="name"
              value={user.name}
              onChange={handleInputChange}
              className="flex-1 border px-3 py-2 rounded-lg"
            />
          ) : (
            <span className="text-gray-700">{user.name}</span>
          )}
        </div>

        {/* Email */}
        <div className="flex items-center gap-3">
          <Mail className="w-5 h-5 text-gray-500" />
          {isEditing ? (
            <input
              type="email"
              name="email"
              value={user.email}
              onChange={handleInputChange}
              className="flex-1 border px-3 py-2 rounded-lg"
            />
          ) : (
            <span className="text-gray-700">{user.email}</span>
          )}
        </div>

        {/* Phone */}
        <div className="flex items-center gap-3">
          <Phone className="w-5 h-5 text-gray-500" />
          {isEditing ? (
            <input
              type="text"
              name="phone"
              value={user.phone}
              onChange={handleInputChange}
              className="flex-1 border px-3 py-2 rounded-lg"
            />
          ) : (
            <span className="text-gray-700">{user.phone}</span>
          )}
        </div>

        {/* Address */}
        <div className="flex items-center gap-3">
          <MapPin className="w-5 h-5 text-gray-500" />
          {isEditing ? (
            <input
              type="text"
              name="address"
              value={user.address}
              onChange={handleInputChange}
              className="flex-1 border px-3 py-2 rounded-lg"
            />
          ) : (
            <span className="text-gray-700">{user.address}</span>
          )}
        </div>

        {/* Joined */}
        <div className="flex items-center gap-3">
          <Calendar className="w-5 h-5 text-gray-500" />
          <span className="text-gray-700">Joined {user.joined}</span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-6 flex justify-end gap-3">
        <button
          onClick={handleEditToggle}
          className={`flex items-center gap-2 px-4 py-2 ${isEditing ? 'bg-green-500' : 'bg-blue-500'} text-white rounded-lg hover:bg-green-600`}
        >
          {isEditing ? <Save className="w-4 h-4" /> : <Edit2 className="w-4 h-4" />} {isEditing ? 'Save' : 'Edit'}
        </button>
      </div>
    </div>
  );
}

// DashboardSection Component
const DashboardSection = () => (
  <div className="p-6">
    <h2 className="text-2xl font-bold mb-4">Admin Dashboard</h2>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="bg-green-50 p-6 rounded-lg shadow">
        <h3 className="font-semibold text-lg mb-2">System Overview</h3>
        <p className="text-gray-700">Quick stats and system health for admins.</p>
      </div>
      <div className="bg-blue-50 p-6 rounded-lg shadow">
        <h3 className="font-semibold text-lg mb-2">User Management</h3>
        <p className="text-gray-700">Manage users, roles, and permissions.</p>
      </div>
    </div>
  </div>
);

// Main Component
export default function Admininterface() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    address: user?.address || "",
    joined: user?.joined || "",
  });

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const handleEditToggle = () => setIsEditing(!isEditing);
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setProfile({ ...profile, [name]: value });
  };
  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="flex h-screen bg-gray-100">
      <AdminSidebar
        sidebarOpen={sidebarOpen}
        toggleSidebar={toggleSidebar}
        handleLogout={handleLogout}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />
      <div className="flex-1 flex flex-col">
        <TopBar toggleSidebar={toggleSidebar} user={profile} />
        <main className="flex-1 p-6 overflow-y-auto">
          {activeTab === 'dashboard' && <DashboardSection />}
          {activeTab === 'profile' && (
            <ProfileCard
              user={profile}
              isEditing={isEditing}
              handleEditToggle={handleEditToggle}
              handleInputChange={handleInputChange}
            />
          )}
          {activeTab === 'users' && (
            <div className="max-w-3xl mx-auto bg-white p-6 rounded-xl shadow">
              <h3 className="text-xl font-bold text-gray-700 mb-4">User Management</h3>
              <p>Here you can manage users (add, edit, delete, assign roles).</p>
              {/* Add user management table/component here */}
            </div>
          )}
          {activeTab === 'settings' && (
            <div className="max-w-3xl mx-auto bg-white p-6 rounded-xl shadow">
              <h3 className="text-xl font-bold text-gray-700 mb-4">Settings</h3>
              <p>Global system settings for the platform.</p>
              {/* Add settings form/component here */}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
