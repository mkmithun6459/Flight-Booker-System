import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { Toaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/context/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import Navbar from "@/components/Navbar";
import AdminSidebar from "@/components/AdminSidebar";

import Home from "@/pages/Home";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Search from "@/pages/Search";
import FlightDetail from "@/pages/FlightDetail";
import BookingForm from "@/pages/BookingForm";
import Payment from "@/pages/Payment";
import Confirmation from "@/pages/Confirmation";
import MyBookings from "@/pages/MyBookings";
import Profile from "@/pages/Profile";

import AdminDashboard from "@/pages/admin/Dashboard";
import AdminFlights from "@/pages/admin/Flights";
import FlightForm from "@/pages/admin/FlightForm";
import AdminAircraft from "@/pages/admin/Aircraft";
import AdminAirports from "@/pages/admin/Airports";
import AdminUsers from "@/pages/admin/Users";
import AdminReports from "@/pages/admin/Reports";

import { setAuthTokenGetter } from "@workspace/api-client-react";
import { getToken } from "@/lib/auth";
import { useLocation } from "wouter";

// Configure the generated API client to attach JWT tokens automatically
setAuthTokenGetter(() => getToken());

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
    },
  },
});

function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute adminOnly>
      <div className="flex min-h-screen">
        <AdminSidebar />
        <main className="flex-1 p-6 overflow-auto bg-background">{children}</main>
      </div>
    </ProtectedRoute>
  );
}

function MainLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const isAuthPage = location === "/login" || location === "/register";
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      {!isAuthPage && <Navbar />}
      <main className="flex-1">{children}</main>
      {!isAuthPage && (
        <footer className="border-t border-border py-6 text-center text-xs text-muted-foreground">
          SkyBook Airline Reservation System &copy; {new Date().getFullYear()}
        </footer>
      )}
    </div>
  );
}

function NotFound() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center">
      <h1 className="text-4xl font-bold mb-2">404</h1>
      <p className="text-muted-foreground mb-4">Page not found</p>
      <a href="/" className="text-primary hover:underline text-sm">Back to Home</a>
    </div>
  );
}

function Router() {
  const [location] = useLocation();
  const isAdmin = location.startsWith("/admin");

  if (isAdmin) {
    return (
      <Switch>
        <Route path="/admin" component={() => <AdminLayout><AdminDashboard /></AdminLayout>} />
        <Route path="/admin/flights/new" component={() => <AdminLayout><FlightForm /></AdminLayout>} />
        <Route path="/admin/flights/:id/edit" component={() => <AdminLayout><FlightForm /></AdminLayout>} />
        <Route path="/admin/flights" component={() => <AdminLayout><AdminFlights /></AdminLayout>} />
        <Route path="/admin/aircraft" component={() => <AdminLayout><AdminAircraft /></AdminLayout>} />
        <Route path="/admin/airports" component={() => <AdminLayout><AdminAirports /></AdminLayout>} />
        <Route path="/admin/users" component={() => <AdminLayout><AdminUsers /></AdminLayout>} />
        <Route path="/admin/reports" component={() => <AdminLayout><AdminReports /></AdminLayout>} />
      </Switch>
    );
  }

  return (
    <MainLayout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/login" component={Login} />
        <Route path="/register" component={Register} />
        <Route path="/search" component={Search} />
        <Route path="/flights/:id" component={FlightDetail} />
        <Route
          path="/book/:flightId/:seatId"
          component={() => <ProtectedRoute><BookingForm /></ProtectedRoute>}
        />
        <Route
          path="/payment/:bookingId"
          component={() => <ProtectedRoute><Payment /></ProtectedRoute>}
        />
        <Route
          path="/confirmation/:bookingId"
          component={() => <ProtectedRoute><Confirmation /></ProtectedRoute>}
        />
        <Route
          path="/my-bookings"
          component={() => <ProtectedRoute><MyBookings /></ProtectedRoute>}
        />
        <Route
          path="/profile"
          component={() => <ProtectedRoute><Profile /></ProtectedRoute>}
        />
        <Route component={NotFound} />
      </Switch>
    </MainLayout>
  );
}

function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <AuthProvider>
            <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
              <Router />
            </WouterRouter>
          </AuthProvider>
        </TooltipProvider>
      </QueryClientProvider>
      <Toaster position="top-right" richColors />
    </ThemeProvider>
  );
}

export default App;
