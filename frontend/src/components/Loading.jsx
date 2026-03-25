import React from 'react'

function Loading({ message = 'Loading...', fullScreen = false }) {
  const containerClassName = fullScreen
    ? 'fixed inset-0 flex items-center justify-center bg-black/50 z-50'
    : 'flex items-center justify-center py-12'

  return (
    <div className={containerClassName}>
      <div className="flex flex-col items-center gap-4">
        {/* Spinner Animation */}
        <style>
          {`
            @keyframes spin {
              from { transform: rotate(0deg); }
              to { transform: rotate(360deg); }
            }
            .spinner {
              animation: spin 1s linear infinite;
            }
          `}
        </style>

        <div className="spinner">
          <svg
            className="w-12 h-12 text-primary"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="none"
              stroke="currentColor"
              strokeWidth="4"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        </div>

        {message && (
          <p className="text-on-surface-variant font-medium text-sm">{message}</p>
        )}
      </div>
    </div>
  )
}

export default Loading
