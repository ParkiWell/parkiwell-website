import { Crop } from "@/components/crop";
import { pictures } from "@/lib/pictures";

/** A summary for the care team, as the sheet of paper that it can become. */
export function SummaryPage() {
  return (
    <div className="sheet">
      <Crop
        picture={pictures.summary}
        alt="The first page of a health summary. It says that it is not a clinical assessment, and lists the days with symptom entries, the practice sessions, and the recorded doses of the last 30 days."
      />
    </div>
  );
}
