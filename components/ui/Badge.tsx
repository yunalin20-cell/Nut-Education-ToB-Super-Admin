import React from 'react';

export const Badge: React.FC<{ status: string }> = ({ status }) => {
  const styles: Record<string, string> = {
    active: 'bg-green-100 text-green-700 border-green-200',
    expired: 'bg-red-100 text-red-700 border-red-200',
    disabled: 'bg-slate-100 text-slate-700 border-slate-200',
    pending: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  };

  const labels: Record<string, string> = {
    active: '正常',
    expired: '已过期',
    disabled: '已禁用',
    pending: '待定',
  };

  const style = styles[status.toLowerCase()] || styles.disabled;
  const label = labels[status.toLowerCase()] || status;

  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${style}`}>
      {label}
    </span>
  );
};