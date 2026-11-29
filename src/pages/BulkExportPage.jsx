import { FileDown, FileImage, File } from 'lucide-react';

export default function BulkExportPage() {
  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Bulk Export</h2>
        <p className="text-sm text-gray-500 mt-1">
          Generate and download ID cards as PDF or PNG for all employees.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="bg-red-50 p-2.5 rounded-lg">
              <File size={20} className="text-red-600" />
            </div>
            <h3 className="font-semibold text-gray-900">Export as PDF</h3>
          </div>
          <p className="text-sm text-gray-500 mb-4">
            Generate a single PDF file with all employee ID cards at CR80 print-ready dimensions.
          </p>
          <button
            disabled
            className="w-full px-4 py-2.5 bg-gray-100 text-gray-400 rounded-lg text-sm font-medium cursor-not-allowed"
          >
            No employees to export
          </button>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="bg-blue-50 p-2.5 rounded-lg">
              <FileImage size={20} className="text-blue-600" />
            </div>
            <h3 className="font-semibold text-gray-900">Export as PNG</h3>
          </div>
          <p className="text-sm text-gray-500 mb-4">
            Download individual card images as high-resolution PNG files.
          </p>
          <button
            disabled
            className="w-full px-4 py-2.5 bg-gray-100 text-gray-400 rounded-lg text-sm font-medium cursor-not-allowed"
          >
            No employees to export
          </button>
        </div>
      </div>
    </div>
  );
}
