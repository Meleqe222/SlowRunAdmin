import { Routes, Route, Navigate } from "react-router-dom";
import SignIn from "./SignIn";
import Dashboard from "./Dashboard";
import Settings from "./Settings";
import { useEffect, useState } from "react";
import supabase from "./supabaseClient";

export default function App() {
  const [session, setSession] = useState(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  return (
    <Routes>
      <Route path="/" element={session ? <Navigate to="/dashboard" /> : <SignIn />} />
      <Route path="/dashboard" element={session ? <Dashboard /> : <Navigate to="/" />} />
+     <Route path="/settings" element={session ? <Settings /> : <Navigate to="/" />} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
