
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { CustomerList } from './modules/customer/pages/CustomerList';
import { CustomerDetail } from './modules/customer/pages/CustomerDetail';
import { PipelinePage } from './modules/pipeline/pages/PipelinePage';
import { QuotationWizard } from './modules/quotation/pages/QuotationWizard';
import { CampaignList } from './modules/campaign/pages/CampaignList';
import { CampaignDetail } from './modules/campaign/pages/CampaignDetail';
import { SurveyFillForm } from './modules/survey/pages/SurveyFillForm';
import { SlaRulesConfig } from './modules/settings/pages/SlaRulesConfig';
import { NotificationPreferences } from './modules/settings/pages/NotificationPreferences';
import { ReportsPage } from './pages/ReportsPage';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Layout } from './components/Layout';

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/customers" element={<CustomerList />} />
              <Route path="/customers/:id" element={<CustomerDetail />} />
              <Route path="/pipeline" element={<PipelinePage />} />
              <Route path="/quotations/create" element={<QuotationWizard />} />
              <Route path="/campaigns" element={<CampaignList />} />
              <Route path="/campaigns/:id" element={<CampaignDetail />} />
              <Route path="/surveys/:id/fill" element={<SurveyFillForm />} />
              <Route path="/settings/sla" element={<SlaRulesConfig />} />
              <Route path="/settings/notifications" element={<NotificationPreferences />} />
              <Route path="/reports" element={<ReportsPage />} />
              {/* Add more protected routes here */}
            </Route>
          </Route>
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </QueryClientProvider>
  );
}

export default App;
