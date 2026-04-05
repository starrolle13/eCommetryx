import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import ProtectedRoute from "./components/ProtectedRoute";

// Public pages
import Home from "./pages/Home";
import Features from "./pages/Features";
import Pricing from "./pages/Pricing";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Login from "./pages/Login";
import Signup from "./pages/Signup";

// App pages (protected)
import Dashboard from "./pages/app/Dashboard";
import WalmartPage from "./pages/app/Walmart";
import Orders from "./pages/app/Orders";
import Expenses from "./pages/app/Expenses";
import Reports from "./pages/app/Reports";
import Exports from "./pages/app/Exports";
import Settings from "./pages/app/Settings";

function Router() {
  return (
    <Switch>
      {/* Public routes */}
      <Route path="/" component={Home} />
      <Route path="/features" component={Features} />
      <Route path="/pricing" component={Pricing} />
      <Route path="/about" component={About} />
      <Route path="/contact" component={Contact} />
      <Route path="/login" component={Login} />
      <Route path="/signup" component={Signup} />

      {/* Protected app routes */}
      <Route path="/app/dashboard">
        <ProtectedRoute><Dashboard /></ProtectedRoute>
      </Route>
      <Route path="/app/walmart">
        <ProtectedRoute><WalmartPage /></ProtectedRoute>
      </Route>
      <Route path="/app/orders">
        <ProtectedRoute><Orders /></ProtectedRoute>
      </Route>
      <Route path="/app/expenses">
        <ProtectedRoute><Expenses /></ProtectedRoute>
      </Route>
      <Route path="/app/reports">
        <ProtectedRoute><Reports /></ProtectedRoute>
      </Route>
      <Route path="/app/exports">
        <ProtectedRoute><Exports /></ProtectedRoute>
      </Route>
      <Route path="/app/settings">
        <ProtectedRoute><Settings /></ProtectedRoute>
      </Route>

      {/* 404 */}
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
