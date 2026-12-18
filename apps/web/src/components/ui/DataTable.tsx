import React from 'react';

interface DataTableProps {
  columns: string[];
  rows: Record<string, any>[];
  showRowIndex?: boolean;
  emptyMessage?: string;
  maxHeightClass?: string;
}

export const DataTable: React.FC<DataTableProps> = ({
  columns,
  rows,
  showRowIndex = false,
  emptyMessage = 'No records available to display.',
  maxHeightClass = 'max-h-80',
}) => {
  if (rows.length === 0 || columns.length === 0) {
    return <div className="p-8 text-center text-xs text-slate-400">{emptyMessage}</div>;
  }

  return (
    <div className={`overflow-x-auto ${maxHeightClass} overflow-y-auto rounded-2xl border border-slate-800`}>
      <table className="w-full text-left text-xs text-slate-300">
        <thead className="bg-[#0A0C14] text-slate-400 font-bold border-b border-slate-800 uppercase text-[10px] tracking-wider sticky top-0">
          <tr>
            {showRowIndex && <th className="p-3 w-10">#</th>}
            {columns.map((col, idx) => (
              <th key={idx} className="p-3 whitespace-nowrap">
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800">
          {rows.map((row, rIdx) => (
            <tr key={rIdx} className="hover:bg-slate-800/40 transition-colors">
              {showRowIndex && (
                <td className="p-3 font-mono text-[10px] text-slate-500">{rIdx + 1}</td>
              )}
              {columns.map((col, cIdx) => (
                <td key={cIdx} className="p-3 font-medium text-slate-200 whitespace-nowrap">
                  {String(row[col] ?? '-')}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
