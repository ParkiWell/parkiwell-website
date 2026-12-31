import { Crop } from "@/components/crop";
import { pictures } from "@/lib/pictures";

/** A summary for the care team, as the sheet of paper that it can become. */
export function SummaryPage() {
  return (
    <div className="sheet">
      <Crop
        picture={pictures.summary}
        alt="A health summary for October 5 to December 30, 2026. It says that it is not a clinical assessment, then lists 25 symptom entries by symptom and severity."
      />
    </div>
  );
}
