import React, { createContext, useState, useEffect, useContext } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { auth, googleProvider } from '../firebase';
import apiClient from '../services/api';

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
 const [currentUser, setCurrentUser] = useState(null);
 const [loading, setLoading] = useState(true);
 const [appUser, setAppUser] = useState(null);

 useEffect(() => {
   const unsubscribe = onAuthStateChanged(auth, async (user) => {
     setCurrentUser(user);
     if (user) {
       try {
         const response = await apiClient.get('/users/me');
         setAppUser(response.data);
       } catch (error) { setAppUser(null); }
     } else {
       setAppUser(null);
     }
     setLoading(false);
   });
   return unsubscribe;
 }, []);

 const login = () => signInWithPopup(auth, googleProvider);
 const logout = () => signOut(auth);
 const refreshAppUser = async () => {
    if (auth.currentUser) {
       const response = await apiClient.get('/users/me');
       setAppUser(response.data);
    }
 }
 const value = { currentUser, appUser, loading, login, logout, refreshAppUser };
 return <AuthContext.Provider value={value}>{!loading && children}</AuthContext.Provider>;
};
