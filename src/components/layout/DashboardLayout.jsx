import React from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';

const DashboardLayout = () => {
  return (
    <div className="flex h-screen bg-cream-white dark:bg-dark-bg overflow-hidden relative">
      {/* Background ambient effects */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-leaf-green/10 dark:bg-leaf-green/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-wheat-yellow/10 dark:bg-wheat-yellow/5 rounded-full blur-[120px] pointer-events-none" />

      <Sidebar />
      
      <div className="flex-1 flex flex-col relative z-0">
        <Navbar />
        <main className="flex-1 overflow-y-auto p-6 scroll-smooth">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
