import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import AdminDashboard from './AdminDashboard';
import MemberDashboard from './MemberDashboard';

const Dashboard = () => {
  const { isAdmin } = useAuth();

  return (
    <div>
      {isAdmin ? <AdminDashboard /> : <MemberDashboard />}
    </div>
  );
};

export default Dashboard;