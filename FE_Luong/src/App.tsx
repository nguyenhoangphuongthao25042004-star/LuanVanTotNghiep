import AppRoutes from "./routes/tuyenduong";
import { ThemeProvider } from "./context/giaodiencontext";
import "@fontsource/roboto/300.css";
import "@fontsource/roboto/400.css";
import "@fontsource/roboto/500.css";
import "@fontsource/roboto/700.css";
import "nprogress/nprogress.css";
import { Agentation } from "agentation";

function App() {
  return (
    <ThemeProvider>
      <AppRoutes />
      {import.meta.env.DEV && <Agentation />}
    </ThemeProvider>
  );
}

export default App;
