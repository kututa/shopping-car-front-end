import { useState } from 'react';
import AuthContext from './authContext.js';
import api from '../services/api';

function getInitialAuthState() {
    try {
        const storedToken = localStorage.getItem('shopcart_token');
        const storedUser = localStorage.getItem('shopcart_user');

        if (storedToken && storedUser) {
            return {
                token: storedToken,
                user: JSON.parse(storedUser),
            };
        }
    } catch (error) {
        console.error('Failed to restore authentication:', error);

        localStorage.removeItem('shopcart_token');
        localStorage.removeItem('shopcart_user');
    }

    return {
        token: null,
        user: null,
    };
}

export function AuthProvider({ children }) {
    const [auth, setAuth] = useState(getInitialAuthState);

    const saveAuthentication = (data) => {
        const { user, token } = data;

        localStorage.setItem('shopcart_token', token);
        localStorage.setItem('shopcart_user', JSON.stringify(user));

        setAuth({ user, token });
    };

    const register = async (userData) => {
        const response = await api.post('/auth/register', userData);

        saveAuthentication(response.data.data);

        return response.data;
    };

    const login = async (credentials) => {
        const response = await api.post('/auth/login', credentials);

        saveAuthentication(response.data.data);

        return response.data;
    };

    const logout = () => {
        localStorage.removeItem('shopcart_token');
        localStorage.removeItem('shopcart_user');

        setAuth({
            user: null,
            token: null,
        });
    };

    const value = {
        user: auth.user,
        token: auth.token,
        loading: false,
        isAuthenticated: Boolean(auth.token && auth.user),
        register,
        login,
        logout,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export default AuthProvider;