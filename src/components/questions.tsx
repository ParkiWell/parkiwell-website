import type { ReactNode } from "react";
import { Plus } from "@/components/icons";

export type Question = {
  question: string;
  answer: ReactNode;
  /** Set for a question that other pages link to. */
  id?: string;
};

/**
 * A list of questions that open in place, with no script. `OpenAnswer` opens
 * the one that a link leads to.
 */
export function Questions({ items }: { items: readonly Question[] }) {
  return (
    <div className="questions">
      {items.map(({ question, answer, id }) => (
        <details key={question} id={id} className="question">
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
