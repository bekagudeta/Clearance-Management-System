import { useState } from 'react';
import { useNavigate } from 'react-router';
import { LogOut, Download, FileText } from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';
import Modal from '../components/Modal';
import { toast } from 'sonner';
import { Toaster } from 'sonner';

interface Student {
  id: string;
  name: string;
  studentId: string;
  department: string;
  clearedDate: string;
  reason: string;
  status: 'pending' | 'completed';
}

export default function RegistrarDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'pending' | 'completed'>('pending');
  const [showPdfModal, setShowPdfModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

  const [students, setStudents] = useState<Student[]>([
    {
      id: '1',
      name: 'Beka Abdelaziz',
      studentId: '20376',
      department: 'Sifaneh Bayoumi',
      clearedDate: '2026-04-19',
      reason: 'Graduation',
      status: 'pending',
    },
    {
      id: '2',
      name: 'Ahmed Mohammed',
      studentId: '20345',
      department: 'Computer Science',
      clearedDate: '2026-04-18',
      reason: 'Withdrawal',
      status: 'completed',
    },
  ]);

  const handleGeneratePdf = (student: Student) => {
    setSelectedStudent(student);
    setShowPdfModal(true);
  };

  const handleDownloadPdf = () => {
    toast.success(`Final clearance PDF generated for ${selectedStudent?.name}`);
    if (selectedStudent) {
      setStudents(students.map(s =>
        s.id === selectedStudent.id ? { ...s, status: 'completed' } : s
      ));
    }
    setShowPdfModal(false);
  };

  const pendingStudents = students.filter(s => s.status === 'pending');
  const completedStudents = students.filter(s => s.status === 'completed');

  return (
    <div className="min-h-screen bg-[#E5E5E5]">
      <Toaster position="top-right" />

      <header className="bg-[#14213D] shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-lg font-bold text-white">Registrar Dashboard</h1>
              <p className="text-sm text-gray-300">Registrar Office</p>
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
          <div className="border-b-2 border-gray-200 mb-6">
            <div className="flex gap-6">
              <button
                onClick={() => setActiveTab('pending')}
                className={`pb-3 px-1 font-semibold text-sm border-b-3 transition-colors ${
                  activeTab === 'pending'
                    ? 'border-[#FCA311] text-[#14213D]'
                    : 'border-transparent text-gray-500 hover:text-[#14213D]'
                }`}
              >
                Pending Final Approval ({pendingStudents.length})
              </button>
              <button
                onClick={() => setActiveTab('completed')}
                className={`pb-3 px-1 font-semibold text-sm border-b-3 transition-colors ${
                  activeTab === 'completed'
                    ? 'border-[#FCA311] text-[#14213D]'
                    : 'border-transparent text-gray-500 hover:text-[#14213D]'
                }`}
              >
                Completed Clearances ({completedStudents.length})
              </button>
            </div>
          </div>

          {activeTab === 'pending' && (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-[#14213D] bg-gray-50">
                    <th className="text-left py-3 px-4 text-xs font-bold text-[#14213D] uppercase">Student Name</th>
                    <th className="text-left py-3 px-4 text-xs font-bold text-[#14213D] uppercase">Student ID</th>
                    <th className="text-left py-3 px-4 text-xs font-bold text-[#14213D] uppercase">Department</th>
                    <th className="text-left py-3 px-4 text-xs font-bold text-[#14213D] uppercase">Date All Cleared</th>
                    <th className="text-left py-3 px-4 text-xs font-bold text-[#14213D] uppercase">Reason</th>
                    <th className="text-left py-3 px-4 text-xs font-bold text-[#14213D] uppercase">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingStudents.map((student) => (
                    <tr
                      key={student.id}
                      className="border-b border-gray-200 hover:bg-gray-50 transition-colors"
                    >
                      <td className="py-3 px-4 text-sm font-medium text-[#14213D]">{student.name}</td>
                      <td className="py-3 px-4 text-sm font-medium text-[#14213D]">{student.studentId}</td>
                      <td className="py-3 px-4 text-sm text-gray-600">{student.department}</td>
                      <td className="py-3 px-4 text-sm text-gray-600">{student.clearedDate}</td>
                      <td className="py-3 px-4 text-sm text-gray-600">{student.reason}</td>
                      <td className="py-3 px-4">
                        <Button variant="primary" onClick={() => handleGeneratePdf(student)}>
                          <FileText className="w-4 h-4 mr-2 inline" />
                          Generate Final Clearance
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'completed' && (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-[#14213D] bg-gray-50">
                    <th className="text-left py-3 px-4 text-xs font-bold text-[#14213D] uppercase">Student Name</th>
                    <th className="text-left py-3 px-4 text-xs font-bold text-[#14213D] uppercase">Student ID</th>
                    <th className="text-left py-3 px-4 text-xs font-bold text-[#14213D] uppercase">Department</th>
                    <th className="text-left py-3 px-4 text-xs font-bold text-[#14213D] uppercase">Final Clearance Date</th>
                    <th className="text-left py-3 px-4 text-xs font-bold text-[#14213D] uppercase">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {completedStudents.map((student) => (
                    <tr
                      key={student.id}
                      className="border-b border-gray-200 hover:bg-gray-50 transition-colors"
                    >
                      <td className="py-3 px-4 text-sm font-medium text-[#14213D]">{student.name}</td>
                      <td className="py-3 px-4 text-sm font-medium text-[#14213D]">{student.studentId}</td>
                      <td className="py-3 px-4 text-sm text-gray-600">{student.department}</td>
                      <td className="py-3 px-4 text-sm text-gray-600">{student.clearedDate}</td>
                      <td className="py-3 px-4">
                        <Button variant="secondary" onClick={() => toast.success('PDF downloaded')}>
                          <Download className="w-4 h-4 mr-2 inline" />
                          Download PDF
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </main>

      <Modal
        isOpen={showPdfModal}
        onClose={() => setShowPdfModal(false)}
        title="Final Clearance Certificate Preview"
      >
        {selectedStudent && (
          <div className="space-y-6">
            <div className="border-2 border-gray-300 rounded-lg p-8 bg-white">
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-gradient-to-br from-[#FCA311] to-[#E59410] rounded-2xl mx-auto mb-4 flex items-center justify-center shadow-lg">
                  <span className="text-2xl text-[#14213D] font-bold">JU</span>
                </div>
                <h2 className="text-2xl font-bold text-[#14213D]">JIMMA UNIVERSITY</h2>
                <p className="text-sm text-gray-600 mt-1 font-medium">Student Clearance Certificate</p>
              </div>

              <div className="space-y-4 mb-8">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600 font-medium">Student Name:</p>
                    <p className="font-bold text-[#14213D]">{selectedStudent.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 font-medium">Student ID:</p>
                    <p className="font-bold text-[#14213D]">{selectedStudent.studentId}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 font-medium">Department:</p>
                    <p className="font-bold text-[#14213D]">{selectedStudent.department}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 font-medium">Reason:</p>
                    <p className="font-bold text-[#14213D]">{selectedStudent.reason}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-2 mb-8">
                <h3 className="font-bold text-[#14213D] mb-4">Clearance Status:</h3>
                {[
                  'School/Department',
                  'Book Store Keeper',
                  'Librarian',
                  'Food Service',
                  'Housing',
                  'Store Keeper',
                  'University Police',
                  'Registrar'
                ].map((office, index) => (
                  <div key={index} className="flex justify-between items-center py-2 border-b">
                    <span className="text-sm">{office}</span>
                    <span className="text-sm text-[#0E9F6E]">✓ Cleared - {selectedStudent.clearedDate}</span>
                  </div>
                ))}
              </div>

              <div className="border-t-2 border-[#14213D] pt-6 mt-8">
                <div className="flex justify-between items-end">
                  <div>
                    <p className="text-sm text-gray-600 font-medium">Date:</p>
                    <p className="font-bold text-[#14213D]">{selectedStudent.clearedDate}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600 mb-2 font-medium">Registrar Signature</p>
                    <div className="border-t-2 border-[#14213D] w-48 pt-1">
                      <p className="text-xs text-[#FCA311] font-bold">Digital Stamp</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-3 justify-end">
              <Button variant="secondary" onClick={() => setShowPdfModal(false)}>
                Cancel
              </Button>
              <Button variant="primary" onClick={handleDownloadPdf}>
                <Download className="w-4 h-4 mr-2 inline" />
                Download PDF
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
