import type { CSSProperties } from "react";

const step = (index: number) => ({ "--i": index }) as CSSProperties;

/** A heading whose letters move one by one. Screen readers get the whole text. */
export function LetterHeading({ children: text }: { children: string }) {
  let index = 0;
  return (
    <h2 aria-label={text}>
      {text.split(" ").map((word, order) => (
        <span key={order} aria-hidden="true">
          {order > 0 && " "}
          <span className="word">{[...word].map((letter, i) => <i key={i} style={step(index++)}>{letter}</i>)}</span>
        </span>
      ))}
    </h2>
  );
}

/** Text whose words appear one by one. */
export function Words({ children: text }: { children: string }) {
  return text.split(" ").map((word, index) => (
    <span key={index}>{index > 0 && " "}<i className="w" style={step(index)}>{word}</i></span>
  ));
}
