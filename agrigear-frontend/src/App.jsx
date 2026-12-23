import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import { Home, Search } from 'lucide-react';
import { AuthProvider, useAuth } from './hooks/useAuth';

const Landing = lazy(() => import('./pages/Landing'));
const Login = lazy(() => import('./pages/Auth/Login'));
const Register = lazy(() => import('./pages/Auth/Register'));
const ForgotPassword = lazy(() => import('./pages/Auth/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/Auth/ResetPassword'));

const FarmerLayout = lazy(() => import('./pages/Farmer/FarmerLayout'));
const FarmerDashboard = lazy(() => import('./pages/Farmer/Dashboard'));
const FarmerBrowse = lazy(() => import('./pages/Farmer/BrowseEquipment'));
const FarmerEquipmentDetails = lazy(() => import('./pages/Farmer/EquipmentDetails'));
const FarmerActiveRentals = lazy(() => import('./pages/Farmer/ActiveRentals'));
const FarmerRentalHistory = lazy(() => import('./pages/Farmer/RentalHistory'));
const FarmerProfile = lazy(() => import('./pages/Farmer/Profile'));

const OwnerLayout = lazy(() => import('./pages/Owner/OwnerLayout'));
const OwnerDashboard = lazy(() => import('./pages/Owner/Dashboard'));
const AddEquipment = lazy(() => import('./pages/Owner/AddEquipment'));
const MyEquipments = lazy(() => import('./pages/Owner/MyEquipments'));
const RentalRequests = lazy(() => import('./pages/Owner/RentalRequests'));
const ActiveRentals = lazy(() => import('./pages/Owner/ActiveRentals'));
const Earnings = lazy(() => import('./pages/Owner/Earnings'));
const Profile = lazy(() => import('./pages/Owner/Profile'));
const OwnerRentalHistory = lazy(() => import('./pages/Owner/RentalHistory'));

const AdminLayout = lazy(() => import('./pages/Admin/AdminLayout'));
const AdminDashboard = lazy(() => import('./pages/Admin/Dashboard'));
const UserApprovals = lazy(() => import('./pages/Admin/UserApprovals'));
const EquipmentApprovals = lazy(() => import('./pages/Admin/EquipmentApprovals'));
const RentalMonitoring = lazy(() => import('./pages/Admin/RentalMonitoring'));
const ReportsAnalytics = lazy(() => import('./pages/Admin/ReportsAnalytics'));
const AdminSupport = lazy(() => import('./pages/Support/AdminSupport'));

const UserSupport = lazy(() => import('./pages/Support/UserSupport'));

const RouteLoading = () => (
    <div className="min-h-[100dvh] flex items-center justify-center" role="status" aria-label="Loading page">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-nature-600" />
    </div>
);

const ProtectedRoute = ({ children, allowedRoles }) => {
    const { user, loading } = useAuth();

    if (loading) return <RouteLoading />;
    if (!user) return <Navigate to="/login" replace />;
    if (allowedRoles && !allowedRoles.includes(user.role)) {
        if (user.role === 'farmer') return <Navigate to="/farmer" replace />;
        if (user.role === 'owner') return <Navigate to="/owner" replace />;
        if (user.role === 'admin') return <Navigate to="/admin" replace />;
        return <Navigate to="/" replace />;
    }

    return children;
};

const NotFound = () => (
    <main className="min-h-[100dvh] bg-earth-50 px-4 py-16 flex items-center justify-center">
        <div className="max-w-lg w-full text-center bg-white rounded-3xl border border-gray-100 shadow-xl p-8 sm:p-12">
            <div className="mx-auto mb-6 w-16 h-16 rounded-2xl bg-nature-50 text-nature-700 flex items-center justify-center">
                <Search size={30} aria-hidden="true" />
            </div>
            <p className="text-sm font-black tracking-[0.2em] text-nature-700 uppercase">Page not found</p>
            <h1 className="mt-3 text-3xl sm:text-4xl font-black text-gray-900">We can’t find that page</h1>
            <p className="mt-3 text-gray-600">The link may be out of date, or the address may have a typo.</p>
            <Link to="/" className="btn-primary mt-8 gap-2"><Home size={18} aria-hidden="true" /> Go to home</Link>
        </div>
    </main>
);

function AppRoutes() {
    return (
        <Suspense fallback={<RouteLoading />}>
        <Routes>
            <Route path="/" element={<Landing />} />

            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            <Route path="/farmer" element={<ProtectedRoute allowedRoles={['farmer']}><FarmerLayout /></ProtectedRoute>}>
                <Route index element={<FarmerDashboard />} />
                <Route path="browse" element={<FarmerBrowse />} />
                <Route path="equipment/:id" element={<FarmerEquipmentDetails />} />
                <Route path="active-rentals" element={<FarmerActiveRentals />} />
                <Route path="history" element={<FarmerRentalHistory />} />
                <Route path="profile" element={<FarmerProfile />} />
                <Route path="support" element={<UserSupport />} />
            </Route>

            <Route path="/owner" element={<ProtectedRoute allowedRoles={['owner']}><OwnerLayout /></ProtectedRoute>}>
                <Route index element={<OwnerDashboard />} />
                <Route path="add" element={<AddEquipment />} />
                <Route path="equipments" element={<MyEquipments />} />
                <Route path="requests" element={<RentalRequests />} />
                <Route path="active-rentals" element={<ActiveRentals />} />
                <Route path="earnings" element={<Earnings />} />
                <Route path="history" element={<OwnerRentalHistory />} />
                <Route path="profile" element={<Profile />} />
                <Route path="support" element={<UserSupport />} />
            </Route>

            <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><AdminLayout /></ProtectedRoute>}>
                <Route index element={<AdminDashboard />} />
                <Route path="farmers" element={<UserApprovals type="farmers" />} />
                <Route path="owners" element={<UserApprovals type="owners" />} />
                <Route path="equipment" element={<EquipmentApprovals />} />
                <Route path="support" element={<AdminSupport />} />
                <Route path="rentals" element={<RentalMonitoring />} />
                <Route path="reports" element={<ReportsAnalytics />} />
            </Route>

            <Route path="*" element={<NotFound />} />
        </Routes>
        </Suspense>
    );
}

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
                    <AppRoutes />

                </div>
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;
