import { useState } from 'react';
import { useNavigate } from 'react-router';
import { LogOut, Search, Check, X } from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';
import Modal from '../components/Modal';
import { toast } from 'sonner';
import { Toaster } from 'sonner';

interface ClearanceRequest {
  id: string;
  studentName: string;
  studentId: string;
  department: string;
  requestDate: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
}

export default function OfficeDashboard() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('pending');
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<ClearanceRequest | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const [requests, setRequests] = useState<ClearanceRequest[]>([
    {
      id: '1',
      studentName: 'Beka Abdelaziz',
      studentId: '20376',
      department: 'Sifaneh Bayoumi',
      requestDate: '2026-04-19',
      reason: 'Graduation',
      status: 'pending',
    },
    {
      id: '2',
      studentName: 'Ahmed Mohammed',
      studentId: '20345',
      department: 'Computer Science',
      requestDate: '2026-04-18',
      reason: 'Withdrawal',
      status: 'pending',
    },
    {
      id: '3',
      studentName: 'Fatima Hassan',
      studentId: '20298',
      department: 'Business',
      requestDate: '2026-04-17',
      reason: 'Graduation',
      status: 'pending',
    },
  ]);

  const handleApprove = (request: ClearanceRequest) => {
    setRequests(requests.map(r =>
      r.id === request.id ? { ...r, status: 'approved' } : r
    ));
    toast.success(`Clearance approved for ${request.studentName}`);
  };

  const handleReject = (request: ClearanceRequest) => {
    setSelectedRequest(request);
    setShowRejectModal(true);
  };

  const submitRejection = () => {
    if (!selectedRequest || !rejectReason.trim()) {
      toast.error('Please enter a reason for rejection');
      return;
    }

    setRequests(requests.map(r =>
      r.id === selectedRequest.id ? { ...r, status: 'rejected' } : r
    ));
    toast.error(`Clearance rejected for ${selectedRequest.studentName}`);
    setShowRejectModal(false);
    setRejectReason('');
    setSelectedRequest(null);
  };

  const filteredRequests = requests.filter(r => {
    const matchesSearch = r.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         r.studentId.includes(searchTerm);
    const matchesStatus = filterStatus === 'all' || r.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="min-h-screen bg-[#E5E5E5]">
      <Toaster position="top-right" />

      <header className="bg-[#14213D] shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-lg font-bold text-white">Librarian Dashboard</h1>
              <p className="text-sm text-gray-300">Library Office</p>
            </div>
            <Button variant="secondary" onClick={() => navigate('/login')}>
              <LogOut className="w-4 h-4 mr-2 inline" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card className="shadow-lg">
          <h2 className="text-xl font-bold text-[#14213D] mb-6">Pending Clearance Requests for Library</h2>

          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name or ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FCA311] focus:border-[#FCA311] transition-all"
              />
            </div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FCA311] focus:border-[#FCA311] font-medium transition-all"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-[#14213D] bg-gray-50">
                  <th className="text-left py-3 px-4 text-xs font-bold text-[#14213D] uppercase">Student Name</th>
                  <th className="text-left py-3 px-4 text-xs font-bold text-[#14213D] uppercase">Student ID</th>
                  <th className="text-left py-3 px-4 text-xs font-bold text-[#14213D] uppercase">Department</th>
                  <th className="text-left py-3 px-4 text-xs font-bold text-[#14213D] uppercase">Date</th>
                  <th className="text-left py-3 px-4 text-xs font-bold text-[#14213D] uppercase">Reason</th>
                  <th className="text-left py-3 px-4 text-xs font-bold text-[#14213D] uppercase">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRequests.map((request) => (
                  <tr
                    key={request.id}
                    className="border-b border-gray-200 hover:bg-gray-50 transition-colors"
                  >
                    <td className="py-3 px-4 text-sm font-medium text-[#14213D]">{request.studentName}</td>
                    <td className="py-3 px-4 text-sm font-medium text-[#14213D]">{request.studentId}</td>
                    <td className="py-3 px-4 text-sm text-gray-600">{request.department}</td>
                    <td className="py-3 px-4 text-sm text-gray-600">{request.requestDate}</td>
                    <td className="py-3 px-4 text-sm text-gray-600">{request.reason}</td>
                    <td className="py-3 px-4">
                      {request.status === 'pending' ? (
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleApprove(request)}
                            className="p-2 bg-[#0E9F6E] text-white rounded hover:bg-[#0C8B61] transition-colors"
                            title="Approve"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleReject(request)}
                            className="p-2 bg-[#E02424] text-white rounded hover:bg-[#C81E1E] transition-colors"
                            title="Reject"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <span className={`text-sm px-3 py-1 rounded-full ${
                          request.status === 'approved'
                            ? 'bg-[#0E9F6E] text-white'
                            : 'bg-[#E02424] text-white'
                        }`}>
                          {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </main>

      <Modal
        isOpen={showRejectModal}
        onClose={() => {
          setShowRejectModal(false);
          setRejectReason('');
        }}
        title="Reject Clearance Request"
      >
        <div className="space-y-4">
          <p className="text-gray-600">
            Student: <span className="font-bold text-[#14213D]">{selectedRequest?.studentName}</span>
          </p>
          <div>
            <label className="block text-sm font-semibold text-[#14213D] mb-2">
              Reason for rejection
            </label>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              rows={4}
              placeholder="Enter reason for rejection..."
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FCA311] focus:border-[#FCA311] transition-all"
            />
          </div>
          <div className="flex gap-3 justify-end">
            <Button variant="secondary" onClick={() => setShowRejectModal(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={submitRejection}>
              Submit Rejection
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
