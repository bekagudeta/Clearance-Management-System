import { useState } from 'react';
import { useNavigate } from 'react-router';
import { LogOut, Download, User } from 'lucide-react';
import Button from '../components/Button';
import AccentButton from '../components/AccentButton';
import Card from '../components/Card';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';

interface ClearanceStep {
  office: string;
  status: 'approved' | 'pending' | 'rejected';
  remarks: string;
  date: string;
}

export default function StudentDashboard() {
  const navigate = useNavigate();
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedStep, setSelectedStep] = useState<ClearanceStep | null>(null);

  const clearanceSteps: ClearanceStep[] = [
    { office: 'School/Department', status: 'approved', remarks: '–', date: '2026-04-15' },
    { office: 'Book Store Keeper', status: 'pending', remarks: '–', date: '–' },
    { office: 'Librarian', status: 'rejected', remarks: 'Book not returned', date: '2026-04-16' },
    { office: 'Food service', status: 'pending', remarks: '–', date: '–' },
    { office: 'Housing', status: 'pending', remarks: '–', date: '–' },
    { office: 'Store Keeper', status: 'pending', remarks: '–', date: '–' },
    { office: 'University Police', status: 'pending', remarks: '–', date: '–' },
    { office: 'Registrar', status: 'pending', remarks: '–', date: '–' },
  ];

  const approvedCount = clearanceSteps.filter(s => s.status === 'approved').length;
  const totalSteps = clearanceSteps.length;
  const progressPercentage = (approvedCount / totalSteps) * 100;

  const handleViewDetails = (step: ClearanceStep) => {
    setSelectedStep(step);
    setShowDetailsModal(true);
  };

  return (
    <div className="min-h-screen bg-[#E5E5E5]">
      <header className="bg-[#14213D] shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-[#FCA311] rounded-xl flex items-center justify-center shadow-md">
                <User className="w-6 h-6 text-[#14213D]" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-white">Beka Abdelaziz</h1>
                <p className="text-sm text-gray-300">ID: 20376 | Department: Sifaneh Bayoumi</p>
              </div>
            </div>
            <Button variant="secondary" onClick={() => navigate('/login')}>
              <LogOut className="w-4 h-4 mr-2 inline" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <AccentButton>
            + New Clearance Request
          </AccentButton>
        </div>

        <Card className="shadow-lg">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-[#14213D] mb-4">Current Clearance Status</h2>
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600 font-medium">{approvedCount} of {totalSteps} offices cleared</span>
                <span className="text-sm font-bold text-[#FCA311]">{progressPercentage.toFixed(0)}%</span>
              </div>
              <div className="w-full bg-gray-300 rounded-full h-3 shadow-inner">
                <div
                  className="bg-gradient-to-r from-[#FCA311] to-[#E59410] h-3 rounded-full transition-all shadow-sm"
                  style={{ width: `${progressPercentage}%` }}
                />
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-[#14213D] bg-gray-50">
                  <th className="text-left py-3 px-4 text-xs font-bold text-[#14213D] uppercase">Office</th>
                  <th className="text-left py-3 px-4 text-xs font-bold text-[#14213D] uppercase">Status</th>
                  <th className="text-left py-3 px-4 text-xs font-bold text-[#14213D] uppercase">Remarks</th>
                  <th className="text-left py-3 px-4 text-xs font-bold text-[#14213D] uppercase">Date</th>
                  <th className="text-left py-3 px-4 text-xs font-bold text-[#14213D] uppercase">Action</th>
                </tr>
              </thead>
              <tbody>
                {clearanceSteps.map((step, index) => (
                  <tr
                    key={index}
                    className="border-b border-gray-200 hover:bg-gray-50 transition-colors"
                  >
                    <td className="py-3 px-4 text-sm font-medium text-[#14213D]">{step.office}</td>
                    <td className="py-3 px-4">
                      <StatusBadge status={step.status} />
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">{step.remarks}</td>
                    <td className="py-3 px-4 text-sm text-gray-600">{step.date}</td>
                    <td className="py-3 px-4">
                      {step.status === 'rejected' && (
                        <button
                          onClick={() => handleViewDetails(step)}
                          className="text-sm text-[#FCA311] hover:text-[#E59410] font-medium transition-colors"
                        >
                          View Details
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6 pt-6 border-t">
            <Button variant="success" disabled={approvedCount !== totalSteps}>
              <Download className="w-4 h-4 mr-2 inline" />
              Download Final Clearance
            </Button>
          </div>
        </Card>
      </main>

      <Modal
        isOpen={showDetailsModal}
        onClose={() => setShowDetailsModal(false)}
        title="Clearance Details"
      >
        {selectedStep && (
          <div className="space-y-4">
            <div>
              <p className="text-sm text-gray-600 mb-1 font-medium">Office</p>
              <p className="font-semibold text-[#14213D]">{selectedStep.office}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-1 font-medium">Status</p>
              <StatusBadge status={selectedStep.status} />
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-1 font-medium">Reason for Rejection</p>
              <p className="text-[#14213D]">{selectedStep.remarks}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-1 font-medium">Date</p>
              <p className="text-[#14213D]">{selectedStep.date}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-1 font-medium">Contact Information</p>
              <p className="text-[#14213D]">Please visit the {selectedStep.office} to resolve this issue.</p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
