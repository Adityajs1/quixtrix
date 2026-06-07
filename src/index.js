import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.js";
import { MathJaxContext } from "better-react-mathjax";
import { Provider } from "react-redux";
import { store } from "./store/store";

const config = {
  tex: { inlineMath: [["\\(", "\\)"]], displayMath: [["\\[", "\\]"]] }
};
const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <Provider store={store}>
      <MathJaxContext version={3} config={config}>
        <App />
      </MathJaxContext>
    </Provider>
  </React.StrictMode>
);
