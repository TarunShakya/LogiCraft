import React from "react"
import ReactDOM from "react-dom/client"
import App from "./App.jsx"
import "./index.css"
import { AuthProvider } from "./context/AuthContext"
import { SearchProvider } from "./context/SearchContext" // <-- ADD

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AuthProvider>
      <SearchProvider> {/* <-- ADD */}
        <App />
      </SearchProvider>
    </AuthProvider>
  </React.StrictMode>
)