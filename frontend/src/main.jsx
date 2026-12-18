import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import App from "./App";

import "./styles/variables.css";
import "./styles/global.css";
import "./styles/layout.css";
import "./styles/responsive.css";

import { Toaster } from "sonner";

ReactDOM.createRoot(document.getElementById("root")).render(

    <BrowserRouter>
      <App />
      <Toaster position="top-right" richColors />
    </BrowserRouter>
);