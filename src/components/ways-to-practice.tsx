const ways = ["Guided videos", "Motion Coach exercise", "Motion Coach routine"];

const summaries = [
  "Follow a movement or speech video.",
  "Do one exercise, with feedback if you use the camera.",
  "Do several exercises with feedback and rests in between.",
];

/** Short answers, so that three of them can be compared at a glance. */
const comparison = [
  {
    question: "Camera",
    answers: ["Not needed", "Optional", "Required"],
  },
  {
    question: "Internet connection",
    answers: ["Required", "Not needed", "Not needed"],
  },
  {
    question: "Real-time feedback",
    answers: ["No", "Yes, with the camera", "Yes"],
  },
  {
    question: "Results",
    answers: [
      "None",
      "An exercise report, with the camera",
      "Results for each exercise, without a video",
    ],
  },
  {
    question: "Recording of you",
    answers: [
      "Only if you record yourself during a movement video. It’s deleted when you leave the page.",
      "Yes, with the camera. It’s deleted when you close the report, unless you save a copy.",
      "None",
    ],
  },
  {
    question: "Practice history",
    answers: [
      "Added when you mark the video as complete",
      "Added automatically with the camera, or when you mark the exercise as complete",
      "Added automatically",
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
