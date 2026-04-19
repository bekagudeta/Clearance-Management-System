import { useState } from 'react';
import { useNavigate } from 'react-router';
import { LogOut, Plus, Edit2, Trash2, GripVertical, Download } from 'lucide-react';
import Button from '../components/Button';
import AccentButton from '../components/AccentButton';
import Card from '../components/Card';
import Modal from '../components/Modal';
import { toast } from 'sonner';
import { Toaster } from 'sonner';

interface Office {
  id: string;
  name: string;
  assignedStaff: string;
  status: 'active' | 'inactive';
  order: number;
}

interface User {
  id: string;
  name: string;
  role: string;
  email: string;
  department: string;
}

export default function AdminPanel() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'offices' | 'users' | 'reports'>('offices');
  const [showAddOfficeModal, setShowAddOfficeModal] = useState(false);
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [newOfficeName, setNewOfficeName] = useState('');
  const [newUserData, setNewUserData] = useState({
    name: '',
    role: '',
    email: '',
    department: '',
  });

  const [offices, setOffices] = useState<Office[]>([
    { id: '1', name: 'School/Department', assignedStaff: 'Dr. Ahmed Ali', status: 'active', order: 1 },
    { id: '2', name: 'Book Store Keeper', assignedStaff: 'Mohammed Hassan', status: 'active', order: 2 },
    { id: '3', name: 'Librarian', assignedStaff: 'Fatima Ibrahim', status: 'active', order: 3 },
    { id: '4', name: 'Food Service', assignedStaff: 'Sara Mohammed', status: 'active', order: 4 },
    { id: '5', name: 'Housing', assignedStaff: 'Ali Ahmed', status: 'active', order: 5 },
    { id: '6', name: 'Store Keeper', assignedStaff: 'Hassan Ali', status: 'active', order: 6 },
    { id: '7', name: 'University Police', assignedStaff: 'Ibrahim Hassan', status: 'active', order: 7 },
    { id: '8', name: 'Registrar', assignedStaff: 'Dr. Yusuf Ahmed', status: 'active', order: 8 },
  ]);

  const [users, setUsers] = useState<User[]>([
    { id: '1', name: 'Dr. Ahmed Ali', role: 'Department Head', email: 'ahmed.ali@ju.edu.et', department: 'Sifaneh Bayoumi' },
    { id: '2', name: 'Fatima Ibrahim', role: 'Librarian', email: 'fatima.ibrahim@ju.edu.et', department: 'Library' },
    { id: '3', name: 'Sara Mohammed', role: 'Food Service Manager', email: 'sara.mohammed@ju.edu.et', department: 'Food Service' },
  ]);

  const handleAddOffice = () => {
    if (!newOfficeName.trim()) {
      toast.error('Please enter an office name');
      return;
    }

    const newOffice: Office = {
      id: String(offices.length + 1),
      name: newOfficeName,
      assignedStaff: 'Unassigned',
      status: 'active',
      order: offices.length + 1,
    };

    setOffices([...offices, newOffice]);
    toast.success(`Office "${newOfficeName}" added successfully`);
    setShowAddOfficeModal(false);
    setNewOfficeName('');
  };

  const handleDeleteOffice = (id: string) => {
    setOffices(offices.filter(o => o.id !== id));
    toast.success('Office deleted successfully');
  };

  const handleToggleOfficeStatus = (id: string) => {
    setOffices(offices.map(o =>
      o.id === id ? { ...o, status: o.status === 'active' ? 'inactive' : 'active' } : o
    ));
  };

  const handleAddUser = () => {
    if (!newUserData.name || !newUserData.email || !newUserData.role) {
      toast.error('Please fill in all required fields');
      return;
    }

    const newUser: User = {
      id: String(users.length + 1),
      ...newUserData,
    };

    setUsers([...users, newUser]);
    toast.success(`User "${newUserData.name}" added successfully`);
    setShowAddUserModal(false);
    setNewUserData({ name: '', role: '', email: '', department: '' });
  };

  const handleDeleteUser = (id: string) => {
    setUsers(users.filter(u => u.id !== id));
    toast.success('User deleted successfully');
  };

  const handleExportReports = () => {
    toast.success('Clearance reports exported to CSV');
  };

  return (
    <div className="min-h-screen bg-[#E5E5E5]">
      <Toaster position="top-right" />

      <header className="bg-[#14213D] shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-lg font-bold text-white">Admin Panel</h1>
              <p className="text-sm text-gray-300">System Administration</p>
            </div>
            <Button variant="secondary" onClick={() => navigate('/login')}>
              <LogOut className="w-4 h-4 mr-2 inline" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-6">
          <aside className="w-64">
            <Card className="p-4 shadow-lg">
              <nav className="space-y-2">
                <button
                  onClick={() => setActiveTab('offices')}
                  className={`w-full text-left px-4 py-3 rounded-lg font-semibold transition-all ${
                    activeTab === 'offices'
                      ? 'bg-[#14213D] text-white shadow-md'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  Manage Offices
                </button>
                <button
                  onClick={() => setActiveTab('users')}
                  className={`w-full text-left px-4 py-3 rounded-lg font-semibold transition-all ${
                    activeTab === 'users'
                      ? 'bg-[#14213D] text-white shadow-md'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  Manage Users
                </button>
                <button
                  onClick={() => setActiveTab('reports')}
                  className={`w-full text-left px-4 py-3 rounded-lg font-semibold transition-all ${
                    activeTab === 'reports'
                      ? 'bg-[#14213D] text-white shadow-md'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  Reports
                </button>
              </nav>
            </Card>
          </aside>

          <main className="flex-1">
            {activeTab === 'offices' && (
              <Card className="shadow-lg">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-[#14213D]">Manage Offices</h2>
                  <AccentButton onClick={() => setShowAddOfficeModal(true)}>
                    <Plus className="w-4 h-4 mr-2 inline" />
                    Add Office
                  </AccentButton>
                </div>

                <div className="space-y-3">
                  {offices.sort((a, b) => a.order - b.order).map((office) => (
                    <div
                      key={office.id}
                      className="flex items-center gap-4 p-4 border-2 border-gray-200 rounded-lg hover:border-[#FCA311] hover:shadow-md transition-all"
                    >
                      <GripVertical className="w-5 h-5 text-gray-400 cursor-move" />
                      <div className="flex-1">
                        <h3 className="font-bold text-[#14213D]">{office.name}</h3>
                        <p className="text-sm text-gray-600">Assigned: {office.assignedStaff}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => handleToggleOfficeStatus(office.id)}
                          className={`px-3 py-1 rounded-full text-xs font-bold shadow-sm transition-all ${
                            office.status === 'active'
                              ? 'bg-[#0E9F6E] text-white'
                              : 'bg-gray-400 text-white'
                          }`}
                        >
                          {office.status === 'active' ? 'Active' : 'Inactive'}
                        </button>
                        <button className="p-2 hover:bg-gray-100 rounded transition-colors">
                          <Edit2 className="w-4 h-4 text-[#14213D]" />
                        </button>
                        <button
                          onClick={() => handleDeleteOffice(office.id)}
                          className="p-2 hover:bg-red-50 rounded transition-colors"
                        >
                          <Trash2 className="w-4 h-4 text-[#E02424]" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {activeTab === 'users' && (
              <Card className="shadow-lg">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-[#14213D]">Manage Users</h2>
                  <AccentButton onClick={() => setShowAddUserModal(true)}>
                    <Plus className="w-4 h-4 mr-2 inline" />
                    Add User
                  </AccentButton>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b-2 border-[#14213D] bg-gray-50">
                        <th className="text-left py-3 px-4 text-xs font-bold text-[#14213D] uppercase">Name</th>
                        <th className="text-left py-3 px-4 text-xs font-bold text-[#14213D] uppercase">Role</th>
                        <th className="text-left py-3 px-4 text-xs font-bold text-[#14213D] uppercase">Email</th>
                        <th className="text-left py-3 px-4 text-xs font-bold text-[#14213D] uppercase">Department</th>
                        <th className="text-left py-3 px-4 text-xs font-bold text-[#14213D] uppercase">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((user) => (
                        <tr
                          key={user.id}
                          className="border-b border-gray-200 hover:bg-gray-50 transition-colors"
                        >
                          <td className="py-3 px-4 text-sm font-medium text-[#14213D]">{user.name}</td>
                          <td className="py-3 px-4 text-sm text-gray-600">{user.role}</td>
                          <td className="py-3 px-4 text-sm text-gray-600">{user.email}</td>
                          <td className="py-3 px-4 text-sm text-gray-600">{user.department}</td>
                          <td className="py-3 px-4">
                            <div className="flex gap-2">
                              <button className="text-sm text-[#FCA311] hover:text-[#E59410] font-medium transition-colors">
                                Edit
                              </button>
                              <button className="text-sm text-[#14213D] hover:text-[#FCA311] font-medium transition-colors">
                                Reset Password
                              </button>
                              <button
                                onClick={() => handleDeleteUser(user.id)}
                                className="text-sm text-[#E02424] hover:underline font-medium"
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            )}

            {activeTab === 'reports' && (
              <Card className="shadow-lg">
                <h2 className="text-xl font-bold text-[#14213D] mb-6">Export Reports</h2>
                <div className="space-y-4">
                  <p className="text-gray-600">
                    Export clearance data for analysis and record-keeping.
                  </p>
                  <AccentButton onClick={handleExportReports}>
                    <Download className="w-4 h-4 mr-2 inline" />
                    Export All Clearances to CSV
                  </AccentButton>
                </div>
              </Card>
            )}
          </main>
        </div>
      </div>

      <Modal
        isOpen={showAddOfficeModal}
        onClose={() => setShowAddOfficeModal(false)}
        title="Add New Office"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-[#14213D] mb-2">
              Office Name
            </label>
            <input
              type="text"
              value={newOfficeName}
              onChange={(e) => setNewOfficeName(e.target.value)}
              placeholder="Enter office name"
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FCA311] focus:border-[#FCA311] transition-all"
            />
          </div>
          <div className="flex gap-3 justify-end">
            <Button variant="secondary" onClick={() => setShowAddOfficeModal(false)}>
              Cancel
            </Button>
            <AccentButton onClick={handleAddOffice}>
              Add Office
            </AccentButton>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={showAddUserModal}
        onClose={() => setShowAddUserModal(false)}
        title="Add New User"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-[#14213D] mb-2">
              Full Name *
            </label>
            <input
              type="text"
              value={newUserData.name}
              onChange={(e) => setNewUserData({ ...newUserData, name: e.target.value })}
              placeholder="Enter full name"
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FCA311] focus:border-[#FCA311] transition-all"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-[#14213D] mb-2">
              Role *
            </label>
            <input
              type="text"
              value={newUserData.role}
              onChange={(e) => setNewUserData({ ...newUserData, role: e.target.value })}
              placeholder="e.g., Librarian, Food Service Manager"
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FCA311] focus:border-[#FCA311] transition-all"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-[#14213D] mb-2">
              Email *
            </label>
            <input
              type="email"
              value={newUserData.email}
              onChange={(e) => setNewUserData({ ...newUserData, email: e.target.value })}
              placeholder="email@ju.edu.et"
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FCA311] focus:border-[#FCA311] transition-all"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-[#14213D] mb-2">
              Department
            </label>
            <input
              type="text"
              value={newUserData.department}
              onChange={(e) => setNewUserData({ ...newUserData, department: e.target.value })}
              placeholder="Enter department"
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FCA311] focus:border-[#FCA311] transition-all"
            />
          </div>
          <div className="flex gap-3 justify-end">
            <Button variant="secondary" onClick={() => setShowAddUserModal(false)}>
              Cancel
            </Button>
            <AccentButton onClick={handleAddUser}>
              Add User
            </AccentButton>
          </div>
        </div>
      </Modal>
    </div>
  );
}
