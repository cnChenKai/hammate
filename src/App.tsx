// 底部 Tab 导航 + 页面切换

import { useState } from 'react';
import BottomNav from './components/BottomNav';
import PracticePage from './pages/PracticePage';
import ExamPage from './pages/ExamPage';
import BandsPage from './pages/BandsPage';
import GuidesPage from './pages/GuidesPage';
import LogbookPage from './pages/LogbookPage';

type TabId = 'practice' | 'exam' | 'bands' | 'guides' | 'logbook';

function App() {
  const [activeTab, setActiveTab] = useState<TabId>('practice');

  const renderPage = () => {
    switch (activeTab) {
      case 'practice':
        return <PracticePage />;
      case 'exam':
        return <ExamPage />;
      case 'bands':
        return <BandsPage />;
      case 'guides':
        return <GuidesPage />;
      case 'logbook':
        return <LogbookPage />;
      default:
        return <PracticePage />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* 移动端优先，桌面端居中窄栏（最大宽度 480px） */}
      <div className="flex-1 w-full max-w-[480px] mx-auto bg-white flex flex-col">
        {/* 页面内容区，底部留出导航栏空间 */}
        <main className="flex-1 overflow-y-auto pb-16">
          {renderPage()}
        </main>

        {/* 底部导航栏 */}
        <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
      </div>
    </div>
  );
}

export default App;
