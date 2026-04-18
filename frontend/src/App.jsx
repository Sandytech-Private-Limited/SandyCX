import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/layout/Layout';
import InboxPage from './components/inbox/InboxPage';
import DashboardPage from './components/dashboard/DashboardPage';
import ChatWidgetDemo from './components/chat/ChatWidgetDemo';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Navigate to="/inbox" replace />} />
        <Route path="inbox" element={<InboxPage />} />
        <Route path="dashboard" element={<DashboardPage />} />
      </Route>
      <Route path="/widget" element={<ChatWidgetDemo />} />
    </Routes>
  );
}
