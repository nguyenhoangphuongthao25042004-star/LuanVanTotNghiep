import './index.css'
import App from './App.tsx'
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./context/xacthuccontext";
import "antd/dist/reset.css";
import ReactDOM from "react-dom/client";
import '@fontsource/roboto/300.css';
import '@fontsource/roboto/400.css';
import '@fontsource/roboto/500.css';
import '@fontsource/roboto/700.css';
import "nprogress/nprogress.css";
import ThanhTienTrinh from "./components/thanhtientrinh";
import "./styles/nprogress.css";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

// Dùng chung cho toàn app; các module cũ không dùng React Query nên không bị ảnh hưởng.
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

ReactDOM.createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ThanhTienTrinh />
        <App />
      </AuthProvider>
    </QueryClientProvider>
  </BrowserRouter>
);