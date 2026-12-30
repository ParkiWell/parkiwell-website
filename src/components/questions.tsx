import type { ReactNode } from "react";
import { Plus } from "@/components/icons";

export type Question = { question: string; answer: ReactNode };

/** A list of questions that open in place, with no script. */
export function Questions({ items }: { items: readonly Question[] }) {
  return (
    <div className="questions">
      {items.map(({ question, answer }) => (
        <details key={question} className="question">
          <summary>
            {question}
            <Plus />
          </summary>
          <div className="question__answer">{answer}</div>
        </details>
      ))}
    </div>
  );
}
