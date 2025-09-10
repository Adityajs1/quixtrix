import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.js";
import { MathJaxContext } from "better-react-mathjax";

const config = {
  tex: { inlineMath: [["\\(", "\\)"]], displayMath: [["\\[", "\\]"]] }
};
const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <MathJaxContext version={3} config={config}>
      <App />
      </MathJaxContext>
  </React.StrictMode>
);
