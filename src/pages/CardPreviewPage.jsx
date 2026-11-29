import { Eye, ChevronLeft, ChevronRight } from 'lucide-react';

export default function CardPreviewPage() {
  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Card Preview</h2>
        <p className="text-sm text-gray-500 mt-1">
          Preview front and back of employee ID cards before exporting.
        </p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-8 shadow-sm">
        <div className="text-center py-16 text-gray-400">
          <Eye size={48} className="mx-auto mb-4 opacity-50" />
          <p className="font-medium text-lg">No employees to preview</p>
          <p className="text-sm mt-2">
            Add employee records first, then come back to preview their ID cards.
          </p>
        </div>
      </div>
    </div>
  );
}
