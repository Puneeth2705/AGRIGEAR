import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('access_token') || null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (token) {
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            fetchProfile();
        } else {
            setLoading(false);
        }
    }, [token]);

    const fetchProfile = async () => {
        try {
            const res = await axios.get('/api/user/profile');
            setUser(res.data);
        } catch (error) {
            console.error("Error fetching profile", error);
            logout();
        } finally {
            setLoading(false);
        }
    };

    const login = async (email, password) => {
        try {
            const res = await axios.post('/api/auth/login', { email, password });
            setToken(res.data.access_token);
            localStorage.setItem('access_token', res.data.access_token);
            localStorage.setItem('refresh_token', res.data.refresh_token);
            axios.defaults.headers.common['Authorization'] = `Bearer ${res.data.access_token}`;
            setUser(res.data.user);
            return res.data;
        } catch (error) {
            throw error.response?.data || { error: 'Login failed' };
        }
    };

    const register = async (formData) => {
        try {
            const res = await axios.post('/api/auth/register', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            return res.data;
        } catch (error) {
            throw error.response?.data || { error: 'Registration failed' };
        }
    };

    const reuploadDocuments = async (formData) => {
        try {
            const res = await axios.post('/api/auth/reupload-documents', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            await fetchProfile();
            return res.data;
        } catch (error) {
            throw error.response?.data || { error: 'Document re-upload failed' };
        }
    };

    const verifyResetUser = async (email, phone) => {
        try {
            const res = await axios.post('/api/auth/verify-reset-user', { email, phone });
            return res.data;
        } catch (error) {
            throw error.response?.data || { error: 'Verification failed' };
        }
    };

    const resetPassword = async (email, phone, newPassword) => {
        try {
            const res = await axios.post('/api/auth/reset-password', { email, phone, new_password: newPassword });
            return res.data;
        } catch (error) {
            throw error.response?.data || { error: 'Password reset failed' };
        }
    };

    const updateProfile = async (formData) => {
        try {
            const res = await axios.put('/api/user/profile', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            await fetchProfile(); 
            return res.data;
        } catch (error) {
            throw error.response?.data || { error: 'Profile update failed' };
        }
    };

    const changePassword = async (currentPassword, newPassword, confirmPassword) => {
        try {
            const res = await axios.post('/api/user/change-password', {
                current_password: currentPassword,
                new_password: newPassword,
                confirm_password: confirmPassword
            });
            return res.data;
        } catch (error) {
            throw error.response?.data || { error: 'Password change failed' };
        }
    };

    const logout = () => {
        setToken(null);
        setUser(null);
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        delete axios.defaults.headers.common['Authorization'];
    };

    const value = {
        user,
        token,
        loading,
        login,
        register,
        reuploadDocuments,
        verifyResetUser,
        resetPassword,
        updateProfile,
        changePassword,
        logout,
        setUser,
        fetchProfile
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    return useContext(AuthContext);
};
