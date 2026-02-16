
import React from 'react';

const LoadingOverlay: React.FC = () => {
  return (
    <div className="py-12 flex flex-col items-center justify-center space-y-4">
      <div className="relative">
        <div className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
        <div className="absolute inset-0 flex items-center justify-center">
           <i className="fa-solid fa-book-medical text-indigo-600"></i>
        </div>
      </div>
      <div className="text-center">
        <h3 className="text-lg font-medium text-gray-800">最新の知見を検索中...</h3>
        <p className="text-sm text-gray-500">ガイドラインと文献を照らし合わせています</p>
      </div>
    </div>
  );
};

export default LoadingOverlay;
