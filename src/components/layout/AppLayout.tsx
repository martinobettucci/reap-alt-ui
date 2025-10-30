import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import SidebarNav from './SidebarNav';
import TopBar from './TopBar';
import ApiKeyModal from '../auth/ApiKeyModal';

const AppLayout: React.FC = () => {
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [isApiModalOpen, setApiModalOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <SidebarNav isOpen={isSidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex flex-1 flex-col">
        <TopBar
          onMenuClick={() => setSidebarOpen(true)}
          onManageApiKey={() => setApiModalOpen(true)}
        />
        <main className="flex-1 overflow-y-auto bg-slate-950 px-4 py-6 md:px-8">
          <Outlet context={{ openApiModal: () => setApiModalOpen(true) }} />
        </main>
      </div>
      <ApiKeyModal isOpen={isApiModalOpen} onClose={() => setApiModalOpen(false)} />
    </div>
  );
};

export default AppLayout;
