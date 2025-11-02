import { MathJax } from "better-react-mathjax";

export function renderQuestion(text) {
  if (!text) return null;

  const parts = text.split(/(\s+)/);

  return parts.map((part, i) => {
    const isMath =
      /\\[a-zA-Z]+|[=^_{}0-9+\-*/<>]|^\d+(\.\d+)?$/.test(part.trim());

    if (isMath) {
      return (
        <MathJax inline dynamic key={i}>
          {"\\(" + part + "\\)"}
        </MathJax>
      );
    }

    return <span key={i}>{part}</span>;
  });
}
