import React from 'react';

const StatusBadge = ({ status, className = '' }) => {
  const norm = (status || '').toLowerCase().trim();

  let bgClass = 'bg-[#E9E4F5] dark:bg-[#201A36] text-[#1565C0] dark:text-[#93C5FD] border-[#9C8FC7] dark:border-[#5B4B8A]/40';
  let dotColor = '#1565C0';
  let displayText = status;

  if (norm.includes('in stock') || norm === 'available' || norm === 'verified' || norm === 'delivered' || norm === 'completed') {
    bgClass = 'bg-[#EAF7EE] dark:bg-[#0D2818] text-[#1F7A4D] dark:text-[#6EE7B7] border-[#2E9E6B]/30 dark:border-[#2E9E6B]/40';
    dotColor = '#2E9E6B';
  } else if (norm.includes('low stock') || norm === 'pending' || norm === 'partially available' || norm === 'preparing' || norm === 'awaiting') {
    bgClass = 'bg-[#FEF6E8] dark:bg-[#2E1E05] text-[#B87408] dark:text-[#FCD34D] border-[#F5A623]/30 dark:border-[#F5A623]/40';
    dotColor = '#F5A623';
  } else if (norm.includes('out of stock') || norm === 'rejected' || norm === 'cancelled' || norm === 'suspended' || norm === 'failed') {
    bgClass = 'bg-[#FDF0EE] dark:bg-[#331111] text-[#9E2819] dark:text-[#FCA5A5] border-[#C9402F]/30 dark:border-[#C9402F]/40';
    dotColor = '#C9402F';
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${bgClass} ${className} transition-colors duration-200`}
    >
      <span
        className="w-2 h-2 rounded-full flex-shrink-0"
        style={{ backgroundColor: dotColor }}
      />
      {displayText}
    </span>
  );
};

export default StatusBadge;
