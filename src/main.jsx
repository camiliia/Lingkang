import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./styles/app.css";

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error) {
    console.error("Lingkang app render error:", error);
  }

  render() {
    if (this.state.error) {
      return (
        <main className="app-shell">
          <section className="panel">
            <div className="section-head">
              <h2>页面加载异常</h2>
              <span>已拦截</span>
            </div>
            <p className="error-copy">
              前端运行时出现异常，请刷新页面。错误信息：{this.state.error.message}
            </p>
          </section>
        </main>
      );
    }

    return this.props.children;
  }
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  </React.StrictMode>,
);
