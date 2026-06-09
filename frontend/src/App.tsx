import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from '@/store/auth';
import { Layout } from '@/components/Layout';

// Auth
import Login from '@/pages/Login';
import Register from '@/pages/family/Register';

// Teacher pages
import TeacherDashboard from '@/pages/teacher/Dashboard';
import Requests from '@/pages/teacher/Requests';
import Auditions from '@/pages/teacher/Auditions';
import Schedule from '@/pages/teacher/Schedule';
import Reserve from '@/pages/teacher/Reserve';
import Rooms from '@/pages/teacher/Rooms';
import TeacherProfile from '@/pages/teacher/Profile';

// Family pages
import FamilyDashboard from '@/pages/family/Dashboard';
import Registration from '@/pages/family/Registration';
import FindTeacher from '@/pages/family/FindTeacher';
import MyRequest from '@/pages/family/MyRequest';
import FamilyAgenda from '@/pages/family/Agenda';

function RequireAuth({ children }: { children: React.ReactNode }) {
  const token = useAuthStore((s) => s.token);
  if (!token) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function RequireRole({ role, children }: { role: 'TEACHER' | 'FAMILY'; children: React.ReactNode }) {
  const user = useAuthStore((s) => s.user);
  if (!user) return <Navigate to="/login" replace />;
  if (role === 'TEACHER' && user.role !== 'TEACHER' && user.role !== 'ADMIN') {
    return <Navigate to="/family" replace />;
  }
  if (role === 'FAMILY' && user.role !== 'FAMILY' && user.role !== 'ADMIN') {
    return <Navigate to="/teacher" replace />;
  }
  return <>{children}</>;
}

export default function App() {
  const user = useAuthStore((s) => s.user);

  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={<Login />} />
      <Route path="/family/register" element={<Register />} />

      {/* Teacher routes */}
      <Route
        path="/teacher/*"
        element={
          <RequireAuth>
            <RequireRole role="TEACHER">
              <Layout>
                <Routes>
                  <Route path="/" element={<TeacherDashboard />} />
                  <Route path="/requests" element={<Requests />} />
                  <Route path="/auditions" element={<Auditions />} />
                  <Route path="/schedule" element={<Schedule />} />
                  <Route path="/reserve" element={<Reserve />} />
                  <Route path="/rooms" element={<Rooms />} />
                  <Route path="/profile" element={<TeacherProfile />} />
                </Routes>
              </Layout>
            </RequireRole>
          </RequireAuth>
        }
      />

      {/* Family routes */}
      <Route
        path="/family/*"
        element={
          <RequireAuth>
            <RequireRole role="FAMILY">
              <Layout>
                <Routes>
                  <Route path="/" element={<FamilyDashboard />} />
                  <Route path="/registration" element={<Registration />} />
                  <Route path="/find-teacher" element={<FindTeacher />} />
                  <Route path="/my-request" element={<MyRequest />} />
                  <Route path="/agenda" element={<FamilyAgenda />} />
                </Routes>
              </Layout>
            </RequireRole>
          </RequireAuth>
        }
      />

      {/* Root redirect */}
      <Route
        path="/"
        element={
          user
            ? <Navigate to={user.role === 'FAMILY' ? '/family' : '/teacher'} replace />
            : <Navigate to="/login" replace />
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
