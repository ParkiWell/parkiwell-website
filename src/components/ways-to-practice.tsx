const ways = ["Guided videos", "Motion Coach exercise", "Motion Coach routine"];

const summaries = [
  "Follow a movement or speech video.",
  "Do one exercise with a guide on screen.",
  "Do several exercises with rests, in about 3 to 5 minutes.",
];

/** Short answers, so that three of them can be compared at a glance. */
const comparison = [
  {
    question: "Camera",
    answers: ["Not needed", "Optional", "Needed"],
  },
  {
    question: "Feedback",
    answers: [
      "None",
      "While you move, with the camera on",
      "While you move",
    ],
  },
  {
    question: "Afterwards",
    answers: ["Mark it as complete", "A full report, with the camera on", "Results for each exercise"],
  },
  {
    question: "Internet",
    answers: ["Needed", "Not needed", "Not needed"],
  },
  {
    question: "Video of you",
    answers: [
      "Only if you film yourself during a movement video. Deleted when you leave the page.",
      "Recorded with the camera on. Deleted when you close the report.",
      "None",
    ],
  },
];

/**
 * The three ways to practice, side by side.
 *
 * On a phone every question has a band of its own with the three answers below
 * each other, so they can still be compared.
 */
export function WaysToPractice() {
  return (
    <table className="ways">
      <caption className="sr-only">Three ways to practice, compared</caption>
      <thead>
        <tr>
          <td />
          {ways.map((way, index) => (
            <th key={way} scope="col">
              <span className="ways__name">{way}</span>
              <span className="ways__summary">{summaries[index]}</span>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {comparison.map(({ question, answers }) => (
          <tr key={question}>
            <th scope="row">{question}</th>
            {answers.map((answer, index) => (
              <td key={ways[index]} data-way={ways[index]}>
                {answer}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
