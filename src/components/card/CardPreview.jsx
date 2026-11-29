import { useState } from 'react';
import { RotateCw, ZoomIn, ZoomOut, Maximize2, Grid } from 'lucide-react';
import CardFront from './CardFront';
import CardBack from './CardBack';
import { CARD_WIDTH_MM, CARD_HEIGHT_MM } from '../../utils/constants';

export default function CardPreview({
  employee,
  defaultZoom = 1,
  defaultShowGuides = false,
}) {
  const [viewMode, setViewMode] = useState('both'); // 'both' | 'front' | 'back'
  const [zoom, setZoom] = useState(defaultZoom);
  const [showGuides, setShowGuides] = useState(defaultShowGuides);

  const cardWidthPx = Math.round(460 * zoom);

  return (
    <div className="space-y-4">
      {/* Preview Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-gray-50 px-4 py-2.5 rounded-lg border border-gray-200">
        {/* Side Toggle */}
        <div className="inline-flex rounded-lg bg-white border border-gray-200 p-0.5">
          {[
            { id: 'both', label: 'Front & Back' },
            { id: 'front', label: 'Front Only' },
            { id: 'back', label: 'Back Only' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setViewMode(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                viewMode === tab.id
                  ? 'bg-primary-600 text-white'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Dimensions Badge + Zoom + Guides */}
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono text-gray-500 bg-white px-2.5 py-1 rounded border border-gray-200 hidden sm:inline-block">
            CR80: {CARD_WIDTH_MM} × {CARD_HEIGHT_MM} mm
          </span>

          <button
            type="button"
            onClick={() => setShowGuides((v) => !v)}
            title="Toggle field alignment guides"
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              showGuides
                ? 'bg-amber-50 text-amber-700 border-amber-300'
                : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-100'
            }`}
          >
            <Grid size={14} />
            Guides
          </button>

          <div className="inline-flex items-center gap-1 bg-white border border-gray-200 rounded-lg px-1.5 py-1">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.15).toFixed(2)))}
              className="p-1 text-gray-600 hover:text-gray-900 rounded"
              title="Zoom out"
            >
              <ZoomOut size={14} />
            </button>
            <span className="text-xs font-medium text-gray-700 w-11 text-center">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.5, +(z + 0.15).toFixed(2)))}
              className="p-1 text-gray-600 hover:text-gray-900 rounded"
              title="Zoom in"
            >
              <ZoomIn size={14} />
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              className="p-1 text-gray-500 hover:text-gray-900 rounded"
              title="Reset zoom"
            >
              <Maximize2 size={13} />
            </button>
          </div>
        </div>
      </div>

      {/* Card Canvas Area */}
      <div className="bg-gray-100/80 border border-gray-200 rounded-xl p-6 overflow-x-auto">
        <div
          className={`flex flex-wrap items-start justify-center gap-8 mx-auto`}
        >
          {(viewMode === 'both' || viewMode === 'front') && (
            <div style={{ width: `${cardWidthPx}px`, maxWidth: '100%' }} className="space-y-2">
              <div className="flex items-center justify-between text-xs font-medium text-gray-500 px-1">
                <span>FRONT SIDE</span>
                <span>85.6 × 54 mm</span>
              </div>
              <CardFront employee={employee} showGuides={showGuides} />
            </div>
          )}

          {(viewMode === 'both' || viewMode === 'back') && (
            <div style={{ width: `${cardWidthPx}px`, maxWidth: '100%' }} className="space-y-2">
              <div className="flex items-center justify-between text-xs font-medium text-gray-500 px-1">
                <span>BACK SIDE</span>
                <span>85.6 × 54 mm</span>
              </div>
              <CardBack employee={employee} showGuides={showGuides} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

