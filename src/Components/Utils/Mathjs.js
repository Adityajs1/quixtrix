import { MathJax } from "better-react-mathjax";

export function renderQuestion(text) {
  const parts = text.split(/(\s+)/);

  return parts.map((part, i) => {
    if (/[=^θ0-9+*/-]/.test(part)) {
      return (
        <MathJax inline key={i}>
          {"\\(" + part + "\\)"}
        </MathJax>
      );
    }
    return <span key={i}>{part}</span>;
  });
}