
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="bg-indigo-600 text-white shadow-lg py-4 px-6 sticky top-0 z-50">
      <div className="max-w-4xl mx-auto flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <i className="fa-solid fa-user-nurse text-2xl"></i>
          <h1 className="text-xl font-bold tracking-tight">NurseAssist</h1>
        </div>
        <div className="text-xs text-indigo-100 hidden sm:block">
          エビデンスに基づいた看護実践をサポート
        </div>
      </div>
    </header>
  );
};

export default Header;
