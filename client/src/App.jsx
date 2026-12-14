import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import AppShell from './components/layout/AppShell';
import ProtectedRoute from './components/common/ProtectedRoute';
import { UserRoleEnum } from './constants/enums';

import LoginPage from './pages/auth/LoginPage';
import ExploreEventsPage from './pages/public/ExploreEventsPage';
import EventDetailsCheckoutPage from './pages/public/EventDetailsCheckoutPage';
import MyTicketsPage from './pages/attendee/MyTicketsPage';
import OrganizerDashboardPage from './pages/organizer/OrganizerDashboardPage';
import EventFormPage from './pages/organizer/EventFormPage';
import EventTierManagerPage from './pages/organizer/EventTierManagerPage';
import GateScannerPage from './pages/scanner/GateScannerPage';
import ForbiddenPage from './pages/errors/ForbiddenPage';
import NotFoundPage from './pages/errors/NotFoundPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<LoginPage />} />

              <Route element={<AppShell />}>
                <Route path="/" element={<Navigate to="/events" replace />} />
                <Route path="/events" element={<ExploreEventsPage />} />
                <Route path="/events/:eventId" element={<EventDetailsCheckoutPage />} />

                {/* Attendee Routes */}
                <Route
                  path="/my-tickets"
                  element={
                    <ProtectedRoute allowedRoles={[UserRoleEnum.ATTENDEE, UserRoleEnum.ORGANIZER, UserRoleEnum.STAFF]}>
                      <MyTicketsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/my-tickets/:ticketId"
                  element={
                    <ProtectedRoute allowedRoles={[UserRoleEnum.ATTENDEE, UserRoleEnum.ORGANIZER, UserRoleEnum.STAFF]}>
                      <MyTicketsPage />
                    </ProtectedRoute>
                  }
                />

                {/* Organizer Routes */}
                <Route
                  path="/organizer/events"
                  element={
                    <ProtectedRoute allowedRoles={[UserRoleEnum.ORGANIZER]}>
                      <OrganizerDashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/organizer/events/new"
                  element={
                    <ProtectedRoute allowedRoles={[UserRoleEnum.ORGANIZER]}>
                      <EventFormPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/organizer/events/:eventId/edit"
                  element={
                    <ProtectedRoute allowedRoles={[UserRoleEnum.ORGANIZER]}>
                      <EventFormPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/organizer/events/:eventId"
                  element={
                    <ProtectedRoute allowedRoles={[UserRoleEnum.ORGANIZER]}>
                      <EventTierManagerPage />
                    </ProtectedRoute>
                  }
                />

                {/* Gate Staff Scanner Route */}
                <Route
                  path="/scanner"
                  element={
                    <ProtectedRoute allowedRoles={[UserRoleEnum.STAFF]}>
                      <GateScannerPage />
                    </ProtectedRoute>
                  }
                />

                <Route path="/403" element={<ForbiddenPage />} />
                <Route path="/404" element={<NotFoundPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Routes>
          </BrowserRouter>
          <Toaster richColors position="top-right" theme="dark" />
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

