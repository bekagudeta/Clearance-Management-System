interface StatusBadgeProps {
  status: 'approved' | 'pending' | 'rejected';
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  const styles = {
    approved: 'bg-[#0E9F6E] text-white',
    pending: 'bg-[#FF8A4C] text-white',
    rejected: 'bg-[#E02424] text-white',
  };

  const labels = {
    approved: '✅ Approved',
    pending: '⏳ Pending',
    rejected: '❌ Rejected',
  };

  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs ${styles[status]}`}>
      {labels[status]}
    </span>
  );
}
