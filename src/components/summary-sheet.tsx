import { Crop } from "@/components/crop";
import { pictures } from "@/lib/pictures";

/** The choice of records, and the page of text that comes out of it. */
export function SummarySheet() {
  return (
    <div className="sheet">
      <Crop
        picture={pictures.include}
        alt="The records to include in a summary. Symptom entries and recorded doses are on. Symptom notes and completed practice sessions are off."
        className="sheet__choice"
      />
      <div className="sheet__page">
        <Crop
          picture={pictures.summary}
          alt="A health summary for October 5 to December 30, 2026. It says that it is not a clinical assessment, then lists 25 symptom entries by symptom and severity."
        />
      </div>
    </div>
  );
}
